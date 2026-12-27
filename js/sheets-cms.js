/* ==========================================================================
   KopiKu8 Google Sheets CMS Connector
   Supports:
     1) Two-way live sync via Google Apps Script Web App URL (recommended)
     2) Read-only live sync via Google Sheets gviz/tq JSON endpoint
     3) Offline-first LocalStorage cache + built-in default seed data
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'kopiku8_cms_data_v1';
  const CONFIG_KEY = 'kopiku8_cms_config_v1';
  const AUTH_KEY = 'kopiku8_admin_session_v1';
  const INQUIRIES_KEY = 'kopiku8_inquiries_v1';

  const TABS = [
    'Menu',
    'Outlets',
    'WaktuKerja',
    'Staf',
    'CLevel',
    'BOD',
    'Promo',
    'Saham',
    'SahamSejarah',
    'Francais',
    'Tetapan'
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadConfig() {
    const defaults = {
      sheetId: window.KOPIKU8_DEFAULT_SHEET_ID || '',
      appsScriptUrl: '',
      lastSync: null,
      source: 'local', // 'local' | 'sheet-gviz' | 'apps-script'
      adminEmail: 'admin@kopiku8.my',
      // Default demo password: kopiku8admin
      adminPass: 'kopiku8admin'
    };
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
      return { ...defaults, ...saved };
    } catch {
      return defaults;
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  }

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.Menu)) {
        return { ...clone(window.KOPIKU8_DEFAULT_DATA), ...saved };
      }
    } catch {
      // Fallback below
    }
    return clone(window.KOPIKU8_DEFAULT_DATA);
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function resetData() {
    const fresh = clone(window.KOPIKU8_DEFAULT_DATA);
    saveData(fresh);
    const cfg = loadConfig();
    cfg.source = 'local';
    cfg.lastSync = new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' });
    saveConfig(cfg);
    return fresh;
  }

  // Parse Google Visualization API response (gviz/tq?tqx=out:json)
  function parseGviz(text) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('Format respons Google Sheet tidak sah.');
    const json = JSON.parse(text.slice(start, end + 1));
    const table = json.table;
    if (!table || !table.cols) return [];

    // Some sheets put header labels inside row 0 if unformatted
    const rawCols = table.cols.map((c) => (c && c.label ? String(c.label).trim() : ''));
    const hasLabels = rawCols.some(Boolean);
    let headers = rawCols;
    let rows = table.rows || [];

    if (!hasLabels && rows.length > 0) {
      headers = (rows[0].c || []).map((cell) => (cell && cell.v != null ? String(cell.v).trim() : ''));
      rows = rows.slice(1);
    }

    return rows
      .map((r) => {
        const obj = {};
        let hasValue = false;
        headers.forEach((h, i) => {
          if (!h) return;
          const cell = r.c ? r.c[i] : null;
          const val = cell ? (cell.f !== undefined && cell.f !== null && typeof cell.v === 'string' ? cell.f : cell.v) : '';
          if (val !== null && val !== undefined && val !== '') hasValue = true;
          obj[h] = val === null || val === undefined ? '' : val;
        });
        return hasValue ? obj : null;
      })
      .filter(Boolean);
  }

  async function pullFromSheet(overrideCfg) {
    const cfg = { ...loadConfig(), ...(overrideCfg || {}) };

    // 1) Prefer Google Apps Script Web App URL (works cleanly even when Sheet is private!)
    if (cfg.appsScriptUrl && cfg.appsScriptUrl.trim().startsWith('http')) {
      const url = `${cfg.appsScriptUrl.trim()}${cfg.appsScriptUrl.includes('?') ? '&' : '?'}action=getAll&_ts=${Date.now()}`;
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) throw new Error(`Apps Script mengembalikan ralat HTTP ${res.status}`);
      const payload = await res.json();
      if (!payload || payload.ok === false) {
        throw new Error((payload && payload.error) || 'Data daripada Apps Script tidak lengkap.');
      }
      const incoming = payload.data || payload;
      const merged = clone(window.KOPIKU8_DEFAULT_DATA);
      TABS.forEach((tab) => {
        if (Array.isArray(incoming[tab]) && incoming[tab].length > 0) {
          merged[tab] = incoming[tab];
        }
      });
      saveData(merged);
      cfg.source = 'apps-script';
      cfg.lastSync = new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' });
      saveConfig(cfg);
      return { data: merged, source: 'apps-script', tabsLoaded: TABS.filter((t) => Array.isArray(incoming[t])) };
    }

    // 2) Fallback: Direct public Sheet ID via gviz/tq JSON
    if (cfg.sheetId && cfg.sheetId.trim().length > 10) {
      const sheetId = cfg.sheetId.trim();
      const merged = loadData();
      let loadedCount = 0;

      for (const tab of TABS) {
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(tab)}`;
        const res = await fetch(url, { method: 'GET' });
        if (!res.ok) throw new Error(`Tidak dapat membaca tab "${tab}" (pastikan Sheet boleh dilihat atau guna Apps Script Web App).`);
        const text = await res.text();
        if (text.includes('accounts.google.com') || text.includes('Sign in')) {
          throw new Error('Google Sheet ini bersifat peribadi. Gunakan Apps Script Web App URL atau tukar perkongsian ke "Anyone with the link can view".');
        }
        const rows = parseGviz(text);
        if (rows.length > 0) {
          merged[tab] = rows;
          loadedCount += 1;
        }
      }

      if (loadedCount === 0) {
        throw new Error('Tiada data ditemui di dalam tab Google Sheet.');
      }

      saveData(merged);
      cfg.source = 'sheet-gviz';
      cfg.lastSync = new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' });
      saveConfig(cfg);
      return { data: merged, source: 'sheet-gviz', tabsLoaded: loadedCount };
    }

    throw new Error('Sila masukkan URL Apps Script Web App atau Google Sheet ID terlebih dahulu.');
  }

  async function pushToSheet(data) {
    const cfg = loadConfig();
    if (!cfg.appsScriptUrl || !cfg.appsScriptUrl.trim().startsWith('http')) {
      throw new Error('Untuk menulis terus ke Google Sheet, sila masukkan URL Google Apps Script Web App terlebih dahulu.');
    }
    const res = await fetch(cfg.appsScriptUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'saveAll',
        email: getSession() ? getSession().email : cfg.adminEmail,
        data
      })
    });
    if (!res.ok) throw new Error(`Gagal menghantar data (HTTP ${res.status}).`);
    const result = await res.json();
    if (result && result.ok === false) {
      throw new Error(result.error || 'Apps Script menolak permintaan simpan.');
    }
    cfg.source = 'apps-script';
    cfg.lastSync = new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' });
    saveConfig(cfg);
    return result;
  }

  function saveInquiry(inquiry) {
    const list = loadInquiries();
    list.unshift({ ...inquiry, id: 'inq_' + Date.now(), tarikh: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }) });
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    return list;
  }

  function loadInquiries() {
    try {
      return JSON.parse(localStorage.getItem(INQUIRIES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  // Auth Helpers (demo client-side gate; Apps Script can validate remotely when deployed)
  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function login(email, password) {
    const cfg = loadConfig();
    const okEmail = String(email || '').trim().toLowerCase() === cfg.adminEmail.toLowerCase();
    const okPass = String(password || '') === cfg.adminPass;
    if (!okEmail || !okPass) return false;
    const session = {
      email: cfg.adminEmail,
      role: 'Super Admin',
      loginAt: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' })
    };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  }

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
  }

  function toCsv(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return '';
    const keys = Object.keys(rows[0]);
    const escape = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [keys.join(','), ...rows.map((r) => keys.map((k) => escape(r[k])).join(','))].join('\n');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 100);
  }

  window.KopiKu8CMS = {
    TABS,
    loadConfig,
    saveConfig,
    loadData,
    saveData,
    resetData,
    pullFromSheet,
    pushToSheet,
    saveInquiry,
    loadInquiries,
    getSession,
    login,
    logout,
    toCsv,
    downloadFile
  };
})();
