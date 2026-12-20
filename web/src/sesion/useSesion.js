import { useQuery } from "@tanstack/react-query";
import { obtenerSesion } from "../api/usuarios.js";

export const CLAVE_SESION = ["sesion"];

// 401 no es un error aquí: significa "nadie ha iniciado sesión"
const pedirSesion = async () => {
  try {
    const { usuario } = await obtenerSesion();
    return usuario;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
};

// Quién está conectado. Se pide una vez al abrir la página y se comparte entre
// todos los componentes; iniciar y cerrar sesión la actualizan con setQueryData.
// usuario: { nombre, email } o null
export const useSesion = () => {
  const { data, isPending } = useQuery({
    queryKey: CLAVE_SESION,
    queryFn: pedirSesion,
    staleTime: 5 * 60_000,
    retry: false,
  });
  return { usuario: data ?? null, cargando: isPending };
};
