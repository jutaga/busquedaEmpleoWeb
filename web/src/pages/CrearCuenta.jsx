import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router";
import { crearCuenta } from "../api/usuarios.js";
import { useAlertas } from "../alertas/contexto.js";
import { Campo } from "../components/Campo.jsx";
import { ariaCampo } from "../utils/aria.js";
import { useSesion } from "../sesion/useSesion.js";

const MINIMO_PASSWORD = 8;
const AYUDA_PASSWORD = `Al menos ${MINIMO_PASSWORD} caracteres, con una mayúscula y un número.`;

// MongoDB rechaza un correo repetido con un error "E11000 duplicate key"
// (409 si el backend lo pasa al manejador de errores)
const esCorreoRepetido = (error) => error.status === 409 || error.message.includes("E11000");

export const CrearCuenta = () => {
  const { mostrarAlerta } = useAlertas();
  const [verPassword, setVerPassword] = useState(false);
  const { usuario } = useSesion();
  // desde: la página que pidió sesión; se pasa al login para volver ahí después
  const { desde } = useLocation().state ?? {};
  const vienePublicar = desde === "/vacantes/nueva";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { nombre: "", email: "", password: "", repetir: "" },
  });

  // Si salió bien, isSuccess y variables (lo que se envió) bastan para mostrar la confirmación
  const { mutateAsync, isSuccess, variables } = useMutation({ mutationFn: crearCuenta });

  const registrar = async (datos) => {
    try {
      await mutateAsync(datos);
    } catch (error) {
      if (esCorreoRepetido(error)) {
        setError(
          "email",
          { type: "servidor", message: "Ya hay una cuenta con este correo." },
          { shouldFocus: true },
        );
        mostrarAlerta("error", "Ese correo ya está registrado");
        return;
      }
      Object.entries(error.errores ?? {}).forEach(([campo, mensaje]) =>
        setError(campo, { type: "servidor", message: mensaje }),
      );
      mostrarAlerta("error", `No se pudo crear la cuenta. ${error.message}`);
    }
  };

  // Con sesión iniciada no hace falta crear otra cuenta
  if (usuario && !isSuccess) return <Navigate to="/" replace />;

  if (isSuccess) {
    return <CuentaCreada
        nombre={variables.nombre.trim()}
        email={variables.email.trim().toLowerCase()}
        desde={desde}
      />;
  }

  const tipoPassword = verPassword ? "text" : "password";

  return (
    <div className="formulario formulario-corto">
      <title>Crear cuenta – devJobs</title>

      <h1>{vienePublicar ? "Crea tu cuenta para publicar" : "Crea tu cuenta"}</h1>
      <p className="formulario-intro">
        {vienePublicar
          ? "Cuando la tengas, inicias sesión y sigues directo al formulario de la vacante."
          : "Con una cuenta publicas vacantes y las editas cuando cambie algo del puesto."}
      </p>

      <form onSubmit={handleSubmit(registrar)} noValidate>
        <Campo id="nombre" etiqueta="Nombre" error={errors.nombre}>
          <input
            id="nombre"
            type="text"
            autoComplete="name"
            {...ariaCampo("nombre", { error: errors.nombre })}
            {...register("nombre", {
              validate: (valor) => valor.trim() !== "" || "Escribe tu nombre.",
            })}
          />
        </Campo>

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

        <Campo id="password" etiqueta="Contraseña" ayuda={AYUDA_PASSWORD} error={errors.password}>
          <div className="campo-password">
            <input
              id="password"
              type={tipoPassword}
              autoComplete="new-password"
              {...ariaCampo("password", { error: errors.password, ayuda: AYUDA_PASSWORD })}
              {...register("password", {
                required: "Escribe una contraseña.",
                minLength: {
                  value: MINIMO_PASSWORD,
                  message: `La contraseña necesita al menos ${MINIMO_PASSWORD} caracteres.`,
                },
                // Las mismas reglas que pide el modelo Usuarios en el backend
                validate: {
                  mayuscula: (valor) => /[A-Z]/.test(valor) || "Agrega al menos una letra mayúscula.",
                  numero: (valor) => /[0-9]/.test(valor) || "Agrega al menos un número.",
                },
              })}
            />
            <button
              type="button"
              className="ver-password"
              aria-pressed={verPassword}
              aria-controls="password repetir"
              onClick={() => setVerPassword((visible) => !visible)}
            >
              {verPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </Campo>

        <Campo id="repetir" etiqueta="Repite la contraseña" error={errors.repetir}>
          <input
            id="repetir"
            type={tipoPassword}
            autoComplete="new-password"
            {...ariaCampo("repetir", { error: errors.repetir })}
            {...register("repetir", {
              validate: (valor, { password }) =>
                valor === password || "Las contraseñas no coinciden.",
            })}
          />
        </Campo>

        <div className="acciones">
          <button type="submit" className="boton" disabled={isSubmitting}>
            {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
          </button>
        </div>
      </form>
    </div>
  );
};

// Confirmación en la misma página: más difícil de pasar por alto que un aviso que se va solo.
// El título recibe el foco para que el lector de pantalla anuncie el cambio.
const CuentaCreada = ({ nombre, email, desde }) => (
  <section className="cuenta-creada">
    <title>Cuenta creada – devJobs</title>

    <p className="cuenta-creada-marca">Cuenta creada</p>
    <h1 tabIndex={-1} ref={(titulo) => titulo?.focus()}>
      Listo, {nombre}
    </h1>
    <p className="formulario-intro">
      Tu cuenta quedó registrada con el correo <strong>{email}</strong>. Inicia sesión para
      publicar tu primera vacante.
    </p>

    <div className="cuenta-creada-acciones">
      {/* El correo va al login para que la persona solo escriba la contraseña */}
      <Link to="/iniciar-sesion" state={{ email, desde }} className="boton">
        {desde === "/vacantes/nueva" ? "Iniciar sesión y publicar" : "Iniciar sesión"}
      </Link>
      <Link to="/">Ver las vacantes</Link>
    </div>
  </section>
);
