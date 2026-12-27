import { raya } from "../raya/reglas.js";
// Gana la serie quien llegue antes a las victorias acordadas. Los empates no cuentan.
export default raya({
  cols: 7,
  rows: 6,
  need: 4,
  gravedad: true,
  puntos: { gana: 1, empata: 0 },
  terminada: (s) => s.ganador && s.puntos[s.ganador] >= s.serie,
});
