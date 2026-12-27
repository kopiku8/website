/**
 * =========================================================================
 * KopiKu8 Website CMS — Google Apps Script Backend (Code.gs)
 * =========================================================================
 * Cara Pasang (5 minit):
 * 1. Buka Google Sheet: KopiKu8 Website CMS
 * 2. Klik menu: Extensions > Apps Script
 * 3. Padam kod sedia ada, tampal keseluruhan kod ini, dan tekan Save.
 * 4. Klik Deploy > New deployment > Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web App URL (https://script.google.com/macros/s/.../exec)
 * 6. Tampal URL tersebut di dalam Panel Admin Website > Sambungan Google Sheet.
 *
 * NOTA KESELAMATAN:
 * Tukar nilai ADMIN_API_TOKEN di bawah sebelum kegunaan produksi.
 */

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

// Pilihan: tetapkan token ringkas jika mahu lindungi POST daripada luar
const ADMIN_API_TOKEN = '';

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getAll';
    if (action === 'ping') {
      return jsonOut({ ok: true, message: 'KopiKu8 Google Sheet CMS aktif', timestamp: new Date().toISOString() });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const data = {};
    TABS.forEach(function (tabName) {
      data[tabName] = readTabAsObjects(ss, tabName);
    });
    return jsonOut({
      ok: true,
      source: 'apps-script',
      updatedAt: new Date().toISOString(),
      data: data
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    if (ADMIN_API_TOKEN && body.token !== ADMIN_API_TOKEN) {
      return jsonOut({ ok: false, error: 'Token admin tidak sah.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (body.action === 'saveAll' && body.data) {
      TABS.forEach(function (tabName) {
        if (Array.isArray(body.data[tabName])) {
          writeObjectsToTab(ss, tabName, body.data[tabName]);
        }
      });
      return jsonOut({
        ok: true,
        message: 'Semua tab berjaya dikemaskini ke Google Sheet.',
        updatedAt: new Date().toISOString()
      });
    }

    if (body.action === 'saveTab' && body.tab && Array.isArray(body.rows)) {
      if (TABS.indexOf(body.tab) === -1) {
        return jsonOut({ ok: false, error: 'Nama tab tidak dibenarkan: ' + body.tab });
      }
      writeObjectsToTab(ss, body.tab, body.rows);
      return jsonOut({ ok: true, message: 'Tab ' + body.tab + ' berjaya disimpan.' });
    }

    if (body.action === 'saveInquiry' && body.inquiry) {
      let sh = ss.getSheetByName('PertanyaanFrancais');
      if (!sh) {
        sh = ss.insertSheet('PertanyaanFrancais');
        sh.appendRow(['Tarikh', 'Nama', 'Emel', 'Telefon', 'Pakej', 'Lokasi', 'Catatan']);
        sh.setFrozenRows(1);
      }
      const inq = body.inquiry;
      sh.appendRow([
        new Date().toISOString(),
        inq.nama || '',
        inq.emel || '',
        inq.telefon || '',
        inq.pakej || '',
        inq.lokasi || '',
        inq.catatan || ''
      ]);
      return jsonOut({ ok: true, message: 'Permohonan francais direkodkan.' });
    }

    return jsonOut({ ok: false, error: 'Tindakan tidak dikenali.' });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function readTabAsObjects(ss, tabName) {
  const sheet = ss.getSheetByName(tabName);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  if (!values || values.length < 2) return [];
  const headers = values[0].map(function (h) { return String(h).trim(); });
  const rows = [];
  for (let i = 1; i < values.length; i++) {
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
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (!rows.length) {
    return;
  }
  const existingHeaders = sheet.getLastRow() >= 1
    ? sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0].map(function (h) { return String(h).trim(); }).filter(Boolean)
    : [];

  const keys = existingHeaders.length ? existingHeaders : Object.keys(rows[0]);
  // Tambah lajur baharu jika ada kunci tambahan
  Object.keys(rows[0]).forEach(function (k) {
    if (keys.indexOf(k) === -1) keys.push(k);
  });

  const matrix = [keys];
  rows.forEach(function (r) {
    matrix.push(keys.map(function (k) {
      return r[k] !== undefined && r[k] !== null ? r[k] : '';
    }));
  });

  sheet.clearContents();
  sheet.getRange(1, 1, matrix.length, keys.length).setValues(matrix);
  sheet.setFrozenRows(1);
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
