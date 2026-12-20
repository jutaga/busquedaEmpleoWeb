// Atributos de accesibilidad de un campo: lo marca inválido y lo enlaza
// con su texto de ayuda y su mensaje de error (ver components/Campo.jsx)
export const ariaCampo = (id, { error, ayuda } = {}) => {
  const describe = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describe || undefined,
  };
};
