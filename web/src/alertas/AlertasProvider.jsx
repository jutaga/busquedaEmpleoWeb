import { useCallback, useMemo, useState } from "react";
import { AlertasContext } from "./contexto.js";

const TIEMPO_VISIBLE = 3000; // 3 segundos
const TIEMPO_SALIDA = 300; // lo que dura la animación .desaparecer en app.css

let siguienteId = 0;

// Avisos breves abajo de la pantalla (estilos .alertas / .alerta en app.css)
export const AlertasProvider = ({ children }) => {
  const [alertas, setAlertas] = useState([]);

  const mostrarAlerta = useCallback((tipo, texto) => {
    const id = ++siguienteId;
    setAlertas((actuales) => [...actuales, { id, tipo, texto, saliendo: false }]);

    setTimeout(() => {
      setAlertas((actuales) =>
        actuales.map((a) => (a.id === id ? { ...a, saliendo: true } : a)),
      );
    }, TIEMPO_VISIBLE);

    setTimeout(() => {
      setAlertas((actuales) => actuales.filter((a) => a.id !== id));
    }, TIEMPO_VISIBLE + TIEMPO_SALIDA);
  }, []);

  const valor = useMemo(() => ({ mostrarAlerta }), [mostrarAlerta]);

  return (
    <AlertasContext value={valor}>
      {children}

      {/* Siempre presente: los lectores de pantalla solo anuncian
          lo que aparece dentro de una región role="status" que ya existía */}
      <div className="alertas" role="status">
        {alertas.map((alerta) => (
          <p
            key={alerta.id}
            className={`alerta ${alerta.tipo}${alerta.saliendo ? " desaparecer" : ""}`}
          >
            {alerta.texto}
          </p>
        ))}
      </div>
    </AlertasContext>
  );
};
