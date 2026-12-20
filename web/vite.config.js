import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Las peticiones a /api se reenvían al backend de Express.
    // Así el navegador ve un solo sitio: sin CORS y con las cookies de sesión funcionando.
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
