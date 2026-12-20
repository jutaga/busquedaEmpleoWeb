import { useNavigate, useSearchParams } from "react-router";

// Busca en el home con ?q=texto
export const Buscador = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";

  const buscar = (e) => {
    e.preventDefault();
    const texto = new FormData(e.currentTarget).get("q").trim();
    navigate(texto ? `/?q=${encodeURIComponent(texto)}` : "/");
  };

  return (
    <form className="buscador" role="search" onSubmit={buscar}>
      <label htmlFor="buscar" className="solo-lectores">
        Buscar vacantes
      </label>
      <input
        id="buscar"
        type="search"
        name="q"
        placeholder="Puesto, empresa o tecnología"
        maxLength={100}
        // key: si cambia la búsqueda en la URL, el campo se actualiza
        key={q}
        defaultValue={q}
      />
      <button type="submit" className="boton">
        Buscar
      </button>
    </form>
  );
};
