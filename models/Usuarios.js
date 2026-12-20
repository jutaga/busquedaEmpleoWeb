import mongoose from "mongoose";
import bcrypt from "bcrypt";

const UsuariosSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: "El nombre es obligatorio",
      trim: true
    },
    email: {
      type: String,
      required: "El email es obligatorio",
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: "La contraseña es obligatoria",
      select: false,
      minlength: [8, "La contraseña debe tener al menos 8 caracteres"],
      validate: {
        validator: function (value) {
          return /^(?=.*[A-Z])(?=.*\d).*$/.test(value);
        },
        message:
          "La contraseña debe contener al menos una letra mayúscula y un número",
      },
    },
    autenticacion: {
      type: Boolean,
      default: false,
    },
    token: {
      type: String,
      select: false,
      default: null,
    },
    expira: {
      type: Date,
    },
  },
  { timestamps: true },
);

UsuariosSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

UsuariosSchema.methods.compararPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("Usuarios", UsuariosSchema);
