import { randomBytes, createHash } from "node:crypto";

// Token para restablecer la contraseña.
//
// generarToken(minutos) devuelve:
//  - token: va en el enlace del correo (64 caracteres hex, imposible de adivinar)
//  - tokenHash: lo que se guarda en la base (usuario.token)
//  - expira: fecha límite (usuario.expira)
//
// En la base se guarda el hash y no el token: si alguien llegara a leer la
// base, no podría usar esos valores para cambiar contraseñas ajenas.
export const generarToken = (minutos = 60) => {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    tokenHash: hashearToken(token),
    expira: new Date(Date.now() + minutos * 60 * 1000),
  };
};

// Para comprobar el token que llega en la URL: se hashea igual y se busca.
//   Usuarios.findOne({ token: hashearToken(req.params.token), expira: { $gt: Date.now() } })
export const hashearToken = (token) =>
  createHash("sha256").update(String(token)).digest("hex");
