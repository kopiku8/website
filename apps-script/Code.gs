/**
 * =========================================================================
 * KopiKu8 Backend Web App — Hardened Google Apps Script (Code.gs)
 * =========================================================================
 * KAWALAN KESELAMATAN WAJIB:
 * 1. Jangan simpan token atau kata laluan di dalam kod sumber!
 * 2. Pergi ke Apps Script > Project Settings > Script Properties:
 *    - Tambah kunci: ADMIN_API_TOKEN
 *    - Nilai: rentetan rawak kuat (minimum 24 aksara, contoh dijana pengurus kata laluan)
 * 3. Deploy > New deployment > Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone (akses tulis & pengesahan dilindungi ADMIN_API_TOKEN secara fail-closed)
 */

const PUBLIC_TABS = [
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

const MAX_ROWS_PER_TAB = 500;
const MAX_CELL_LEN = 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 900; // 15 minit

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getAll';
    if (action === 'ping') {
      return jsonOut({ ok: true, status: 'active' });
    }
    if (action !== 'getAll') {
      return jsonOut({ ok: false, error: 'Tindakan GET tidak dibenarkan.' });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const data = {};
    // Hanya tab awam dibaca — PertanyaanFrancais (PII) TIDAK didedahkan melalui doGet
    PUBLIC_TABS.forEach(function (tabName) {
      data[tabName] = readTabAsObjects(ss, tabName);
    });
    return jsonOut({
      ok: true,
      updatedAt: new Date().toISOString(),
      data: data
    });
  } catch (err) {
    return jsonOut({ ok: false, error: 'Ralat pelayan semasa membaca data.' });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.postData && e.postData.contents ? String(e.postData.contents) : '{}';
    if (raw.length > 500000) {
      return jsonOut({ ok: false, error: 'Saiz data melebihi had.' });
    }
    const body = JSON.parse(raw);
    const action = String(body.action || '');

    // Permohonan francais awam (rate-limited, disanitasi)
    if (action === 'saveInquiry' && body.inquiry) {
      if (isRateLimited('inq_global', 30, 300)) {
        return jsonOut({ ok: false, error: 'Terlalu banyak permintaan. Sila cuba sebentar lagi.' });
      }
      lock.waitLock(10000);
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      let sh = ss.getSheetByName('PertanyaanFrancais');
      if (!sh) {
        sh = ss.insertSheet('PertanyaanFrancais');
        sh.appendRow(['Tarikh', 'Nama', 'Emel', 'Telefon', 'Pakej', 'Lokasi', 'Catatan']);
        sh.setFrozenRows(1);
      }
      const inq = body.inquiry;
      sh.appendRow([
        new Date().toISOString(),
        sanitizeCell(inq.nama, 100),
        sanitizeCell(inq.emel, 120),
        sanitizeCell(inq.telefon, 25),
        sanitizeCell(inq.pakej, 100),
        sanitizeCell(inq.lokasi, 100),
        sanitizeCell(inq.catatan, 500)
      ]);
      return jsonOut({ ok: true, message: 'Permohonan direkodkan.' });
    }

    // Semua tindakan pengurusan adalah FAIL-CLOSED dengan ADMIN_API_TOKEN dari Script Properties
    const expectedToken = PropertiesService.getScriptProperties().getProperty('ADMIN_API_TOKEN') || '';
    if (expectedToken.length < 16) {
      return jsonOut({ ok: false, error: 'ADMIN_API_TOKEN belum dikonfigurasi dalam Script Properties.' });
    }

    if (isLockedOut('auth_fail')) {
      return jsonOut({ ok: false, error: 'Akses disekat sementara akibat cubaan gagal berulang. Cuba lagi selepas 15 minit.' });
    }

    const providedToken = String(body.token || '');
    if (!safeEqual(providedToken, expectedToken)) {
      recordAuthFailure('auth_fail');
      return jsonOut({ ok: false, error: 'Token akses tidak sah.' });
    }
    clearAuthFailure('auth_fail');

    if (action === 'verify') {
      return jsonOut({ ok: true, message: 'Pengesahan berjaya.' });
    }

    lock.waitLock(15000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'saveAll' && body.data && typeof body.data === 'object') {
      PUBLIC_TABS.forEach(function (tabName) {
        if (Array.isArray(body.data[tabName])) {
          writeObjectsToTab(ss, tabName, body.data[tabName].slice(0, MAX_ROWS_PER_TAB));
        }
      });
      return jsonOut({ ok: true, message: 'Semua tab berjaya dikemaskini.' });
    }

    if (action === 'saveTab' && body.tab && Array.isArray(body.rows)) {
      if (PUBLIC_TABS.indexOf(body.tab) === -1) {
        return jsonOut({ ok: false, error: 'Nama tab tidak dibenarkan.' });
      }
      writeObjectsToTab(ss, body.tab, body.rows.slice(0, MAX_ROWS_PER_TAB));
      return jsonOut({ ok: true, message: 'Tab berjaya disimpan.' });
    }

    return jsonOut({ ok: false, error: 'Tindakan tidak dikenali.' });
  } catch (err) {
    return jsonOut({ ok: false, error: 'Ralat pelayan semasa memproses permintaan.' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function readTabAsObjects(ss, tabName) {
  const sheet = ss.getSheetByName(tabName);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  if (!values || values.length < 2) return [];
  const headers = values[0].map(function (h) { return String(h).trim(); });
  const rows = [];
  for (let i = 1; i < Math.min(values.length, MAX_ROWS_PER_TAB + 1); i++) {
    const row = values[i];
    const hasData = row.some(function (c) { return c !== '' && c !== null && c !== undefined; });
    if (!hasData) continue;
    const obj = {};
    headers.forEach(function (h, idx) {
      if (!h) return;
      obj[h] = row[idx];
    });
    rows.push(obj);
  }
  return rows;
}

function writeObjectsToTab(ss, tabName, rows) {
  if (!rows.length) return;
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) sheet = ss.insertSheet(tabName);

  const existingHeaders = sheet.getLastRow() >= 1
    ? sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0]
        .map(function (h) { return String(h).trim(); })
        .filter(Boolean)
    : [];

  const keys = existingHeaders.length ? existingHeaders.slice() : Object.keys(rows[0]);
  Object.keys(rows[0]).forEach(function (k) {
    if (keys.indexOf(k) === -1 && keys.length < 30) keys.push(String(k).slice(0, 50));
  });

  const matrix = [keys];
  rows.forEach(function (r) {
    matrix.push(keys.map(function (k) {
      const val = r[k];
      if (typeof val === 'number') return isFinite(val) ? val : 0;
      return sanitizeCell(val, MAX_CELL_LEN);
    }));
  });

  sheet.clearContents();
  sheet.getRange(1, 1, matrix.length, keys.length).setValues(matrix);
  sheet.setFrozenRows(1);
}

// Elak Formula Injection (CWE-1236) dalam Google Sheet / CSV
function sanitizeCell(val, maxLen) {
  const s = String(val == null ? '' : val).slice(0, maxLen || MAX_CELL_LEN);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// Perbandingan masa tetap (elak timing attack)
function safeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  let diff = sa.length ^ sb.length;
  const len = Math.max(sa.length, sb.length);
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i % (sa.length || 1)) || 0) ^ (sb.charCodeAt(i % (sb.length || 1)) || 0);
  }
  return diff === 0 && sa.length === sb.length;
}

function isLockedOut(key) {
  const count = parseInt(CacheService.getScriptCache().get(key) || '0', 10);
  return count >= MAX_FAILED_ATTEMPTS;
}

function recordAuthFailure(key) {
  const cache = CacheService.getScriptCache();
  const count = parseInt(cache.get(key) || '0', 10) + 1;
  cache.put(key, String(count), LOCKOUT_SECONDS);
}

function clearAuthFailure(key) {
  CacheService.getScriptCache().remove(key);
}

function isRateLimited(key, maxHits, ttlSec) {
  const cache = CacheService.getScriptCache();
  const hits = parseInt(cache.get(key) || '0', 10) + 1;
  cache.put(key, String(hits), ttlSec);
  return hits > maxHits;
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
