import Vacante from "../models/Vacantes.js";

export const misVacantes = async (req, res) => {
  const vacantes = await Vacante.find({ autor: req.user._id }).lean();
  res.status(200).json(vacantes);
};

export const eliminarVacante = async (req, res) => {
  const { url } = req.params;
  const vacante = await Vacante.findOneAndDelete({ url, autor: req.user._id });
  if (!vacante) {
    return res.status(404).json({ mensaje: "Vacante no encontrada" });
  }
  res.status(200).json({ mensaje: "Vacante eliminada correctamente" });
};

export const candidatosVacante = async (req, res) => {
  const { url } = req.params;
  const vacante = await Vacante.findOne({ url, autor: req.user._id })
    .select("titulo url candidatos")
    .lean();
  if (!vacante) {
    return res.status(404).json({ mensaje: "Vacante no encontrada" });
  }
  res.status(200).json(vacante);
};
