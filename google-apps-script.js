// NARCO ENTERTAINMENT – Kundenspeicher für den KV-Rechner
// Diesen Code in der Google-Tabelle unter Erweiterungen → Apps Script einfügen.

const BLATT = 'Kunden';
const SPALTEN = ['id', 'name', 'kontakt', 'rabatt', 'planung', 'anzahlung', 'sonderpreise', 'notiz', 'geaendert'];

function blatt_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(BLATT);
  if (!s) {
    s = ss.insertSheet(BLATT);
    s.appendRow(SPALTEN);
    s.setFrozenRows(1);
  }
  return s;
}

// Text so speichern, dass Google ihn nie als Formel ausführt
function text_(v) {
  v = String(v == null ? '' : v).slice(0, 200);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function zahl_(v, standard) {
  const n = Number(v);
  return v === '' || v == null || isNaN(n) ? standard : Math.max(0, n);
}

function liste_() {
  const werte = blatt_().getDataRange().getValues();
  werte.shift();
  return werte.filter(r => r[0] && r[1]).map(r => {
    let sp = {};
    try { sp = r[6] ? JSON.parse(r[6]) : {}; } catch (e) { sp = {}; }
    return {
      id: String(r[0]), name: String(r[1]), kontakt: String(r[2]),
      rabatt: zahl_(r[3], 0), planung: zahl_(r[4], 10), anzahlung: zahl_(r[5], 50),
      sp: sp, notiz: String(r[7])
    };
  });
}

function antwort_(daten) {
  return ContentService.createTextOutput(JSON.stringify(daten)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return antwort_(liste_());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const s = blatt_();
    const ids = s.getRange(1, 1, s.getLastRow(), 1).getValues().map(r => String(r[0]));
    const zeile = ids.indexOf(String(d.id)) + 1; // 0 = nicht gefunden

    if (d.action === 'delete') {
      if (zeile > 1) s.deleteRow(zeile);
    } else if (d.action === 'save' && d.id && d.name) {
      const sp = {};
      Object.keys(d.sp || {}).slice(0, 50).forEach(k => {
        const v = Number(d.sp[k]);
        if (v > 0) sp[String(k).slice(0, 80)] = v;
      });
      const reihe = [
        text_(d.id), text_(d.name), text_(d.kontakt),
        zahl_(d.rabatt, 0), zahl_(d.planung, 10), Math.min(100, zahl_(d.anzahlung, 50)),
        JSON.stringify(sp), text_(d.notiz), new Date()
      ];
      if (zeile > 1) s.getRange(zeile, 1, 1, reihe.length).setValues([reihe]);
      else s.appendRow(reihe);
    }
    return antwort_(liste_());
  } finally {
    lock.releaseLock();
  }
}
