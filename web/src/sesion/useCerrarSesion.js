import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { cerrarSesion } from "../api/usuarios.js";
import { useAlertas } from "../alertas/contexto.js";
import { CLAVE_SESION } from "./useSesion.js";
import { CLAVE_MIS_VACANTES } from "../api/vacantes.js";

// Cerrar sesión desde cualquier lugar (encabezado y panel): limpia la sesión, avisa y lleva al home
export const useCerrarSesion = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mostrarAlerta } = useAlertas();

  return useMutation({
    mutationFn: cerrarSesion,
    onSuccess: () => {
      // Primero salir de la página, sin transición (flushSync): si la sesión se borra mientras
      // sigue en pantalla una ruta protegida, como el panel, RequiereSesion mandaría al login
      navigate("/", { flushSync: true });
      queryClient.setQueryData(CLAVE_SESION, null);
      // Que la siguiente persona en esta pestaña no vea, ni por un instante, las vacantes de esta
      queryClient.removeQueries({ queryKey: CLAVE_MIS_VACANTES });
      queryClient.removeQueries({ queryKey: ["candidatos"] });
      mostrarAlerta("correcto", "Cerraste sesión");
    },
    onError: (error) => mostrarAlerta("error", `No se pudo cerrar la sesión. ${error.message}`),
  });
};
