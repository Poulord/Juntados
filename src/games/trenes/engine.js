// Aventureros al tren, con mapa propio de la península.
import { assert, baraja, motor, nombre, siguiente } from "../mesa/base.js";
import {
  BILLETES,
  COLORES,
  PUNTOS,
  billete,
  larga,
  pagos,
  ruta,
  une,
} from "./mapa.js";

export const VAGONES = 32;
const TODAS = [...COLORES, "loco"];
const suya = (s, id) => {
  assert(s.phase === "juega", "Antes hay que elegir billetes.");
  assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
  assert(!s.oferta[id], "Primero quédate con algún billete.");
};
function saca(s) {
  if (!s.mazo.length) {
    s.mazo = baraja(s.descarte);
    s.descarte = [];
  }
  return s.mazo.pop() || null;
}
function repone(s) {
  for (let v = 0; v < 6; v++) {
    while (s.abiertas.length < 5) {
      const c = saca(s);
      if (!c) break;
      s.abiertas.push(c);
    }
    const locos = s.abiertas.filter((c) => c === "loco").length,
      resto = [...s.mazo, ...s.descarte].filter((c) => c !== "loco").length;
    // Tres locomotoras a la vista: se cambian las cinco, si hay con qué.
    if (locos < 3 || resto < 3) return;
    s.descarte.push(...s.abiertas);
    s.abiertas = [];
    s.barrido = true;
  }
}
function acabaTurno(s) {
  s.robada = false;
  if (s.quedan == null && s.vagones[s.turn] <= 2) {
    s.quedan = s.orden.length;
    s.aviso = s.turn;
  } else if (s.quedan != null) s.quedan--;
  if (s.quedan === 0) return cuenta(s);
  s.turn = siguiente(s.orden, s.turn);
}
const suyas = (s, id) => Object.keys(s.rutas).filter((r) => s.rutas[r] === id);
function cuenta(s) {
  s.phase = "finished";
  s.detalle = {};
  for (const p of s.orden) {
    const mias = suyas(s, p),
      billetes = s.billetes[p].map((b) => {
        const t = billete(b);
        return { id: b, ok: une(mias, t.a, t.b), puntos: t.puntos };
      });
    s.detalle[p] = {
      tramos: s.puntos[p],
      billetes,
      larga: larga(mias),
      premio: 0,
    };
  }
  const max = Math.max(...s.orden.map((p) => s.detalle[p].larga));
  for (const p of s.orden) {
    const d = s.detalle[p];
    if (max && d.larga === max) d.premio = 10;
    d.total =
      d.tramos +
      d.premio +
      d.billetes.reduce((n, b) => n + (b.ok ? b.puntos : -b.puntos), 0);
    d.cumplidos = d.billetes.filter((b) => b.ok).length;
    s.puntos[p] = d.total;
  }
  // Desempate: más billetes cumplidos y, si sigue, la línea más larga.
  const clave = (p) => [
    s.detalle[p].total,
    s.detalle[p].cumplidos,
    s.detalle[p].larga,
  ];
  const mejor = [...s.orden].sort((a, b) => {
    const x = clave(a),
      y = clave(b);
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
  });
  s.clasificacion = mejor;
  s.ganadores = mejor.filter((p) => clave(p).join() === clave(mejor[0]).join());
}
const puedeRobar = (s) => s.mazo.length + s.descarte.length > 0;
export default motor({
  min: 2,
  max: 5,
  crear(ids) {
    const orden = baraja(ids),
      mazo = baraja(
        TODAS.flatMap((c) => Array(c === "loco" ? 14 : 12).fill(c)),
      ),
      pila = baraja(BILLETES.map((b) => b.id)),
      s = {
        phase: "billetes",
        orden,
        turn: orden[0],
        mazo,
        descarte: [],
        abiertas: [],
        pila,
        manos: {},
        billetes: {},
        oferta: {},
        rutas: {},
        vagones: {},
        puntos: {},
        robada: false,
        quedan: null,
        aviso: null,
        ganadores: [],
      };
    for (const p of orden) {
      s.manos[p] = {};
      for (let i = 0; i < 4; i++) {
        const c = mazo.pop();
        s.manos[p][c] = (s.manos[p][c] || 0) + 1;
      }
      s.billetes[p] = [];
      s.oferta[p] = pila.splice(-4);
      s.vagones[p] = VAGONES;
      s.puntos[p] = 0;
    }
    repone(s);
    s.barrido = false;
    return s;
  },
  acciones: {
    queda(s, { billetes }, id) {
      const o = s.oferta[id],
        min = s.phase === "billetes" ? 2 : 1;
      assert(o, "No tienes billetes por elegir.");
      assert(
        Array.isArray(billetes) &&
          new Set(billetes).size === billetes.length &&
          billetes.every((b) => o.includes(b)),
        "Esos billetes no son tuyos.",
      );
      const tope = Math.min(min, o.length);
      assert(
        billetes.length >= tope,
        tope === 1 ? "Quédate al menos con uno." : "Quédate al menos con dos.",
      );
      s.billetes[id].push(...billetes);
      s.pila.unshift(...o.filter((b) => !billetes.includes(b)));
      delete s.oferta[id];
      s.last = { type: "queda", player: id, n: billetes.length };
      if (s.phase === "billetes") {
        if (!Object.keys(s.oferta).length) s.phase = "juega";
      } else acabaTurno(s);
    },
    pide(s, _a, id) {
      suya(s, id);
      assert(!s.robada, "Ya has robado: coge otra carta.");
      assert(s.pila.length, "No quedan billetes.");
      s.oferta[id] = s.pila.splice(-3);
      s.last = { type: "pide", player: id };
    },
    roba(s, { i }, id) {
      suya(s, id);
      s.barrido = false;
      let c;
      if (i === "mazo") {
        c = saca(s);
        assert(c, "El mazo está vacío.");
      } else {
        assert(Number.isInteger(i) && s.abiertas[i], "Ahí no hay carta.");
        c = s.abiertas[i];
        assert(
          !(c === "loco" && s.robada),
          "Una locomotora a la vista vale por dos cartas.",
        );
        s.abiertas.splice(i, 1);
        const nueva = saca(s);
        // La carta nueva cae en el mismo hueco.
        if (nueva) s.abiertas.splice(i, 0, nueva);
      }
      s.manos[id][c] = (s.manos[id][c] || 0) + 1;
      repone(s);
      s.last = { type: "roba", player: id, vista: i === "mazo" ? null : c };
      const otra = puedeRobar(s) || s.abiertas.some((x) => x !== "loco");
      if (s.robada || (c === "loco" && i !== "mazo") || !otra) acabaTurno(s);
      else s.robada = true;
    },
    ocupa(s, { ruta: rid, color }, id) {
      suya(s, id);
      assert(!s.robada, "Ya has robado: coge otra carta.");
      const r = ruta(rid);
      assert(r, "Ese recorrido no existe.");
      assert(!s.rutas[r.id], "Ese recorrido ya tiene dueño.");
      if (r.par && s.rutas[r.par]) {
        assert(s.rutas[r.par] !== id, "No puedes ocupar las dos vías.");
        assert(
          s.orden.length > 3,
          "Con dos o tres personas solo se usa una vía.",
        );
      }
      assert(s.vagones[id] >= r.n, "No te quedan vagones para eso.");
      const p = pagos(r, s.manos[id]).find((x) => x.color === color);
      assert(p, "Te faltan cartas.");
      if (p.normales) s.manos[id][color] -= p.normales;
      if (p.locos) s.manos[id].loco -= p.locos;
      s.descarte.push(
        ...Array(p.normales).fill(color),
        ...Array(p.locos).fill("loco"),
      );
      s.rutas[r.id] = id;
      s.vagones[id] -= r.n;
      s.puntos[id] += PUNTOS[r.n];
      repone(s);
      s.last = { type: "ocupa", player: id, ruta: r.id, puntos: PUNTOS[r.n] };
      acabaTurno(s);
    },
    pasa(s, _a, id) {
      suya(s, id);
      assert(!puedeRobar(s) && !s.abiertas.length, "Aún puedes robar cartas.");
      s.last = { type: "pasa", player: id };
      acabaTurno(s);
    },
  },
  auto(s, id) {
    if (s.oferta[id])
      return {
        type: "queda",
        billetes: [...s.oferta[id]]
          .sort((a, b) => billete(a).puntos - billete(b).puntos)
          .slice(0, s.phase === "billetes" ? 2 : 1),
      };
    if (s.phase !== "juega" || s.turn !== id) return null;
    if (puedeRobar(s)) return { type: "roba", i: "mazo" };
    const i = s.abiertas.findIndex((c) => c !== "loco");
    if (i >= 0) return { type: "roba", i };
    return s.abiertas.length && !s.robada
      ? { type: "roba", i: 0 }
      : { type: "pasa" };
  },
  proyectar(s, id) {
    const { mazo, descarte, pila, manos, billetes, oferta, ...resto } = s,
      mias = suyas(s, id);
    return {
      ...resto,
      mazo: mazo.length + descarte.length,
      pila: pila.length,
      mano: manos[id],
      cartas: Object.fromEntries(
        s.orden.map((p) => [
          p,
          Object.values(manos[p]).reduce((a, b) => a + b, 0),
        ]),
      ),
      cuantos: Object.fromEntries(s.orden.map((p) => [p, billetes[p].length])),
      billetes: billetes[id].map((b) => {
        const t = billete(b);
        return { id: b, ok: une(mias, t.a, t.b) };
      }),
      oferta: oferta[id] || null,
      eligiendo: Object.keys(oferta),
    };
  },
});
