import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { CLAVE_MIS_VACANTES, editarVacante, obtenerVacante } from "../api/vacantes.js";
import { useAlertas } from "../alertas/contexto.js";
import { Cargando, ErrorCarga } from "../components/EstadoCarga.jsx";
import { FormularioVacante } from "../components/FormularioVacante.jsx";
import { NoEncontrada } from "./NoEncontrada.jsx";
import { useSesion } from "../sesion/useSesion.js";
import { esAutor } from "../sesion/esAutor.js";

// Lo que llega de la API, en el formato del formulario
const aValoresFormulario = (vacante) => ({
  titulo: vacante.titulo ?? "",
  empresa: vacante.empresa ?? "",
  ubicacion: vacante.ubicacion ?? "",
  // "No especificado" es el valor por defecto del modelo: en el formulario es un campo vacío
  salario: vacante.salario === "No especificado" ? "" : (vacante.salario ?? ""),
  contrato: vacante.contrato ?? "",
  descripcion: vacante.descripcion ?? "",
  skills: (vacante.skills ?? []).filter(Boolean),
});

export const EditarVacante = () => {
  const { url } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mostrarAlerta } = useAlertas();
  const { usuario } = useSesion();

  // Misma consulta que el detalle: si vienes de ahí, los datos ya están en caché
  const { data: vacante, isPending, isError, error, refetch } = useQuery({
    queryKey: ["vacante", url],
    queryFn: () => obtenerVacante(url),
    retry: (intentos, err) => err.status !== 404 && intentos < 2,
  });

  const { mutateAsync } = useMutation({
    mutationFn: (datos) => editarVacante(url, datos),
  });

  if (isPending) return <Cargando>Cargando la vacante…</Cargando>;

  if (isError) {
    return error.status === 404 ? (
      <NoEncontrada titulo="Esta vacante no existe">
        No se puede editar porque ya no está publicada, o el enlace está incompleto.
      </NoEncontrada>
    ) : (
      <ErrorCarga error={error} onReintentar={refetch} />
    );
  }

  // Abrió /editar de una vacante ajena (la API respondería 403 al guardar)
  if (!esAutor(usuario, vacante)) {
    return (
      <NoEncontrada titulo="Esta vacante no es tuya">
        Solo quien publicó «{vacante.titulo}» puede editarla.
      </NoEncontrada>
    );
  }

  const guardar = async (datos) => {
    try {
      const respuesta = await mutateAsync(datos);
      // El detalle se muestra al instante con lo guardado; el listado se vuelve a pedir
      queryClient.setQueryData(["vacante", url], respuesta.vacante);
      queryClient.invalidateQueries({ queryKey: ["vacantes"] });
      queryClient.invalidateQueries({ queryKey: CLAVE_MIS_VACANTES });
      mostrarAlerta("correcto", "Cambios guardados");
      navigate(`/vacantes/${respuesta.vacante.url}`);
    } catch (error) {
      mostrarAlerta("error", `No se pudieron guardar los cambios. ${error.message}`);
      throw error; // el formulario marca los campos con error
    }
  };

  return (
    <div className="formulario">
      <title>{`Editar: ${vacante.titulo} – devJobs`}</title>

      <h1>Editar vacante</h1>
      <p className="formulario-intro">
        Estás editando <strong>{vacante.titulo}</strong>. Los cambios se ven en cuanto los
        guardes.
      </p>

      <FormularioVacante
        key={vacante._id}
        valoresIniciales={aValoresFormulario(vacante)}
        onGuardar={guardar}
        textoBoton="Guardar cambios"
        textoGuardando="Guardando…"
        cancelarA={`/vacantes/${url}`}
      />
    </div>
  );
};
