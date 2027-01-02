/**
 * Bellarulox · Formularios de /agenda y /gracias
 * Una sola aplicación web guarda cada envío en Google Sheets
 * y envía un correo a marianm@bellarulox.com.
 *
 * Archivo local de preparación. NO está publicado ni instalado en ninguna cuenta.
 * Pasos de instalación: docs/conectar-formulario.md
 */

var CORREO_DESTINO = 'marianm@bellarulox.com';
var HOJA_AGENDA = 'Agenda';
var HOJA_PREPARACION = 'Preparación';
var HOJA_CONTACTO = 'Contacto'; // Conserva el formulario anterior de /contacto, que sigue desactivado.

// Activado: cada día se borran de Google Sheets los datos de más de 1 año.
var LIMPIEZA_AUTOMATICA = true;

var COLUMNAS_AGENDA = [
  'Fecha', 'Idioma', 'Nombre', 'Correo', 'WhatsApp', '¿Ya tomaste un taller conmigo?',
  '¿Cuál?', '¿A qué se dedica tu negocio?', '¿Qué necesitas?', 'Enlaces', 'Página', '¿Qué te interesa?'
];
var COLUMNAS_PREPARACION = [
  'Fecha', 'Idioma', 'Nombre', 'Correo',
  '¿Qué tarea te quita más tiempo cada semana?',
  '¿Dónde se te pierden cosas: en el correo, en WhatsApp o en hojas de cálculo?',
  'Si mañana algo funcionara solo, sin que tuvieras que estar encima, ¿qué sería?',
  'Página'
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
  var bloqueo = null;
  var bloqueado = false;
  try {
    var datos = leerDatos_(e);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      return responder_({ ok: false, error: 'datos' });
    }

    // Campo trampa contra robots: si viene lleno, se responde bien pero no se guarda nada.
    if (limpiar_(datos.sitio_web)) return responder_({ ok: true });

    var tipo = limpiar_(datos.formulario);
    if (tipo !== 'agenda' && tipo !== 'gracias' && tipo !== 'contacto') {
      return responder_({ ok: false, error: 'formulario' });
    }

    var limites = {
      idioma: 10, nombre: 120, correo: 160, email: 160, whatsapp: 40,
      taller: 10, cual: 200, giro: 1000, necesitas: 3000, enlaces: 500,
      tarea: 3000, perdidas: 3000, automatizar: 3000,
      servicio: 120, interes: 120, mensaje: 3000, pagina: 1000
    };
    for (var campo in limites) {
      if (!Object.prototype.hasOwnProperty.call(limites, campo)) continue;
      var v = datos[campo];
      if (v === undefined || v === null) continue;
      if (typeof v !== 'string' || v.trim().length > limites[campo]) {
        return responder_({ ok: false, error: 'datos', campo: campo });
      }
    }

    var nombre = limpiar_(datos.nombre);
    var correo = limpiar_(datos.correo || datos.email);
    var correoValido = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(correo);
    var taller = limpiar_(datos.taller);
    if (tipo === 'gracias') {
      if (correo && !correoValido) return responder_({ ok: false, error: 'correo' });
    } else {
      if (!nombre || !correoValido) return responder_({ ok: false, error: 'datos' });
      if (taller && taller !== 'si' && taller !== 'no') return responder_({ ok: false, error: 'datos', campo: 'taller' });
      if (tipo === 'contacto' && !limpiar_(datos.mensaje)) return responder_({ ok: false, error: 'datos', campo: 'mensaje' });
    }

    bloqueo = LockService.getScriptLock();
    bloqueo.waitLock(10000);
    bloqueado = true;

    if (LIMPIEZA_AUTOMATICA === true) {
      try {
        asegurarActivadorLimpieza_();
      } catch (errActivador) {
        console.error('No se pudo crear el activador de limpieza: ' + String(errActivador));
      }
    }

    if (tipo === 'gracias') guardarPreparacion_(datos, nombre, correo);
    else if (tipo === 'agenda') guardarAgenda_(datos, nombre, correo);
    else guardarContacto_(datos, nombre, correo);

    return responder_({ ok: true });
  } catch (err) {
    if (err && err.guardado) return responder_({ ok: true, guardado: true, correoEnviado: false });
    console.error(String(err));
    return responder_({ ok: false, error: 'servidor' });
  } finally {
    if (bloqueado && bloqueo) bloqueo.releaseLock();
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
    limpiar_(d.cual), limpiar_(d.giro), limpiar_(d.necesitas), limpiar_(d.enlaces), limpiar_(d.pagina), limpiar_(d.interes)
  ].map(seguro_);
  hoja.appendRow(fila);

  var cuerpo = [
    'Nueva respuesta del formulario de Agenda en bellarulox.com',
    '',
    'Nombre: ' + nombre,
    'Correo: ' + correo,
    'WhatsApp: ' + (limpiar_(d.whatsapp) || 'Sin dato'),
    '¿Ya tomaste un taller conmigo?: ' + (taller || 'Sin dato'),
    '¿Cuál?: ' + (limpiar_(d.cual) || 'Sin dato'),
    '¿A qué se dedica tu negocio?: ' + (limpiar_(d.giro) || 'Sin dato'),
    '¿Qué te interesa?: ' + (limpiar_(d.interes) || 'Sin dato'),
    '¿Qué necesitas?: ' + (limpiar_(d.necesitas) || 'Sin dato'),
    'Enlaces: ' + (limpiar_(d.enlaces) || 'Sin dato'),
    'Idioma de la página: ' + (limpiar_(d.idioma) || 'Sin dato')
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
    'Tema: ' + (tema || 'Sin dato'),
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

function guardarPreparacion_(d, nombre, correo) {
  // Busca a la persona por su correo en las respuestas anteriores de Agenda.
  if (correo && !nombre) {
    var agenda = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_AGENDA);
    if (agenda && agenda.getLastRow() > 1) {
      var filas = agenda.getRange(2, 3, agenda.getLastRow() - 1, 2).getValues();
      for (var i = filas.length - 1; i >= 0; i--) {
        if (limpiar_(filas[i][1]).toLowerCase() === correo.toLowerCase()) {
          nombre = limpiar_(filas[i][0]);
          break;
        }
      }
    }
  }

  var hoja = obtenerHoja_(HOJA_PREPARACION, COLUMNAS_PREPARACION);
  var fila = [
    new Date(), limpiar_(d.idioma), nombre, correo,
    limpiar_(d.tarea), limpiar_(d.perdidas), limpiar_(d.automatizar), limpiar_(d.pagina)
  ].map(seguro_);
  hoja.appendRow(fila);

  var cuerpo = [
    'Nuevas respuestas del formulario de preparación en bellarulox.com',
    '',
    'Nombre: ' + (nombre || 'Sin nombre'),
    'Correo: ' + (correo || 'Sin correo'),
    '',
    COLUMNAS_PREPARACION[4],
    limpiar_(d.tarea) || 'Sin respuesta',
    '',
    COLUMNAS_PREPARACION[5],
    limpiar_(d.perdidas) || 'Sin respuesta',
    '',
    COLUMNAS_PREPARACION[6],
    limpiar_(d.automatizar) || 'Sin respuesta'
  ].join('\n');

  var correoEnviar = {
    to: CORREO_DESTINO,
    subject: ('Preparación · ' + (nombre || correo || 'Sin correo')).replace(/[\r\n]+/g, ' '),
    body: cuerpo,
    name: 'Formulario bellarulox.com'
  };
  if (correo) correoEnviar.replyTo = correo;
  try {
    MailApp.sendEmail(correoEnviar);
  } catch (err) {
    console.error('Respuesta guardada, pero no se pudo enviar el correo: ' + String(err));
    var fallo = new Error('correo');
    fallo.guardado = true;
    throw fallo;
  }
}

