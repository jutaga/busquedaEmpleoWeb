// ¿La vacante la publicó quien tiene la sesión? La API manda vacante.autor y usuario.id como texto.
// Solo decide qué botones se muestran: quien de verdad lo hace cumplir es la API (403).
export const esAutor = (usuario, vacante) =>
  Boolean(usuario?.id && vacante?.autor) && String(vacante.autor) === String(usuario.id);
