import passport from "passport";
import Usuarios from "../models/Usuarios.js";
import { generarToken, hashearToken } from "../helpers/generarToken.js";
import { enviarEmail } from "../config/email.js";
import { correoRestablecerPassword } from "../emails/restablecerPassword.js";
import mongoose from 'mongoose';

export const autenticarUsuario = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ mensaje: info.mensaje });
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.status(200).json({
        mensaje: "Inicio de sesión exitoso",
        usuario: { nombre: user.nombre, email: user.email, id: user._id },
      });
    });
  })(req, res, next);
};

// GET /api/sesion → Verificar usuario
export const sesionActual = (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ mensaje: "No has iniciado sesión" });
  }
  res.status(200).json({
    usuario: {
      nombre: req.user.nombre,
      email: req.user.email,
      id: req.user._id,
    },
  });
};

// POST /api/cerrar-sesion
export const cerrarSesion = (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    res.status(200).json({ mensaje: "Sesión cerrada" });
  });
};

// POST /olvide-password
export const reestablecerPassword = async (req, res) => {
  const { email } = req.body;
  const usuario = await Usuarios.findOne({ email });
  if (usuario) {
    const { token, tokenHash, expira } = generarToken(60);
    usuario.token = tokenHash;
    usuario.expira = expira;
    await usuario.save();

    const enlace = `${process.env.FRONT_URL}/restablecer-password/${token}`;
    await enviarEmail({
      para: usuario.email,
      ...(await correoRestablecerPassword({
        nombre: usuario.nombre,
        enlace,
        minutos: 60,
      })),
    });
  }
  res
    .status(200)
    .json({ mensaje: "Si el correo está registrado, te enviamos un enlace" });
};

export const nuevaPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const usuario = await Usuarios.findOne({
    token: hashearToken(token),
    expira:  mongoose.trusted({ $gt: Date.now() }),
  });
  if (!usuario) {
    return res.status(400).json({ mensaje: "Token inválido o expirado" });
  }
  usuario.password = password;
  usuario.token = null;
  usuario.expira = null;
  await usuario.save();
  res.status(200).json({ mensaje: "Contraseña actualizada correctamente" });
};
