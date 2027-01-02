# Conectar los formularios de /agenda y /gracias

Estado: vista previa local. Todavía no hay ninguna hoja, script ni implementación creada.

Una sola aplicación web de Google Apps Script, en la cuenta de Google de Marian, recibe los formularios:

- **/agenda**: guarda cada envío en la pestaña **Agenda** y envía un correo a marianm@bellarulox.com.
- **/gracias**: guarda cada envío en la pestaña **Preparación** y envía un correo a marianm@bellarulox.com.
- El campo **formulario** indica de dónde viene el envío: **agenda** o **gracias**.
- Se conserva también el formulario anterior de **/contacto**, que sigue desactivado y guardaría en **Contacto**.

Marian no necesita crear las pestañas. El script las crea con el primer envío de cada formulario.

## Pasos para Marian

1. Entra en tu cuenta de Google y abre **Google Drive**. Toca **Nuevo** y luego **Hojas de cálculo de Google**. Ponle un nombre, por ejemplo «Formularios bellarulox.com». No compartas la hoja públicamente.
2. Dentro de esa hoja, abre **Extensiones** y luego **Apps Script**. Esto conecta el script con tu hoja.
3. Borra lo que aparezca en **Código.gs**, pega todo el contenido del archivo **docs/apps-script-agenda.gs** y guarda con el ícono del disquete.
4. Toca **Implementar** y luego **Nueva implementación**. En el engranaje de tipo de implementación, elige **Aplicación web**.
5. En **Ejecutar como**, elige **Yo**. En **Quién tiene acceso**, elige **Cualquier persona**. Toca **Implementar**.
6. Si Google te pide autorización, elige tu cuenta y acepta los permisos para usar la hoja y enviar correos.
7. Copia la **URL de la aplicación web**, que termina en **/exec**, y entrégamela. La dirección que termina en **/dev** no sirve para la web.

## Después, esto lo hago yo

1. Pongo la URL **/exec** en **AGENDA_FORM_ENDPOINT**, en **src/data/site.ts**. Los dos formularios usan esa misma constante.
2. Reviso las opciones en ese mismo archivo:
   - **FORMULARIOS_ACTIVOS**: ahora está en **false**. Al cambiarlo a **true**, se muestra el formulario de **/agenda** y también el de **/contacto**.
   - **GRACIAS_FORMULARIO_VISIBLE**: ahora está en **false** porque el formulario todavía no está conectado. Cámbialo a **true** cuando el destino esté configurado; así vuelven a aparecer el formulario y el enlace debajo del calendario de **/agenda**.
3. Hago una prueba con datos ficticios y reviso que aparezca una fila en la pestaña correcta y que llegue un correo a marianm@bellarulox.com.
4. Solo publico los cambios cuando Marian diga **ejecuta**.

## Cómo se asocian las respuestas de /gracias

El script busca el correo de la persona en este orden:

1. El parámetro **correo** o **email** de la dirección de la página, por ejemplo **https://bellarulox.com/gracias/?correo=persona@example.com**. También puede incluir **nombre**.
2. Si la persona llenó el formulario de **/agenda** en la misma pestaña, el correo que escribió allí.
3. Si no hay correo, la columna queda vacía.

Si hay correo, el script busca en la pestaña **Agenda** el nombre correspondiente. El calendario de Google inserto en **/agenda** no envía el correo a **/gracias** por sí solo.

## Si cambias el código del script

Abre **Implementar**, luego **Administrar implementaciones**. Edita la implementación de la aplicación web, elige **Nueva versión** y guarda. Así se mantiene la misma URL **/exec**.

## Cómo se envían los datos

Los formularios envían los datos como formulario codificado (**application/x-www-form-urlencoded**), con **mode: 'no-cors'**. El script también acepta JSON.

Con **no-cors**, el navegador no puede leer la respuesta JSON del script. La página muestra el mensaje de error si falla la conexión o si los datos no pasan la validación del formulario. Si el envío no da un error de red, muestra el mensaje de éxito. Por eso, al hacer la primera prueba, revisa la hoja y el correo.

Mientras **AGENDA_FORM_ENDPOINT** esté vacío, ninguno de los dos formularios envía datos.

## Limpieza automática de datos antiguos

La política de **/privacidad** dice que los datos se guardan 1 año y después se borran automáticamente de Google Sheets.

En el script, **LIMPIEZA_AUTOMATICA** está en **true**.

Después de implementar la aplicación web:

1. Vuelve al editor de Apps Script.
2. En la lista de funciones de la parte superior, elige **configurarLimpiezaDiaria**.
3. Toca **Ejecutar** y acepta los permisos si Google los pide, incluido el de programar tareas automáticas.
4. En **Activadores**, comprueba que existe un activador diario para **borrarDatosAntiguos**.

El activador se ejecuta cada día alrededor de las 3:00 a. m., hora de Ecuador, y borra las filas con más de 1 año de **Agenda**, **Preparación** y **Contacto**.

Si Marian no ejecuta la función de configuración, el primer envío válido de un formulario crea el mismo activador automáticamente. Volver a ejecutar **configurarLimpiezaDiaria** no crea activadores duplicados.

Después de cada limpieza que borre filas, el script envía un correo a marianm@bellarulox.com con la cantidad de filas borradas en cada pestaña, las fechas de los registros y un resumen. Si no se borra nada, no envía ese correo. La limpieza borra filas de Google Sheets; no borra los correos recibidos ni las citas de Google Calendar.

Para desactivar la limpieza, cambia **LIMPIEZA_AUTOMATICA** a **false**, publica una nueva versión del script y elimina el activador en **Activadores**. Si la desactivas, actualiza también **/privacidad**.

El formulario de **/agenda** también guarda en la columna **¿Qué te interesa?** el servicio elegido, incluida la opción **Web para mi negocio**. Si la pestaña **Agenda** ya existía, el script agrega esa columna al final.
