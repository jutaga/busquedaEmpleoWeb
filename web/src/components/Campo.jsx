// Un campo del formulario: etiqueta, ayuda opcional, el control y su error.
// El control (input, select, editor…) va como children; para enlazarlo
// con la ayuda y el error usa ariaCampo() de utils/aria.js.
export const Campo = ({ id, etiqueta, ayuda, error, children }) => (
  <div className="campo">
    <label htmlFor={id} id={`${id}-label`}>
      {etiqueta}
    </label>
    {ayuda ? (
      <p className="campo-ayuda" id={`${id}-ayuda`}>
        {ayuda}
      </p>
    ) : null}
    {children}
    {error ? (
      <p className="campo-error" id={`${id}-error`}>
        {error.message}
      </p>
    ) : null}
  </div>
);
