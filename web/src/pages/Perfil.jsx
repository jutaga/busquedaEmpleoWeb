import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { editarPerfil } from "../api/usuarios.js";
import { useAlertas } from "../alertas/contexto.js";
import { Campo } from "../components/Campo.jsx";
import { CLAVE_SESION, useSesion } from "../sesion/useSesion.js";
import { ariaCampo } from "../utils/aria.js";

const MINIMO_PASSWORD = 8;
const AYUDA_PASSWORD = `Al menos ${MINIMO_PASSWORD} caracteres, con una mayúscula y un número.`;
const AYUDA_EMAIL = "Es el correo con el que inicias sesión.";

// Pone en cada campo el error que mandó la API ({ errores: { campo: "mensaje" } })
const marcarErrores = (error, setError) =>
  Object.entries(error.errores ?? {}).forEach(([campo, mensaje], i) =>
    setError(campo, { type: "servidor", message: mensaje }, { shouldFocus: i === 0 }),
  );

// Mi perfil: datos de la cuenta y cambio de contraseña, cada uno con su propio botón
export const Perfil = () => {
  const { usuario } = useSesion();

  return (
    <div className="formulario formulario-corto">
      <title>Mi perfil – devJobs</title>

      <h1>Mi perfil</h1>
      <p className="formulario-intro">
        Cambia tu nombre, tu correo o tu contraseña. Cada parte se guarda por separado.
      </p>

      {/* key: si cambia la cuenta, el formulario arranca con los datos nuevos */}
      <DatosCuenta key={usuario.id} usuario={usuario} />
      <CambiarPassword />

      <p className="formulario-pie">
        <Link to="/administracion">Volver a tus vacantes</Link>
      </p>
    </div>
  );
};

