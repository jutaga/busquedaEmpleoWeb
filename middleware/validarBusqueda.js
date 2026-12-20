import { query } from "express-validator";
import { revisarValidacion } from "./revisarValidacion.js";

export const validarBusqueda = [
  query("termino")
    .isString()
    .withMessage("Escribe qué quieres buscar")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Escribe qué quieres buscar")
    .isLength({ max: 100 })
    .withMessage("La búsqueda puede tener hasta 100 caracteres"),
  revisarValidacion,
];
