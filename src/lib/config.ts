/** Configuración del Sistema LiDAR Inteligente */

const dev = import.meta.env.DEV;
const url = import.meta.env.VITE_BACKEND_URL;
const BACKEND_URL = url || (dev ? "http://localhost:8000" : "/api");

/** true = modo local, no hace health check ni peticiones al backend (evita errores de conexión) */
export const localOnly =
  import.meta.env.VITE_LOCAL_ONLY === "true" || import.meta.env.VITE_LOCAL_ONLY === "1";

export const config = {
  backendUrl: BACKEND_URL,
  apiBase: `${BACKEND_URL}/api/v1`,
  localOnly,
};
