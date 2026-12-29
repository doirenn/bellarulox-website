# Conectar los formularios de /agenda y /contacto

Estado: vista previa local. Todavía no hay ninguna hoja, script ni cuenta creada.
El destino está vacío en `src/data/site.ts`:

```ts
export const AGENDA_FORM_ENDPOINT = ''; // POR CONECTAR
```

Mientras esté vacío, la web simula el envío: en /agenda aparece el calendario y en /contacto sale un aviso de vista previa.

## Método recomendado: Google Apps Script + Google Sheets (sin costo)

Una sola aplicación web recibe los dos formularios:

- /agenda: guarda una fila en la pestaña **Agenda** y envía un correo a marianm@bellarulox.com.
- /contacto: guarda una fila en la pestaña **Contacto** y envía un correo a marianm@bellarulox.com.
- En los dos correos, «Responder» va directo al correo de la persona.

### Pasos (los hace Marian desde su cuenta de Google, cuando lo apruebe)

1. En Google Drive, crear una hoja de cálculo nueva, por ejemplo «Formularios bellarulox.com».
2. En esa hoja, abrir **Extensiones → Apps Script**.
3. Borrar el contenido de `Código.gs`, pegar todo el contenido de `docs/apps-script-agenda.gs` y guardar.
4. Pulsar **Implementar → Nueva implementación → Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
5. Aceptar los permisos que pide Google (escribir en la hoja y enviar correos desde tu cuenta).
6. Copiar la **URL de la aplicación web** (termina en `/exec`).
7. Pegar esa URL en `AGENDA_FORM_ENDPOINT` de `src/data/site.ts` y volver a publicar el sitio.
8. Hacer una prueba con datos ficticios desde /agenda y desde /contacto, y revisar la hoja y el correo.

Si más adelante se cambia el código, hay que crear una **nueva versión** en «Administrar implementaciones» para que la URL use el cambio.

## Nota técnica sobre CORS

Las aplicaciones web de Apps Script no responden a la verificación previa (preflight) de CORS.
Por eso la web envía los datos como texto (`Content-Type: text/plain`) con `mode: 'no-cors'`.
Así el navegador no bloquea el envío, pero la respuesta es opaca: la web sabe si hubo un fallo de red,
pero no puede leer si Apps Script guardó bien la fila. Si Google devuelve un error interno, la persona
igual verá el calendario. La hoja y el correo son la comprobación real.

## Alternativa

Formspree (plan sin costo, con límite mensual de envíos): crea un formulario, da una URL de destino
y reenvía cada envío por correo. Se puede conectar a Google Sheets con una integración.
No se creó ninguna cuenta.

## Privacidad

La política de /privacidad ya dice que los datos se guardan 1 año. Conviene borrar de la hoja
las filas con más de 1 año, o revisarlo cada cierto tiempo.
