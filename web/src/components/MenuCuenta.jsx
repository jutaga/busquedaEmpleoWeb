import { NavLink, useLocation } from "react-router";
import { useCerrarSesion } from "../sesion/useCerrarSesion.js";
import { useSesion } from "../sesion/useSesion.js";
import { cargarNuevaVacante } from "../utils/precarga.js";

// Parte derecha del encabezado: cambia según haya sesión o no
export const MenuCuenta = () => {
  const { usuario, cargando } = useSesion();
  const salir = useCerrarSesion();
  // Si el login guarda a dónde quería ir (p. ej. publicar), crear cuenta lo conserva
  const desde = useLocation().state?.desde;

  return (
    <nav className="encabezado-acciones" aria-label="Cuenta y publicación">
      {/* Mientras se pregunta por la sesión no se muestra nada: evita un parpadeo de enlaces */}
      {cargando ? null : usuario ? (
        <>
          <NavLink to="/administracion" className="enlace-cuenta" title={usuario.email}>
            Mis vacantes
          </NavLink>
          {/* En móvil se llega al perfil desde el panel */}
          <NavLink to="/perfil" className="enlace-cuenta solo-escritorio">
            Mi perfil
          </NavLink>
          {/* En móvil no cabe: ahí se cierra sesión desde el panel */}
          <button
            type="button"
            className="enlace-cuenta solo-escritorio"
            onClick={() => salir.mutate()}
            disabled={salir.isPending}
          >
            {salir.isPending ? "Cerrando…" : "Cerrar sesión"}
          </button>
        </>
      ) : (
        <>
          <NavLink to="/iniciar-sesion" className="enlace-cuenta">
            Iniciar sesión
          </NavLink>
          <NavLink
            to="/crear-cuenta"
            state={desde ? { desde } : undefined}
            className="enlace-cuenta solo-escritorio"
          >
            Crear cuenta
          </NavLink>
        </>
      )}

      <NavLink
        to="/vacantes/nueva"
        className="boton boton-secundario"
        // Empieza a descargar el formulario (y su editor) antes del clic
        onMouseEnter={cargarNuevaVacante}
        onFocus={cargarNuevaVacante}
      >
        Publicar vacante
      </NavLink>
    </nav>
  );
};
