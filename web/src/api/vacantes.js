import { pedir } from "./cliente.js";

// El backend espera los skills como texto separado por comas: "React,Node.js".
// El formulario trabaja con un arreglo; la conversión se hace solo aquí.
const aCuerpo = (datos) => ({ ...datos, skills: datos.skills.join(",") });

// GET /api/vacantes
// → 200 [{ _id, titulo, empresa, ubicacion, salario, contrato, descripcion, skills, url, ... }]
export const obtenerVacantes = () => pedir("/vacantes");

// GET /api/vacantes/buscar?termino=react
// → 200 [ ...vacantes, ordenadas de la más a la menos relevante ]
// → 400 { mensaje, errores: { termino } }  (vacío o demasiado largo)
// Busca palabras completas en título, skills, empresa, ubicación y descripción
export const buscarVacantes = (termino) =>
  pedir(`/vacantes/buscar?termino=${encodeURIComponent(termino)}`);

// GET /api/vacantes/:url
// → 200 { _id, titulo, empresa, ubicacion, salario, contrato, descripcion, skills, url, ... }
// → 404 { mensaje }
export const obtenerVacante = (url) => pedir(`/vacantes/${encodeURIComponent(url)}`);

// POST /api/vacantes
// → 201 { mensaje, vacante: { ...la vacante guardada, url } }
// → 400 { mensaje, errores: { campo: "mensaje" } }
export const crearVacante = (datos) =>
  pedir("/vacantes", { metodo: "POST", datos: aCuerpo(datos) });

// PUT /api/vacantes/:url
// → 200 { mensaje, vacante: { ...la vacante actualizada, url } }
// → 400 { mensaje, errores: { campo: "mensaje" } }
// → 404 { mensaje }
export const editarVacante = (url, datos) =>
  pedir(`/vacantes/${encodeURIComponent(url)}`, { metodo: "PUT", datos: aCuerpo(datos) });

// DELETE /api/vacantes/:url  (PENDIENTE en el backend: hoy responde 404 "Ruta no encontrada")
// → 200 { mensaje }
// → 404 { mensaje }
export const eliminarVacante = (url) =>
  pedir(`/vacantes/${encodeURIComponent(url)}`, { metodo: "DELETE" });

// GET /api/vacantes/mis-vacantes  (con sesión)
// → 200 [ ...las vacantes cuyo autor es quien tiene la sesión ]
// → 401 { mensaje } sin sesión
export const obtenerMisVacantes = () => pedir("/vacantes/mis-vacantes");
export const CLAVE_MIS_VACANTES = ["mis-vacantes"];

// POST /api/vacantes/:url/postular  (PENDIENTE en el backend · pública, sin sesión)
// multipart/form-data: nombre, email, cv (PDF)
// → 201 { mensaje }
// → 400 { mensaje, errores: { campo: "mensaje" } }
// → 404 { mensaje }  (la vacante ya no existe)
// → 413 { mensaje }  (archivo demasiado grande)
export const postularse = (url, { nombre, email, cv }) => {
  const datos = new FormData();
  datos.append("nombre", nombre.trim());
  datos.append("email", email.trim());
  datos.append("cv", cv);
  return pedir(`/vacantes/${url}/postular`, { metodo: "POST", datos });
};

// GET /api/vacantes/:url/candidatos  (con sesión, solo quien publicó)
// → 200 { _id, titulo, url, candidatos: [{ _id, nombre, email, cv }] }
// → 404 si no existe o no es de quien pregunta
export const obtenerCandidatos = (url) => pedir(`/vacantes/${url}/candidatos`);
export const claveCandidatos = (url) => ["candidatos", url];

// GET /api/vacantes/:url/candidatos/:candidatoId/cv → el PDF (Content-Disposition: attachment)
// Es un enlace normal: el navegador manda la cookie de sesión y descarga el archivo
export const urlHojaDeVida = (url, candidatoId) => `/api/vacantes/${url}/candidatos/${candidatoId}/cv`;
