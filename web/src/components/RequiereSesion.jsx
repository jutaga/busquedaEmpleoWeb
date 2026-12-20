import { Navigate, Outlet, useLocation } from "react-router";
import { useSesion } from "../sesion/useSesion.js";
import { Cargando } from "./EstadoCarga.jsx";

// Envuelve las rutas que necesitan sesión (panel, perfil, publicar y editar vacantes).
// Sin sesión, lleva al login y guarda a dónde quería ir para volver después.
export const RequiereSesion = () => {
  const { usuario, cargando } = useSesion();
  const location = useLocation();

  if (cargando) return <Cargando>Revisando tu sesión…</Cargando>;

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace state={{ desde: location.pathname }} />;
  }

  return <Outlet />;
};