const DatosCuenta = ({ usuario }) => {
  const queryClient = useQueryClient();
  const { mostrarAlerta } = useAlertas();
  const { mutateAsync } = useMutation({ mutationFn: editarPerfil });

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: { nombre: usuario.nombre, email: usuario.email } });

  const guardar = async ({ nombre, email }) => {
    try {
      const respuesta = await mutateAsync({ nombre, email });
      // El encabezado y el panel leen la sesión: se actualizan sin volver a pedirla
      queryClient.setQueryData(CLAVE_SESION, respuesta.usuario);
      reset({ nombre: respuesta.usuario.nombre, email: respuesta.usuario.email });
      mostrarAlerta(
        "correcto",
        respuesta.usuario.email === usuario.email
          ? "Guardamos tus datos"
          : `Listo. Desde ahora inicias sesión con ${respuesta.usuario.email}`,
      );
    } catch (error) {
      if (error.status === 409) {
        setError(
          "email",
          { type: "servidor", message: "Ese correo ya lo usa otra cuenta." },
          { shouldFocus: true },
        );
        return;
      }
      marcarErrores(error, setError);
      mostrarAlerta("error", `No se pudieron guardar tus datos. ${error.message}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(guardar)} noValidate>
      <fieldset>
        <legend>Tus datos</legend>

        <Campo id="nombre" etiqueta="Nombre" error={errors.nombre}>
          <input
            id="nombre"
            type="text"
            autoComplete="name"
            {...ariaCampo("nombre", { error: errors.nombre })}
            {...register("nombre", {
              validate: (valor) => valor.trim() !== "" || "Escribe tu nombre.",
              maxLength: { value: 80, message: "El nombre es demasiado largo." },
            })}
          />
        </Campo>

        <Campo id="email" etiqueta="Correo" ayuda={AYUDA_EMAIL} error={errors.email}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            {...ariaCampo("email", { error: errors.email, ayuda: AYUDA_EMAIL })}
            {...register("email", {
              required: "Escribe tu correo.",
              pattern: {
                value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
                message: "Revisa el correo: debería verse como nombre@empresa.com.",
              },
            })}
          />
        </Campo>
      </fieldset>

      <div className="acciones acciones-seccion">
        {/* Sin cambios no hay nada que guardar */}
        <button type="submit" className="boton" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Guardando…" : "Guardar datos"}
        </button>
      </div>
    </form>
  );
};

const CambiarPassword = () => {
  const { mostrarAlerta } = useAlertas();
  const { mutateAsync } = useMutation({ mutationFn: editarPerfil });
  const [verActual, setVerActual] = useState(false);
  const [verNueva, setVerNueva] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { passwordActual: "", password: "", repetir: "" } });

  const cambiar = async ({ passwordActual, password }) => {
    try {
      await mutateAsync({ passwordActual, password });
      reset();
      setVerActual(false);
      setVerNueva(false);
      mostrarAlerta("correcto", "Cambiamos tu contraseña");
    } catch (error) {
      marcarErrores(error, setError);
      // La contraseña actual equivocada ya se ve en su campo: no hace falta otro aviso
      if (!error.errores?.passwordActual) {
        mostrarAlerta("error", `No se pudo cambiar la contraseña. ${error.message}`);
      }
    }
  };

  const tipoNueva = verNueva ? "text" : "password";

  return (
    <form onSubmit={handleSubmit(cambiar)} noValidate>
      <fieldset>
        <legend>Cambiar contraseña</legend>

        <Campo id="passwordActual" etiqueta="Contraseña actual" error={errors.passwordActual}>
          <div className="campo-password">
            <input
              id="passwordActual"
              type={verActual ? "text" : "password"}
              autoComplete="current-password"
              {...ariaCampo("passwordActual", { error: errors.passwordActual })}
              {...register("passwordActual", { required: "Escribe tu contraseña actual." })}
            />
            <button
              type="button"
              className="ver-password"
              aria-pressed={verActual}
              aria-controls="passwordActual"
              onClick={() => setVerActual((visible) => !visible)}
            >
              {verActual ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </Campo>

        <Campo id="password" etiqueta="Contraseña nueva" ayuda={AYUDA_PASSWORD} error={errors.password}>
          <div className="campo-password">
            <input
              id="password"
              type={tipoNueva}
              autoComplete="new-password"
              {...ariaCampo("password", { error: errors.password, ayuda: AYUDA_PASSWORD })}
              {...register("password", {
                required: "Escribe la contraseña nueva.",
                minLength: {
                  value: MINIMO_PASSWORD,
                  message: `La contraseña necesita al menos ${MINIMO_PASSWORD} caracteres.`,
                },
                maxLength: { value: 72, message: "La contraseña puede tener hasta 72 caracteres." },
                // Las mismas reglas que validarPerfil en el backend
                validate: {
                  mayuscula: (valor) => /[A-Z]/.test(valor) || "Agrega al menos una letra mayúscula.",
                  numero: (valor) => /[0-9]/.test(valor) || "Agrega al menos un número.",
                  distinta: (valor, { passwordActual }) =>
                    valor !== passwordActual || "La contraseña nueva es igual a la actual.",
                },
              })}
            />
            <button
              type="button"
              className="ver-password"
              aria-pressed={verNueva}
              aria-controls="password repetir"
              onClick={() => setVerNueva((visible) => !visible)}
            >
              {verNueva ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </Campo>

        <Campo id="repetir" etiqueta="Repite la contraseña nueva" error={errors.repetir}>
          <input
            id="repetir"
            type={tipoNueva}
            autoComplete="new-password"
            {...ariaCampo("repetir", { error: errors.repetir })}
            {...register("repetir", {
              validate: (valor, { password }) =>
                valor === password || "Las contraseñas no coinciden.",
            })}
          />
        </Campo>
      </fieldset>

      <div className="acciones acciones-seccion">
        <button type="submit" className="boton" disabled={isSubmitting}>
          {isSubmitting ? "Cambiando…" : "Cambiar contraseña"}
        </button>
      </div>
    </form>
  );
};
