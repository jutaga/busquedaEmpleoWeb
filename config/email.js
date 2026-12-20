import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config({ path: "variables.env", quiet: true });

// Conexión SMTP. En desarrollo es Mailtrap Sandbox: los correos se ven en
// la bandeja de Mailtrap y no le llegan a nadie de verdad.
export const transport = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Envía un correo. Ejemplo:
//   await enviarEmail({
//     para: "persona@correo.com",
//     asunto: "Restablece tu contraseña",
//     texto: "Abre este enlace…",
//     html: "<p>Abre <a href='…'>este enlace</a>…</p>",
//   });
// Si falla, lanza el error: en un controller async, Express 5 lo pasa a manejarErrores.
export const enviarEmail = ({ para, asunto, texto, html }) =>
  transport.sendMail({
    from: process.env.EMAIL_FROM,
    to: para,
    subject: asunto,
    text: texto,
    html,
  });
