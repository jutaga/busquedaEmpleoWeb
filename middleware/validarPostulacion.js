import { body, validationResult } from "express-validator";
import { revisarValidacion } from "./revisarValidacion.js";
import { borrarCV } from "../helpers/borrarCV.js";

export const validarPostulacion = [
  body("nombre")
    .isString()
    .withMessage("Escribe tu nombre")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Escribe tu nombre")
    .isLength({ max: 80 })
    .withMessage("El nombre es demasiado largo"),
  body("email")
    .isString()
    .withMessage("El correo no es válido")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("cv").custom((_, { req }) => {
    if (req.cvNoEsPdf) throw new Error("El archivo tiene que ser un PDF");
    if (!req.file) throw new Error("Adjunta tu hoja de vida en PDF");
    return true;
  }),
  (req, res, next) => {
    if (!validationResult(req).isEmpty()) borrarCV(req.file);
    next();
  },
  revisarValidacion,
];
