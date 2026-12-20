import { plantilla, parrafo, boton, escapar, colores } from "./plantilla.js";

// Correo para restablecer la contraseña.
//
// Uso en tu controller:
//   import { correoRestablecerPassword } from "../emails/restablecerPassword.js";
//   import { enviarEmail } from "../config/email.js";
//
//   const enlace = `${process.env.FRONT_URL}/restablecer-password/${token}`;
//   await enviarEmail({
//     para: usuario.email,
//     ...correoRestablecerPassword({ nombre: usuario.nombre, enlace, minutos: 60 }),
//   });
//
// Devuelve { asunto, texto, html }: el texto plano es para los programas de
// correo que no muestran HTML (y ayuda a que no caiga en spam).
export const correoRestablecerPassword = ({ nombre, enlace, minutos = 60 }) => {
  const duracion = minutos % 60 === 0
    ? `${minutos / 60} ${minutos === 60 ? "hora" : "horas"}`
    : `${minutos} minutos`;
  const primerNombre = String(nombre ?? "").trim().split(/\s+/)[0];
  const saludo = primerNombre ? `Hola, ${primerNombre}:` : "Hola:";
  const enlaceSeguro = escapar(enlace);

  const asunto = "Restablece tu contraseña de devJobs";

  const texto = [
    saludo,
    "",
    "Pediste cambiar la contraseña de tu cuenta en devJobs. Abre este enlace para elegir una nueva:",
    enlace,
    "",
    `El enlace sirve durante ${duracion} y solo se puede usar una vez.`,
    "",
    "Si no fuiste tú, ignora este correo: tu contraseña sigue siendo la misma.",
    "",
    "devJobs",
  ].join("\n");

  const html = plantilla({
    titulo: "Restablece tu contraseña",
    resumen: `Elige una nueva contraseña. El enlace sirve durante ${duracion}.`,
    contenido: `
      ${parrafo(escapar(saludo))}
      ${parrafo("Pediste cambiar la contraseña de tu cuenta en devJobs. Con este botón eliges una nueva:")}

      <div style="padding:8px 0 24px;">
        ${boton("Elegir una nueva contraseña", enlaceSeguro)}
      </div>

      ${parrafo(`El enlace sirve durante <strong>${duracion}</strong> y solo se puede usar una vez.`)}
      ${parrafo("Si no fuiste tú, ignora este correo: tu contraseña sigue siendo la misma y nadie puede cambiarla sin este enlace.", { suave: true })}

      <div style="margin:24px 0 16px;border-top:1px solid ${colores.linea};font-size:0;line-height:0;">&nbsp;</div>

      ${parrafo(
        `¿El botón no funciona? Copia y pega esta dirección en tu navegador:<br>
         <a href="${enlaceSeguro}" target="_blank" style="color:${colores.enlace};word-break:break-all;">${enlaceSeguro}</a>`,
        { suave: true, chico: true },
      )}
    `,
  });

  return { asunto, texto, html };
};
