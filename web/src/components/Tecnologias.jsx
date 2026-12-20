// Chips con las tecnologías de una vacante.
// "maximo" corta la lista (en el listado) y muestra cuántas faltan.
export const Tecnologias = ({ skills = [], maximo = Infinity }) => {
  const lista = skills.filter(Boolean);
  if (lista.length === 0) return null;

  const visibles = lista.slice(0, maximo);
  const ocultas = lista.length - visibles.length;

  return (
    <ul className="tecnologias" aria-label="Tecnologías">
      {visibles.map((skill) => (
        <li key={skill}>{skill}</li>
      ))}
      {ocultas > 0 ? <li className="mas">y {ocultas} más</li> : null}
    </ul>
  );
};
