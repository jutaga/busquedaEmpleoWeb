// El _id de MongoDB guarda la fecha de creación en sus primeros 8 caracteres
export const fechaDeId = (id) => new Date(parseInt(id.slice(0, 8), 16) * 1000);

const formato = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
const DIA = 86_400_000;

// "hoy", "ayer", "hace 3 días", "hace 2 meses"
export const tiempoRelativo = (id) => {
  const dias = Math.round((fechaDeId(id) - Date.now()) / DIA);
  if (dias > -1) return "hoy";
  if (dias > -30) return formato.format(dias, "day");
  return formato.format(Math.round(dias / 30), "month");
};
