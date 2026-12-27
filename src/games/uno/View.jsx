import React, { useEffect, useRef, useState } from "react";
import { useDrag } from "../drag.js";
import { COLORS, COLOR_NAMES, TARGETS, points } from "./engine.js";
import Carta, {
  Careto,
  Mancha,
  SHAPES,
  TINTS,
  INK,
  describe,
} from "./Carta.jsx";
import {
  Sheet,
  useEvents,
  useFlights,
  useSay,
  useSend,
  useSize,
} from "./kit.jsx";
import "./style.css";

const goal = (t) => (t ? t + " puntos" : "una ronda");
const NUMBERS = {
  0: "Una ronda y listo",
  100: "Cortita",
  200: "La normal",
  300: "Con calma",
  500: "La oficial",
};

function Ajustes({ s, room, host, send, help }) {
  const boss = s.players.find((p) => p.id === s.host);
  return (
    <div className="uno-setup">
      <div className="uno-fan" aria-hidden="true">
        {[
          ["red", "7"],
          ["yellow", "skip"],
          ["wild", "wild4"],
          ["green", "2"],
          ["blue", "reverse"],
        ].map(([color, value]) => (
          <Carta key={color} card={{ color, value }} />
        ))}
      </div>
      <h2>{host ? "¿A cuánto jugamos?" : boss.name + " está barajando"}</h2>
      <p>
        {host
          ? "Quien se queda sin cartas suma lo que tengan los demás en la mano."
          : `De momento, la partida es a ${goal(s.target)}.`}
      </p>
      <div className="uno-goals" role="group" aria-label="Meta de la partida">
        {TARGETS.map((t) => (
          <button
            type="button"
            key={t}
            disabled={!host}
            aria-pressed={s.target === t}
            onClick={() => send({ type: "options", target: t })}
          >
            <b>{t || "1"}</b>
            <span>{NUMBERS[t]}</span>
          </button>
        ))}
      </div>
      <div className="uno-row">
        {host && (
          <button
            type="button"
            className="uno-big"
            onClick={() => send({ type: "begin" })}
          >
            Repartir
          </button>
        )}
        <button type="button" className="uno-plain" onClick={help}>
          Cómo se juega
        </button>
      </div>
    </div>
  );
}
function Ayuda({ close }) {
  const row = (cards, text) => (
    <li>
      <span>
        {cards.map(([color, value]) => (
          <Carta key={color + value} card={{ color, value }} />
        ))}
      </span>
      <p>{text}</p>
    </li>
  );
  return (
    <Sheet title="Cómo se juega" close={close} className="uno-sheet">
      <p>
        Suelta una carta que coincida con la del centro en <b>color</b> o en{" "}
        <b>dibujo</b>. Tócala o arrástrala. Si no puedes o no quieres, roba una:
        si pega, puedes echarla.
      </p>
      <ul>
        {row(
          [
            ["red", "7"],
            ["blue", "7"],
          ],
          "Mismo número: vale aunque cambie el color.",
        )}
        {row([["red", "skip"]], "El siguiente se queda sin turno.")}
        {row(
          [["green", "reverse"]],
          "Se juega en el otro sentido. Si sois dos, repites.",
        )}
        {row(
          [["yellow", "draw2"]],
          "El siguiente roba dos y pierde el turno. No se acumulan.",
        )}
        {row([["wild", "wild"]], "Vale siempre. Eliges color.")}
        {row(
          [["wild", "wild4"]],
          "Eliges color y el siguiente roba cuatro. Solo es legal si no tienes el color que había; echarlo igualmente es un farol.",
        )}
      </ul>
      <h3>Desafiar un +4</h3>
      <p>
        Si te lo echan a ti, puedes desafiar. ¿Tenía ese color? Roba cuatro esa
        persona y tú juegas. ¿No lo tenía? Robas seis.
      </p>
      <h3>¡Uno!</h3>
      <p>
        Cántalo al echar la penúltima, justo antes o justo después. Si a alguien
        se le olvida, tienes hasta que juegue el siguiente para pillarle: roba
        dos.
      </p>
      <h3>Puntos</h3>
      <p>
        Al ganar una ronda sumas las cartas ajenas: los números valen lo que
        ponen; +2, salta y cambio, 20; los comodines, 50.
      </p>
    </Sheet>
  );
}
function Colores({ title, pick, cancel }) {
  return (
    <div
      className="uno-colors"
      role="dialog"
      aria-label={title}
      onClick={(e) => e.target === e.currentTarget && cancel?.()}
    >
      <b>{title}</b>
      <div>
        {COLORS.map((c) => (
          <button
            type="button"
            key={c}
            style={{ background: TINTS[c] }}
            onClick={() => pick(c)}
          >
            <svg viewBox="0 12 100 128" aria-hidden="true">
              <path d={SHAPES[c]} fill="#fff" />
            </svg>
            <span>{COLOR_NAMES[c]}</span>
          </button>
        ))}
      </div>
      {cancel && (
        <button type="button" className="uno-plain" onClick={cancel}>
          Mejor otra carta
        </button>
      )}
    </div>
  );
}
function Resultado({ s, room, send }) {
  const { winner, gained, hands } = s.result,
    champ = s.players.find((p) => p.id === winner),
    order = [...s.players].sort((a, b) => b.score - a.score),
    over = s.phase === "finished";
  return (
    <div className="uno-end">
      <div className="uno-champ">
        <Careto i={s.players.indexOf(champ)} />
        <div>
          <h2>
            {winner === room.me
              ? over
                ? "¡Has ganado la partida!"
                : "¡Te has quedado sin cartas!"
              : over
                ? `¡${champ.name} gana la partida!`
                : `¡${champ.name} se queda sin cartas!`}
          </h2>
          <p>
            {gained
              ? winner === room.me
                ? `Te llevas ${gained} puntos de lo que tienen los demás.`
                : `Se lleva ${gained} puntos de lo que tenéis en la mano.`
              : "No quedaba nada que sumar."}
          </p>
        </div>
      </div>
      <ol>
        {order.map((p) => (
          <li key={p.id} data-win={p.id === winner}>
            <Careto i={s.players.indexOf(p)} tense={p.id !== winner} />
            <b>{p.name}</b>
            <span className="uno-left">
              {p.hand.slice(0, 12).map((c) => (
                <Carta key={c.id} card={c} />
              ))}
              {p.hand.length > 12 && <i>+{p.hand.length - 12}</i>}
            </span>
            <small>
              {p.id === winner
                ? "+" + gained
                : hands.find((h) => h.id === p.id).points + " en mano"}
            </small>
            <strong>{p.score}</strong>
          </li>
        ))}
      </ol>
      {!over && (
        <div className="uno-row">
          <button
            type="button"
            className="uno-big"
            onClick={() => send({ type: "next" })}
          >
            Otra ronda
          </button>
          <span>Gana quien llegue a {s.target}</span>
        </div>
      )}
    </div>
  );
}

