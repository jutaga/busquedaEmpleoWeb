import { Link } from "react-router";

export const NoEncontrada = ({
  titulo = "Esta página no existe",
  children = "Revisa la dirección o vuelve al listado.",
}) => (
  <section className="no-encontrada">
    <title>{`${titulo} – devJobs`}</title>
    <h1>{titulo}</h1>
    <p>{children}</p>
    <Link to="/" className="boton">
      Ver todas las vacantes
    </Link>
  </section>
);
