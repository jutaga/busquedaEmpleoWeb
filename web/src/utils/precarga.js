// Las páginas con formulario cargan el editor (Tiptap), que es pesado.
// Se importan aquí para que el router y los enlaces compartan la misma carga:
// al pasar el mouse por "Publicar vacante" o "Editar vacante" ya empieza a descargarse.
export const cargarNuevaVacante = () => import("../pages/NuevaVacante.jsx");
export const cargarEditarVacante = () => import("../pages/EditarVacante.jsx");
