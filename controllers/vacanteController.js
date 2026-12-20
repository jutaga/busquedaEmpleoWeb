import Vacante from "../models/Vacantes.js";
import { sanitizarHtml } from "../helpers/sanitizarHtml.js";
import { borrarCV } from "../helpers/borrarCV.js";
import path from "node:path";
import { matchedData } from 'express-validator';
import mongoose from 'mongoose';

export const agregarVacante = async (req, res) => {
  const { titulo, empresa, ubicacion, salario, contrato, descripcion, skills } =
    req.body;

  const nuevaVacante = new Vacante({
    titulo,
    empresa,
    ubicacion,
    salario,
    contrato,
    descripcion: sanitizarHtml(descripcion),
    skills: skills ? skills.split(",").map((skill) => skill.trim()) : [],
    autor: req.user._id,
  });
  await nuevaVacante.save();

  res.status(201).json({
    mensaje: "Vacante agregada correctamente",
    vacante: nuevaVacante,
  });
};

export const mostrarVacante = async (req, res) => {
  const vacante = await Vacante.findOne({ url: req.params.url })
    .select("-candidatos")
    .lean();
  if (!vacante)
    return res.status(404).json({ mensaje: "La vacante no existe" });
  res.status(200).json(vacante);
};

export const editarVacante = async (req, res) => {
  const { titulo, empresa, ubicacion, salario, contrato, descripcion, skills } =
    req.body;

  const vacante = await Vacante.findOne({ url: req.params.url });
  if (!vacante)
    return res.status(404).json({ mensaje: "La vacante no existe" });
  if (!vacante.autor?.equals(req.user._id)) {
    return res
      .status(403)
      .json({ mensaje: "Solo quien publicó la vacante puede editarla" });
  }

  vacante.titulo = titulo;
  vacante.empresa = empresa;
  vacante.ubicacion = ubicacion;
  vacante.salario = salario;
  vacante.contrato = contrato;
  vacante.descripcion = sanitizarHtml(descripcion);
  vacante.skills = skills ? skills.split(",").map((skill) => skill.trim()) : [];

  await vacante.save();

  res.status(200).json({
    mensaje: "Vacante actualizada correctamente",
    vacante,
  });
};

export const postularse = async (req, res) => {
  const vacante = await Vacante.findOne({ url: req.params.url });
  if (!vacante) {
    await borrarCV(req.file);
    return res.status(404).json({ mensaje: "La vacante no existe" });
  }
  vacante.candidatos.push({
    nombre: req.body.nombre,
    email: req.body.email,
    cv: req.file.filename,
  });
  await vacante.save();
  res.status(201).json({ mensaje: "Postulación enviada correctamente" });
};


export const descargarCV = async (req, res) => {
  const { url, candidatoId } = req.params;
  const vacante = await Vacante.findOne({ url, autor: req.user._id }).select("candidatos").lean();
  const candidato = vacante?.candidatos.find((c) => String(c._id) === candidatoId);
  if (!candidato) {
    return res.status(404).json({ mensaje: "Hoja de vida no encontrada" });
  }
  // El nombre del archivo sale de la base, no de la URL: nadie puede pedir otros archivos del servidor
  res.download(path.resolve("uploads/cv", candidato.cv), `CV ${candidato.nombre}.pdf`);
};

export const buscarVacantes = async (req, res) => {
  const { termino } = matchedData(req);
  const vacantes = await Vacante.find(
    { $text: mongoose.trusted({ $search: termino }) },
    { score: { $meta: "textScore" } },
  )
    .select("-candidatos")
    .sort({ score: { $meta: "textScore" } })
    .lean();
  res.status(200).json(vacantes);
};
