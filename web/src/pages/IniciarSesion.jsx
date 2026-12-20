import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { iniciarSesion } from "../api/usuarios.js";
import { CLAVE_MIS_VACANTES } from "../api/vacantes.js";
import { Campo } from "../components/Campo.jsx";
import { CLAVE_SESION, useSesion } from "../sesion/useSesion.js";
import { ariaCampo } from "../utils/aria.js";

const PUBLICAR = "/vacantes/nueva";

// Qué decir según la página que pidió sesión (RequiereSesion guarda "desde")
const motivoDe = (desde) => {
  if (!desde) return "Entra para publicar vacantes y editarlas cuando cambie algo del puesto.";
  if (desde === "/administracion") return "Inicia sesión para ver y administrar tus vacantes.";
  if (desde === "/perfil") return "Inicia sesión para cambiar los datos de tu cuenta.";
  if (desde.endsWith("/editar")) return "Inicia sesión con la cuenta que publicó la vacante para editarla.";
  return "Esa página necesita que inicies sesión.";
};

export const IniciarSesion = () => {
  const { usuario } = useSesion();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // desde: la página que pidió sesión (RequiereSesion) · email: viene de "Cuenta creada"
  const { desde, email = "" } = useLocation().state ?? {};
  const [verPassword, setVerPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email, password: "" } });

  // Lo que va escribiendo: se pasa a la otra página para no pedir el correo dos veces
  const emailEscrito = useWatch({ control, name: "email" });

  // El 401 no es de un campo en particular: se muestra arriba del botón
  const [errorGeneral, setErrorGeneral] = useState("");

  const { mutateAsync } = useMutation({ mutationFn: iniciarSesion });

  // Si ya hay sesión, esta página no tiene nada que hacer
  // Sin una página pendiente, después de entrar se va al panel
  if (usuario) return <Navigate to={desde ?? "/administracion"} replace />;

  const entrar = async (datos) => {
    setErrorGeneral("");
    try {
      const respuesta = await mutateAsync(datos);
      queryClient.removeQueries({ queryKey: CLAVE_MIS_VACANTES });
      queryClient.removeQueries({ queryKey: ["candidatos"] });
      queryClient.setQueryData(CLAVE_SESION, respuesta.usuario);
      navigate(desde ?? "/administracion", { replace: true });
    } catch (error) {
      Object.entries(error.errores ?? {}).forEach(([campo, mensaje]) =>
        setError(campo, { type: "servidor", message: mensaje }),
      );
      setErrorGeneral(
        error.status === 401 ? "El correo o la contraseña no son correctos." : error.message,
      );
    }
  };

  const formulario = (
    <form onSubmit={handleSubmit(entrar)} noValidate>
      <Campo id="email" etiqueta="Correo" error={errors.email}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...ariaCampo("email", { error: errors.email })}
          {...register("email", {
            required: "Escribe tu correo.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Revisa el correo: debería verse como nombre@empresa.com.",
            },
          })}
        />
      </Campo>

      <Campo id="password" etiqueta="Contraseña" error={errors.password}>
        <div className="campo-password">
          <input
            id="password"
            type={verPassword ? "text" : "password"}
            autoComplete="current-password"
            {...ariaCampo("password", { error: errors.password })}
            {...register("password", { required: "Escribe tu contraseña." })}
          />
          <button
            type="button"
            className="ver-password"
            aria-pressed={verPassword}
            aria-controls="password"
            onClick={() => setVerPassword((visible) => !visible)}
          >
            {verPassword ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </Campo>

      <p className="olvide-enlace">
        <Link to="/olvide-password" state={{ email: emailEscrito }}>
          ¿Olvidaste tu contraseña?
        </Link>
      </p>

      {errorGeneral ? (
        <p className="error-formulario" role="alert">
          {errorGeneral}
        </p>
      ) : null}

      <div className="acciones">
        <button type="submit" className="boton" disabled={isSubmitting}>
          {isSubmitting ? "Entrando…" : "Iniciar sesión"}
        </button>
      </div>
    </form>
  );

  // Llegó desde "Publicar vacante": se explica por qué hace falta la cuenta y qué sigue
  if (desde === PUBLICAR) {
    return (
      <div className="acceso-publicar">
        <title>Publicar una vacante – devJobs</title>

        <section className="acceso-explicacion" aria-labelledby="titulo-publicar">
          <h1 id="titulo-publicar">Para publicar una vacante, entra con tu cuenta</h1>
          <p className="formulario-intro">
            Cada vacante queda a nombre de una cuenta. Así solo tú puedes editarla después.
          </p>

          <ol className="pasos-publicar">
            <li aria-current="step">
              <strong>Entra o crea tu cuenta</strong>
              <span>Estás en este paso.</span>
            </li>
            <li>
              <strong>Llena los datos del puesto</strong>
              <span>Título, empresa, ubicación, la descripción y el salario si quieres mostrarlo.</span>
            </li>
            <li>
              <strong>Tu vacante queda publicada</strong>
              <span>Aparece en el listado al momento y la editas desde tu panel.</span>
            </li>
          </ol>
        </section>

        <section className="acceso-formulario" aria-labelledby="titulo-entrar">
          <h2 id="titulo-entrar">Ya tengo cuenta</h2>
          {formulario}

          <div className="acceso-nueva">
            <h2>Es mi primera vez</h2>
            <p>Crea tu cuenta con tu nombre, tu correo y una contraseña. Después vuelves aquí a publicar.</p>
            <Link to="/crear-cuenta" state={{ desde }} className="boton boton-secundario">
              Crear cuenta
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="formulario formulario-corto">
      <title>Iniciar sesión – devJobs</title>

      <h1>Inicia sesión</h1>
      <p className="formulario-intro">{motivoDe(desde)}</p>

      {formulario}

      <p className="formulario-pie">
        ¿Todavía no tienes cuenta?{" "}
        <Link to="/crear-cuenta" state={desde ? { desde } : undefined}>
          Crea una
        </Link>
      </p>
    </div>
  );
};
