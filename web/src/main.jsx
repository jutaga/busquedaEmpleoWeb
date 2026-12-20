import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import { AlertasProvider } from "./alertas/AlertasProvider.jsx";
import { router } from "./router.jsx";
import "./styles/app.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // los datos se consideran frescos 30 s
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AlertasProvider>
        <RouterProvider router={router} />
      </AlertasProvider>
    </QueryClientProvider>
  </StrictMode>,
);
