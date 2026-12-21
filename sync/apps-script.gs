// Recibe el progreso de la app ESMIL y lo guarda en esta hoja.
// Va en la hoja «ESMIL - Mi progreso»: Extensiones → Apps Script.
const HEAD = ['id','fecha_hora','seccion','modo','sesion','area','tipo','pregunta','escogida','correcta','acerto'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const rows = (JSON.parse(e.postData.contents).rows || []);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEAD);
    const last = sh.getLastRow();
    const seen = new Set(last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : []);
    const out = rows.filter(r => r && r.id && !seen.has(String(r.id))).map(r => HEAD.map(h => r[h] ?? ''));
    if (out.length) sh.getRange(last + 1, 1, out.length, HEAD.length).setValues(out);
    return json({ ok: true, added: out.length });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return json({ ok: true, app: 'esmil' }); }

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
