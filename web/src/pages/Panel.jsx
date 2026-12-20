import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { CLAVE_MIS_VACANTES, eliminarVacante, obtenerMisVacantes } from "../api/vacantes.js";
import { useAlertas } from "../alertas/contexto.js";
import { Cargando, ErrorCarga } from "../components/EstadoCarga.jsx";
import { useCerrarSesion } from "../sesion/useCerrarSesion.js";
import { useSesion } from "../sesion/useSesion.js";
import { tiempoRelativo } from "../utils/fecha.js";
import { cargarEditarVacante } from "../utils/precarga.js";

const masRecientes = (vacantes) => vacantes.toSorted((a, b) => b._id.localeCompare(a._id));

const plural = (cantidad, singular, varios) => `${cantidad} ${cantidad === 1 ? singular : varios}`;

// Panel de administración: las vacantes de la persona con sesión, con editar y eliminar
export const Panel = () => {
  const { usuario } = useSesion();
  const salir = useCerrarSesion();

  const { data: vacantes, isPending, isError, error, refetch } = useQuery({
    queryKey: CLAVE_MIS_VACANTES,
    queryFn: obtenerMisVacantes,
    select: masRecientes,
  });

  return (
    <section className="panel">
      <title>Panel de administración – devJobs</title>

      <div className="panel-cabecera">
        <div>
          <p className="panel-saludo">Hola, {usuario.nombre}</p>
          <h1>Tus vacantes</h1>
        </div>
        <Link to="/vacantes/nueva" className="boton">
          Publicar vacante
        </Link>
      </div>

      {isPending ? (
        <Cargando>Cargando tus vacantes…</Cargando>
      ) : isError ? (
        <ErrorCarga error={error} onReintentar={refetch} />
      ) : vacantes.length === 0 ? (
        <div className="vacio">
          <p>
            <strong>Todavía no publicaste ninguna vacante.</strong>
          </p>
          <p>
            Cuando publiques una, aparece aquí para que la edites o la cierres cuando consigas a la
            persona.
          </p>
        </div>
      ) : (
        <ListaVacantes vacantes={vacantes} />
      )}

      <p className="panel-pie">
        Entraste como <strong>{usuario.email}</strong>. <Link to="/perfil">Editar perfil</Link> ·{" "}
        <button
          type="button"
          className="enlace-boton"
          onClick={() => salir.mutate()}
          disabled={salir.isPending}
        >
          {salir.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
      </p>
    </section>
  );
};

const ListaVacantes = ({ vacantes }) => {
  const candidatos = vacantes.reduce((total, v) => total + (v.candidatos?.length ?? 0), 0);

  return (
    <>
      <p className="panel-resumen">
        Tienes {plural(vacantes.length, "vacante publicada", "vacantes publicadas")}
        {candidatos > 0
          ? ` y ${plural(candidatos, "persona postulada", "personas postuladas")}.`
          : ". Todavía nadie se ha postulado."}
      </p>

      <table className="tabla-vacantes">
        <caption className="solo-lectores">Tus vacantes publicadas</caption>
        <thead>
          <tr>
            <th scope="col">Vacante</th>
            <th scope="col">Publicada</th>
            <th scope="col">Candidatos</th>
            <th scope="col">
              <span className="solo-lectores">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {vacantes.map((vacante) => (
            <FilaVacante key={vacante._id} vacante={vacante} />
          ))}
        </tbody>
      </table>
    </>
  );
};

const FilaVacante = ({ vacante }) => {
  const [confirmando, setConfirmando] = useState(false);
  const queryClient = useQueryClient();
  const { mostrarAlerta } = useAlertas();

  const eliminar = useMutation({
    mutationFn: () => eliminarVacante(vacante.url),
    onSuccess: () => {
      // Se quita de la lista al instante; el listado público se vuelve a pedir
      queryClient.setQueryData(CLAVE_MIS_VACANTES, (actuales) =>
        actuales?.filter((v) => v._id !== vacante._id),
      );
      queryClient.invalidateQueries({ queryKey: ["vacantes"] });
      queryClient.removeQueries({ queryKey: ["vacante", vacante.url] });
      queryClient.removeQueries({ queryKey: ["candidatos", vacante.url] });
      mostrarAlerta("correcto", "Vacante eliminada");
    },
    onError: (error) => {
      mostrarAlerta("error", `No se pudo eliminar la vacante. ${error.message}`);
      setConfirmando(false);
    },
  });

  const cantidad = vacante.candidatos?.length ?? 0;
  const detalle = [vacante.empresa, vacante.ubicacion].filter(Boolean).join(" | ");

  return (
    <tr>
      <td>
        <Link to={`/vacantes/${vacante.url}`} className="tabla-titulo">
          {vacante.titulo}
        </Link>
        {detalle ? <span className="tabla-detalle">{detalle}</span> : null}
      </td>
      <td data-etiqueta="Publicada">{tiempoRelativo(vacante._id)}</td>
      <td data-etiqueta="Candidatos">
        {cantidad > 0 ? (
          <Link to={`/vacantes/${vacante.url}/candidatos`}>
            {plural(cantidad, "candidato", "candidatos")}
          </Link>
        ) : (
          <span className="sin-dato">Ninguno aún</span>
        )}
      </td>
      <td className="tabla-acciones">
        {confirmando ? (
          <div className="confirmar" role="group" aria-label={`Eliminar ${vacante.titulo}`}>
            <span>¿Eliminarla? No se puede deshacer.</span>
            <button
              type="button"
              className="boton boton-peligro"
              onClick={() => eliminar.mutate()}
              disabled={eliminar.isPending}
            >
              {eliminar.isPending ? "Eliminando…" : "Sí, eliminar"}
            </button>
            <button
              type="button"
              className="enlace-boton"
              // El foco va a "Cancelar": un Enter de más no borra nada
              ref={(boton) => boton?.focus()}
              onClick={() => setConfirmando(false)}
              disabled={eliminar.isPending}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <>
            <Link
              to={`/vacantes/${vacante.url}/editar`}
              className="boton boton-secundario boton-chico"
              onMouseEnter={cargarEditarVacante}
              onFocus={cargarEditarVacante}
            >
              Editar
            </Link>
            <button type="button" className="enlace-peligro" onClick={() => setConfirmando(true)}>
              Eliminar
            </button>
          </>
        )}
      </td>
    </tr>
  );
};
