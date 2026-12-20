import Usuarios from "../models/Usuarios.js";

export const crearCuenta = async (req, res) => {
  const { nombre, email, password } = req.body;

  const usuario = new Usuarios({ nombre, email, password });
  await usuario.save();
  return res.status(201).json({ mensaje: "Cuenta creada correctamente" });
};

export const editarPerfil = async (req, res) => {
  const { nombre, email, password, passwordActual } = req.body;
  const usuario = await Usuarios.findById(req.user._id).select("+password");
  if (!usuario) {
    return res.status(404).json({ mensaje: "Usuario no encontrado" });
  }

  if (password) {
    if (!(await usuario.compararPassword(passwordActual))) {
      return res.status(400).json({
        mensaje: "Revisa los datos enviados",
        errores: { passwordActual: "La contraseña actual no es correcta" },
      });
    }
    usuario.password = password;
  }
  usuario.nombre = nombre ?? usuario.nombre;
  usuario.email = email ?? usuario.email;

  await usuario.save();
  return res.status(200).json({
    mensaje: "Perfil actualizado correctamente",
    usuario: { nombre: usuario.nombre, email: usuario.email, id: usuario._id },
  });
};

