// El salario va resaltado; si la empresa no lo publicó, se dice en gris.
// "No especificado" es el valor por defecto del modelo en el backend.
export const Salario = ({ valor }) =>
  valor && valor !== "No especificado" ? (
    <span className="marcado">{valor}</span>
  ) : (
    <span className="sin-salario">Salario no publicado</span>
  );
