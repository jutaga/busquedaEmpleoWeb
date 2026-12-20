import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router";
import { restablecerPassword } from "../api/usuarios.js";
import { Campo } from "../components/Campo.jsx";
import { ariaCampo } from "../utils/aria.js";

const MINIMO_PASSWORD = 8;
const AYUDA_PASSWORD = `Al menos ${MINIMO_PASSWORD} caracteres, con una mayúscula y un número.`;

// Se abre desde el enlace del correo: /restablecer-password/:token
export const RestablecerPassword = () => {
  const { token } = useParams();
  // "formulario" → "lista" (se cambió) o "vencido" (el enlace ya no sirve)
  const [estado, setEstado] = useState("formulario");
  const [errorGeneral, setErrorGeneral] = useState("");
  const [verPassword, setVerPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { password: "", repetir: "" } });

  const { mutateAsync } = useMutation({
    mutationFn: ({ password }) => restablecerPassword(token, password),
  });

  const guardar = async (datos) => {
    setErrorGeneral("");
    try {
      await mutateAsync(datos);
      setEstado("lista");
    } catch (error) {
      const errores = Object.entries(error.errores ?? {});
      if (errores.length) {
        // La contraseña no cumple alguna regla del backend: se marca en su campo
        errores.forEach(([campo, mensaje]) =>
          setError(campo, { type: "servidor", message: mensaje }),
        );
      } else if (error.status === 400 || error.status === 404) {
        setEstado("vencido");
      } else {
        setErrorGeneral(`No se pudo guardar la contraseña. ${error.message}`);
      }
    }
  };

  if (estado === "lista") {
    return (
      <section className="cuenta-creada">
        <title>Contraseña cambiada – devJobs</title>

        <p className="marca-exito">Contraseña cambiada</p>
        <h1 tabIndex={-1} ref={(titulo) => titulo?.focus()}>
          Ya puedes entrar con tu contraseña nueva
        </h1>
        <p className="formulario-intro">
          El enlace del correo dejó de servir, así que nadie más puede usarlo.
        </p>

        <div className="cuenta-creada-acciones">
          <Link to="/iniciar-sesion" className="boton">
            Iniciar sesión
          </Link>
          <Link to="/">Ver las vacantes</Link>
        </div>
      </section>
    );
  }

  if (estado === "vencido") {
    return (
      <section className="cuenta-creada">
        <title>Enlace vencido – devJobs</title>

        <h1 tabIndex={-1} ref={(titulo) => titulo?.focus()}>
          Este enlace ya no sirve
        </h1>
        <p className="formulario-intro">
          Los enlaces para cambiar la contraseña duran 1 hora y se usan una sola vez. Si pediste
          varios, solo sirve el del último correo.
        </p>

        <div className="cuenta-creada-acciones">
          <Link to="/olvide-password" className="boton">
            Pedir un enlace nuevo
          </Link>
          <Link to="/iniciar-sesion">Iniciar sesión</Link>
        </div>
      </section>
    );
  }

  const tipo = verPassword ? "text" : "password";

  return (
    <div className="formulario formulario-corto">
      <title>Elige una contraseña nueva – devJobs</title>

      <h1>Elige una contraseña nueva</h1>
      <p className="formulario-intro">
        Después de guardarla entras con ella. La anterior deja de funcionar.
      </p>

      <form onSubmit={handleSubmit(guardar)} noValidate>
        <Campo id="password" etiqueta="Contraseña nueva" ayuda={AYUDA_PASSWORD} error={errors.password}>
          <div className="campo-password">
            <input
              id="password"
              type={tipo}
              autoComplete="new-password"
              autoFocus
              {...ariaCampo("password", { error: errors.password, ayuda: AYUDA_PASSWORD })}
              {...register("password", {
                required: "Escribe la contraseña nueva.",
                minLength: {
                  value: MINIMO_PASSWORD,
                  message: `La contraseña necesita al menos ${MINIMO_PASSWORD} caracteres.`,
                },
                maxLength: { value: 72, message: "La contraseña puede tener hasta 72 caracteres." },
                // Las mismas reglas que validarCuenta en el backend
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

        <Campo id="repetir" etiqueta="Repite la contraseña nueva" error={errors.repetir}>
          <input
            id="repetir"
            type={tipo}
            autoComplete="new-password"
            {...ariaCampo("repetir", { error: errors.repetir })}
            {...register("repetir", {
              validate: (valor, { password }) =>
                valor === password || "Las contraseñas no coinciden.",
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
            {isSubmitting ? "Guardando…" : "Guardar contraseña"}
          </button>
        </div>
      </form>
    </div>
  );
};
