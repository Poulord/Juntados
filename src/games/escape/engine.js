// Escape room «El faro de Punta Perdida». Estado compartido por todo el equipo.
// La guía con la solución está en docs/ESCAPE_ROOM_SOLUCION.md.
import {
  assert,
  azar,
  baraja,
  elige,
  entero,
  motor,
  nombre,
} from "../mesa/base.js";
import {
  COLORES,
  CONSTELACIONES,
  LADO_TUBOS,
  OBJETOS,
  SALAS,
  SIMBOLOS,
  fluye,
  gira,
} from "./datos.js";
import { DIARIO, FAROS, PALABRAS, PISTAS } from "./guion.js";

const N = LADO_TUBOS;
// Camino al azar de la entrada a la salida; el resto de tubos despista.
function tuberia() {
  const camino = [];
  const anda = (x, y) => {
    const i = y * N + x;
    if (x < 0 || y < 0 || x >= N || y >= N || camino.includes(i)) return false;
    camino.push(i);
    if (i === N * N - 1 && camino.length >= 9) return true;
    if (i !== N * N - 1)
      for (const [dx, dy] of baraja([
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]))
        if (anda(x + dx, y + dy)) return true;
    camino.pop();
    return false;
  };
  anda(0, 0);
  const lado = (a, b) => ({ 1: 2, "-1": 8, [N]: 4, [-N]: 1 })[b - a],
    tubos = Array.from({ length: N * N }, (_, i) => {
      const k = camino.indexOf(i);
      if (k < 0) return elige([3, 5, 3, 7]);
      return (
        (k ? lado(i, camino[k - 1]) : 8) |
        (k < camino.length - 1 ? lado(i, camino[k + 1]) : 2)
      );
    });
  let revueltos;
  do
    revueltos = tubos.map((t) => {
      for (let n = azar(4); n > 0; n--) t = gira(t);
      return t;
    });
  while (fluye(revueltos));
  return revueltos;
}
function sortea() {
  const numeros = baraja([1, 2, 3, 4, 5, 6]),
    azulejos = SIMBOLOS.map((id, i) => ({ id, n: numeros[i] })),
    postal = baraja(SIMBOLOS).slice(0, 3),
    hora = 3 + azar(7),
    minuto = (1 + azar(11)) * 5,
    palabra = elige(PALABRAS),
    usadas = {},
    dias = baraja(Array.from({ length: 27 }, (_, i) => i + 2))
      .slice(0, 5)
      .sort((a, b) => a - b);
  let banderas;
  do banderas = Array.from({ length: 6 }, () => azar(2));
  while (
    // Ni todas iguales ni capicúa: en el espejo tiene que cambiar algo.
    new Set(banderas).size < 2 ||
    banderas.join() === [...banderas].reverse().join()
  );
  const cielo = baraja(Object.keys(CONSTELACIONES)),
    signos = baraja(SIMBOLOS),
    vistos = new Set(),
    placa = FAROS.map((faro) => {
      let luz;
      do luz = Array.from({ length: 5 }, () => (azar(2) ? "-" : ".")).join("");
      while (vistos.has(luz) || new Set(luz).size < 2);
      vistos.add(luz);
      return { faro, luz };
    });
  return {
    azulejos: baraja(azulejos),
    postal,
    hora,
    minuto,
    palabra,
    diario: baraja(
      [...palabra].map((l, i) => {
        usadas[l] = (usadas[l] ?? -1) + 1;
        return { dia: dias[i], texto: DIARIO[l][usadas[l]] };
      }),
    ),
    valvulas: baraja(Object.keys(COLORES)),
    banderas,
    mapa: cielo.map((c, i) => ({ constelacion: c, signo: signos[i] })),
    cielo: baraja(cielo).slice(0, 3),
    placa: baraja(placa),
  };
}
const solucion = (s) => {
  const c = s.clave;
  return {
    cajon: c.postal.map((p) => c.azulejos.find((a) => a.id === p).n).join(""),
    radio: `${c.hora}${String(c.minuto).padStart(2, "0")}`,
    baul: c.palabra,
    senal: c.placa.find((p) => p.faro === FAROS[0]).luz,
    palancas: [...c.banderas].reverse(),
    lente: c.cielo.map((x) =>
      SIMBOLOS.indexOf(c.mapa.find((m) => m.constelacion === x).signo),
    ),
  };
};
const tiene = (s, o) => s.inventario.includes(o);
const quita = (s, ...o) =>
  (s.inventario = s.inventario.filter((x) => !o.includes(x)));
