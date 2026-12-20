import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout.jsx";
import { Home } from "./pages/Home.jsx";
import { Vacante } from "./pages/Vacante.jsx";
import { NoEncontrada } from "./pages/NoEncontrada.jsx";
import { CrearCuenta } from "./pages/CrearCuenta.jsx";
import { IniciarSesion } from "./pages/IniciarSesion.jsx";
import { RequiereSesion } from "./components/RequiereSesion.jsx";
import { Panel } from "./pages/Panel.jsx";
import { Perfil } from "./pages/Perfil.jsx";
import { Candidatos } from "./pages/Candidatos.jsx";
import { OlvidePassword } from "./pages/OlvidePassword.jsx";
import { RestablecerPassword } from "./pages/RestablecerPassword.jsx";
import { Cargando } from "./components/EstadoCarga.jsx";
import { cargarEditarVacante, cargarNuevaVacante } from "./utils/precarga.js";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "vacantes/:url",
        element: <Vacante />,
      },
      {
        // Rutas que necesitan sesión: sin ella, RequiereSesion lleva al login
        element: <RequiereSesion />,
        children: [
          {
            path: "administracion",
            element: <Panel />,
          },
          {
            path: "perfil",
            element: <Perfil />,
          },
          {
            path: "vacantes/:url/candidatos",
            element: <Candidatos />,
          },
          {
            path: "vacantes/nueva",
            // Se ve dentro del layout mientras llega el código del formulario (al abrir la URL directo)
            hydrateFallbackElement: <Cargando>Cargando el formulario…</Cargando>,
            // Se carga solo al entrar: así el editor (Tiptap, lo más pesado) no va en el bundle inicial
            lazy: async () => {
              const { NuevaVacante } = await cargarNuevaVacante();
              return { Component: NuevaVacante };
            },
          },
          {
            path: "vacantes/:url/editar",
            hydrateFallbackElement: <Cargando>Cargando el formulario…</Cargando>,
            lazy: async () => {
              const { EditarVacante } = await cargarEditarVacante();
              return { Component: EditarVacante };
            },
          },
        ],
      },
      {
        path: "iniciar-sesion",
        element: <IniciarSesion />,
      },
      {
        path: "crear-cuenta",
        element: <CrearCuenta />,
      },
      {
        path: "olvide-password",
        element: <OlvidePassword />,
      },
      {
        // El enlace del correo trae el token
        path: "restablecer-password/:token",
        element: <RestablecerPassword />,
      },
      {
        path: "*",
        element: <NoEncontrada />,
      },
    ],
  },
]);
