import "./config/db.js";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import cookieParser from "cookie-parser";
import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import router from "./routes/index.js";
import { rutaNoEncontrada, manejarErrores } from "./middleware/errores.js";
import passport from "./config/passport.js";

dotenv.config({ path: "variables.env", quiet: true });

const app = express();

// El frontend (React) manda y recibe JSON
app.use(express.json({ limit: "200kb" }));

app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    name: process.env.SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      clientPromise: mongoose.connection
        .asPromise()
        .then((conexion) => conexion.getClient()),
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 día (en milisegundos)
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production", // en producción solo por HTTPS
    },
  }),
);
app.use(passport.initialize());
app.use(passport.session());

// API
app.use("/api", router);
app.use("/api", rutaNoEncontrada);

// En producción, Express también sirve el frontend compilado (web/dist).
// En desarrollo no existe esa carpeta: el frontend lo sirve Vite.
const carpetaWeb = path.join(import.meta.dirname, "web", "dist");
if (fs.existsSync(carpetaWeb)) {
  app.use(express.static(carpetaWeb));
  // Cualquier otra ruta la resuelve React Router
  app.get("/{*ruta}", (req, res) => {
    res.sendFile(path.join(carpetaWeb, "index.html"));
  });
}

app.use(manejarErrores);

const puerto = process.env.PUERTO || 5000;

app.listen(puerto, () => {
  console.log(`API de devJobs corriendo en http://localhost:${puerto}/api`);
});
