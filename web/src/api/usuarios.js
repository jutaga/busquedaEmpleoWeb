import { pedir } from "./cliente.js";

// POST /api/crear-cuenta  { nombre, email, password }
// → 201 { mensaje }
// → 400 { mensaje, errores: { campo: "mensaje" } }
// → 409 { mensaje, errores: { email } }  (correo ya registrado)
export const crearCuenta = ({ nombre, email, password }) =>
  pedir("/crear-cuenta", { metodo: "POST", datos: { nombre, email, password } });

// POST /api/iniciar-sesion  { email, password }
// → 200 { mensaje, usuario: { nombre, email, id } }  + cookie de sesión
// → 400 { mensaje, errores }  /  401 { mensaje }  (correo o contraseña incorrectos)
export const iniciarSesion = ({ email, password }) =>
  pedir("/iniciar-sesion", { metodo: "POST", datos: { email, password } });

// GET /api/sesion
// → 200 { usuario: { nombre, email, id } }  /  401 si no hay sesión
export const obtenerSesion = () => pedir("/sesion");

// POST /api/cerrar-sesion → 200 { mensaje }
export const cerrarSesion = () => pedir("/cerrar-sesion", { metodo: "POST" });

// PUT /api/editar-perfil  { nombre?, email?, password?, passwordActual? }  (con sesión)
// → 200 { mensaje, usuario: { nombre, email, id } }
// → 400 { mensaje, errores }  (passwordActual incorrecta va en errores.passwordActual)
// → 409 { mensaje, errores: { email } }  (correo de otra cuenta)
export const editarPerfil = (datos) => pedir("/editar-perfil", { metodo: "PUT", datos });

// POST /api/olvide-password  { email }
// → 200 { mensaje }  (responde igual exista o no la cuenta, para no revelar correos)
export const olvidePassword = (email) =>
  pedir("/olvide-password", { metodo: "POST", datos: { email } });

// PUT /api/restablecer-password/:token  { password }   ← pendiente en el backend
// → 200 { mensaje }
// → 400 { mensaje, errores: { password } }  (la contraseña no cumple las reglas)
// → 400 { mensaje }  sin errores  (el enlace no es válido o ya venció)
export const restablecerPassword = (token, password) =>
  pedir(`/restablecer-password/${encodeURIComponent(token)}`, {
    metodo: "PUT",
    datos: { password },
  });
