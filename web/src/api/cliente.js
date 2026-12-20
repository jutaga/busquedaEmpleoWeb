// Error de la API con el código HTTP y el cuerpo de la respuesta.
// Si el backend manda { mensaje, errores } (o { error }), el texto queda en error.message
// y los errores por campo en error.errores.
export class ErrorApi extends Error {
  constructor(status, datos) {
    super(datos?.mensaje || datos?.error || `Error ${status}`);
    this.name = "ErrorApi";
    this.status = status;
    this.errores = datos?.errores ?? {};
  }
}

// fetch a /api que siempre devuelve JSON o lanza un ErrorApi.
// datos puede ser un objeto (se manda como JSON) o un FormData (archivos: el navegador pone el Content-Type).
// En desarrollo Vite reenvía /api al backend (ver vite.config.js).
export const pedir = async (ruta, { metodo = "GET", datos } = {}) => {
  const esFormulario = datos instanceof FormData;
  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: datos && !esFormulario ? { "Content-Type": "application/json" } : undefined,
      body: esFormulario ? datos : datos ? JSON.stringify(datos) : undefined,
      credentials: "same-origin", // manda la cookie de sesión
    });
  } catch {
    throw new ErrorApi(0, { mensaje: "No se pudo conectar con el servidor." });
  }

  const cuerpo = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, cuerpo);
  }
  return cuerpo;
};
