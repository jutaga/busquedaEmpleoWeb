import Vacante from "../models/Vacantes.js";

export const mostrarTrabajos = async (req, res) => {
  const vacantes = await Vacante.find().select("-candidatos").lean();

  res.status(200).json(vacantes);
};
