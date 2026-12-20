import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { CLAVE_MIS_VACANTES, crearVacante } from "../api/vacantes.js";
import { useAlertas } from "../alertas/contexto.js";
import { FormularioVacante } from "../components/FormularioVacante.jsx";

export const NuevaVacante = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mostrarAlerta } = useAlertas();

  const { mutateAsync } = useMutation({ mutationFn: crearVacante });

  const publicar = async (datos) => {
    try {
      const respuesta = await mutateAsync(datos);
      // El listado del home ya no está al día: que lo vuelva a pedir
      queryClient.invalidateQueries({ queryKey: ["vacantes"] });
      queryClient.invalidateQueries({ queryKey: CLAVE_MIS_VACANTES });
      mostrarAlerta("correcto", "Vacante publicada");
      navigate(`/vacantes/${respuesta.vacante.url}`);
    } catch (error) {
      mostrarAlerta("error", `No se pudo publicar la vacante. ${error.message}`);
      throw error; // el formulario marca los campos con error
    }
  };

  return (
    <div className="formulario">
      <title>Publicar una vacante – devJobs</title>

      <h1>Publicar una vacante</h1>
      <p className="formulario-intro">
        Solo el título y la ubicación son obligatorios. Todo lo demás ayuda a que la vacante
        llegue a las personas correctas.
      </p>

      <FormularioVacante
        onGuardar={publicar}
        textoBoton="Publicar vacante"
        textoGuardando="Publicando…"
      />
    </div>
  );
};
