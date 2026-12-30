import React, { useEffect, useRef, useState } from "react";
import {
  RESOURCES,
  RESOURCE_NAMES,
  COSTS,
  tradeRatio,
  longerGoals,
} from "./catan-engine.js";
import Island, { colorOf, nearest, placements } from "./Island.jsx";
import {
  Hand,
  Art,
  Price,
  Help,
  Dice,
  DevArt,
  Piece,
  CostCard,
  development,
  names,
  listing,
} from "./Cards.jsx";
import { useDrag } from "./drag.js";
import { Peon } from "../home/dibujos.jsx";
import "./catan.css";

const total = (b) => Object.values(b).reduce((a, v) => a + v, 0);
const LIMITS = { road: 15, settlement: 5, city: 4 };
const STEP = {
  settlement: "un poblado",
  road: "una carretera",
  city: "una ciudad",
  robber: "el movimiento del ladrón",
  discard: "un descarte",
  bank: "un cambio con el banco",
  "accept-trade": "un trato",
  development: "una carta de desarrollo jugada",
  end: "el fin de turno",
};
const wide = () => window.matchMedia("(min-width: 1000px)").matches;

function Sheet({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (node.showModal) node.showModal();
    else node.setAttribute("open", "");
    return () => node.close?.();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="ct-sheet"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button className="ct-x" aria-label="Cerrar" onClick={close}>
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
// Cinco cartas para elegir materias tocándolas.
function Pick({ label, value, add, remove, note, off }) {
  return (
    <div className="ct-pick" role="group" aria-label={label}>
      {RESOURCES.map((r) => (
        <div key={r} className={value[r] ? "ct-on" : ""}>
          <button
            type="button"
            disabled={off?.(r)}
            aria-label={`${label}: añadir ${RESOURCE_NAMES[r]}`}
            onClick={() => add(r)}
          >
            <Art r={r} />
            {value[r] > 0 && <b>{value[r]}</b>}
          </button>
          {value[r] > 0 ? (
            <button
              type="button"
              className="ct-less"
              aria-label={`${label}: quitar ${RESOURCE_NAMES[r]}`}
              onClick={() => remove(r)}
            >
              quitar
            </button>
          ) : (
            <small>{note ? note(r) : RESOURCE_NAMES[r]}</small>
          )}
        </div>
      ))}
    </div>
  );
}
// Convierte el último suceso público en un aviso para el centro de la mesa.
function announce(s, id) {
  const e = s.last;
  if (!e) return null;
  const who = (x) => s.players.find((p) => p.id === x)?.name,
    mine = e.player === id,
    name = who(e.player);
  if (e.type === "roll") {
    const n = total(e.dice);
    return {
      dice: e.dice,
      title: mine ? `Sacas un ${n}` : `${name} saca un ${n}`,
      gains: Object.entries(e.gains).map(([p, g]) => [
        p === id ? "Tú" : who(p),
        g,
      ]),
      text:
        n === 7
          ? "¡El ladrón anda suelto!"
          : Object.keys(e.gains).length
            ? ""
            : "Nadie recibe nada.",
      time: 2600,
    };
  }
  if (e.type === "settlement") {
    if (e.gains[id])
      return { title: "Tus primeras materias", cards: e.gains[id] };
    return mine ? null : { title: `${name} funda un poblado` };
  }
  if (e.type === "city")
    return {
      title: mine ? "¡Ya tienes ciudad!" : `${name} levanta una ciudad`,
    };
  if (e.type === "road")
    return mine ? null : { title: `${name} construye una carretera` };
  if (e.type === "bank")
    return {
      title: mine ? "El banco te da" : `${name} cambia con el banco`,
      cards: { [e.want]: 1 },
    };
  if (e.type === "offer")
    return e.offer.to === id || mine
      ? null
      : { title: `${name} propone un trato a ${who(e.offer.to)}` };
  if (e.type === "accept-trade") {
    const { from, to, give, want } = e.offer;
    if (from === id) return { title: "¡Trato hecho! Recibes", cards: want };
    if (to === id) return { title: "¡Trato hecho! Recibes", cards: give };
    return { title: `Trato entre ${who(from)} y ${who(to)}` };
  }
  if (e.type === "reject-trade")
    return e.player === e.offer.to && !mine
      ? { title: `${name} no acepta el trato` }
      : null;
  if (e.type === "robber")
    return s.phase === "steal" && mine
      ? null
      : {
          title: `El ladrón se planta en ${RESOURCE_NAMES[s.board.tiles[s.robber].resource].toLowerCase()}`,
        };
  if (e.type === "steal") {
    if (mine)
      return { title: `Le robas a ${who(e.victim)}`, cards: { [e.secret]: 1 } };
    if (e.victim === id)
      return { title: `${name} te roba`, cards: { [e.secret]: 1 } };
    return { title: `${name} roba a ${who(e.victim)}` };
  }
  if (e.type === "buy-development")
    return mine
      ? { title: "Te ha tocado", dev: e.secret, time: 2600 }
      : { title: `${name} compra una carta de desarrollo` };
  if (e.type === "development") {
    const taken = e.gains?.[e.player];
    return {
      title: `${mine ? "Juegas" : name + " juega"} ${development[e.kind][0]}`,
      dev: e.kind,
      cards: taken && total(taken) <= 6 ? taken : null,
      text:
        e.kind === "monopoly"
          ? taken
            ? `Se lleva ${listing(taken)}.`
            : `Nadie tenía ${RESOURCE_NAMES[e.resource].toLowerCase()}.`
          : "",
      time: 2600,
    };
  }
  if (e.type === "undo")
    return {
      title: "Se vuelve atrás",
      text: mine ? "Repite tu jugada." : `${name} repite su jugada.`,
    };
  if (e.type === "undo-no")
    return {
      title: `${mine ? "Prefieres" : name + " prefiere"} seguir así`,
      text: "La jugada se queda.",
    };
  if (e.type === "undo-cancel" && !mine)
    return { title: `${name} ya no quiere volver atrás` };
  if (e.type === "extend")
    return {
      title: `¡La partida sigue hasta ${s.goal}!`,
      text: mine ? "Sigues tú." : `Sigue ${name}.`,
      time: 2600,
    };
  if (e.type === "extend-no")
    return { title: `${mine ? "Prefieres" : name + " prefiere"} dejarlo aquí` };
  if (e.type === "extend-cancel" && !mine)
    return { title: `${name} retira la propuesta` };
  if (e.type === "cover") return { title: `La mesa ha jugado por ${name}` };
  return null;
}

export default function Catan({ room, act }) {
  const s = room.state,
    id = room.me,
    me = s.players.find((p) => p.id === id),
    current = s.players[s.turn],
    mine = current.id === id,
    main = mine && s.phase === "main",
    roll = mine && s.phase === "roll",
    setup = s.phase.startsWith("setup"),
    over = s.phase === "finished",
    discard = s.discard[id] || 0,
    seat = colorOf(s, id),
    goal = s.goal || 10,
    played = me.played || [],
    nameOf = (x) => s.players.find((p) => p.id === x)?.name;
  const [mode, setMode] = useState(""),
    [hover, setHover] = useState(null),
    [sheet, setSheet] = useState(null),
    [costs, setCosts] = useState(wide),
    [zoom, setZoom] = useState(1),
    [trade, setTrade] = useState(null),
    [give, setGive] = useState({}),
    [want, setWant] = useState({}),
    [choice, setChoice] = useState({}),
    [notices, setNotices] = useState([]);
  const svg = useRef(null),
    prev = useRef(null),
    count = useRef(0);
  const push = (...items) => {
    const fresh = items
      .filter(Boolean)
      .map((n) => ({ ...n, key: ++count.current }));
    // Una tirada es lo más importante: pasa por delante de lo pendiente.
    setNotices((q) => [...(fresh[0]?.dice ? [] : q.slice(-2)), ...fresh]);
  };
  const flash = (title) =>
    setNotices([{ title, key: ++count.current, tip: true }]);
  const notice = notices[0];
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(
      () => setNotices((q) => q.filter((n) => n.key !== notice.key)),
      notices.length > 2 ? 900 : notice.time || 1700,
    );
    return () => clearTimeout(t);
  }, [notice?.key, notices.length > 2]);
  useEffect(() => {
    const last = prev.current;
    prev.current = s;
    if (!last) {
      if (mine && !over) push({ title: "¡Te toca!" });
      return;
    }
    if (last.seq === s.seq) return;
    push(
      announce(s, id),
      ...[
        ["longest", "la gran ruta comercial"],
        ["army", "el mayor ejército"],
      ].map(
        ([field, label]) =>
          s[field] &&
          s[field] !== last[field] && {
            title:
              (s[field] === id
                ? "Consigues "
                : nameOf(s[field]) + " consigue ") + label,
            text: "Vale 2 puntos.",
          },
      ),
      s.turn !== last.turn &&
        !over && { title: mine ? "¡Te toca!" : "Turno de " + current.name },
    );
    if (
      last.phase !== s.phase ||
      last.turn !== s.turn ||
      ["accept-trade", "bank"].includes(s.last?.type)
    ) {
      setMode("");
      setTrade(null);
    }
    if (
      last.phase !== s.phase ||
      RESOURCES.some(
        (r) =>
          me.resources[r] !==
          last.players.find((p) => p.id === id).resources[r],
      )
    ) {
      setGive({});
      setWant({});
      setMode("");
    }
  }, [s]);

  const forced = !mine
    ? ""
    : s.phase === "setup-settlement"
      ? "settlement"
      : ["setup-road", "free-roads"].includes(s.phase)
        ? "road"
        : s.phase === "robber"
          ? "robber"
          : "";
  const kind = forced || (main ? mode : "");
  const used = (k) =>
    k === "road"
      ? Object.values(s.roads).filter((o) => o === id).length
      : Object.values(s.buildings).filter((b) => b.owner === id && b.type === k)
          .length;
  // Devuelve por qué no se puede construir, o "" si se puede.
  function problem(k) {
    if (forced)
      return k === forced
        ? ""
        : `Ahora toca colocar: ${names[forced] || "el ladrón"}`;
    if (over) return "La partida ha terminado";
    if (!mine) return `Espera: le toca a ${current.name}`;
    if (roll) return "Primero tira los dados";
    if (!main) return "Antes hay que resolver el siete";
    const missing = Object.fromEntries(
      Object.entries(COSTS[k])
        .map(([r, n]) => [r, n - me.resources[r]])
        .filter(([, n]) => n > 0),
    );
    if (total(missing))
      return `Para ${names[k].toLowerCase()} te falta ${listing(missing)}`;
    if (k === "development")
      return s.deckCount ? "" : "No quedan cartas de desarrollo";
    if (used(k) >= LIMITS[k]) return "Ya has usado todas esas piezas";
    const { legalEdge, legalVertex } = placements(s, id, k);
    if (k === "road")
      return s.board.edges.some(legalEdge)
        ? ""
        : "No te queda ningún tramo libre";
    return s.board.vertices.some((v) => legalVertex(v.id))
      ? ""
      : k === "city"
        ? "Una ciudad sustituye a un poblado tuyo, y no te queda ninguno"
        : "No llegas a ningún cruce libre. Construye antes una carretera";
  }
  function send(action) {
    setMode("");
    setHover(null);
    act(action);
  }
  function pickBuild(k) {
    const why = problem(k);
    if (why) return flash(why);
    if (!wide()) setCosts(false);
    if (k === "development") return setSheet({ type: "buy" });
    setTrade(null);
    if (!forced) setMode(mode === k ? "" : k);
  }
  const ratio = (r) => tradeRatio(s, id, r);
  function openTrade(to, r) {
    if (!main)
      return flash(
        mine
          ? "Primero tira los dados"
          : `Solo comercia ${current.name}, que tiene el turno`,
      );
    setMode("");
    if (!wide()) setCosts(false);
    setTrade(to);
    setWant({});
    if (!r) return setGive({});
    if (to === "bank" && me.resources[r] < ratio(r)) {
      setGive({});
      return flash(
        `El banco te pide ${ratio(r)} de ${RESOURCE_NAMES[r].toLowerCase()}`,
      );
    }
    setGive({ [r]: to === "bank" ? ratio(r) : 1 });
  }
  function addGive(r) {
    if (trade === "bank" && !discard) {
      if (me.resources[r] < ratio(r))
        return flash(
          `El banco te pide ${ratio(r)} de ${RESOURCE_NAMES[r].toLowerCase()}`,
        );
      if (want[r]) setWant({});
      return setGive({ [r]: ratio(r) });
    }
    if ((give[r] || 0) >= me.resources[r]) return;
    if (discard && total(give) >= discard)
      return flash(`Solo tienes que devolver ${discard}`);
    if (want[r]) setWant({ ...want, [r]: 0 });
    setGive({ ...give, [r]: (give[r] || 0) + 1 });
  }
  const lessGive = (r) =>
    setGive(trade === "bank" ? {} : { ...give, [r]: give[r] - 1 });
  function addWant(r) {
    if (give[r]) return flash("No se cambia una materia por la misma");
    setWant(
      trade === "bank"
        ? { [r]: 1 }
        : { ...want, [r]: Math.min(19, (want[r] || 0) + 1) },
    );
  }
  function tapCard(r, up) {
    if (up) return lessGive(r);
    if (discard || trade) return addGive(r);
    openTrade(
      me.resources[r] >= ratio(r)
        ? "bank"
        : s.players.find((p) => p.id !== id).id,
      r,
    );
  }
  function whyNotDev(c) {
    if (c.kind === "vp") return "Ya cuenta. No hay que jugarla.";
    if (!mine) return "Podrás jugarla en tu turno.";
    if (c.bought >= s.round)
      return "Recién comprada: espera a tu próximo turno.";
    if (s.playedDevelopment) return "Ya has jugado una carta este turno.";
    if (!(main || roll)) return "Termina antes lo que está en marcha.";
    if (c.kind === "roads" && used("road") >= 15)
      return "No te quedan carreteras.";
    return "";
  }
  function playDev(c) {
    const extra =
      c.kind === "monopoly"
        ? { resource: Object.keys(choice)[0] }
        : c.kind === "plenty"
          ? { resources: choice }
          : {};
    setSheet(null);
    setChoice({});
    send({ type: "development", kind: c.kind, ...extra });
  }
  const drag = useDrag({
    onHover(item, p) {
      setHover(
        item?.type === "piece" &&
          item.kind !== "development" &&
          !problem(item.kind)
          ? nearest(svg.current, s, id, item.kind, p)
          : null,
      );
      if (
        item?.type === "piece" &&
        item.kind !== "development" &&
        !forced &&
        !problem(item.kind)
      )
        setMode(item.kind);
    },
    onDrop(item, zone, p) {
      const [type, value] = (zone || "").split(":");
      if (item.type === "piece") {
        const why = problem(item.kind);
        if (why) return flash(why);
        if (item.kind === "development") {
          if (zone) setSheet({ type: "buy" });
          return;
        }
        const spot = nearest(svg.current, s, id, item.kind, p);
        if (spot)
          send({
            type: item.kind,
            ...(item.kind === "road"
              ? { edge: spot.edge }
              : { vertex: spot.vertex }),
          });
        else setMode(forced ? "" : item.kind);
        return;
      }
      if (item.type === "dev") {
        if (!zone) return;
        const c = me.development[item.i],
          why = whyNotDev(c);
        if (why) return flash(why);
        if (["knight", "roads"].includes(c.kind)) return playDev(c);
        setChoice({});
        return setSheet({ type: "dev", i: item.i });
      }
      if (discard) {
        if (zone) addGive(item.r);
        return;
      }
      if (type === "player") return openTrade(value, item.r);
      if (type === "bank") return openTrade("bank", item.r);
      if (type === "give") return addGive(item.r);
      if (type === "build")
        return COSTS[value][item.r]
          ? pickBuild(value)
          : flash(
              `${RESOURCE_NAMES[item.r]} no hace falta para ${names[value].toLowerCase()}`,
            );
      if (type === "board" && main)
        flash("Suelta la carta sobre un rival o sobre el banco");
    },
  });
  const undo = s.undo,
    votersLeft = undo
      ? s.players.filter((p) => p.id !== undo.by && !undo.yes.includes(p.id))
      : [],
    myVote = votersLeft.some((p) => p.id === id);
  const extend = over && s.extend,
    extendLeft = extend
      ? s.players.filter(
          (p) => p.id !== extend.by && !extend.yes.includes(p.id),
        )
      : [],
    myExtend = extendLeft.some((p) => p.id === id);
  function askUndo() {
    if (undo) return;
    if (over) return flash("La partida ha terminado");
    if (!s.undoable?.length)
      return flash("No tienes ninguna jugada que deshacer");
    setSheet({ type: "undo" });
  }
  const steps = (list) => (
    <ul className="ct-steps">
      {list.map((x, i) => (
        <li key={i} style={{ "--seat": colorOf(s, x.player) }}>
          <b>{x.player === id ? "Tú" : nameOf(x.player)}:</b> {STEP[x.type]}
        </li>
      ))}
    </ul>
  );
  const waiting = undo
    ? votersLeft.map((p) => p.id)
    : discard
      ? []
      : s.phase === "discard"
        ? Object.keys(s.discard)
        : over
          ? extendLeft.map((p) => p.id)
          : [current.id];
  const absent = waiting.find(
    (x) => room.players.find((p) => p.id === x)?.online === false,
  );
  const hint = over
    ? `¡${current.name} gana con ${current.points} puntos!`
    : undo
      ? myVote
        ? `${nameOf(undo.by)} pide volver atrás`
        : `Falta que responda ${votersLeft.map((p) => p.name).join(" y ")}`
      : discard
        ? `Demasiadas cartas: devuelve ${discard}`
        : s.phase === "discard"
          ? `Esperando a que ${waiting.map(nameOf).join(" y ")} devuelva cartas`
          : !mine
            ? setup
              ? `${current.name} coloca sus primeras piezas`
              : `Juega ${current.name}`
            : s.phase === "setup-settlement"
              ? "Pon tu poblado en un cruce iluminado"
              : s.phase === "setup-road"
                ? "Ahora una carretera que salga de él"
                : s.phase === "free-roads"
                  ? `Carreteras gratis: te quedan ${s.freeRoads}`
                  : s.phase === "robber"
                    ? "Toca un terreno para mandar allí al ladrón"
                    : s.phase === "steal"
                      ? "¿A quién le robas?"
                      : roll
                        ? "Te toca: tira los dados"
                        : mode
                          ? `Elige dónde va: ${names[mode].toLowerCase()}`
                          : "Arrastra piezas al tablero o cartas a un rival";
  const canPay =
    s.offer &&
    RESOURCES.every((r) => me.resources[r] >= (s.offer.want[r] || 0));
  // Con una decisión en pantalla, los avisos se apartan arriba.
  const deciding =
    !!undo ||
    discard > 0 ||
    (mine && s.phase === "steal") ||
    s.offer?.to === id ||
    (!!trade && main);
  const devCard = sheet?.type === "dev" && me.development[sheet.i];
  return (
    <section className="ct" style={{ "--me": seat }}>
      <div className="ct-bar">
        <p
          className={"ct-hint" + (mine || discard || myVote ? " ct-yours" : "")}
          aria-live="polite"
        >
          {hint}
        </p>
        {absent && room.host === id && (
          <button onClick={() => act({ type: "cover", player: absent })}>
            {nameOf(absent)} no está:{" "}
            {extend ? "contar como sí" : "jugar por su cuenta"}
          </button>
        )}
        <div className="ct-tools">
          <button
            className={s.undoable?.length && !undo && !over ? "" : "ct-off"}
            onClick={askUndo}
          >
            Atrás
          </button>
          <button aria-pressed={costs} onClick={() => setCosts(!costs)}>
            Costes
          </button>
          <button onClick={() => setSheet({ type: "help" })}>Ayuda</button>
          <button onClick={() => setSheet({ type: "log" })}>Diario</button>
          <button
            aria-label={zoom === 1 ? "Ampliar tablero" : "Ver tablero entero"}
            onClick={() => setZoom(zoom === 1 ? 1.7 : 1)}
          >
            {zoom === 1 ? "+" : "−"}
          </button>
        </div>
      </div>

      <div className="ct-players">
        {s.players.map((p) => {
          const self = p.id === id,
            offline = room.players.find((q) => q.id === p.id)?.online === false;
          return (
            <button
              key={p.id}
              className={
                "ct-player" + (p === current && !over ? " ct-current" : "")
              }
              style={{ "--seat": colorOf(s, p.id) }}
              data-drop={main && !self ? "player:" + p.id : undefined}
              onClick={() =>
                self
                  ? flash(
                      `Tienes ${p.points} puntos. Faltan ${Math.max(0, goal - p.points)}`,
                    )
                  : openTrade(p.id)
              }
              aria-label={`${p.name}${self ? " (tú)" : ""}: ${p.points} de ${goal} puntos, ${p.resourceCount} materias, ${p.developmentCount} cartas de desarrollo, ruta de ${p.roadLength}, ${p.knights} caballeros${offline ? ", sin conexión" : ""}`}
            >
              <Piece kind="settlement" color={colorOf(s, p.id)} />
              <span className="ct-who">
                <b>{self ? "Tú" : p.name}</b>
                <small>
                  {offline
                    ? "sin conexión"
                    : [
                        s.longest === p.id
                          ? `gran ruta (${p.roadLength})`
                          : `ruta ${p.roadLength}`,
                        s.army === p.id
                          ? `gran ejército (${p.knights})`
                          : p.knights
                            ? `${p.knights} cab.`
                            : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                </small>
              </span>
              <span className="ct-backs">
                <i title="Materias en mano">{p.resourceCount}</i>
                <i title="Cartas de desarrollo">{p.developmentCount}</i>
              </span>
              <strong title="Puntos">
                {p.points}
                <small>/{goal}</small>
              </strong>
              <span className="ct-goal" aria-hidden="true">
                {Array.from({ length: goal }, (_, i) => (
                  <i key={i} className={i < p.points ? "ct-won" : ""} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="ct-sea" data-drop="board">
        <div className="ct-scroll">
          <Island {...{ s, me: id, kind, hover, send, zoom, svgRef: svg }} />
        </div>
        <button
          className="ct-bank"
          data-drop={main ? "bank" : undefined}
          onClick={() => openTrade("bank")}
        >
          <span aria-hidden="true">
            {["ore", "wheat", "sheep"].map((r) => (
              <Art key={r} r={r} />
            ))}
          </span>
          Banco
        </button>
        <button
          className={"ct-used" + (setup ? " ct-early" : "")}
          onClick={() => setSheet({ type: "devs" })}
          aria-label={`Tus cartas de desarrollo: ${played.length} jugadas y ${me.development.length} en la mano`}
        >
          <span className="ct-fan" aria-hidden="true">
            {played.length ? (
              played
                .slice(-3)
                .map((c, i) => (
                  <DevArt key={played.length + "-" + i} kind={c.kind} />
                ))
            ) : (
              <Piece kind="development" color={seat} />
            )}
          </span>
          {played.length
            ? `${played.length} ${played.length === 1 ? "jugada" : "jugadas"}`
            : "Desarrollo"}
        </button>
        <button
          className={"ct-roll" + (roll ? " ct-ready" : "")}
          onClick={() =>
            roll
              ? send({ type: "roll" })
              : flash(
                  mine && !setup
                    ? "Ya has tirado este turno"
                    : "Tira quien tiene el turno",
                )
          }
        >
          <Dice values={s.dice || [3, 4]} />
          <span>{roll ? "¡Tira!" : s.dice ? total(s.dice) : "Dados"}</span>
        </button>
        {costs && (
          <CostCard
            stock={main ? me.resources : null}
            canDrop={main}
            onPick={pickBuild}
            onHelp={() => setSheet({ type: "help" })}
            onClose={() => setCosts(false)}
          />
        )}
        {undo && (
          <div
            className="ct-panel ct-offer"
            role="alertdialog"
            aria-label="Volver atrás"
          >
            <h3>
              {undo.by === id
                ? "Has pedido volver atrás"
                : `${nameOf(undo.by)} quiere volver atrás`}
            </h3>
            <p>Se deshace:</p>
            {steps(undo.steps)}
            <div className="ct-votes">
              {s.players
                .filter((p) => p.id !== undo.by)
                .map((p) => (
                  <span key={p.id} style={{ "--seat": colorOf(s, p.id) }}>
                    {p.id === id ? "Tú" : p.name}:{" "}
                    {undo.yes.includes(p.id) ? "sí" : "…"}
                  </span>
                ))}
            </div>
            <div className="ct-answers">
              {myVote && (
                <>
                  <button
                    className="ct-go"
                    onClick={() => act({ type: "undo-vote", ok: true })}
                  >
                    Vale, atrás
                  </button>
                  <button onClick={() => act({ type: "undo-vote", ok: false })}>
                    No, seguimos
                  </button>
                </>
              )}
              {undo.by === id && (
                <button onClick={() => act({ type: "undo-cancel" })}>
                  Déjalo, seguimos
                </button>
              )}
            </div>
          </div>
        )}
        {!undo && discard > 0 && (
          <div className="ct-panel" data-drop="give">
            <h3>
              Devuelve {discard} cartas al banco ({total(give)} de {discard})
            </h3>
            <Pick
              label="Devolver"
              value={give}
              add={addGive}
              remove={lessGive}
              off={(r) => (give[r] || 0) >= me.resources[r]}
              note={(r) => "tienes " + me.resources[r]}
            />
            <button
              className="ct-go"
              disabled={total(give) !== discard}
              onClick={() => send({ type: "discard", resources: give })}
            >
              Devolver
            </button>
          </div>
        )}
        {trade && main && !s.offer && !undo && (
          <div className="ct-panel" role="region" aria-label="Mesa de tratos">
            <button
              className="ct-x"
              aria-label="Cerrar trato"
              onClick={() => {
                setTrade(null);
                setGive({});
                setWant({});
              }}
            >
              ×
            </button>
            <div className="ct-with">
              {[
                ...s.players.filter((p) => p.id !== id),
                { id: "bank", name: "Banco" },
              ].map((p) => (
                <button
                  key={p.id}
                  aria-pressed={trade === p.id}
                  style={{
                    "--seat": p.id === "bank" ? "#e2b04a" : colorOf(s, p.id),
                  }}
                  onClick={() => {
                    setTrade(p.id);
                    if (p.id === "bank" || trade === "bank") {
                      setGive({});
                      setWant({});
                    }
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <div className="ct-deal">
              <div data-drop="give">
                <h3>Das</h3>
                <Pick
                  label="Das"
                  value={give}
                  add={addGive}
                  remove={lessGive}
                  off={(r) =>
                    trade === "bank"
                      ? me.resources[r] < ratio(r)
                      : (give[r] || 0) >= me.resources[r]
                  }
                  note={(r) =>
                    trade === "bank"
                      ? `pide ${ratio(r)}`
                      : `tienes ${me.resources[r]}`
                  }
                />
              </div>
              <div>
                <h3>Recibes</h3>
                <Pick
                  label="Recibes"
                  value={want}
                  add={addWant}
                  remove={(r) => setWant({ ...want, [r]: want[r] - 1 })}
                  off={(r) => !!give[r] || (trade === "bank" && !s.bank[r])}
                />
              </div>
            </div>
            <button
              className="ct-go"
              disabled={!total(give) || !total(want)}
              onClick={() => {
                const [g] = Object.keys(give).filter((r) => give[r]),
                  [w] = Object.keys(want).filter((r) => want[r]);
                send(
                  trade === "bank"
                    ? { type: "bank", give: g, want: w }
                    : { type: "offer", to: trade, give, want },
                );
              }}
            >
              {!total(give) || !total(want)
                ? "Elige qué das y qué recibes"
                : trade === "bank"
                  ? `Cambiar ${listing(give)} por ${listing(want)}`
                  : `Proponer el trato a ${nameOf(trade)}`}
            </button>
          </div>
        )}
        {!undo && s.offer && [s.offer.to, s.offer.from].includes(id) && (
          <div
            className="ct-panel ct-offer"
            role="alertdialog"
            aria-label="Oferta"
          >
            <h3>
              {s.offer.to === id
                ? `${nameOf(s.offer.from)} te propone un trato`
                : `Esperando la respuesta de ${nameOf(s.offer.to)}`}
            </h3>
            <div className="ct-deal">
              {[
                ["Recibes", s.offer.to === id ? s.offer.give : s.offer.want],
                ["Das", s.offer.to === id ? s.offer.want : s.offer.give],
              ].map(([label, bundle]) => (
                <div key={label}>
                  <h3>{label}</h3>
                  <div
                    className="ct-pile"
                    role="img"
                    aria-label={listing(bundle)}
                  >
                    {RESOURCES.filter((r) => bundle[r]).map((r) => (
                      <span key={r}>
                        <Art r={r} />
                        <b>{bundle[r]}</b>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {s.offer.to === id && !canPay && (
              <p>No tienes las cartas que te pide.</p>
            )}
            <div className="ct-answers">
              {s.offer.to === id && (
                <button
                  className="ct-go"
                  disabled={!canPay}
                  onClick={() => act({ type: "accept-trade" })}
                >
                  Acepto
                </button>
              )}
              <button onClick={() => act({ type: "reject-trade" })}>
                {s.offer.to === id ? "No me interesa" : "Retirar la oferta"}
              </button>
            </div>
          </div>
        )}
        {!undo && mine && s.phase === "steal" && (
          <div className="ct-panel ct-offer">
            <h3>¿A quién le robas una carta?</h3>
            <div className="ct-with">
              {s.victims.map((v) => (
                <button
                  key={v}
                  style={{ "--seat": colorOf(s, v) }}
                  onClick={() => send({ type: "steal", player: v })}
                >
                  {nameOf(v)} ·{" "}
                  {s.players.find((p) => p.id === v).resourceCount} cartas
                </button>
              ))}
            </div>
          </div>
        )}
        {over && (
          <div
            className={
              "ct-panel ct-offer ct-final" + (extend ? " ct-votando" : "")
            }
          >
            <h3>{mine ? "¡La isla es tuya!" : `¡Gana ${current.name}!`}</h3>
            <ol>
              {[...s.players]
                .sort((a, b) => b.points - a.points)
                .map((p, i) => (
                  <li
                    key={p.id}
                    style={{
                      "--seat": colorOf(s, p.id),
                      "--alto": Math.max(14, 78 - i * 22) + "px",
                    }}
                  >
                    <svg viewBox="-38 -102 76 124" aria-hidden="true">
                      <Peon
                        color={colorOf(s, p.id)}
                        cara={i ? [2, 4, 5][i - 1] : 1}
                        corona={i === 0}
                      />
                    </svg>
                    <b>{p.id === id ? "Tú" : p.name}</b>
                    <strong>{p.points}</strong>
                    <small>
                      {[
                        s.longest === p.id && "gran ruta",
                        s.army === p.id && "gran ejército",
                        p.knights > 0 && s.army !== p.id && `${p.knights} cab.`,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </small>
                  </li>
                ))}
            </ol>
            {extend ? (
              <div className="ct-seguir">
                <h4>
                  {extend.by === id
                    ? "Propones"
                    : `${nameOf(extend.by)} propone`}{" "}
                  seguir hasta {extend.goal}
                </h4>
                <div className="ct-votes">
                  {s.players
                    .filter((p) => p.id !== extend.by)
                    .map((p) => (
                      <span key={p.id} style={{ "--seat": colorOf(s, p.id) }}>
                        {p.id === id ? "Tú" : p.name}:{" "}
                        {extend.yes.includes(p.id) ? "sí" : "…"}
                      </span>
                    ))}
                </div>
                <div className="ct-answers">
                  {myExtend && (
                    <>
                      <button
                        className="ct-go"
                        onClick={() => act({ type: "extend-vote", ok: true })}
                      >
                        ¡Seguimos!
                      </button>
                      <button
                        onClick={() => act({ type: "extend-vote", ok: false })}
                      >
                        Lo dejamos aquí
                      </button>
                    </>
                  )}
                  {extend.by === id && (
                    <button onClick={() => act({ type: "extend-cancel" })}>
                      Retirar la propuesta
                    </button>
                  )}
                </div>
              </div>
            ) : (
              longerGoals(s).length > 0 &&
              !s.extendDenied?.includes(id) && (
                <div className="ct-seguir">
                  <h4>¿Seguimos esta misma partida?</h4>
                  <div className="ct-metas">
                    {longerGoals(s)
                      .slice(0, 3)
                      .map((n) => (
                        <button
                          key={n}
                          onClick={() => act({ type: "extend-ask", goal: n })}
                        >
                          Hasta <b>{n}</b>
                        </button>
                      ))}
                  </div>
                  <p>Tiene que aceptar toda la mesa.</p>
                </div>
              )
            )}
          </div>
        )}
        {notice && !(s.offer?.to === id && !notice.tip) && (
          <div
            className={
              "ct-notice" +
              (notice.tip ? " ct-tip" : "") +
              (deciding ? " ct-aside" : "")
            }
            key={notice.key}
            role="status"
          >
            {notice.dice && <Dice values={notice.dice} />}
            <b>{notice.title}</b>
            {notice.dev && <DevArt kind={notice.dev} />}
            {notice.cards && (
              <div className="ct-pile">
                {Object.entries(notice.cards).map(([r, n]) => (
                  <span key={r}>
                    <Art r={r} />
                    {n > 1 && <b>{n}</b>}
                  </span>
                ))}
              </div>
            )}
            {notice.gains?.map(([who, g]) => (
              <div className="ct-gain" key={who}>
                {who} <Price cost={g} />
              </div>
            ))}
            {notice.text && <p>{notice.text}</p>}
          </div>
        )}
      </div>

      <div className="ct-dock">
        <div
          className="ct-pieces"
          role="group"
          aria-label="Piezas para construir"
        >
          {["road", "settlement", "city", "development"].map((k) => {
            const ready = !problem(k),
              left = k === "development" ? s.deckCount : LIMITS[k] - used(k);
            return (
              <button
                key={k}
                className={ready ? "ct-ready" : ""}
                aria-pressed={kind === k}
                aria-label={`${names[k]}, quedan ${left}${ready ? "" : ". " + problem(k)}`}
                data-drop={main ? "build:" + k : undefined}
                onPointerDown={(e) => drag.start(e, { type: "piece", kind: k })}
                onClick={drag.tap(() => pickBuild(k))}
              >
                <Piece kind={k} color={seat} />
                <span>{names[k]}</span>
                <i>{left}</i>
              </button>
            );
          })}
        </div>
        <Hand
          me={me}
          raised={discard || trade ? give : {}}
          drag={drag}
          onTap={tapCard}
          onDev={(i) => {
            setChoice({});
            setSheet({ type: "dev", i });
          }}
        />
        <div className="ct-turn">
          <button
            disabled={!main}
            onClick={() => openTrade(s.players.find((p) => p.id !== id).id)}
          >
            Comerciar
          </button>
          <button
            className="ct-go"
            disabled={!main}
            onClick={() => send({ type: "end" })}
          >
            Fin de turno
          </button>
        </div>
      </div>

      {drag.ghost && (
        <div
          className="ct-ghost"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
        >
          {drag.ghost.item.type === "card" ? (
            <Art r={drag.ghost.item.r} />
          ) : drag.ghost.item.type === "dev" ? (
            <DevArt kind={drag.ghost.item.kind} />
          ) : (
            <Piece kind={drag.ghost.item.kind} color={seat} />
          )}
        </div>
      )}

      {sheet?.type === "undo" && (
        <Sheet title="¿Volver atrás?" close={() => setSheet(null)}>
          <p>Si todos aceptan, se deshace:</p>
          {steps(s.undoable || [])}
          <button
            className="ct-go"
            disabled={!s.undoable?.length || !!undo}
            onClick={() => {
              setSheet(null);
              act({ type: "undo-ask" });
            }}
          >
            Pedirlo a la mesa
          </button>
        </Sheet>
      )}
      {sheet?.type === "help" && (
        <Sheet title="Cómo se juega" close={() => setSheet(null)}>
          <Help goal={goal} />
        </Sheet>
      )}
      {sheet?.type === "devs" && (
        <Sheet title="Cartas de desarrollo" close={() => setSheet(null)}>
          <h3>Las tienes en la mano</h3>
          {me.development.length ? (
            <div className="ct-devrow">
              {me.development.map((c, i) => (
                <button
                  key={i}
                  className="ct-devpick"
                  onClick={() => {
                    setChoice({});
                    setSheet({ type: "dev", i });
                  }}
                >
                  <DevArt kind={c.kind} />
                  <small>
                    {c.kind === "vp"
                      ? "vale 1 punto"
                      : c.bought >= s.round
                        ? "recién comprada"
                        : "sin jugar"}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <p>Ninguna. Se compran con mineral, trigo y lana.</p>
          )}
          {[me, ...s.players.filter((p) => p.id !== id)].map((p) => (
            <div
              key={p.id}
              className="ct-usedby"
              style={{ "--seat": colorOf(s, p.id) }}
            >
              <h3>
                {p.id === id ? "Ya has jugado" : `${p.name} ha jugado`}
                {p.id !== id && p.developmentCount > 0 && !over && (
                  <small>
                    {" "}
                    · le {p.developmentCount === 1 ? "queda" : "quedan"}{" "}
                    {p.developmentCount} sin enseñar
                  </small>
                )}
              </h3>
              {p.played?.length ? (
                <div className="ct-devrow">
                  {p.played.map((c, i) => (
                    <div key={i}>
                      <DevArt kind={c.kind} />
                    </div>
                  ))}
                </div>
              ) : (
                <p>Nada todavía.</p>
              )}
            </div>
          ))}
        </Sheet>
      )}
      {sheet?.type === "log" && (
        <Sheet title="Diario de la isla" close={() => setSheet(null)}>
          <h3>Quedan en el banco</h3>
          <div className="ct-pile">
            {RESOURCES.map((r) => (
              <span key={r}>
                <Art r={r} />
                <b>{s.bank[r]}</b>
              </span>
            ))}
          </div>
          <h3>Lo que ha pasado</h3>
          <ul>
            {[...s.log].reverse().map((entry, i) => (
              <li key={s.log.length - i}>{entry}</li>
            ))}
          </ul>
        </Sheet>
      )}
      {sheet?.type === "buy" && (
        <Sheet title="¿Compras una carta?" close={() => setSheet(null)}>
          <div className="ct-buy">
            <Piece kind="development" color={seat} />
            <p>
              Pagas <Price cost={COSTS.development} /> y te llevas una al azar.
              Quedan {s.deckCount}.
            </p>
          </div>
          <button
            className="ct-go"
            disabled={!!problem("development")}
            onClick={() => {
              setSheet(null);
              send({ type: "buy-development" });
            }}
          >
            Comprar
          </button>
          <h3>Qué puede tocarte</h3>
          <div className="ct-devrow">
            {Object.entries(development).map(([k, [, n]]) => (
              <div key={k}>
                <DevArt kind={k} />
                <small>hay {n}</small>
              </div>
            ))}
          </div>
        </Sheet>
      )}
      {devCard && (
        <Sheet
          title={development[devCard.kind][0]}
          close={() => setSheet(null)}
        >
          <div className="ct-play">
            <DevArt kind={devCard.kind} />
            <div>
              <p>{development[devCard.kind][2]}</p>
              {["monopoly", "plenty"].includes(devCard.kind) &&
                !whyNotDev(devCard) && (
                  <Pick
                    label="Elegir"
                    value={choice}
                    add={(r) =>
                      devCard.kind === "monopoly"
                        ? setChoice({ [r]: 1 })
                        : total(choice) < 2 &&
                          setChoice({ ...choice, [r]: (choice[r] || 0) + 1 })
                    }
                    remove={(r) => setChoice({ ...choice, [r]: choice[r] - 1 })}
                    off={(r) =>
                      devCard.kind === "plenty" && s.bank[r] <= (choice[r] || 0)
                    }
                  />
                )}
              {whyNotDev(devCard) ? (
                <p className="ct-example">{whyNotDev(devCard)}</p>
              ) : (
                <button
                  className="ct-go"
                  disabled={
                    (devCard.kind === "monopoly" && !total(choice)) ||
                    (devCard.kind === "plenty" &&
                      total(choice) !== Math.min(2, total(s.bank)))
                  }
                  onClick={() => playDev(devCard)}
                >
                  Jugar carta
                </button>
              )}
            </div>
          </div>
        </Sheet>
      )}
    </section>
  );
}
