import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router";
import { Campo } from "./Campo.jsx";
import { EditorDescripcion } from "./EditorDescripcion.jsx";
import { SelectorSkills } from "./SelectorSkills.jsx";
import { ariaCampo } from "../utils/aria.js";

const CONTRATOS = ["Tiempo completo", "Medio tiempo", "Freelance", "Por proyecto"];

const AYUDA = {
  ubicacion: "Ciudad, o “Remoto” si se puede trabajar desde cualquier lugar.",
  salario: "Si lo indicas, aparece resaltado en el listado.",
  descripcion: "Qué hará la persona, qué buscan y qué ofrecen. Usa títulos y listas para ordenarlo.",
};

const VACANTE_VACIA = {
  titulo: "",
  empresa: "",
  ubicacion: "",
  salario: "",
  contrato: "",
  descripcion: "",
  skills: [],
};

const obligatorio = (mensaje) => ({
  validate: (valor) => valor.trim() !== "" || mensaje,
});

// Formulario de vacante que usan "Publicar" y "Editar".
// onGuardar(datos) es async: si lanza un error con { errores: { campo: "mensaje" } }
// (validación del backend), cada mensaje se muestra en su campo.
export const FormularioVacante = ({
  valoresIniciales = VACANTE_VACIA,
  onGuardar,
  textoBoton,
  textoGuardando,
  cancelarA = "/",
}) => {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: valoresIniciales });

  // Una vacante vieja puede traer un contrato que ya no está en la lista: se conserva
  const actual = valoresIniciales.contrato;
  const contratos = actual && !CONTRATOS.includes(actual) ? [...CONTRATOS, actual] : CONTRATOS;

  const enviar = async (datos) => {
    try {
      await onGuardar(datos);
    } catch (error) {
      Object.entries(error.errores ?? {}).forEach(([campo, mensaje]) =>
        setError(campo, { type: "servidor", message: mensaje }, { shouldFocus: true }),
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate>
      <fieldset>
        <legend>El puesto</legend>

        <Campo id="titulo" etiqueta="Título del puesto" error={errors.titulo}>
          <input
            id="titulo"
            type="text"
            placeholder="Ej. Desarrollador Node.js semi senior"
            {...ariaCampo("titulo", { error: errors.titulo })}
            {...register("titulo", obligatorio("Escribe el título del puesto."))}
          />
        </Campo>

        <Campo id="empresa" etiqueta="Empresa" error={errors.empresa}>
          <input id="empresa" type="text" autoComplete="organization" {...register("empresa")} />
        </Campo>

        <Campo id="ubicacion" etiqueta="Ubicación" ayuda={AYUDA.ubicacion} error={errors.ubicacion}>
          <input
            id="ubicacion"
            type="text"
            {...ariaCampo("ubicacion", { error: errors.ubicacion, ayuda: AYUDA.ubicacion })}
            {...register("ubicacion", obligatorio("Indica la ciudad, o escribe “Remoto”."))}
          />
        </Campo>

        <div className="campo-fila">
          <Campo id="salario" etiqueta="Salario (opcional)" ayuda={AYUDA.salario} error={errors.salario}>
            <input
              id="salario"
              type="text"
              placeholder="Ej. USD 2.500 al mes"
              {...ariaCampo("salario", { error: errors.salario, ayuda: AYUDA.salario })}
              {...register("salario")}
            />
          </Campo>

          <Campo id="contrato" etiqueta="Tipo de contrato" error={errors.contrato}>
            <select id="contrato" {...register("contrato")}>
              <option value="">Sin especificar</option>
              {contratos.map((contrato) => (
                <option key={contrato} value={contrato}>
                  {contrato}
                </option>
              ))}
            </select>
          </Campo>
        </div>
      </fieldset>

      <fieldset>
        <legend>Descripción</legend>
        <Campo
          id="descripcion"
          etiqueta="Describe el puesto"
          ayuda={AYUDA.descripcion}
          error={errors.descripcion}
        >
          <Controller
            name="descripcion"
            control={control}
            render={({ field }) => (
              <EditorDescripcion
                id="descripcion"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                {...ariaCampo("descripcion", {
                  error: errors.descripcion,
                  ayuda: AYUDA.descripcion,
                })}
              />
            )}
          />
        </Campo>
      </fieldset>

      <fieldset>
        <legend>Tecnologías</legend>
        <p className="campo-ayuda" id="skills-ayuda">
          Marca las que pide el puesto. Se muestran en el listado para que la gente las encuentre al
          buscar.
        </p>
        <Controller
          name="skills"
          control={control}
          render={({ field }) => (
            <SelectorSkills
              value={field.value}
              onChange={field.onChange}
              aria-describedby="skills-ayuda"
            />
          )}
        />
      </fieldset>

      <div className="acciones">
        <Link to={cancelarA}>Cancelar</Link>
        <button type="submit" className="boton" disabled={isSubmitting}>
          {isSubmitting ? textoGuardando : textoBoton}
        </button>
      </div>
    </form>
  );
};