const da = (s, ...o) => s.inventario.push(...o);
function anota(s, id, texto, tipo = "hallazgo") {
  s.last = { type: tipo, player: id, texto };
  s.bitacora = [...s.bitacora, { quien: id, texto }].slice(-30);
}
function resuelve(s, que, id, texto) {
  s.hecho[que] = true;
  anota(s, id, texto, "resuelto");
}
const abierta = (s, sala) =>
  ({
    cocina: true,
    cuarto: !!s.hecho.puerta,
    maquinas: !!s.hecho.trampilla,
    linterna: !!s.hecho.generador,
  })[sala];
// Acertijos que ya se pueden trabajar. De estos se puede pedir ayuda.
const vivos = (s) => {
  const h = s.hecho,
    ver = {
      cajon: true,
      rejilla: true,
      gato: h.puerta,
      radio: h.puerta,
      baul: h.puerta,
      farol: h.trampilla,
      tubos: h.farol,
      valvulas: h.farol,
      palancas: h.farol,
      lente: h.generador,
      bombilla: h.generador,
      senal: h.lente && h.bombilla,
    };
  return Object.keys(PISTAS).filter((k) => ver[k] && !h[k]);
};
// Tres fallos seguidos en un cierre lo atascan veinte segundos.
function prueba(s, cierre, bien, id) {
  assert(
    !(s.atasco[cierre] > Date.now()),
    "Se ha atascado de tanto forzarlo. Espera unos segundos.",
  );
  if (bien) return true;
  s.fallos[cierre] = (s.fallos[cierre] || 0) + 1;
  s.errores++;
  if (s.fallos[cierre] >= 3) {
    s.fallos[cierre] = 0;
    s.atasco[cierre] = Date.now() + 20000;
  }
  s.last = { type: "fallo", player: id, cierre };
  return false;
}
// Lo que se puede coger sin más, y qué hace falta para verlo.
const SUELTOS = {
  iman: { sala: "cocina" },
  cuerda: { sala: "cocina" },
  lata: { sala: "cocina" },
  pila: { sala: "cocina" },
  abrelatas: { sala: "cuarto" },
};
const MEZCLAS = [
  ["iman", "cuerda", "anzuelo", "ata el imán a la cuerda"],
  ["lata", "abrelatas", "sardinas", "abre la lata de sardinas"],
];
const USOS = {
  anzuelo: {
    en: "rejilla",
    sala: "cocina",
    hace(s, id) {
      quita(s, "anzuelo");
      da(s, "llave");
      resuelve(s, "rejilla", id, "pesca una llave de la rejilla");
    },
  },
  llave: {
    en: "puerta",
    sala: "cocina",
    hace(s, id) {
      quita(s, "llave");
      s.hecho.puerta = true;
      anota(s, id, "abre el cuarto de Anselmo", "abre");
    },
  },
  manivela: {
    en: "trampilla",
    sala: "cocina",
    hace(s, id) {
      quita(s, "manivela");
      s.hecho.trampilla = true;
      anota(s, id, "abre la trampilla de las máquinas", "abre");
    },
  },
  sardinas: {
    en: "gato",
    sala: "cocina",
    hace(s, id) {
      quita(s, "sardinas");
      da(s, "fusible");
      resuelve(s, "gato", id, "soborna al gato y encuentra un fusible");
    },
  },
  pila: {
    en: "radio",
    sala: "cuarto",
    hace(s, id) {
      quita(s, "pila");
      s.hecho.pila = true;
      anota(s, id, "le pone la pila a la radio");
    },
  },
  fusible: {
    en: "palancas",
    sala: "maquinas",
    hace(s, id) {
      conLuz(s);
      quita(s, "fusible");
      s.hecho.fusible = true;
      anota(s, id, "coloca el fusible en el cuadro");
    },
  },
  cerillas: {
    en: "farol",
    sala: "maquinas",
    hace(s, id) {
      quita(s, "cerillas");
      s.hecho.farol = true;
      anota(s, id, "enciende el farol de la pared");
    },
  },
  bombilla: {
    en: "lampara",
    sala: "linterna",
    hace(s, id) {
      quita(s, "bombilla");
      resuelve(s, "bombilla", id, "enrosca la bombilla del faro");
    },
  },
};
const conLuz = (s) => assert(s.hecho.farol, "Está muy oscuro para tocar eso.");
function enJuego(s, id, sala) {
  assert(s.phase === "juego", "La misión no está en marcha.");
  if (sala) assert(abierta(s, sala), "Todavía no podéis entrar ahí.");
}
function termina(s, gana) {
  s.phase = "finished";
  s.gana = gana;
  // Lo que se tardó de más en modo libre no cuenta como misión cumplida a tiempo.
  s.tardaron = (s.acabo || Date.now()) - s.desde;
}
export default motor({
  min: 1,
  max: 6,
  crear: (ids, { minutos }) => ({
    phase: "intro",
    minutos: minutos ?? 45,
    clave: sortea(),
    tubos: tuberia(),
    pulsadas: [],
    palancas: [0, 0, 0, 0, 0, 0],
    anillos: [0, 0, 0],
    inventario: [],
    cogidos: [],
    hecho: {},
    fallos: {},
    atasco: {},
    errores: 0,
    pistas: {},
    pedidas: 0,
    donde: Object.fromEntries(ids.map((id) => [id, "cocina"])),
    bitacora: [],
    desde: null,
    hasta: null,
    libre: false,
  }),
  acciones: {
    empieza(s, _a, id) {
      assert(s.phase === "intro", "Ya estáis dentro.");
      assert(s.host === id, "Abre la puerta el anfitrión.");
      s.phase = "juego";
      s.desde = Date.now();
      s.hasta = s.minutos ? s.desde + s.minutos * 60000 : null;
      s.last = { type: "empieza", player: id };
    },
    ir(s, { sala }, id) {
      assert(Object.hasOwn(SALAS, String(sala)), "Esa sala no existe.");
      enJuego(s, id, sala);
      s.donde[id] = sala;
      s.last = { type: "ir", player: id, sala };
    },
    // «Mirad esto»: señala un sitio a los demás.
    senala(s, { sala, sitio }, id) {
      enJuego(s, id, sala);
      assert(/^[a-z]{3,14}$/.test(String(sitio)), "¿Qué señalas?");
      s.last = { type: "senala", player: id, sala, sitio };
    },
    coge(s, { objeto }, id) {
      const o = Object.hasOwn(SUELTOS, String(objeto)) && SUELTOS[objeto];
      assert(o, "Eso no se puede coger.");
      enJuego(s, id, o.sala);
      assert(!s.cogidos.includes(objeto), "Ya lo tenéis.");
      s.cogidos.push(objeto);
      da(s, objeto);
      anota(s, id, `coge: ${OBJETOS[objeto].nombre.toLowerCase()}`);
    },
    combina(s, { a, b }, id) {
      enJuego(s, id);
      assert(tiene(s, a) && tiene(s, b), "No tenéis esas dos cosas.");
      const m = MEZCLAS.find(
        ([x, y]) => (x === a && y === b) || (x === b && y === a),
      );
      assert(m, "Esas dos cosas juntas no hacen nada.");
      quita(s, a, b);
      da(s, m[2]);
      anota(s, id, m[3]);
    },
    usa(s, { objeto, en }, id) {
      assert(tiene(s, objeto), "Eso no está en el inventario.");
      const uso = USOS[objeto];
      assert(uso && uso.en === en, "Ahí no sirve de nada.");
      enJuego(s, id, uso.sala);
      uso.hace(s, id);
    },
    clave(s, { cierre, valor }, id) {
      const sala = {
        cajon: "cocina",
        radio: "cuarto",
        baul: "cuarto",
        senal: "linterna",
      }[cierre];
      assert(sala, "Ese cierre no existe.");
      enJuego(s, id, sala);
      assert(!s.hecho[cierre], "Eso ya está resuelto.");
      if (cierre === "radio") assert(s.hecho.pila, "La radio no tiene pila.");
      if (cierre === "senal")
        assert(s.hecho.lente && s.hecho.bombilla, "El faro aún no da luz.");
      if (!prueba(s, cierre, String(valor) === solucion(s)[cierre], id)) return;
      if (cierre === "cajon") {
        da(s, "manivela", "cerillas");
        resuelve(s, "cajon", id, "abre el cajón: una manivela y cerillas");
      } else if (cierre === "radio") {
        resuelve(s, "radio", id, "sintoniza el Santa Rita");
      } else if (cierre === "baul") {
        da(s, "bombilla");
        resuelve(s, "baul", id, "abre el baúl: ¡la bombilla!");
      } else {
        resuelve(s, "senal", id, "hace la señal. ¡El barco vira!");
        termina(s, true);
      }
    },
    tubo(s, { i }, id) {
      enJuego(s, id, "maquinas");
      conLuz(s);
      assert(!s.hecho.tubos, "El gasoil ya corre.");
      assert(entero(i, 0, N * N - 1), "Ese tubo no existe.");
      s.tubos[i] = gira(s.tubos[i]);
      s.last = { type: "tubo", player: id };
      if (fluye(s.tubos)) resuelve(s, "tubos", id, "conecta el gasoil");
    },
    valvula(s, { color }, id) {
      enJuego(s, id, "maquinas");
      conLuz(s);
      assert(!s.hecho.valvulas, "Las válvulas ya están abiertas.");
      assert(Object.hasOwn(COLORES, String(color)), "Esa válvula no existe.");
      assert(!s.pulsadas.includes(color), "Esa ya está abierta.");
      const bien = s.clave.valvulas[s.pulsadas.length] === color;
      if (!prueba(s, "valvulas", bien, id)) {
        s.pulsadas = [];
        return;
      }
      s.pulsadas.push(color);
      s.last = { type: "valvula", player: id };
      if (s.pulsadas.length === 4)
        resuelve(s, "valvulas", id, "abre las cuatro válvulas");
    },
    palanca(s, { i }, id) {
      enJuego(s, id, "maquinas");
      conLuz(s);
      assert(s.hecho.fusible, "Falta un fusible: las palancas no hacen nada.");
      assert(!s.hecho.palancas, "El cuadro ya da corriente.");
      assert(entero(i, 0, 5), "Esa palanca no existe.");
      s.palancas[i] = 1 - s.palancas[i];
      s.last = { type: "palanca", player: id };
      if (s.palancas.join() === solucion(s).palancas.join())
        resuelve(s, "palancas", id, "pone bien las palancas");
    },
    arranca(s, _a, id) {
      enJuego(s, id, "maquinas");
      assert(!s.hecho.generador, "El generador ya ruge.");
      const falta = [
        !s.hecho.tubos && "gasoil",
        !s.hecho.valvulas && "agua en las válvulas",
        !s.hecho.palancas && "corriente en el cuadro",
      ].filter(Boolean);
      assert(!falta.length, `Tose y se para. Le falta ${falta.join(" y ")}.`);
      resuelve(s, "generador", id, "arranca el generador. ¡Hay luz arriba!");
      s.last.type = "abre";
    },
    anillo(s, { i, n }, id) {
      enJuego(s, id, "linterna");
      assert(!s.hecho.lente, "La lente ya está enfocada.");
      assert(entero(i, 0, 2) && (n === 1 || n === -1), "Ese anillo no existe.");
      s.anillos[i] = (s.anillos[i] + n + 6) % 6;
      s.last = { type: "anillo", player: id };
      if (s.anillos.join() === solucion(s).lente.join())
        resuelve(s, "lente", id, "enfoca la lente");
    },
    pista(s, { acertijo }, id) {
      enJuego(s, id);
      assert(
        vivos(s).includes(acertijo),
        "De eso no se puede pedir ayuda ahora.",
      );
      const n = s.pistas[acertijo] || 0;
      assert(n < 3, "Ya habéis visto las tres ayudas.");
      s.pistas[acertijo] = n + 1;
      s.pedidas++;
      s.last = { type: "pista", player: id, acertijo };
    },
    // Se acabó el tiempo: se puede seguir sin reloj para ver el final.
    libre(s, _a, id) {
      assert(s.phase === "tarde", "Aún hay tiempo.");
      s.phase = "juego";
      s.libre = true;
      s.last = { type: "libre", player: id };
    },
    rendirse(s, _a, id) {
      assert(["tarde", "juego"].includes(s.phase), "Aún no habéis empezado.");
      assert(s.host === id, "Lo decide el anfitrión.");
      termina(s, false);
    },
  },
  wakeAt: (s) => (s.phase === "juego" && !s.libre ? s.hasta : null),
  despierta(s) {
    if (s.phase !== "juego" || s.libre || !s.hasta || Date.now() < s.hasta - 30)
      return;
    s.phase = "tarde";
    s.acabo = s.hasta;
    s.last = { type: "tarde" };
  },
  proyectar(s) {
    const {
        clave: c,
        hasta,
        desde,
        acabo,
        atasco,
        fallos,
        pistas,
        ...resto
      } = s,
      h = s.hecho,
      dentro = s.phase !== "intro",
      fin = s.phase === "finished";
    return {
      ...resto,
      // Cada pista viaja solo cuando su sala está abierta. Las soluciones, nunca.
      ver: !dentro
        ? {}
        : {
            azulejos: c.azulejos,
            postal: c.postal,
            reloj: { hora: c.hora, minuto: c.minuto },
            ...(h.puerta && {
              diario: c.diario,
              banderas: c.banderas,
              mapa: c.mapa,
            }),
            ...(h.radio && { cancion: c.valvulas }),
            ...(h.generador && { cielo: c.cielo, placa: c.placa }),
          },
      salas: Object.keys(SALAS).filter((x) => abierta(s, x)),
      atascos: Object.fromEntries(
        Object.entries(atasco)
          .filter(([, t]) => t > Date.now())
          .map(([k, t]) => [k, t - Date.now()]),
      ),
      ayudas: Object.fromEntries(
        Object.entries(pistas).map(([k, n]) => [
          k,
          PISTAS[k].ayudas().slice(0, n),
        ]),
      ),
      pedibles: vivos(s).map((k) => ({
        id: k,
        nombre: PISTAS[k].nombre,
        n: pistas[k] || 0,
      })),
      quedan:
        hasta && s.phase === "juego" && !s.libre
          ? Math.max(0, hasta - Date.now())
          : null,
      ...(fin && { ajustado: s.tardaron + s.pedidas * 60000 }),
    };
  },
});
export { solucion, nombre };
