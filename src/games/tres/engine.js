import { raya } from "../raya/reglas.js";
// Seis partidas: dos puntos por ganar y uno por empatar. O una sola, si hay prisa.
export default raya({
  cols: 3,
  rows: 3,
  need: 3,
  gravedad: false,
  puntos: { gana: 2, empata: 1 },
  terminada: (s) => s.partida >= s.serie,
});
