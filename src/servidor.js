// Dónde están las salas. En GitHub Pages no hay Node: el servidor vive en otra
// dirección (VITE_SERVER_URL) o todavía no existe, y entonces solo hay guías y ruleta.
export const servidor = import.meta.env.VITE_SERVER_URL || undefined,
  sinSalas = !!import.meta.env.VITE_PAGES && !servidor;
