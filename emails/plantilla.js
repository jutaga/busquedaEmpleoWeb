// Estructura común de los correos de devJobs.
//
// Los correos no se ven como una página web: Gmail, Outlook y compañía
// ignoran <style>, flexbox, variables CSS y fuentes externas. Por eso aquí
// todo va con tablas y estilos en línea, y la fuente es Arial/Helvetica.

// Mismos colores que el front (web/src/styles/app.css)
export const colores = {
  fondo: "#f2f5f9",
  tarjeta: "#ffffff",
  tinta: "#13233a",
  tintaSuave: "#4b5a70",
  linea: "#dbe1e9",
  enlace: "#1f4fbf",
  marcador: "#ffe34d",
};

const fuente = "Arial, Helvetica, sans-serif";

// Lo que escribe el usuario (su nombre, por ejemplo) se escapa antes de
// meterlo en el HTML, para que nadie pueda inyectar etiquetas en el correo.
export const escapar = (texto = "") =>
  String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

// Botón que también se ve como botón en Outlook (una celda con fondo).
export const boton = (texto, enlace) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td bgcolor="${colores.tinta}" style="border-radius:6px;">
        <a href="${enlace}" target="_blank"
           style="display:inline-block;padding:14px 22px;font-family:${fuente};font-size:16px;font-weight:bold;line-height:20px;color:#ffffff;text-decoration:none;border-radius:6px;">
          ${texto}
        </a>
      </td>
    </tr>
  </table>`;

// Un párrafo con el estilo del cuerpo del correo.
export const parrafo = (html, { suave = false, chico = false } = {}) => `
  <p style="margin:0 0 16px;font-family:${fuente};font-size:${chico ? 14 : 16}px;line-height:${chico ? 21 : 25}px;color:${suave ? colores.tintaSuave : colores.tinta};">
    ${html}
  </p>`;

// plantilla({ titulo, resumen, contenido })
//  - titulo: va en <title> y como encabezado del correo
//  - resumen: el texto gris que muestra la bandeja junto al asunto
//  - contenido: el HTML del cuerpo (usa parrafo() y boton())
export const plantilla = ({ titulo, resumen, contenido }) => `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${titulo}</title>
</head>
<body style="margin:0;padding:0;background-color:${colores.fondo};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${resumen}&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colores.fondo}">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">

          <tr>
            <td style="padding:0 4px 20px;font-family:${fuente};font-size:24px;font-weight:bold;letter-spacing:-0.5px;color:${colores.tinta};">
              dev<span style="background-color:${colores.marcador};padding:0 6px;border-radius:9px 3px 10px 4px;">Jobs</span>
            </td>
          </tr>

          <tr>
            <td bgcolor="${colores.tarjeta}" style="padding:32px 28px 16px;border:1px solid ${colores.linea};border-top:4px solid ${colores.tinta};border-radius:4px;">
              <h1 style="margin:0 0 20px;font-family:${fuente};font-size:26px;line-height:32px;font-weight:bold;color:${colores.tinta};">
                ${titulo}
              </h1>
              ${contenido}
            </td>
          </tr>

          <tr>
            <td style="padding:20px 4px 0;font-family:${fuente};font-size:13px;line-height:20px;color:${colores.tintaSuave};">
              devJobs. Bolsa de trabajo para desarrolladores web.<br>
              Te escribimos porque alguien usó este correo en devJobs.
            </td>
          </tr>

        </table>
        <!--[if mso]></td></tr></table><![endif]-->

      </td>
    </tr>
  </table>
</body>
</html>`;
