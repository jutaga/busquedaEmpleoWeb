import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { postularse } from "../api/vacantes.js";
import { useAlertas } from "../alertas/contexto.js";
import { ariaCampo } from "../utils/aria.js";
import { Campo } from "./Campo.jsx";

const MAXIMO_MB = 2;
const AYUDA_CV = `Solo PDF, hasta ${MAXIMO_MB} MB.`;

const esPdf = (archivo) =>
  archivo.type === "application/pdf" || archivo.name.toLowerCase().endsWith(".pdf");

// Formulario para postularse a una vacante: nombre, correo y hoja de vida en PDF.
// No pide cuenta: cualquiera puede postularse.
export const FormularioPostulacion = ({ vacante }) => {
  const { mostrarAlerta } = useAlertas();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { nombre: "", email: "", cv: undefined } });

  const { mutateAsync, isSuccess, variables } = useMutation({
    mutationFn: (datos) => postularse(vacante.url, datos),
  });

  const enviar = async ({ nombre, email, cv }) => {
    try {
      await mutateAsync({ nombre, email, cv: cv[0] });
    } catch (error) {
      if (error.status === 413) {
        setError("cv", { type: "servidor", message: `El archivo pesa más de ${MAXIMO_MB} MB.` }, { shouldFocus: true });
        return;
      }
      Object.entries(error.errores ?? {}).forEach(([campo, mensaje], i) =>
        setError(campo, { type: "servidor", message: mensaje }, { shouldFocus: i === 0 }),
      );
      mostrarAlerta("error", `No se pudo enviar tu postulación. ${error.message}`);
    }
  };

  if (isSuccess) {
    return (
      <div className="postulacion-enviada">
        <p className="marca-exito">Postulación enviada</p>
        {/* El foco va al título para que el lector de pantalla anuncie el cambio */}
        <h3 tabIndex={-1} ref={(titulo) => titulo?.focus()}>
          Gracias, {variables.nombre.trim()}
        </h3>
        <p>
          {vacante.empresa ?? "La empresa"} recibió tu hoja de vida. Si tu perfil encaja, te
          escribirán a <strong>{variables.email.trim()}</strong>.
        </p>
        <Link to="/">Ver más vacantes</Link>
      </div>
    );
  }

  return (
    <form className="postulacion-formulario" onSubmit={handleSubmit(enviar)} noValidate>
      <Campo id="postulante-nombre" etiqueta="Nombre completo" error={errors.nombre}>
        <input
          id="postulante-nombre"
          type="text"
          autoComplete="name"
          {...ariaCampo("postulante-nombre", { error: errors.nombre })}
          {...register("nombre", {
            validate: (valor) => valor.trim() !== "" || "Escribe tu nombre.",
            maxLength: { value: 80, message: "El nombre es demasiado largo." },
          })}
        />
      </Campo>

      <Campo id="postulante-email" etiqueta="Correo" error={errors.email}>
        <input
          id="postulante-email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...ariaCampo("postulante-email", { error: errors.email })}
          {...register("email", {
            required: "Escribe tu correo.",
            pattern: {
              value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
              message: "Revisa el correo: debería verse como nombre@correo.com.",
            },
          })}
        />
      </Campo>

      <Campo id="postulante-cv" etiqueta="Hoja de vida" ayuda={AYUDA_CV} error={errors.cv}>
        <input
          id="postulante-cv"
          type="file"
          accept="application/pdf,.pdf"
          {...ariaCampo("postulante-cv", { error: errors.cv, ayuda: AYUDA_CV })}
          {...register("cv", {
            validate: {
              elegido: (archivos) => archivos?.length > 0 || "Adjunta tu hoja de vida en PDF.",
              pdf: (archivos) => esPdf(archivos[0]) || "El archivo tiene que ser un PDF.",
              tamano: (archivos) =>
                archivos[0].size <= MAXIMO_MB * 1024 * 1024 ||
                `El archivo pesa más de ${MAXIMO_MB} MB.`,
            },
          })}
        />
      </Campo>

      <div className="acciones acciones-postulacion">
        <button type="submit" className="boton" disabled={isSubmitting}>
          {isSubmitting ? "Enviando…" : "Enviar postulación"}
        </button>
      </div>
    </form>
  );
};
