// Vistas de los juegos con sala. Se cargan solo al empezar una partida.
// Cada juego nuevo exporta por defecto un componente ({ room, act }) en src/games/<id>/View.jsx.
import { lazy } from "react";
const modules = import.meta.glob("./*/View.jsx");
export const views = {
  catan: lazy(() => import("./Catan.jsx")),
  impostor: lazy(() => import("./Impostor.jsx")),
  trivial: lazy(() => import("./PartyGames.jsx")),
  cartas: lazy(() => import("./PartyGames.jsx")),
};
for (const [file, load] of Object.entries(modules))
  views[file.split("/")[1]] = lazy(load);