function leerDatos_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (err) {
      // Si llega como formulario clásico, se usan los parámetros.
      if (e.postData.type && e.postData.type.indexOf('json') !== -1) return null;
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
  // Agrega al final los encabezados nuevos sin mover las columnas existentes.
  if (nombre === HOJA_AGENDA) {
    var ultima = hoja.getLastColumn();
    if (ultima < columnas.length) {
      for (var c = ultima; c < columnas.length; c++) {
        hoja.getRange(1, c + 1, 1, 1).setValue(columnas[c]);
      }
    }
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

// Marian ejecuta esta función una sola vez desde el editor de Apps Script.
// No duplica el activador si ya existe.
function configurarLimpiezaDiaria() {
  var bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try {
    return asegurarActivadorLimpieza_();
  } finally {
    bloqueo.releaseLock();
  }
}

// También se instala automáticamente con el primer envío válido de un formulario.
function asegurarActivadorLimpieza_() {
  if (LIMPIEZA_AUTOMATICA !== true) return false;
  var activadores = ScriptApp.getProjectTriggers();
  for (var i = 0; i < activadores.length; i++) {
    if (activadores[i].getHandlerFunction() === 'borrarDatosAntiguos') return false;
  }
  ScriptApp.newTrigger('borrarDatosAntiguos')
    .timeBased()
    .everyDays(1)
    .atHour(3)
    .inTimezone('America/Guayaquil')
    .create();
  return true;
}

function borrarDatosAntiguos() {
  if (LIMPIEZA_AUTOMATICA !== true) return 0;
  var bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try {
    return limpiarDatosAntiguos_();
  } finally {
    bloqueo.releaseLock();
  }
}

function fechaLimpieza_(fecha) {
  if (typeof Utilities !== 'undefined' && Utilities.formatDate) {
    return Utilities.formatDate(fecha, 'America/Guayaquil', 'dd/MM/yyyy');
  }
  var d = ('0' + fecha.getDate()).slice(-2);
  var m = ('0' + (fecha.getMonth() + 1)).slice(-2);
  return d + '/' + m + '/' + fecha.getFullYear();
}

function limpiarDatosAntiguos_() {
  var limite = new Date();
  limite.setFullYear(limite.getFullYear() - 1);
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var resumen = [];
  var todas = [];
  var fallo = null;

  try {
    [HOJA_AGENDA, HOJA_PREPARACION, HOJA_CONTACTO].forEach(function (nombre) {
      var grupo = { hoja: nombre, filas: [] };
      resumen.push(grupo);
      var hoja = libro.getSheetByName(nombre);
      if (!hoja || hoja.getLastRow() < 2) return;
      var datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, Math.min(4, Math.max(1, hoja.getLastColumn()))).getValues();
      for (var i = datos.length - 1; i >= 0; i--) {
        var fecha = datos[i][0];
        if (Object.prototype.toString.call(fecha) === '[object Date]' && fecha.getTime() < limite.getTime()) {
          hoja.deleteRow(i + 2);
          var registro = {
            hoja: nombre,
            fila: i + 2,
            fecha: fecha,
            nombre: limpiar_(datos[i][nombre === HOJA_CONTACTO ? 3 : 2])
          };
          grupo.filas.push(registro);
          todas.push(registro);
        }
      }
    });
  } catch (err) {
    fallo = err;
  }

  if (todas.length > 0) {
    var tiempos = todas.map(function (r) { return r.fecha.getTime(); });
    var desde = new Date(Math.min.apply(null, tiempos));
    var hasta = new Date(Math.max.apply(null, tiempos));
    var lineas = [
      fallo ? 'La limpieza diaria se interrumpió por un error.' : 'Se completó la limpieza diaria de Google Sheets.',
      '',
      'Filas borradas que tenían más de 1 año: ' + todas.length,
      'Fechas de los registros borrados: del ' + fechaLimpieza_(desde) + ' al ' + fechaLimpieza_(hasta) + '.',
      ''
    ];
    resumen.forEach(function (g) {
      lineas.push(g.hoja + ': ' + g.filas.length);
      // Resumen con la fecha y el nombre, sin repetir respuestas ni datos de contacto.
      var maximo = 100;
      g.filas.slice().reverse().slice(0, maximo).forEach(function (r) {
        lineas.push('  - Fila ' + r.fila + ' · ' + fechaLimpieza_(r.fecha) + ' · ' + (r.nombre || 'Sin nombre'));
      });
      if (g.filas.length > maximo) {
        lineas.push('  - Y ' + (g.filas.length - maximo) + ' filas más.');
      }
    });
    lineas.push('');
    lineas.push('Los números de fila corresponden a la posición de cada registro justo antes de borrarlo.');
    if (fallo) lineas.push('Error: ' + String(fallo));

    MailApp.sendEmail({
      to: CORREO_DESTINO,
      subject: 'Limpieza de datos · ' + todas.length + (todas.length === 1 ? ' fila borrada' : ' filas borradas'),
      body: lineas.join('\n'),
      name: 'Formulario bellarulox.com'
    });
  }

  if (fallo) throw fallo;
  return todas.length;
}
