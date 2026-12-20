import mongoose from "mongoose";
import slug from "slug";
import shortid from "shortid";

const vacanteSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: "El nombre de la vacante es obligatorio",
    trim: true,
  },
  empresa: {
    type: String,
    trim: true,
  },
  ubicacion: {
    type: String,
    required: "La ubicación de la vacante es obligatoria",
    trim: true,
  },
  salario: {
    type: String,
    default: "No especificado",
    trim: true,
  },
  contrato: {
    type: String,
    trim: true,
  },
  descripcion: {
    type: String,
    trim: true,
  },
  url: {
    type: String,
    trim: true,
    lowercase: true,
  },
  skills: {
    type: [String],
  },
  candidatos: [
    {
      nombre: String,
      email: String,
      cv: String,
    },
  ],
  autor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Usuarios",
    required: "El autor de la vacante es obligatorio",
  },
});

vacanteSchema.index(
  {
    titulo: "text",
    skills: "text",
    empresa: "text",
    ubicacion: "text",
    descripcion: "text",
  },
  {
    name: "busqueda",
    default_language: "spanish",
    weights: {
      titulo: 10,
      skills: 8,
      empresa: 5,
      ubicacion: 3,
      descripcion: 1,
    },
  },
);

vacanteSchema.pre("save", function () {
  if (!this.url) {
    this.url = slug(this.titulo) + "-" + shortid.generate();
  }
});

export default mongoose.model("Vacante", vacanteSchema);
