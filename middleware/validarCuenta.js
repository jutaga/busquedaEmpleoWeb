import { body } from "express-validator";
import { revisarValidacion } from "./revisarValidacion.js";

export const validarCuenta = [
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
  body("password")
    .isString()
    .withMessage("Escribe una contraseña")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("La contraseña debe tener entre 8 y 72 caracteres")
    .matches(/[A-Z]/)
    .withMessage("La contraseña necesita al menos una mayúscula")
    .matches(/[0-9]/)
    .withMessage("La contraseña necesita al menos un número"),

  revisarValidacion,
];

export const validarPerfil = [
  body("nombre")
    .optional()
    .isString()
    .withMessage("Escribe tu nombre")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Escribe tu nombre")
    .isLength({ max: 80 })
    .withMessage("El nombre es demasiado largo"),
  body("email")
    .optional()
    .isString()
    .withMessage("El correo no es válido")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("password")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("La contraseña no es válida")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("La contraseña debe tener entre 8 y 72 caracteres")
    .matches(/[A-Z]/)
    .withMessage("La contraseña necesita al menos una mayúscula")
    .matches(/[0-9]/)
    .withMessage("La contraseña necesita al menos un número"),
  body("passwordActual")
    .if(body("password").notEmpty())
    .isString()
    .withMessage("Escribe tu contraseña actual")
    .bail()
    .notEmpty()
    .withMessage("Escribe tu contraseña actual"),
  revisarValidacion,
];

export const validarOlvidePassword = [
  body("email")
    .isString()
    .withMessage("El correo no es válido")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("El correo no es válido"),
  revisarValidacion,
];

export const validarPassword = [
  body("password")
    .isString()
    .withMessage("Escribe una contraseña")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("La contraseña debe tener entre 8 y 72 caracteres")
    .matches(/[A-Z]/)
    .withMessage("La contraseña necesita al menos una mayúscula")
    .matches(/[0-9]/)
    .withMessage("La contraseña necesita al menos un número"),
  revisarValidacion,
];
