import { SKILLS } from "../datos/skills.js";

// Tecnologías que se marcan y desmarcan con un clic.
// value: ["React", "Node.js"]  →  onChange recibe el nuevo arreglo
export const SelectorSkills = ({ value = [], onChange, ...aria }) => {
  // Al editar, una vacante puede traer tecnologías que no están en la lista: también se muestran
  const opciones = [...SKILLS, ...value.filter((skill) => !SKILLS.includes(skill))];

  const alternar = (skill) => {
    onChange(
      value.includes(skill) ? value.filter((s) => s !== skill) : [...value, skill],
    );
  };

  return (
    <ul className="selector-tecnologias" {...aria}>
      {opciones.map((skill) => (
        <li key={skill}>
          <button
            type="button"
            aria-pressed={value.includes(skill)}
            onClick={() => alternar(skill)}
          >
            {skill}
          </button>
        </li>
      ))}
    </ul>
  );
};
