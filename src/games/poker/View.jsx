import React, { useEffect, useRef, useState } from "react";
import { useDrag } from "../drag.js";
import Francesa from "../shared/Francesa.jsx";
import { Ficha, Jugador, Pila, money } from "./Fichas.jsx";
import { PACES, STACKS } from "./engine.js";
import {
  Sheet,
  useEvents,
  useFlights,
  useSay,
  useSend,
  useSize,
} from "../uno/kit.jsx";
import "./style.css";

const STREET = ["Antes del flop", "Flop", "Turn", "River"];
const LAST = {
  fold: "Fuera",
  check: "Pasa",
  call: "Iguala",
  bet: "Apuesta",
  raise: "Sube",
  allin: "¡Va con todo!",
};

function Ajustes({ s, host, send, help }) {
  const boss = s.players.find((p) => p.id === s.host),
    set = (more) => send({ type: "options", ...more });
  const choice = (key, value, content) => (
    <button
      type="button"
      key={String(value)}
      disabled={!host}
      aria-pressed={s[key] === value}
      onClick={() => set({ [key]: value })}
    >
      {content}
    </button>
  );
  return (
    <div className="pk-setup">
      <h2>{host ? "Monta la timba" : boss.name + " monta la timba"}</h2>
      <p>Las fichas son de mentira. Los faroles, no.</p>
      <h3>¿Con cuánto se sienta cada uno?</h3>
      <div
        className="pk-choices pk-stacks"
        role="group"
        aria-label="Fichas iniciales"
      >
        {STACKS.map((v) =>
          choice(
            "initial",
            v,
            <>
              <Pila amount={v} spread />
              <b>{money(v)}</b>
            </>,
          ),
        )}
      </div>
      <h3>¿Cada cuánto suben las ciegas?</h3>
      <div className="pk-choices" role="group" aria-label="Subida de ciegas">
        {PACES.map((v) =>
          choice(
            "pace",
            v,
            <>
              <b>{v || "Nunca"}</b>
              <span>{v ? "manos" : "10 y 20 fijas"}</span>
            </>,
          ),
        )}
      </div>
      <h3>Si alguien se queda sin fichas…</h3>
      <div className="pk-choices" role="group" aria-label="Recompra">
        {choice("rebuy", true, <b>Puede recomprar</b>)}
        {choice("rebuy", false, <b>A mirar</b>)}
      </div>
      <div className="pk-row">
        {host && (
          <button
            type="button"
            className="pk-main"
            onClick={() => send({ type: "begin" })}
          >
            Repartir
          </button>
        )}
        <button type="button" className="pk-second" onClick={help}>
          Cómo se juega
        </button>
      </div>
    </div>
  );
}
function Ayuda({ close }) {
  const row = (cards, name, text) => (
    <li>
      <span>
        {cards.split(" ").map((c) => (
          <Francesa key={c} card={c} />
        ))}
      </span>
      <p>
        <b>{name}</b> {text}
      </p>
    </li>
  );
  return (
    <Sheet title="Cómo se juega" close={close} className="pk-sheet">
      <p>
        Tienes dos cartas tuyas y cinco comunes que salen poco a poco. Gana la
        mejor jugada de cinco, o quien consiga que los demás se retiren.
      </p>
      <h3>En tu turno</h3>
      <p>
        <b>Pasar</b> si nadie ha apostado, <b>igualar</b> la apuesta,{" "}
        <b>subir</b> añadiendo fichas o <b>retirarte</b>. Puedes tocar las
        fichas, arrastrarlas al tapete o usar la barra. Toca tus cartas para
        taparlas; arrástralas al centro para retirarte.
      </p>
      <h3>De mejor a peor</h3>
      <ul>
        {row("Ts Js Qs Ks As", "Escalera real.", "La mejor de todas.")}
        {row(
          "5h 6h 7h 8h 9h",
          "Escalera de color.",
          "Seguidas y del mismo palo.",
        )}
        {row("9s 9h 9d 9c Kd", "Póker.", "Cuatro iguales.")}
        {row("Ks Kh Kd 4c 4s", "Full.", "Trío y pareja.")}
        {row("2d 6d 9d Jd Ad", "Color.", "Cinco del mismo palo.")}
        {row(
          "4s 5h 6d 7c 8s",
          "Escalera.",
          "Cinco seguidas. El as vale también de uno.",
        )}
        {row("Qs Qh Qd 3c 8s", "Trío.", "")}
        {row("Js Jd 5c 5h As", "Dobles parejas.", "")}
        {row("As Ad 9c 6h 3s", "Pareja.", "")}
      </ul>
      <h3>Ciegas y botón</h3>
      <p>
        En cada mano dos personas ponen fichas antes de ver nada: la ciega
        pequeña y la grande. El botón D marca quién reparte y da la vuelta a la
        mesa.
      </p>
      <h3>Ir con todo</h3>
      <p>
        Si no te llega para igualar, puedes ir con lo que te quede. Solo optas a
        la parte del bote que has podido cubrir; el resto se juega aparte entre
        los demás.
      </p>
    </Sheet>
  );
}
function Clasificacion({ s, room }) {
  const champ = s.players.find((p) => p.id === s.ranking[0].id);
  return (
    <div className="pk-final">
      <Jugador i={s.players.indexOf(champ)} />
      <h2>
        {champ.id === room.me
          ? "La mesa es tuya"
          : `${champ.name} se lleva la timba`}
      </h2>
      <ol>
        {s.ranking.map((r, i) => {
          const p = s.players.find((x) => x.id === r.id);
          return (
            <li key={r.id} data-me={r.id === room.me}>
              <i>{i + 1}</i>
              <b>{p.name}</b>
              <Pila amount={r.stack} spread />
              <span>{money(r.stack)}</span>
              <em data-good={r.net >= 0}>
                {r.net > 0 ? "gana " : r.net < 0 ? "pierde " : "en paz"}
                {r.net !== 0 && money(Math.abs(r.net))}
              </em>
            </li>
          );
        })}
      </ol>
      <p>{s.hand === 1 ? "Una mano jugada" : s.hand + " manos jugadas"}.</p>
    </div>
  );
}
// Sitio de cada rival alrededor de la mesa, empezando por mi izquierda.
// En vertical van en columnas: así caben ocho sin pisarse.
const SIDES = {
  2: [-0.4],
  3: [0],
  4: [0.4, -0.6],
  5: [0.5, -0.4],
  6: [0.55, -0.22, -1],
  7: [0.55, -0.22, -1],
};
function seatAt(i, n, tall) {
  if (!tall) {
    const angle = Math.PI * (n === 1 ? 0.5 : 1.1 - (1.2 * i) / (n - 1)),
      bend = (v) => Math.sign(v) * Math.abs(v) ** 0.75;
    return { x: bend(Math.cos(angle)), y: -bend(Math.sin(angle)) };
  }
  if (n % 2 && i === (n - 1) / 2) return { x: 0, y: -1 };
  const left = i < n / 2;
  return { x: left ? -1 : 1, y: SIDES[n][left ? i : n - 1 - i] };
}

