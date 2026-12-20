import { validationResult } from "express-validator";

// Último paso de cada validador: si algún campo falló responde 400
// con { mensaje, errores: { campo: "mensaje" } }; si no, sigue al controller
export const revisarValidacion = (req, res, next) => {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) return next();

  const errores = Object.fromEntries(
    Object.entries(resultado.mapped()).map(([campo, error]) => [
      campo,
      error.msg,
    ]),
  );
  res.status(400).json({ mensaje: "Revisa los datos enviados", errores });
};
