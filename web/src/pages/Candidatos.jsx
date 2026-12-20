import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { claveCandidatos, obtenerCandidatos, urlHojaDeVida } from "../api/vacantes.js";
import { Cargando, ErrorCarga } from "../components/EstadoCarga.jsx";
import { fechaDeId, tiempoRelativo } from "../utils/fecha.js";
import { NoEncontrada } from "./NoEncontrada.jsx";

const masRecientes = (candidatos) => candidatos.toSorted((a, b) => b._id.localeCompare(a._id));

const fechaCompleta = new Intl.DateTimeFormat("es", { dateStyle: "long", timeStyle: "short" });

// Las personas que se postularon a una vacante propia, con su hoja de vida
export const Candidatos = () => {
  const { url } = useParams();

  const { data: vacante, isPending, isError, error, refetch } = useQuery({
    queryKey: claveCandidatos(url),
    queryFn: () => obtenerCandidatos(url),
    retry: (intentos, err) => err.status !== 404 && intentos < 2,
  });

  if (isPending) return <Cargando>Cargando los candidatos…</Cargando>;

  if (isError) {
    return error.status === 404 ? (
      <NoEncontrada titulo="No encontramos esta vacante">
        Puede que la hayas eliminado, o que la haya publicado otra cuenta.
      </NoEncontrada>
    ) : (
      <ErrorCarga error={error} onReintentar={refetch} />
    );
  }

  const candidatos = masRecientes(vacante.candidatos ?? []);

  return (
    <section className="panel">
      <title>{`Candidatos: ${vacante.titulo} – devJobs`}</title>

      <div className="detalle-barra candidatos-barra">
        <Link to="/administracion">Volver a tus vacantes</Link>
        <Link to={`/vacantes/${vacante.url}`}>Ver la vacante publicada</Link>
      </div>

      <div className="panel-cabecera">
        <div>
          <p className="panel-saludo">Candidatos de</p>
          <h1>{vacante.titulo}</h1>
        </div>
      </div>

      {candidatos.length === 0 ? (
        <div className="vacio">
          <p>
            <strong>Todavía nadie se postuló.</strong>
          </p>
          <p>Cuando alguien envíe su hoja de vida desde la vacante, aparece aquí con su correo.</p>
        </div>
      ) : (
        <>
          <p className="panel-resumen">
            {candidatos.length === 1
              ? "1 persona se postuló."
              : `${candidatos.length} personas se postularon.`}{" "}
            Las más recientes van primero.
          </p>

          <table className="tabla-vacantes tabla-candidatos">
            <caption className="solo-lectores">Personas postuladas a {vacante.titulo}</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Correo</th>
                <th scope="col">Se postuló</th>
                <th scope="col">
                  <span className="solo-lectores">Hoja de vida</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {candidatos.map((candidato) => (
                <tr key={candidato._id}>
                  <td>
                    <span className="tabla-titulo">{candidato.nombre}</span>
                  </td>
                  <td data-etiqueta="Correo">
                    <a href={`mailto:${candidato.email}`}>{candidato.email}</a>
                  </td>
                  <td data-etiqueta="Se postuló">
                    <time
                      dateTime={fechaDeId(candidato._id).toISOString()}
                      title={fechaCompleta.format(fechaDeId(candidato._id))}
                    >
                      {tiempoRelativo(candidato._id)}
                    </time>
                  </td>
                  <td className="tabla-acciones">
                    <a
                      href={urlHojaDeVida(vacante.url, candidato._id)}
                      download
                      className="boton boton-secundario boton-chico"
                      aria-label={`Descargar la hoja de vida de ${candidato.nombre}`}
                    >
                      Descargar hoja de vida
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
};
