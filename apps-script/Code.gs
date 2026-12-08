/**
 * RSVP del casamiento de Agus & Benji
 * Guarda cada confirmación como una fila nueva en la hoja "Confirmaciones".
 * Pegar en: Planilla de Google > Extensiones > Apps Script
 */
const HOJA = 'Confirmaciones';
const COLUMNAS = ['Fecha', 'Nombre', 'Asiste', 'Alimentación', 'Detalle alimentación', 'Canción', 'Mensaje'];
const CAMPOS   = [null,    'nombre', 'asiste', 'alimentacion', 'alim_detalle', 'cancion', 'mensaje'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = obtenerHoja_();
    const p = (e && e.parameter) || {};
    const limpiar = v => String(v || '').slice(0, 500).replace(/^[=+\-@]/, "'$&"); // evita fórmulas
    const fila = CAMPOS.map(c => c === null ? new Date() : limpiar(p[c]));
    sheet.appendRow(fila);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('RSVP Agus & Benji funcionando 💚');
}

function obtenerHoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(HOJA);
  if (!sheet) {
    sheet = ss.insertSheet(HOJA);
    sheet.appendRow(COLUMNAS);
    sheet.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold').setBackground('#3f5226').setFontColor('#f6efe2');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