export default function Uno({ room, act }) {
  const s = room.state,
    send = useSend(act, s),
    meIndex = Math.max(
      0,
      s.players.findIndex((p) => p.id === room.me),
    ),
    me = s.players[meIndex],
    host = s.host === room.me,
    now = s.players[s.turn],
    live = ["play", "drawn", "color", "challenge"].includes(s.phase),
    mine = live && now.id === room.me,
    // Sentados en orden de juego, empezando por quien va detrás de mí.
    rivals = s.players.map(
      (_, i) => s.players[(meIndex + 1 + i) % s.players.length],
    );
  rivals.pop();
  const [notice, say] = useSay(1400),
    [help, setHelp] = useState(false),
    [wild, setWild] = useState(null),
    [shake, setShake] = useState(null),
    root = useRef(null),
    [flights, fly] = useFlights(root),
    [handRef, size] = useSize();
  const who = (id) =>
    id === room.me ? "Tú" : s.players.find((p) => p.id === id)?.name;
  const top = s.discard[s.discard.length - 1];

  useEvents(s, (events) => {
    const moves = [];
    for (const e of events) {
      const by = who(e.by),
        self = e.by === room.me,
        them = e.target && (e.target === room.me ? "ti" : who(e.target));
      if (e.kind === "deal") say("Ronda " + s.round, "big");
      if (e.kind === "play") {
        if (!self) moves.push({ from: e.by, to: "pile", card: e.card });
        if (e.card.color === "wild")
          say(
            `${by} ${self ? "pides" : "pide"} ${COLOR_NAMES[e.color]}`,
            e.color,
          );
      }
      if (e.kind === "draw") {
        for (let i = 0; i < Math.min(e.amount, 6); i++)
          moves.push({
            from: "deck",
            to: self ? "me" : e.by,
            card: e.cards?.[i],
            delay: i * 90,
          });
        if (e.why !== "turn")
          say(`${by} ${self ? "robas" : "roba"} ${e.amount}`, "bad");
        else if (self) {
          const drawn = e.cards?.[0];
          if (!drawn) say("No quedan cartas que robar");
          else if (s.drawn !== drawn.id) say("Has robado y no pega. Pasas.");
        }
      }
      if (e.kind === "skip")
        say(self ? "¡Te saltan!" : `¡${by} se queda sin turno!`, "bad");
      if (e.kind === "reverse") say("¡Cambio de sentido!");
      if (e.kind === "uno") say(self ? "¡UNO!" : `${by}: ¡UNO!`, "shout");
      if (e.kind === "caught")
        say(
          self
            ? `¡Has pillado a ${them}!`
            : e.target === room.me
              ? `¡${by} te ha pillado!`
              : `¡${by} pilla a ${them}!`,
          "shout",
        );
      if (e.kind === "challenge")
        say(
          e.guilty
            ? `¡Era farol! ${e.target === room.me ? "Tenías" : who(e.target) + " tenía"} ${COLOR_NAMES[e.color]}`
            : `Era legal. ${self ? "Has desafiado" : by + " ha desafiado"} en balde`,
          "shout",
        );
      if (e.kind === "reshuffle") say("Se baraja el descarte");
      if (e.kind === "color")
        say(`Se empieza con ${COLOR_NAMES[e.color]}`, e.color);
      if (e.kind === "back")
        say(self ? "Vuelves a la mesa" : `${by} vuelve a la mesa`);
    }
    fly(moves);
  });
  useEffect(() => {
    setWild(null);
  }, [s.turn, s.phase, s.round]);
  function tryPlay(card) {
    const no = (text) => {
      say(text);
      setShake(card.id);
      setTimeout(() => setShake(null), 400);
    };
    if (!live) return;
    if (!mine) return no(`Espera, le toca a ${now.name}`);
    if (s.phase === "challenge") return no("Primero responde al +4");
    if (s.phase === "color") return no("Primero elige color");
    if (s.phase === "drawn" && card.id !== s.drawn)
      return no("Solo puedes echar la que has robado");
    if (!s.legal.includes(card.id))
      return no(
        `No pega: busca ${COLOR_NAMES[s.color]}${top.color === "wild" ? "" : " o el mismo dibujo"}`,
      );
    if (card.color === "wild") return setWild(card);
    send({ type: "play", card: card.id });
  }
  function drawCard() {
    if (!live) return;
    if (!mine) return say(`Espera, le toca a ${now.name}`);
    if (s.phase === "play") return send({ type: "draw" });
    say(
      s.phase === "drawn"
        ? "Ya has robado: échala o pasa"
        : "Primero responde a lo que tienes delante",
    );
  }
  const { ghost, start, tap } = useDrag({
    onDrop(item, zone) {
      if (item === "deck") zone === "hand" && drawCard();
      else if (zone === "pile") tryPlay(item);
    },
  });

  const hand = [...me.hand].sort(
      (a, b) =>
        ["red", "yellow", "green", "blue", "wild"].indexOf(a.color) -
          ["red", "yellow", "green", "blue", "wild"].indexOf(b.color) ||
        a.value.localeCompare(b.value),
    ),
    small = size.w < 700,
    perRow = small ? 8 : 16,
    rows = Math.min(2, Math.ceil(hand.length / perRow) || 1),
    cardW = small ? (rows > 1 ? 62 : 76) : rows > 1 ? 84 : 104,
    inRow = Math.ceil(hand.length / rows),
    gap = Math.min(cardW + 6, (size.w - 16 - cardW) / Math.max(1, inRow - 1)),
    rowGap = cardW * 0.82;
  const canSay =
    live &&
    !me.said &&
    ((me.hand.length === 1 && s.open === me.id) ||
      (me.hand.length === 2 && mine && s.legal.length > 0));
  const asked =
    top &&
    (top.color === "wild"
      ? ""
      : /^\d$/.test(top.value)
        ? ` o un ${top.value}`
        : " o repite dibujo");
  const status = !live
    ? ""
    : me.away
      ? "La mesa sigue sin ti"
      : !mine
        ? `Le toca a ${now.name}`
        : s.phase === "challenge"
          ? "Te han echado un +4"
          : s.phase === "color"
            ? "Empiezas tú: elige color"
            : s.phase === "drawn"
              ? "Pega: échala o pasa"
              : s.legal.length
                ? `Echa ${COLOR_NAMES[s.color]}${asked}`
                : "No te pega ninguna: roba del montón";
  if (s.phase === "setup")
    return (
      <section className="uno">
        <Ajustes {...{ s, room, host, send }} help={() => setHelp(true)} />
        {help && <Ayuda close={() => setHelp(false)} />}
      </section>
    );
  return (
    <section className="uno" ref={root}>
      <div className="uno-table" data-many={rivals.length > 4}>
        <ul className="uno-rivals" data-n={rivals.length}>
          {rivals.map((p, i) => {
            const online = room.players.find((x) => x.id === p.id)?.online,
              turn = live && now.id === p.id,
              n = rivals.length,
              angle = Math.PI * (n === 1 ? 0.5 : 1 - i / (n - 1));
            return (
              <li
                key={p.id}
                data-turn={turn}
                data-off={!online || p.away}
                style={{
                  "--x": 50 + 43 * Math.cos(angle) + "%",
                  "--y": 64 - 48 * Math.sin(angle) + "%",
                }}
              >
                <div className="uno-seat" data-spot={p.id}>
                  <Careto i={s.players.indexOf(p)} tense={p.cards === 1} />
                  <div className="uno-backs" aria-hidden="true">
                    {Array.from({ length: Math.min(p.cards, 5) }, (_, k) => (
                      <Carta key={k} />
                    ))}
                    <b>{p.cards}</b>
                  </div>
                </div>
                <span className="uno-name">
                  {p.name}
                  <span className="uno-sr">
                    , {p.cards} cartas{turn ? ", le toca" : ""}
                  </span>
                  {s.target > 0 && <i>{p.score}</i>}
                </span>
                {p.said && p.cards === 1 && (
                  <em className="uno-bubble">¡Uno!</em>
                )}
                {s.open === p.id && (
                  <button
                    type="button"
                    className="uno-catch"
                    onClick={() => send({ type: "catch", player: p.id })}
                  >
                    ¡Pillar!
                  </button>
                )}
                {p.away ? (
                  <small>Se le salta</small>
                ) : !online && host && turn ? (
                  <span className="uno-absent">
                    <button
                      type="button"
                      onClick={() => send({ type: "host-skip", player: p.id })}
                    >
                      Saltar
                    </button>
                    <button
                      type="button"
                      onClick={() => send({ type: "host-away", player: p.id })}
                    >
                      Ausente
                    </button>
                  </span>
                ) : (
                  !online && <small>Sin conexión</small>
                )}
              </li>
            );
          })}
        </ul>
        <div className="uno-center">
          <svg
            className="uno-dir"
            viewBox="0 0 200 200"
            data-dir={s.dir}
            aria-label={
              s.dir > 0
                ? "Se juega en el sentido del reloj"
                : "Se juega al revés"
            }
            role="img"
          >
            <g transform={s.dir > 0 ? undefined : "matrix(-1 0 0 1 200 0)"}>
              <g className="uno-spin">
                {[0, 120, 240].map((a) => (
                  <g key={a} transform={`rotate(${a} 100 100)`}>
                    <path
                      d="M100 8a92 92 0 0 1 72 35"
                      fill="none"
                      stroke={INK}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path d="M182 57l-24-9 17-14z" fill={INK} />
                  </g>
                ))}
              </g>
            </g>
          </svg>
          {s.color && <Mancha key={s.color} color={s.color} />}
          <button
            type="button"
            className="uno-deck"
            data-spot="deck"
            data-ready={mine && s.phase === "play"}
            data-only={mine && s.phase === "play" && !s.legal.length}
            aria-label={`Robar una carta. Quedan ${s.deck}`}
            onPointerDown={(e) => start(e, "deck")}
            onClick={tap(drawCard)}
          >
            <Carta />
            <Carta />
            <Carta />
            <span>Robar</span>
          </button>
          <div className="uno-pile" data-drop="pile" data-spot="pile">
            {s.discard.map((c, i) => (
              <span
                key={c.id}
                style={{ "--r": ((c.id * 47) % 37) - 18 + "deg" }}
                data-top={i === s.discard.length - 1}
              >
                <Carta card={c} />
              </span>
            ))}
          </div>
          {live && s.color && (
            <span className="uno-colorname" style={{ "--c": TINTS[s.color] }}>
              {COLOR_NAMES[s.color]}
            </span>
          )}
        </div>
        <button
          type="button"
          className="uno-help"
          onClick={() => setHelp(true)}
        >
          Ayuda
        </button>
        {notice && (
          <div
            key={notice.key}
            className="uno-notice"
            data-tone={notice.tone}
            style={TINTS[notice.tone] && { background: TINTS[notice.tone] }}
            role="status"
          >
            {notice.text}
          </div>
        )}
        {(wild || (mine && s.phase === "color")) && (
          <Colores
            title={
              wild ? "¿Qué color pides?" : "Empieza con el color que quieras"
            }
            pick={(color) =>
              send(
                wild
                  ? { type: "play", card: wild.id, color }
                  : { type: "color", color },
              )
            }
            cancel={wild && (() => setWild(null))}
          />
        )}
        {mine && s.phase === "challenge" && (
          <div
            className="uno-duel"
            role="dialog"
            aria-label="Te han echado un +4"
          >
            <Carta card={{ color: "wild", value: "wild4" }} />
            <div>
              <h2>{who(s.pending.by)} te planta un +4</h2>
              <p>
                {s.pending.color
                  ? `¿Tendrá alguna carta ${{ red: "roja", yellow: "amarilla", green: "verde", blue: "azul" }[s.pending.color]}? Si la tiene, era farol.`
                  : "¿Será farol?"}
              </p>
              <div className="uno-row">
                <button
                  type="button"
                  className="uno-big"
                  onClick={() => send({ type: "challenge" })}
                >
                  ¡Farol!
                  <small>aciertas: roba 4 · fallas: robas 6</small>
                </button>
                <button
                  type="button"
                  className="uno-big uno-alt"
                  onClick={() => send({ type: "accept" })}
                >
                  Robar 4<small>y pierdes el turno</small>
                </button>
              </div>
            </div>
          </div>
        )}
        {s.reveal && (
          <div className="uno-proof">
            <b>La mano de {who(s.reveal.of)}</b>
            <span>
              {s.reveal.cards.map((c) => (
                <Carta key={c.id} card={c} />
              ))}
            </span>
          </div>
        )}
      </div>
      <div className="uno-mine" data-turn={mine} data-drop="hand">
        <div className="uno-status">
          <b>{status}</b>
          {s.target > 0 && (
            <small>
              Llevas {me.score} de {s.target}
            </small>
          )}
          {mine && s.phase === "drawn" && (
            <button
              type="button"
              className="uno-big uno-alt"
              onClick={() => send({ type: "pass" })}
            >
              Pasar
            </button>
          )}
          {me.away && (
            <button
              type="button"
              className="uno-big"
              onClick={() => send({ type: "back" })}
            >
              Ya he vuelto
            </button>
          )}
          {canSay && (
            <button
              type="button"
              className="uno-shout"
              onClick={() => send({ type: "uno" })}
            >
              ¡UNO!
            </button>
          )}
          {me.said && <em className="uno-said">Cantado</em>}
        </div>
        <div
          className="uno-hand"
          ref={handRef}
          data-spot="me"
          style={{ height: cardW * 1.5 + (rows - 1) * rowGap + 14 }}
        >
          {hand.map((c, i) => {
            const row = Math.floor(i / inRow),
              col = i % inRow,
              count = Math.min(inRow, hand.length - row * inRow),
              x = size.w / 2 + (col - (count - 1) / 2) * gap - cardW / 2,
              bend = count > 1 ? (col / (count - 1)) * 2 - 1 : 0;
            return (
              <button
                type="button"
                key={c.id}
                className="uno-card"
                aria-label={describe(c)}
                data-ok={s.legal.includes(c.id)}
                data-dim={mine && !s.legal.includes(c.id)}
                data-new={s.drawn === c.id}
                data-shake={shake === c.id}
                data-held={ghost?.item === c}
                style={{
                  width: cardW,
                  left: x,
                  top: 10 + row * rowGap + bend * bend * 5,
                  "--tilt": bend * (rows > 1 ? 3 : 6) + "deg",
                }}
                onPointerDown={(e) => start(e, c)}
                onClick={tap(() => tryPlay(c))}
              >
                <Carta card={c} />
              </button>
            );
          })}
        </div>
      </div>
      {flights.map((f) => (
        <span key={f.key} className="uno-flight" style={f.style}>
          <Carta card={f.card} />
        </span>
      ))}
      {ghost && (
        <span
          className="uno-ghost"
          style={{ left: ghost.x, top: ghost.y, width: cardW }}
        >
          <Carta card={ghost.item === "deck" ? null : ghost.item} />
        </span>
      )}
      {s.result && !live && <Resultado {...{ s, room, send }} />}
      {help && <Ayuda close={() => setHelp(false)} />}
    </section>
  );
}
