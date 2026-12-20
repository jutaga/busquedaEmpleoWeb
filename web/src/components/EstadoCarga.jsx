// Mensajes para cuando los datos están cargando o la API falla

export const Cargando = ({ children }) => (
  <p className="estado-carga" role="status">
    {children}
  </p>
);

export const ErrorCarga = ({ error, onReintentar }) => (
  <div className="error-carga" role="alert">
    <p>
      <strong>No se pudo cargar la información.</strong> {error?.message}
      {/* status 0: ni siquiera se pudo hablar con la API (servidor apagado en desarrollo) */}
      {error?.status === 0 ? " Revisa que la API esté corriendo y vuelve a intentarlo." : null}
    </p>
    <button type="button" className="boton boton-secundario" onClick={onReintentar}>
      Reintentar
    </button>
  </div>
);
