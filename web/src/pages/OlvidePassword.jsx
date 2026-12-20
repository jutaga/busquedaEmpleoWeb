import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router";
import { olvidePassword } from "../api/usuarios.js";
import { Campo } from "../components/Campo.jsx";
import { useSesion } from "../sesion/useSesion.js";
import { ariaCampo } from "../utils/aria.js";

export const OlvidePassword = () => {
  const { usuario } = useSesion();
  // email: lo que ya había escrito en el login, para no pedirlo dos veces
  const { email: emailLogin = "" } = useLocation().state ?? {};
  const [enviadoA, setEnviadoA] = useState("");
  const [errorGeneral, setErrorGeneral] = useState("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: emailLogin } });

  // Lo que va escribiendo: se pasa a la otra página para no pedir el correo dos veces
  const emailEscrito = useWatch({ control, name: "email" });

  const { mutateAsync, isPending } = useMutation({ mutationFn: olvidePassword });

  // Con sesión, la contraseña se cambia desde el perfil
  if (usuario) return <Navigate to="/perfil" replace />;

  const enviar = async ({ email }) => {
    setErrorGeneral("");
    try {
      await mutateAsync(email.trim());
      setEnviadoA(email.trim());
    } catch (error) {
      setErrorGeneral(`No pudimos enviar el enlace. ${error.message}`);
    }
  };

  if (enviadoA) {
    return (
      <section className="cuenta-creada">
        <title>Revisa tu correo – devJobs</title>

        <p className="marca-exito">Enlace enviado</p>
        <h1 tabIndex={-1} ref={(titulo) => titulo?.focus()}>
          Revisa tu correo
        </h1>
        <p className="formulario-intro">
          Si <strong>{enviadoA}</strong> tiene una cuenta en devJobs, te llegará un correo con un
          enlace para elegir una contraseña nueva. El enlace sirve durante 1 hora.
        </p>
        <p className="nota-correo">
          ¿No aparece en unos minutos? Mira en la carpeta de spam o revisa que el correo esté bien
          escrito.
        </p>

        <div className="cuenta-creada-acciones">
          <Link to="/iniciar-sesion" state={{ email: enviadoA }} className="boton">
            Volver a iniciar sesión
          </Link>
          <button
            type="button"
            className="enlace-boton"
            disabled={isPending}
            onClick={() => enviar({ email: enviadoA })}
          >
            {isPending ? "Enviando…" : "Enviar el enlace otra vez"}
          </button>
          <button type="button" className="enlace-boton" onClick={() => setEnviadoA("")}>
            Usar otro correo
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="formulario formulario-corto">
      <title>Olvidé mi contraseña – devJobs</title>

      <h1>¿Olvidaste tu contraseña?</h1>
      <p className="formulario-intro">
        Escribe el correo con el que entras a devJobs y te enviamos un enlace para elegir una nueva.
      </p>

      <form onSubmit={handleSubmit(enviar)} noValidate>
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

        {errorGeneral ? (
          <p className="error-formulario" role="alert">
            {errorGeneral}
          </p>
        ) : null}

        <div className="acciones">
          <button type="submit" className="boton" disabled={isSubmitting}>
            {isSubmitting ? "Enviando…" : "Enviar enlace"}
          </button>
        </div>
      </form>

      <p className="formulario-pie">
        ¿Ya la recordaste?{" "}
        <Link to="/iniciar-sesion" state={{ email: emailEscrito }}>
          Inicia sesión
        </Link>
      </p>
    </div>
  );
};
