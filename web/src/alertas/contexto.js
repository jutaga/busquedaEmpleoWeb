import { createContext, use } from "react";

export const AlertasContext = createContext(null);

// Uso: const { mostrarAlerta } = useAlertas();
//      mostrarAlerta("correcto", "Vacante publicada");
//      mostrarAlerta("error", "No se pudo publicar la vacante");
export const useAlertas = () => {
  const contexto = use(AlertasContext);
  if (!contexto) throw new Error("useAlertas debe usarse dentro de <AlertasProvider>");
  return contexto;
};
