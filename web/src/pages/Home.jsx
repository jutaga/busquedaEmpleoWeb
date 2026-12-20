import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { buscarVacantes, obtenerVacantes } from "../api/vacantes.js";
import { Cargando, ErrorCarga } from "../components/EstadoCarga.jsx";
import { Salario } from "../components/Salario.jsx";
import { Tecnologias } from "../components/Tecnologias.jsx";
import { tiempoRelativo } from "../utils/fecha.js";

// Más recientes primero (el _id de Mongo crece con la fecha de creación)
const masRecientes = (vacantes) => vacantes.toSorted((a, b) => b._id.localeCompare(a._id));

const Aviso = ({ vacante }) => (
  <li className="aviso">
    <div>
      <h3 className="aviso-titulo">
        <Link to={`/vacantes/${vacante.url}`}>{vacante.titulo}</Link>
      </h3>
      <p className="aviso-meta">
        {vacante.empresa ? <span>{vacante.empresa}</span> : null}
        <span>{vacante.ubicacion}</span>
        {vacante.contrato ? <span>{vacante.contrato}</span> : null}
        <span>Publicada {tiempoRelativo(vacante._id)}</span>
      </p>
      <Tecnologias skills={vacante.skills} maximo={5} />
    </div>
    <p className="aviso-salario">
      <Salario valor={vacante.salario} />
    </p>
  </li>
);

export const Home = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";

  // Con ?q= busca en la API (ya vienen ordenadas por relevancia); sin q, la lista completa.
  // Las dos claves empiezan por "vacantes": al crear, editar o borrar se refrescan juntas.
  const { data: vacantes, isPending, isError, error, refetch } = useQuery(
    q
      ? { queryKey: ["vacantes", "buscar", q], queryFn: () => buscarVacantes(q) }
      : { queryKey: ["vacantes"], queryFn: obtenerVacantes, select: masRecientes },
  );

  return (
    <>
      <title>{q ? `“${q}” en vacantes – devJobs` : "devJobs – Vacantes para desarrolladores web"}</title>

      {q ? null : (
        <section className="intro">
          <h1>Vacantes para desarrolladores web</h1>
          <p>
            Empresas de Colombia, México y el resto de Latinoamérica publican aquí. Cuando una
            empresa indica el salario, lo marcamos para que lo veas primero.
          </p>
        </section>
      )}

      <section className={q ? "resultados" : undefined} aria-labelledby="titulo-lista">
        <div className="lista-encabezado">
          {q ? (
            <h1 id="titulo-lista">Resultados para “{q}”</h1>
          ) : (
            <h2 id="titulo-lista">Publicadas recientemente</h2>
          )}
          {vacantes ? (
            <p className="conteo">
              {vacantes.length === 1 ? "1 vacante" : `${vacantes.length} vacantes`}
              {q ? (
                <>
                  {vacantes.length === 1 ? " encontrada. " : " encontradas, las que más coinciden primero. "}
                  <Link to="/">Ver todas</Link>
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        {isPending ? <Cargando>{q ? "Buscando vacantes…" : "Cargando vacantes…"}</Cargando> : null}
        {isError ? <ErrorCarga error={error} onReintentar={refetch} /> : null}

        {vacantes?.length === 0 ? (
          <div className="vacio">
            {q ? (
              <>
                <strong>Ninguna vacante coincide con “{q}”.</strong>
                La búsqueda usa palabras completas: prueba con una tecnología, como React o
                Laravel, una ciudad o el nombre de la empresa, o{" "}
                <Link to="/">mira todas las vacantes</Link>.
              </>
            ) : (
              <>
                <strong>Todavía no hay vacantes publicadas.</strong>
                ¿Tu empresa está contratando? <Link to="/vacantes/nueva">Publica la primera</Link>.
              </>
            )}
          </div>
        ) : null}

        {vacantes?.length ? (
          <ul className="lista">
            {vacantes.map((vacante) => (
              <Aviso key={vacante._id} vacante={vacante} />
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
};