export default function Poker({ room, act }) {
  const s = room.state,
    send = useSend(act, s),
    meIndex = Math.max(
      0,
      s.players.findIndex((p) => p.id === room.me),
    ),
    me = s.players[meIndex],
    host = s.host === room.me,
    betting = s.phase === "bet",
    now = betting ? s.players[s.turn] : null,
    mine = now?.id === room.me,
    o = mine ? s.options : null,
    rivals = s.players
      .map((_, i) => s.players[(meIndex + 1 + i) % s.players.length])
      .slice(0, -1);
  const [notice, say] = useSay(1300),
    [help, setHelp] = useState(false),
    [hidden, setHidden] = useState(false),
    [to, setTo] = useState(0),
    [suspense, setSuspense] = useState(null),
    root = useRef(null),
    [flights, fly] = useFlights(root),
    [felt, size] = useSize(),
    tall = size.w < size.h * 1.25;
  const who = (id) =>
      id === room.me ? "Tú" : s.players.find((p) => p.id === id)?.name,
    verb = (id, you, other) => (id === room.me ? you : `${who(id)} ${other}`);

  // Lo apostado en esta calle, para llevarlo al bote cuando se cierre.
  const bets = useRef({});
  useEvents(s, (events) => {
    const moves = [];
    let streets = 0,
      cards = 0;
    for (const e of events) {
      if (e.kind === "deal") {
        setHidden(false);
        s.players
          .filter((p) => p.playing)
          .forEach((p, i) =>
            [0, 1].forEach((k) =>
              moves.push({
                from: "pot",
                to: p.id === room.me ? "cards" : p.id,
                delay: (k * s.players.length + i) * 60,
              }),
            ),
          );
      }
      if (e.kind === "level")
        say(`Suben las ciegas: ${e.small} y ${e.big}`, "big");
      if (["blind", "call", "bet", "raise"].includes(e.kind))
        moves.push({ from: e.by, to: "bet-" + e.by, chips: e.amount || e.to });
      if (e.allin) say(verb(e.by, "¡Vas con todo!", "va con todo"), "big");
      else if (e.kind === "call") say(verb(e.by, "Igualas", "iguala"));
      else if (e.kind === "bet")
        say(verb(e.by, "Apuestas ", "apuesta ") + money(e.to));
      else if (e.kind === "raise")
        say(verb(e.by, "Subes a ", "sube a ") + money(e.to));
      if (e.kind === "check") say(verb(e.by, "Pasas", "pasa"));
      if (e.kind === "fold") say(verb(e.by, "Te retiras", "se retira"));
      if (e.kind === "street") {
        streets++;
        cards += e.cards.length;
        for (const [id, amount] of Object.entries(bets.current))
          moves.push({ from: "bet-" + id, to: "pot", chips: amount });
        bets.current = {};
      }
      if (e.kind === "win") {
        const wait = streets ? cards * 550 + 500 : 700;
        setSuspense(e.wins);
        setTimeout(() => {
          setSuspense(null);
          fly(
            Object.entries(e.wins).map(([id, amount]) => ({
              from: "pot",
              to: id,
              chips: amount,
            })),
          );
        }, wait);
      }
      if (e.kind === "rebuy")
        say(verb(e.by, "Vuelves", "vuelve") + " con " + money(e.amount));
      if (e.kind === "ending")
        say(e.on ? "Esta es la última mano" : "Se sigue jugando", "big");
      if (e.kind === "show") say(verb(e.by, "Enseñas", "enseña") + " la mano");
      if (e.kind === "back")
        say(verb(e.by, "Vuelves", "vuelve") + " a la mesa");
    }
    fly(moves);
  });
  useEffect(() => {
    bets.current = Object.fromEntries(
      s.players.filter((p) => p.bet).map((p) => [p.id, p.bet]),
    );
  });
  // Cada turno se empieza proponiendo la subida mínima.
  useEffect(() => {
    setTo(o ? o.min : 0);
  }, [mine, s.current, s.street, s.hand]);
  // Las cartas comunes nuevas salen de una en una.
  const before = useRef({ hand: s.hand, n: s.board.length });
  const fresh =
    before.current.hand === s.hand ? before.current.n : s.board.length && 0;
  useEffect(() => {
    before.current = { hand: s.hand, n: s.board.length };
  });

  const clamp = (v) => Math.max(o.min, Math.min(o.max, v));
  function add(value) {
    if (!o)
      return say(now ? `Espera, habla ${now.name}` : "La mano ha terminado");
    if (!o.raise) return say("Ahora no puedes subir");
    // La primera ficha parte de lo ya puesto, no de la mínima.
    setTo((old) => clamp((old || o.min) + value));
  }
  function fold() {
    if (!o)
      return say(now ? `Espera, habla ${now.name}` : "La mano ha terminado");
    if (o.check) return say("Puedes pasar gratis");
    send({ type: "fold" });
  }
  const { ghost, start, tap } = useDrag({
    onDrop(item, zone) {
      if (zone !== "felt") return;
      if (item === "cards") fold();
      else add(item);
    },
  });

  if (s.phase === "setup")
    return (
      <section className="pk">
        <Ajustes {...{ s, host, send }} help={() => setHelp(true)} />
        {help && <Ayuda close={() => setHelp(false)} />}
      </section>
    );
  if (s.phase === "finished")
    return (
      <section className="pk">
        <Clasificacion {...{ s, room }} />
      </section>
    );

  const ended = s.phase === "hand-end" && !suspense,
    winning = ended
      ? Object.keys(s.result.wins).flatMap(
          (id) => s.result.hands[id]?.cards || [],
        )
      : [],
    glow = (card) =>
      winning.length ? (winning.includes(card) ? "win" : "dim") : "";
  const stackOf = (p) => p.stack - (suspense?.[p.id] || 0),
    pot =
      s.phase === "hand-end"
        ? Object.values(s.result.wins).reduce((a, b) => a + b, 0)
        : s.pot,
    // Se ofrecen las cuatro fichas útiles para esta apuesta.
    chips = [5, 25, 100, 500, 1000, 5000]
      .filter((v) => o && v <= Math.max(5, o.max - o.min) && v * 4 >= s.small)
      .slice(0, 4),
    potNow = s.pot + s.players.reduce((a, p) => a + p.bet, 0),
    potRaise = (f) =>
      clamp(s.current + Math.round((potNow + (o?.call || 0)) * f)),
    alive = s.players.filter((p) => p.stack > 0).length,
    closing = s.ending || alive < 2;
  const rx = size.w / 2 - (tall ? 45 : 92),
    ry = size.h / 2 - (tall ? 54 : 62);
  const Bet = ({ p }) =>
    p.bet > 0 && (
      <>
        <Pila amount={p.bet} columns={2} />
        <b>{money(p.bet)}</b>
      </>
    );
  const quick = (name, v) => (
    <button
      type="button"
      className="pk-quick"
      aria-pressed={to === v}
      onClick={() => setTo(v)}
    >
      {name}
    </button>
  );
  const status = mine
    ? o.check
      ? "Te toca. Puedes pasar gratis."
      : `Te toca. Igualar cuesta ${money(o.call)}.`
    : now
      ? `Habla ${now.name}`
      : "";
  return (
    <section className="pk" ref={root} data-tall={tall}>
      <div className="pk-room" ref={felt}>
        <svg className="pk-props" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#0004" />
          <circle cx="58" cy="57" r="44" fill="#d9c9a5" />
          <circle
            cx="58"
            cy="57"
            r="37"
            fill="none"
            stroke="#b7382c"
            strokeWidth="4"
          />
          <circle
            cx="58"
            cy="57"
            r="29"
            fill="#fff7"
            stroke="#fffb"
            strokeWidth="3"
          />
          <circle cx="58" cy="57" r="24" fill="#c9771e" />
          <path d="M44 48l14-6 7 13-14 7zM60 62l13-3 2 12-12 4z" fill="#fff9" />
        </svg>
        <div className="pk-table" data-drop="felt">
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <ellipse
              cx="200"
              cy="110"
              rx="172"
              ry="84"
              fill="none"
              stroke="#e6cf8b"
              strokeOpacity=".45"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {ghost && (
            <p className="pk-drop">
              {ghost.item === "cards"
                ? "Suelta aquí para retirarte"
                : "Suelta aquí para apostar"}
            </p>
          )}
        </div>
        <div className="pk-center">
          <div className="pk-pot" data-spot="pot">
            {pot > 0 && !ended && <Pila amount={pot} />}
            <span>
              {ended
                ? ""
                : pot
                  ? "Bote " + money(pot)
                  : `Ciegas ${s.small} y ${s.big}`}
              {s.pots.length > 1 && (
                <small>
                  {s.pots
                    .map((v, i) => (i ? "aparte " : "principal ") + money(v))
                    .join(" · ")}
                </small>
              )}
            </span>
          </div>
          <div className="pk-board" aria-label="Cartas comunes">
            {[0, 1, 2, 3, 4].map((i) =>
              s.board[i] ? (
                <span
                  key={s.hand + s.board[i]}
                  data-glow={glow(s.board[i])}
                  style={{
                    animationDelay:
                      Math.max(0, i - fresh) *
                        (s.board.length - fresh > 3 ? 550 : 140) +
                      "ms",
                  }}
                >
                  <Francesa card={s.board[i]} />
                </span>
              ) : (
                <i key={i} />
              ),
            )}
          </div>
          {ended && (
            <div className="pk-result" role="status">
              {Object.entries(s.result.wins).map(([id, amount]) => (
                <p key={id}>
                  <b>
                    {verb(id, "Te llevas ", "se lleva ")}
                    {money(amount)}
                  </b>
                  {s.result.hands[id] && <span>{s.result.hands[id].name}</span>}
                </p>
              ))}
            </div>
          )}
        </div>
        <ul className="pk-seats">
          {rivals.map((p, i) => {
            const at = seatAt(i, rivals.length, tall),
              seat = s.players.indexOf(p),
              online = room.players.find((x) => x.id === p.id)?.online,
              turn = now?.id === p.id,
              x = size.w / 2 + at.x * rx,
              y = size.h / 2 + at.y * ry;
            return (
              <li
                key={p.id}
                style={{ left: x, top: y }}
                data-turn={turn}
                data-side={Math.round(at.x)}
                data-out={p.folded || !p.playing}
                data-win={ended && !!s.result.wins[p.id]}
              >
                <div className="pk-who" data-spot={p.id}>
                  <Jugador i={seat} />
                  {p.playing && !p.folded && (
                    <span className="pk-holes" data-open={!!p.cards}>
                      {[0, 1].map((k) => (
                        <span
                          key={k}
                          data-glow={p.cards ? glow(p.cards[k]) : ""}
                        >
                          <Francesa card={p.cards?.[k]} />
                        </span>
                      ))}
                    </span>
                  )}
                  {seat === s.button && (
                    <em className="pk-button" title="Reparte">
                      D
                    </em>
                  )}
                </div>
                <div className="pk-plate">
                  <b>{p.name}</b>
                  <span>
                    {p.out !== null && !p.stack
                      ? "Sin fichas"
                      : money(stackOf(p))}
                  </span>
                </div>
                {p.last && betting && (
                  <span className="pk-last" data-kind={p.last}>
                    {LAST[p.last]}
                  </span>
                )}
                {ended && s.result.hands[p.id] && (
                  <span className="pk-last">
                    {s.result.hands[p.id].name.split(":")[0]}
                  </span>
                )}
                {p.away ? (
                  <span className="pk-last">Ausente</span>
                ) : (
                  !online &&
                  (host && turn ? (
                    <span className="pk-absent">
                      <button
                        type="button"
                        onClick={() =>
                          send({ type: "host-fold", player: p.id })
                        }
                      >
                        Pasar turno
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          send({ type: "host-away", player: p.id })
                        }
                      >
                        Ausente
                      </button>
                    </span>
                  ) : (
                    <span className="pk-last">Sin conexión</span>
                  ))
                )}
                <div
                  className="pk-bet"
                  data-spot={"bet-" + p.id}
                  style={
                    tall
                      ? undefined
                      : {
                          left: `calc(50% + ${-at.x * rx * 0.36}px)`,
                          top: 40 - at.y * ry * 0.62,
                        }
                  }
                >
                  <Bet p={p} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="pk-mybet" data-spot={"bet-" + me.id}>
          {mine && to > me.bet && o.raise && to !== o.min ? (
            <span className="pk-pending">
              <Pila amount={to} columns={3} />
              <b>{money(to)}</b>
            </span>
          ) : (
            <Bet p={me} />
          )}
        </div>
        <div className="pk-corner">
          <button type="button" onClick={() => setHelp(true)}>
            Ayuda
          </button>
          {host && (
            <button type="button" onClick={() => send({ type: "end" })}>
              {s.phase === "hand-end"
                ? "Terminar"
                : s.ending
                  ? "Seguir jugando"
                  : "Última mano"}
            </button>
          )}
        </div>
        {notice && !ended && (
          <div
            key={notice.key}
            className="pk-notice"
            data-tone={notice.tone}
            role="status"
          >
            {notice.text}
          </div>
        )}
      </div>

      <div className="pk-tray" data-turn={mine}>
        <div className="pk-mine">
          <button
            type="button"
            className="pk-cards"
            data-spot="cards"
            data-out={me.folded}
            disabled={!me.playing}
            aria-label={hidden ? "Destapar mis cartas" : "Tapar mis cartas"}
            onPointerDown={(e) => start(e, "cards")}
            onClick={tap(() => setHidden(!hidden))}
          >
            {[0, 1].map((k) =>
              me.playing ? (
                <span
                  key={k + "-" + s.hand}
                  data-glow={hidden ? "" : glow(me.cards[k])}
                >
                  <Francesa card={hidden ? null : me.cards[k]} />
                </span>
              ) : (
                <i key={k} />
              ),
            )}
          </button>
          <div className="pk-info" data-spot={me.id}>
            <span className="pk-money">
              <Pila amount={stackOf(me)} spread />
              <b>{money(stackOf(me))}</b>
              {meIndex === s.button && <em className="pk-button">D</em>}
            </span>
            <p>
              {me.folded
                ? "Te has retirado de esta mano."
                : !me.playing
                  ? me.out !== null
                    ? "Te has quedado sin fichas."
                    : "Entras en la mano siguiente."
                  : hidden
                    ? "Cartas tapadas"
                    : s.hint}
            </p>
            {betting && <strong>{status}</strong>}
          </div>
        </div>
        {me.away && (
          <div className="pk-row">
            <span>La mesa sigue sin ti: pasas o te retiras solo.</span>
            <button
              type="button"
              className="pk-main"
              onClick={() => send({ type: "back" })}
            >
              Ya he vuelto
            </button>
          </div>
        )}
        {mine && (
          <>
            {o.raise && (
              <div className="pk-build">
                <div className="pk-chips">
                  {chips.map((v) => (
                    <button
                      type="button"
                      key={v}
                      aria-label={"Añadir " + v}
                      onPointerDown={(e) => start(e, v)}
                      onClick={tap(() => add(v))}
                    >
                      <Ficha value={v} />
                    </button>
                  ))}
                  <span />
                  {quick("½ bote", potRaise(0.5))}
                  {quick("Bote", potRaise(1))}
                </div>
                <div className="pk-slide">
                  {quick("Mínima", o.min)}
                  <input
                    type="range"
                    className="pk-range"
                    aria-label="Cantidad de la apuesta"
                    aria-valuetext={money(to) + " fichas"}
                    min={o.min}
                    max={o.max}
                    step="1"
                    value={to || o.min}
                    style={{
                      "--p":
                        (o.max > o.min
                          ? ((to - o.min) / (o.max - o.min)) * 100
                          : 100) + "%",
                    }}
                    onChange={(e) => {
                      const v = +e.target.value;
                      setTo(v >= o.max ? o.max : clamp(Math.round(v / 5) * 5));
                    }}
                  />
                  {quick("Todo", o.max)}
                </div>
              </div>
            )}
            <div className="pk-actions">
              <button
                type="button"
                className="pk-fold"
                onClick={fold}
                data-quiet={o.check}
              >
                Retirarse
              </button>
              <button
                type="button"
                className="pk-second"
                onClick={() => send({ type: o.check ? "check" : "call" })}
              >
                {o.check
                  ? "Pasar"
                  : (o.call >= me.stack ? "Todo " : "Igualar ") + money(o.call)}
              </button>
              {o.raise && (
                <button
                  type="button"
                  className="pk-main"
                  onClick={() => send({ type: "raise", to: to || o.min })}
                >
                  {to >= o.max ? "Todo " : s.current ? "Subir a " : "Apostar "}
                  {money(to || o.min)}
                </button>
              )}
            </div>
          </>
        )}
        {ended && (
          <div className="pk-actions pk-after">
            {s.rebuy && !me.stack && (
              <button
                type="button"
                className="pk-main"
                onClick={() => send({ type: "rebuy" })}
              >
                Recomprar {money(s.initial)}
              </button>
            )}
            {!s.result.showdown && s.result.wins[me.id] && !me.shown && (
              <button
                type="button"
                className="pk-second"
                onClick={() => send({ type: "show" })}
              >
                Enseñar mi mano
              </button>
            )}
            {(!closing || !s.rebuy || s.ending || host) && (
              <button
                type="button"
                className={s.rebuy && !me.stack ? "pk-second" : "pk-main"}
                onClick={() => send({ type: "next" })}
              >
                {closing ? "Ver clasificación" : "Siguiente mano"}
              </button>
            )}
            {closing && s.rebuy && !s.ending && !host && (
              <p>
                Falta gente con fichas: que recompren o que cierre el anfitrión.
              </p>
            )}
          </div>
        )}
        {s.rebuy && betting && !me.stack && me.out !== null && (
          <div className="pk-actions">
            <button
              type="button"
              className="pk-main"
              onClick={() => send({ type: "rebuy" })}
            >
              Recomprar {money(s.initial)}
            </button>
          </div>
        )}
      </div>
      {flights.map((f) => (
        <span
          key={f.key}
          className={f.chips ? "pk-flight pk-fly-chips" : "pk-flight"}
          style={f.style}
        >
          {f.chips ? <Pila amount={f.chips} columns={2} /> : <Francesa />}
        </span>
      ))}
      {ghost && (
        <span className="pk-ghost" style={{ left: ghost.x, top: ghost.y }}>
          {ghost.item === "cards" ? (
            <>
              <Francesa />
              <Francesa />
            </>
          ) : (
            <Ficha value={ghost.item} />
          )}
        </span>
      )}
      {help && <Ayuda close={() => setHelp(false)} />}
    </section>
  );
}
