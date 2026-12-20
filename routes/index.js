import express from "express";
import { mostrarTrabajos } from "../controllers/homeController.js";
import {
  agregarVacante,
  mostrarVacante,
  editarVacante,
  postularse,
  descargarCV,
  buscarVacantes,
} from "../controllers/vacanteController.js";
import {
  crearCuenta,
  editarPerfil,
} from "../controllers/usuariosController.js";
import {
  candidatosVacante,
  eliminarVacante,
  misVacantes,
} from "../controllers/adminController.js";
import {
  autenticarUsuario,
  cerrarSesion,
  nuevaPassword,
  reestablecerPassword,
  sesionActual,
} from "../controllers/authController.js";
import {
  validarCuenta,
  validarOlvidePassword,
  validarPerfil,
  validarPassword,
} from "../middleware/validarCuenta.js";
import { validarInicioSesion } from "../middleware/validarInicioSesion.js";
import { estaAutenticado } from "../middleware/estaAutenticado.js";
import { subirCV } from "../middleware/subirCV.js";
import { validarPostulacion } from "../middleware/validarPostulacion.js";
import { validarBusqueda } from "../middleware/validarBusqueda.js";

// Todas estas rutas cuelgan de /api (ver index.js)
const router = express.Router();

// Públicas
router.get("/vacantes", mostrarTrabajos);
router.get("/vacantes/buscar", validarBusqueda, buscarVacantes);
router.get("/vacantes/mis-vacantes", estaAutenticado, misVacantes);
router.get("/vacantes/:url", mostrarVacante);
router.post("/vacantes/:url/postular", subirCV, validarPostulacion, postularse);
router.post("/olvide-password", validarOlvidePassword, reestablecerPassword);
router.put("/restablecer-password/:token", validarPassword, nuevaPassword);

// Con sesión
router.post("/vacantes", estaAutenticado, agregarVacante);
router.put("/vacantes/:url", estaAutenticado, editarVacante);
router.delete("/vacantes/:url", estaAutenticado, eliminarVacante);
router.get("/vacantes/:url/candidatos", estaAutenticado, candidatosVacante);
router.get(
  "/vacantes/:url/candidatos/:candidatoId/cv",
  estaAutenticado,
  descargarCV,
);
router.put("/editar-perfil", estaAutenticado, validarPerfil, editarPerfil);

router.post("/crear-cuenta", validarCuenta, crearCuenta);
router.post("/iniciar-sesion", validarInicioSesion, autenticarUsuario);
router.get("/sesion", sesionActual);
router.post("/cerrar-sesion", cerrarSesion);

export default router;
