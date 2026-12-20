import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { obtenerVacante } from "../api/vacantes.js";
import { Cargando, ErrorCarga } from "../components/EstadoCarga.jsx";
import { Salario } from "../components/Salario.jsx";
import { Tecnologias } from "../components/Tecnologias.jsx";
import { tiempoRelativo } from "../utils/fecha.js";
import { cargarEditarVacante } from "../utils/precarga.js";
import { NoEncontrada } from "./NoEncontrada.jsx";
import { useSesion } from "../sesion/useSesion.js";
import { esAutor } from "../sesion/esAutor.js";
import { FormularioPostulacion } from "../components/FormularioPostulacion.jsx";

// Baja al formulario de postulación y deja el cursor en el primer campo.
// (Un <a href="#postular"> solo no basta: el manejo de scroll del router lo anula.)
const irAPostular = (evento) => {
  evento.preventDefault();
  const sinAnimacion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("postular")?.scrollIntoView({ behavior: sinAnimacion ? "auto" : "smooth" });
  document.getElementById("postulante-nombre")?.focus({ preventScroll: true });
};

export const Vacante = () => {
  const { url } = useParams();
  const { usuario } = useSesion();

  const { data: vacante, isPending, isError, error, refetch } = useQuery({
    queryKey: ["vacante", url],
    queryFn: () => obtenerVacante(url),
    retry: (intentos, err) => err.status !== 404 && intentos < 2,
  });

  if (isPending) return <Cargando>Cargando la vacante…</Cargando>;

  if (isError) {
    return error.status === 404 ? (
      <NoEncontrada titulo="Esta vacante no existe">
        Puede que la empresa la haya retirado o que el enlace esté incompleto.
      </NoEncontrada>
    ) : (
      <ErrorCarga error={error} onReintentar={refetch} />
    );
  }

  const tieneSkills = vacante.skills?.some(Boolean);
  const esSuya = esAutor(usuario, vacante);

  return (
    <article>
      <title>{`${vacante.titulo} – devJobs`}</title>

      <div className="detalle-barra">
        <Link to="/">Volver a todas las vacantes</Link>
        {/* Solo quien la publicó ve "Editar" (la API también lo exige: 403) */}
        {esSuya ? (
          <Link
            to={`/vacantes/${vacante.url}/editar`}
            className="boton boton-secundario"
            onMouseEnter={cargarEditarVacante}
            onFocus={cargarEditarVacante}
          >
            Editar vacante
          </Link>
        ) : null}
      </div>

      <header className="detalle-cabecera">
        {vacante.empresa ? <p className="detalle-empresa">{vacante.empresa} busca</p> : null}
        <h1 className="detalle-titulo">{vacante.titulo}</h1>

        <dl className="datos">
          <div>
            <dt>Salario</dt>
            <dd>
              <Salario valor={vacante.salario} />
            </dd>
          </div>
          <div>
            <dt>Ubicación</dt>
            <dd>{vacante.ubicacion}</dd>
          </div>
          <div>
            <dt>Contrato</dt>
            <dd>{vacante.contrato || "Sin especificar"}</dd>
          </div>
          <div>
            <dt>Publicada</dt>
            <dd>{tiempoRelativo(vacante._id)}</dd>
          </div>
        </dl>
      </header>

      <div className="detalle-cuerpo">
        <section aria-labelledby="sobre-el-puesto">
          <h2 id="sobre-el-puesto">Sobre el puesto</h2>
          {vacante.descripcion ? (
            // El backend ya limpia este HTML con sanitize-html antes de guardarlo
            <div
              className="texto-rico"
              dangerouslySetInnerHTML={{ __html: vacante.descripcion }}
            />
          ) : (
            <p className="sin-dato">La empresa no agregó una descripción.</p>
          )}

          <section className="postulacion" id="postular" aria-labelledby="titulo-postular">
            <h2 id="titulo-postular">Postúlate a esta vacante</h2>
            {esSuya ? (
              // Quien publicó la vacante no se postula a sí mismo
              <p className="sin-dato">
                Esta vacante la publicaste tú. Las personas que se postulen aparecen en{" "}
                <Link to="/administracion">tu panel</Link>.
              </p>
            ) : (
              <>
                <p className="postulacion-intro">
                  Envía tu hoja de vida a {vacante.empresa ?? "la empresa"}. No necesitas crear una
                  cuenta.
                </p>
                <FormularioPostulacion vacante={vacante} />
              </>
            )}
          </section>
        </section>

        <aside className="lateral" aria-labelledby="tecnologias-puesto">
          <h2 id="tecnologias-puesto">Tecnologías</h2>
          {tieneSkills ? (
            <Tecnologias skills={vacante.skills} />
          ) : (
            <p className="sin-dato">La empresa no indicó tecnologías.</p>
          )}

          {/* La descripción puede ser larga: desde aquí se salta al formulario */}
          {esSuya ? null : (
            <a href="#postular" className="boton lateral-postular" onClick={irAPostular}>
              Postularme
            </a>
          )}
        </aside>
      </div>
    </article>
  );
};
