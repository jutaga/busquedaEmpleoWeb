import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import Usuarios from "../models/Usuarios.js";

passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const usuario = await Usuarios.findOne({ email }).select("+password");
        if (!usuario || !(await usuario.compararPassword(password))) {
          return done(null, false, {
            mensaje: "Correo o contraseña incorrectos",
          });
        }
        return done(null, usuario);
      } catch (error) {
        return done(error);
      }
    },
  ),
);

// Qué se guarda en la sesión (solo el id) y cómo se recupera en cada petición (req.user)
passport.serializeUser((usuario, done) => done(null, usuario._id.toString()));
passport.deserializeUser(async (id, done) => {
  try {
    done(null, await Usuarios.findById(id).lean());
  } catch (error) {
    done(error);
  }
});

export default passport;
