/* ==========================================================================
   KopiKu8 Data Adapter (Hardened)
   - ZERO hardcoded spreadsheet IDs, emails, or passwords in client code.
   - Server-verified token session stored in sessionStorage only (never localStorage).
   - CSV formula-injection neutralization (CWE-1236).
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'kopiku8_public_cache_v2';
  const SESSION_KEY = 'kopiku8_mgr_session_v2';
  const INQUIRIES_KEY = 'kopiku8_inquiries_v2';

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

  const ALLOWED_ENDPOINT_HOSTS = ['script.google.com', 'script.googleusercontent.com'];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isValidEndpoint(url) {
    try {
      const u = new URL(String(url || '').trim());
      return u.protocol === 'https:' && ALLOWED_ENDPOINT_HOSTS.includes(u.hostname);
    } catch {
      return false;
    }
  }

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.Menu)) {
        return { ...clone(window.KOPIKU8_DEFAULT_DATA), ...saved };
      }
    } catch {
      // Fallback to built-in seed
    }
    return clone(window.KOPIKU8_DEFAULT_DATA);
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function resetData() {
    const fresh = clone(window.KOPIKU8_DEFAULT_DATA);
    saveData(fresh);
    return fresh;
  }

  // Session holds ONLY the runtime endpoint + server-verified token in sessionStorage
  function getSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (s && s.endpoint && s.token && isValidEndpoint(s.endpoint)) return s;
    } catch {
      // Ignore parse failure
    }
    return null;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  async function verifyAndLogin(endpoint, token) {
    const cleanUrl = String(endpoint || '').trim();
    const cleanToken = String(token || '').trim();
    if (!isValidEndpoint(cleanUrl)) {
      throw new Error('Endpoint mestilah URL HTTPS rasmi Google Apps Script (script.google.com).');
    }
    if (cleanToken.length < 12) {
      throw new Error('Token akses tidak sah (minimum 12 aksara).');
    }

    const res = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'verify', token: cleanToken })
    });
    if (!res.ok) throw new Error('Pelayan pengesahan tidak dapat dihubungi.');
    const payload = await res.json();
    if (!payload || payload.ok !== true) {
      throw new Error((payload && payload.error) || 'Pengesahan ditolak oleh pelayan.');
    }

    const session = {
      endpoint: cleanUrl,
      token: cleanToken,
      verifiedAt: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' })
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function pullFromEndpoint(sessionOverride) {
    const session = sessionOverride || getSession();
    if (!session || !isValidEndpoint(session.endpoint)) {
      throw new Error('Sesi tidak sah. Sila sahkan endpoint terlebih dahulu.');
    }
    const url = `${session.endpoint}${session.endpoint.includes('?') ? '&' : '?'}action=getAll&_ts=${Date.now()}`;
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) throw new Error(`Gagal membaca data (HTTP ${res.status}).`);
    const payload = await res.json();
    if (!payload || payload.ok === false) {
      throw new Error((payload && payload.error) || 'Respons data tidak sah.');
    }
    const incoming = payload.data || {};
    const merged = clone(window.KOPIKU8_DEFAULT_DATA);
    TABS.forEach((tab) => {
      if (Array.isArray(incoming[tab]) && incoming[tab].length > 0) {
        merged[tab] = incoming[tab];
      }
    });
    saveData(merged);
    return merged;
  }

  async function pushToEndpoint(data) {
    const session = getSession();
    if (!session) throw new Error('Sesi telah tamat. Sila sahkan semula.');
    const res = await fetch(session.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'saveAll',
        token: session.token,
        data
      })
    });
    if (!res.ok) throw new Error(`Gagal menyimpan data (HTTP ${res.status}).`);
    const payload = await res.json();
    if (!payload || payload.ok !== true) {
      throw new Error((payload && payload.error) || 'Pelayan menolak perubahan.');
    }
    return payload;
  }

  function saveInquiryLocal(inquiry) {
    const list = loadInquiriesLocal();
    list.unshift({
      id: 'inq_' + Date.now(),
      tarikh: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }),
      pakej: String(inquiry.pakej || '').slice(0, 120),
      nama: String(inquiry.nama || '').slice(0, 100),
      telefon: String(inquiry.telefon || '').slice(0, 25),
      emel: String(inquiry.emel || '').slice(0, 120),
      lokasi: String(inquiry.lokasi || '').slice(0, 100),
      catatan: String(inquiry.catatan || '').slice(0, 500)
    });
    // Keep max 50 recent local records
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list.slice(0, 50)));
  }

  function loadInquiriesLocal() {
    try {
      return JSON.parse(localStorage.getItem(INQUIRIES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  // Neutralize CSV formula injection (CWE-1236)
  function neutralizeFormula(str) {
    const s = String(str == null ? '' : str);
    return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  }

  function toCsv(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return '';
    const keys = Object.keys(rows[0]);
    const escape = (v) => {
      const s = neutralizeFormula(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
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

  window.KopiKu8Store = {
    TABS,
    isValidEndpoint,
    loadData,
    saveData,
    resetData,
    getSession,
    clearSession,
    verifyAndLogin,
    pullFromEndpoint,
    pushToEndpoint,
    saveInquiryLocal,
    loadInquiriesLocal,
    toCsv,
    downloadFile
  };
})();
