/**
 * Bellarulox · Formularios de /agenda y /contacto
 * Guarda cada envío en una hoja de Google Sheets y envía un correo a marianm@bellarulox.com.
 *
 * Archivo local de preparación. NO está publicado ni instalado en ninguna cuenta.
 * Pasos de instalación: docs/conectar-formulario.md
 */

var CORREO_DESTINO = 'marianm@bellarulox.com';
var HOJA_AGENDA = 'Agenda';
var HOJA_CONTACTO = 'Contacto';

var COLUMNAS_AGENDA = [
  'Fecha', 'Idioma', 'Nombre', 'Correo', 'WhatsApp', '¿Ya tomaste un taller conmigo?',
  '¿Cuál?', '¿A qué se dedica tu negocio?', '¿Qué necesitas?', 'Enlaces', 'Página'
];
var COLUMNAS_CONTACTO = ['Fecha', 'Idioma', 'Tema', 'Nombre', 'Correo', 'Mensaje', 'Página'];

var TEMAS = {
  otro: 'Otro tema',
  podcast: 'Podcast',
  colaboracion: 'Colaboración',
  prensa: 'Prensa',
  taller: 'Aviso de taller'
};

function doPost(e) {
  try {
    var datos = leerDatos_(e);

    // Campo trampa contra robots: si viene lleno, se responde bien pero no se guarda nada.
    if (limpiar_(datos.sitio_web)) return responder_({ ok: true });

    var nombre = limpiar_(datos.nombre);
    var correo = limpiar_(datos.correo);
    if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      return responder_({ ok: false, error: 'datos' });
    }

    var bloqueo = LockService.getScriptLock();
    bloqueo.waitLock(10000);
    try {
      if (datos.formulario === 'contacto') guardarContacto_(datos, nombre, correo);
      else guardarAgenda_(datos, nombre, correo);
    } finally {
      bloqueo.releaseLock();
    }
    return responder_({ ok: true });
  } catch (err) {
    return responder_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return responder_({ ok: true, servicio: 'formularios bellarulox' });
}

function guardarAgenda_(d, nombre, correo) {
  var hoja = obtenerHoja_(HOJA_AGENDA, COLUMNAS_AGENDA);
  var taller = limpiar_(d.taller) === 'si' ? 'Sí' : limpiar_(d.taller) === 'no' ? 'No' : '';
  var fila = [
    new Date(), limpiar_(d.idioma), nombre, correo, limpiar_(d.whatsapp), taller,
    limpiar_(d.cual), limpiar_(d.giro), limpiar_(d.necesitas), limpiar_(d.enlaces), limpiar_(d.pagina)
  ].map(seguro_);
  hoja.appendRow(fila);

  var cuerpo = [
    'Nueva respuesta del formulario de Agenda en bellarulox.com',
    '',
    'Nombre: ' + nombre,
    'Correo: ' + correo,
    'WhatsApp: ' + (limpiar_(d.whatsapp) || '—'),
    '¿Ya tomaste un taller conmigo?: ' + (taller || '—'),
    '¿Cuál?: ' + (limpiar_(d.cual) || '—'),
    '¿A qué se dedica tu negocio?: ' + (limpiar_(d.giro) || '—'),
    '¿Qué necesitas?: ' + (limpiar_(d.necesitas) || '—'),
    'Enlaces: ' + (limpiar_(d.enlaces) || '—'),
    'Idioma de la página: ' + (limpiar_(d.idioma) || '—')
  ].join('\n');

  MailApp.sendEmail({
    to: CORREO_DESTINO,
    subject: 'Agenda · ' + nombre,
    body: cuerpo,
    replyTo: correo,
    name: 'Formulario bellarulox.com'
  });
}

function guardarContacto_(d, nombre, correo) {
  var hoja = obtenerHoja_(HOJA_CONTACTO, COLUMNAS_CONTACTO);
  var tema = TEMAS[limpiar_(d.servicio)] || limpiar_(d.servicio);
  var fila = [
    new Date(), limpiar_(d.idioma), tema, nombre, correo, limpiar_(d.mensaje), limpiar_(d.pagina)
  ].map(seguro_);
  hoja.appendRow(fila);

  var cuerpo = [
    'Nuevo mensaje del formulario de Contacto en bellarulox.com',
    '',
    'Tema: ' + (tema || '—'),
    'Nombre: ' + nombre,
    'Correo: ' + correo,
    '',
    limpiar_(d.mensaje)
  ].join('\n');

  MailApp.sendEmail({
    to: CORREO_DESTINO,
    subject: 'Contacto · ' + (tema || 'mensaje') + ' · ' + nombre,
    body: cuerpo,
    replyTo: correo,
    name: 'Formulario bellarulox.com'
  });
}

function leerDatos_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (err) {
      // Si llega como formulario clásico, se usan los parámetros.
    }
  }
  return (e && e.parameter) || {};
}

function obtenerHoja_(nombre, columnas) {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(nombre);
  if (!hoja) hoja = libro.insertSheet(nombre);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(columnas);
    hoja.setFrozenRows(1);
  }
  return hoja;
}

function limpiar_(v) {
  return v === undefined || v === null ? '' : String(v).trim().slice(0, 5000);
}

// Evita que un texto que empieza por = + - @ se interprete como fórmula en la hoja.
function seguro_(v) {
  if (v instanceof Date) return v;
  var s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function responder_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
