import { Link, Outlet, ScrollRestoration } from "react-router";
import { Buscador } from "./Buscador.jsx";
import { MenuCuenta } from "./MenuCuenta.jsx";

// Estructura común: encabezado, contenido de cada página y pie.
// Cada página arma su propio título e introducción.
export const Layout = () => (
  <>
    <a className="saltar" href="#contenido">
      Ir al contenido
    </a>

    <header className="encabezado">
      <div className="contenedor encabezado-fila">
        <Link to="/" className="logo">
          dev<span className="marcado">Jobs</span>
        </Link>

        <Buscador />

        <MenuCuenta />
      </div>
    </header>

    <main id="contenido" className="contenedor">
      <Outlet />
    </main>

    <footer className="pie">
      <div className="contenedor">devJobs. Bolsa de trabajo para desarrolladores web.</div>
    </footer>

    {/* Al cambiar de página vuelve arriba (y recuerda el scroll al ir atrás) */}
    <ScrollRestoration />
  </>
);
