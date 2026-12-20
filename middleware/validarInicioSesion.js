import { body } from "express-validator";
import { revisarValidacion } from "./revisarValidacion.js";

export const validarInicioSesion = [
  body("email")
    .isString()
    .withMessage("Escribe tu correo")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("password")
    .isString()
    .withMessage("Escribe tu contraseña")
    .bail()
    .notEmpty()
    .withMessage("Escribe tu contraseña"),
  revisarValidacion,
];
