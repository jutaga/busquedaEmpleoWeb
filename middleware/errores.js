// Rutas de /api que no existen
export const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
};

// Errores de conexión con MongoDB: no encontró el servidor, se cortó la red,
// o la consulta esperó demasiado a que Mongoose se conectara ("buffering timed out")
const ERRORES_CONEXION = new Set([
  "MongooseServerSelectionError",
  "MongoServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoNotConnectedError",
]);
const esBaseDeDatosNoDisponible = (err) =>
  ERRORES_CONEXION.has(err.name) || /buffering timed out/.test(err.message ?? "");

// Manejador de errores: Express 5 manda aquí los errores de los controllers
// async (no hace falta try/catch). Siempre responde JSON.
// Lleva 4 parámetros: así Express sabe que es un manejador de errores.
export const manejarErrores = (err, req, res, _next) => {
  // Validaciones del modelo (required, etc.) → 400 con el error de cada campo
  if (err.name === "ValidationError") {
    const errores = Object.fromEntries(
      Object.entries(err.errors).map(([campo, error]) => [campo, error.message]),
    );
    return res.status(400).json({ mensaje: "Revisa los datos enviados", errores });
  }

  // Un dato con el tipo equivocado (por ejemplo, un objeto { "$ne": null } donde va un texto).
  // Con sanitizeFilter activo, así terminan los intentos de inyección en las consultas.
  if (err.name === "CastError") {
    return res.status(400).json({ mensaje: "Alguno de los datos enviados no tiene el formato correcto" });
  }

  // Dato repetido en un campo único (por ejemplo, un correo ya registrado) → 409
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue ?? {})[0];
    return res.status(409).json({
      mensaje: `Ya existe un registro con ese ${campo ?? "dato"}`,
      errores: campo ? { [campo]: "Ya está registrado" } : {},
    });
  }

  // La base de datos no responde (Atlas caído, sin internet, IP no permitida…) → 503.
  // Es temporal: el cliente puede reintentar en un momento.
  if (esBaseDeDatosNoDisponible(err)) {
    console.error("Base de datos no disponible:", err.message);
    return res.status(503).json({ mensaje: "El servicio no está disponible en este momento. Intenta de nuevo en unos minutos." });
  }

  // JSON mal formado o demasiado grande en el cuerpo de la petición
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ mensaje: "El cuerpo de la petición no es un JSON válido" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ mensaje: "La petición es demasiado grande" });
  }
  // Archivos subidos con multer (la hoja de vida al postularse)
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        mensaje: "El archivo es demasiado grande",
        errores: { [err.field ?? "cv"]: "El archivo pesa más de 2 MB" },
      });
    }
    // Otro campo de archivo, demasiados archivos, etc.
    return res.status(400).json({ mensaje: "No se pudo recibir el archivo" });
  }

  console.error(err);
  res.status(500).json({ mensaje: "Error interno del servidor" });
};
