import React, { useEffect, useRef, useState } from "react";
import { Carta, Dorso, Palo } from "../shared/Espanola.jsx";
import {
  hasJuego,
  LANCES,
  pares,
  points,
  power,
  SIGNS,
  TARGET,
} from "./engine.js";
import { Bodegon, Cara, Ojo, Piedras } from "./Dibujos.jsx";
import Ayuda from "./Ayuda.jsx";
import "./style.css";

const PLURAL = {
  12: "reyes",
  11: "caballos",
  10: "sotas",
  7: "sietes",
  6: "seises",
  5: "cincos",
  4: "cuatros",
  1: "ases",
};
const NAMES = {
  grande: "Grande",
  chica: "Chica",
  pares: "Pares",
  juego: "Juego",
  punto: "Punto",
};
function describe(hand) {
  const p = pares(hand),
    n = points(hand);
  const first = !p
    ? "Sin pares"
    : p.kind === "par"
      ? `Par de ${PLURAL[p.ranks[0]]}`
      : p.kind === "medias"
        ? `Medias de ${PLURAL[p.ranks[0]]}`
        : `Duples de ${PLURAL[p.ranks[0]]}${p.ranks[1] === p.ranks[0] ? "" : ` y ${PLURAL[p.ranks[1]]}`}`;
  return [first, hasJuego(hand) ? `Juego: ${n}` : `Punto: ${n}`];
}

// Los avisos salen de uno en uno; al recargar no se repiten los antiguos.
function useNotices(events) {
  const newest = events.length ? events[events.length - 1].n : 0,
    last = useRef(newest),
    [queue, setQueue] = useState([]);
  useEffect(() => {
    if (newest < last.current) last.current = 0;
    const fresh = events.filter((e) => e.n > last.current);
    last.current = newest;
    // Un órdago o el final no hacen cola detrás de avisos menores.
    const urgent = fresh.findIndex(
      (e) => e.kind === "ordago" || e.kind === "win",
    );
    if (urgent >= 0) setQueue(fresh.slice(urgent));
    else if (fresh.length) setQueue((q) => [...q, ...fresh].slice(-7));
  }, [newest]);
  const head = queue[0];
  useEffect(() => {
    if (!head) return;
    const long = head.kind === "ordago" || head.kind === "win",
      t = setTimeout(
        () => setQueue((q) => q.slice(1)),
        long ? 1900 : queue.length > 2 ? 950 : 1350,
      );
    return () => clearTimeout(t);
  }, [head && head.n]);
  return head || null;
}
// La cara hace el gesto unos segundos.
function useGesture(signs) {
  const newest = signs.length ? signs[signs.length - 1].n : 0,
    last = useRef(newest),
    [now, setNow] = useState(null);
  useEffect(() => {
    if (newest <= last.current) return;
    last.current = newest;
    setNow(signs[signs.length - 1]);
    const t = setTimeout(() => setNow(null), 3800);
    return () => clearTimeout(t);
  }, [newest]);
  return now;
}

function Seat({ s, i, place, room, gesture, act }) {
  const p = s.players[i],
    online = room.players.find((x) => x.id === p.id)?.online,
    rival = (i - s.me + 4) % 2 === 1,
    me = s.players[s.me],
    doing = gesture && gesture.from === i ? gesture : null,
    known = [
      ...new Set(
        s.signs.filter((x) => x.from === i && x.sign).map((x) => x.sign),
      ),
    ],
    canWatch = rival && s.settings.signs,
    watching = me.watching === i,
    waiting = s.phase === "discard" && !p.discarded;
  const face = (
    <>
      <Cara look={i} sign={doing && doing.sign} />
      {watching && <Ojo className="mus-ojo" />}
    </>
  );
  return (
    <section
      className={`mus-seat mus-${place} ${s.turn === i ? "mus-turno" : ""} ${rival ? "mus-rival" : "mus-pareja"} ${doing ? "mus-gesto" : ""}`}
      aria-label={p.name}
    >
      <div className="mus-persona">
        {canWatch ? (
          <button
            className="mus-cara"
            aria-pressed={watching}
            aria-label={
              watching ? `Dejar de vigilar a ${p.name}` : `Vigilar a ${p.name}`
            }
            onClick={() =>
              act({ type: "watch", player: watching ? null : p.id })
            }
          >
            {face}
          </button>
        ) : (
          <span className="mus-cara">{face}</span>
        )}
        <strong className="mus-nombre">{p.name}</strong>
        <small>
          {!online
            ? "se ha ido"
            : s.mano === i
              ? "es mano"
              : waiting
                ? "elige"
                : ""}
        </small>
      </div>
      <div className="mus-dorsos" aria-label={`${p.cards} cartas`}>
        {Array.from({ length: p.cards }, (_, k) => (
          <Dorso key={k} color={rival ? "#23558a" : "#a3242b"} />
        ))}
      </div>
      {doing ? (
        <p className="mus-dice mus-dice-gesto">
          {doing.sign ? SIGNS[doing.sign].name : "¿Ha hecho un gesto?"}
        </p>
      ) : p.said ? (
        <p className="mus-dice" key={p.said}>
          {p.said}
        </p>
      ) : p.discarded ? (
        <p className="mus-dice">Tira {p.discarded}</p>
      ) : null}
      {known.length > 0 && !doing && (
        <ul className="mus-sabe">
          {known.map((k) => (
            <li key={k}>{SIGNS[k].name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Mano propia: tocar elige, arrastrar de lado ordena y arrastrar arriba tira.
function Hand({ hand, choosing, chosen, setChosen }) {
  const sorted = (cards) => [...cards].sort((a, b) => power(b) - power(a)),
    [order, setOrder] = useState(() => sorted(hand)),
    [drag, setDrag] = useState(null),
    start = useRef(null),
    offset = useRef(null),
    moved = useRef(false),
    row = useRef(null);
  const cards = [
    ...order.filter((c) => hand.includes(c)),
    ...sorted(hand.filter((c) => !order.includes(c))),
  ];
  const toggle = (c) =>
    choosing &&
    setChosen(
      chosen.includes(c) ? chosen.filter((x) => x !== c) : [...chosen, c],
    );
  const drop = (c) => {
    const d = offset.current;
    start.current = null;
    setDrag(null);
    if (!d || !moved.current) return;
    if (choosing && d.y < -55) {
      if (!chosen.includes(c)) setChosen([...chosen, c]);
      return;
    }
    if (choosing && d.y > 40 && chosen.includes(c))
      return setChosen(chosen.filter((x) => x !== c));
    const width = row.current.offsetWidth / cards.length,
      from = cards.indexOf(c),
      to = Math.max(
        0,
        Math.min(cards.length - 1, from + Math.round(d.x / width)),
      ),
      next = cards.filter((x) => x !== c);
    next.splice(to, 0, c);
    setOrder(next);
  };
  return (
    <div
      className={`mus-mano-propia ${choosing ? "mus-elige" : ""}`}
      ref={row}
      aria-label="Tus cartas"
    >
      {cards.map((c, i) => {
        const held = drag && drag.c === c,
          out = chosen.includes(c);
        return (
          <button
            key={c}
            className={`mus-naipe ${out ? "mus-fuera" : ""} ${held ? "mus-cogida" : ""}`}
            aria-pressed={choosing ? out : undefined}
            style={{
              animationDelay: `${i * 90}ms`,
              ...(held
                ? {
                    transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 14}deg)`,
                  }
                : {
                    transform: `rotate(${(i - (cards.length - 1) / 2) * 3}deg)`,
                  }),
            }}
            onPointerDown={(e) => {
              if (e.button) return;
              start.current = { x: e.clientX, y: e.clientY };
              moved.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!start.current) return;
              const x = e.clientX - start.current.x,
                y = e.clientY - start.current.y;
              if (!moved.current && Math.abs(x) + Math.abs(y) < 9) return;
              moved.current = true;
              offset.current = { x, y };
              setDrag({ c, x, y });
            }}
            onPointerUp={() => drop(c)}
            onPointerCancel={() => {
              start.current = null;
              setDrag(null);
            }}
            onClick={() => {
              if (!moved.current) toggle(c);
              moved.current = false;
            }}
          >
            <span className="mus-naipe-in">
              <Carta id={c} />
              {/-(2|3)$/.test(c) && !out && (
                <span className="mus-vale">
                  {c.endsWith("3") ? "es rey" : "es as"}
                </span>
              )}
              {out && <em>fuera</em>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Bet({ s, act }) {
  const bet = s.bet,
    max = TARGET - (bet ? bet.total : 0),
    [n, setN] = useState(2),
    [sure, setSure] = useState(false),
    amount = Math.min(n, max);
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 4000);
    return () => clearTimeout(t);
  }, [sure]);
  return (
    <div className="mus-botones">
      <button className="mus-b mus-b-no" onClick={() => act({ type: "pass" })}>
        {bet ? "No quiero" : "Paso"}
      </button>
      {bet && (
        <button
          className="mus-b mus-b-si"
          onClick={() => act({ type: "accept" })}
        >
          {bet.ordago ? "¡Quiero!" : `Quiero ${bet.total}`}
        </button>
      )}
      {!(bet && bet.ordago) && max >= 2 && (
        <div className="mus-envite">
          <button
            aria-label="Quitar una piedra"
            disabled={amount <= 2}
            onClick={() => setN(amount - 1)}
          >
            −
          </button>
          <button
            className="mus-b mus-b-envido"
            onClick={() => act({ type: "bet", amount })}
          >
            {bet ? `${amount} más` : `Envido ${amount}`}
          </button>
          <button
            aria-label="Poner otra piedra"
            disabled={amount >= max}
            onClick={() => setN(amount + 1)}
          >
            +
          </button>
        </div>
      )}
      {!(bet && bet.ordago) && (
        <button
          className={`mus-b mus-b-ordago ${sure ? "mus-seguro" : ""}`}
          onClick={() => (sure ? act({ type: "ordago" }) : setSure(true))}
        >
          {sure ? "¿Seguro? ¡Dale!" : "Órdago"}
        </button>
      )}
    </div>
  );
}

const lanceNote = (s, r, us) => {
  if (!r) return "";
  if (r.how === "pass") return "en paso";
  if (r.how === "none") return "nadie";
  if (r.how === "accepted") return `van ${r.amount}`;
  if (r.how === "ordago") return "órdago";
  if (r.how === "alone") return r.team === us ? "nuestros" : "suyos";
  return `deje ${r.amount}`;
};

function Ticket({ s, act, room, host, missing }) {
  const us = s.me % 2,
    c = s.count,
    end = s.phase === "finished",
    won = c.winner !== null,
    pair = (t) => (t === us ? "Nosotros" : "Ellos"),
    me = s.players[s.me];
  return (
    <div className="mus-velo mus-velo-cuenta">
      <div
        className="mus-ticket"
        role="dialog"
        aria-label="La cuenta de la mano"
      >
        <h2
          className={won ? (c.winner === us ? "mus-gana" : "mus-pierde") : ""}
        >
          {end
            ? c.winner === us
              ? "¡Partida nuestra!"
              : "Pagáis la ronda"
            : won
              ? c.winner === us
                ? "¡Juego nuestro!"
                : "Juego para ellos"
              : "La cuenta"}
        </h2>
        {c.why === "fold" && (
          <p className="mus-nota">
            Llegan a {TARGET} con el deje. Las cartas no se enseñan.
          </p>
        )}
        {c.why === "ordago" && (
          <p className="mus-nota">
            Órdago a {NAMES[c.lines[0].lance].toLowerCase()}: lo gana{" "}
            {s.players[c.lines[0].by].name} y se lleva el juego.
          </p>
        )}
        {c.reveal && (
          <div className="mus-manos">
            {[0, 1, 2, 3].map((k) => {
              const p = s.players[k];
              return (
                <div
                  key={p.id}
                  className={k % 2 === us ? "mus-nos" : "mus-ellos"}
                >
                  <b>
                    {p.name}
                    {s.mano === k && " (mano)"}
                  </b>
                  <span>
                    {[...p.hand]
                      .sort((a, b) => power(b) - power(a))
                      .map((x) => (
                        <Carta key={x} id={x} mini />
                      ))}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {c.why !== "fold" && c.why !== "ordago" && (
          <ul className="mus-lineas">
            {c.lines.map((l, i) => (
              <li
                key={l.lance}
                style={{ animationDelay: `${0.25 + i * 0.45}s` }}
              >
                <b>{NAMES[l.lance]}</b>
                <span>
                  {l.team === null
                    ? "no lleva nadie"
                    : `${pair(l.team)}${l.by === null ? "" : `, con ${s.players[l.by].name}`}${
                        l.parts.length
                          ? `: ${l.parts.map((x) => `${x.text}${l.parts.length > 1 ? ` (${x.n})` : ""}`).join(" + ")}`
                          : ""
                      }${l.fold ? ` (deje de ${l.fold} ya cobrado)` : ""}`}
                </span>
                <strong className={l.team === us ? "mus-nos" : "mus-ellos"}>
                  {l.points ? `+${l.points}` : "0"}
                </strong>
              </li>
            ))}
          </ul>
        )}
        <p className="mus-total">
          <span>
            Nosotros <b>{s.scores[us]}</b>
          </span>
          <span>
            Ellos <b>{s.scores[1 - us]}</b>
          </span>
          {s.settings.games > 1 && (
            <span>
              Juegos{" "}
              <b>
                {s.games[us]}-{s.games[1 - us]}
              </b>
            </span>
          )}
        </p>
        {!end && (
          <footer>
            {me.ready ? (
              <p>
                Falta{missing.length > 1 ? "n" : ""}{" "}
                {missing.map((p) => p.name).join(", ")}
              </p>
            ) : (
              <button
                className="mus-b mus-b-si"
                onClick={() => act({ type: "ready" })}
              >
                {won ? "Otro juego" : "Otra mano"}
              </button>
            )}
            <Cover
              {...{ missing, room, host, act }}
              verb="Seguir sin esperar a"
            />
          </footer>
        )}
      </div>
    </div>
  );
}
function Cover({ missing, room, host, act, verb }) {
  const gone = missing.find(
    (p) => !room.players.find((x) => x.id === p.id)?.online,
  );
  if (!gone) return null;
  return host ? (
    <button
      className="mus-b mus-b-cubrir"
      onClick={() => act({ type: "cover", player: gone.id })}
    >
      {verb} {gone.name}
    </button>
  ) : (
    <p className="mus-ausente">
      {gone.name} se ha ido. El anfitrión puede hablar por su sitio.
    </p>
  );
}

function Settings({ s, act, host, help }) {
  const us = s.me % 2,
    names = (t) => `${s.players[t].name} y ${s.players[t + 2].name}`,
    owner = s.players.find((p) => p.id === s.host);
  const Choice = ({ on, set, children }) => (
    <button aria-pressed={on} disabled={!host} onClick={() => act(set)}>
      {children}
    </button>
  );
  return (
    <div className="mus-ajustes">
      <div className="mus-libreta">
        <h2>¿Echamos un mus?</h2>
        <div className="mus-parejas">
          {[us, 1 - us].map((t) => (
            <div key={t} className={t === us ? "mus-nos" : "mus-ellos"}>
              <span>
                <Cara look={t} />
                <Cara look={t + 2} />
              </span>
              <b>{names(t)}</b>
            </div>
          ))}
        </div>
        {host && (
          <button
            className="mus-b mus-b-cubrir"
            onClick={() => act({ type: "partners" })}
          >
            Cambiar parejas
          </button>
        )}
        <div className="mus-opcion">
          <span>Partida</span>
          <Choice
            on={s.settings.games === 1}
            set={{ type: "settings", games: 1 }}
          >
            Un juego
          </Choice>
          <Choice
            on={s.settings.games === 3}
            set={{ type: "settings", games: 3 }}
          >
            Al mejor de 3
          </Choice>
        </div>
        <div className="mus-opcion">
          <span>Señas</span>
          <Choice on={s.settings.signs} set={{ type: "settings", signs: true }}>
            Con señas
          </Choice>
          <Choice
            on={!s.settings.signs}
            set={{ type: "settings", signs: false }}
          >
            Sin señas
          </Choice>
        </div>
        <p className="mus-nota">
          Cada juego, a 40 tantos. A ocho reyes: el 3 es rey y el 2 es as.
        </p>
        {host ? (
          <button
            className="mus-b mus-b-si"
            onClick={() => act({ type: "begin" })}
          >
            Repartir
          </button>
        ) : (
          <p className="mus-espera">{owner.name} está barajando…</p>
        )}
        <button className="mus-enlace" onClick={help}>
          No sé jugar, enséñame
        </button>
      </div>
    </div>
  );
}

export default function Mus({ room, act }) {
  const s = room.state,
    [help, setHelp] = useState(false),
    [chosen, setChosen] = useState([]),
    [winks, setWinks] = useState(false),
    notice = useNotices(s.events),
    gesture = useGesture(s.signs),
    host = room.me === s.host,
    ayuda = help && <Ayuda close={() => setHelp(false)} />;
  const me = s.players[s.me],
    key = me && me.hand ? me.hand.join() : "";
  useEffect(() => setChosen([]), [key]);
  useEffect(() => {
    if (!s.legalSigns.length) setWinks(false);
  }, [s.legalSigns.length]);

  if (s.phase === "settings")
    return (
      <div className="mus">
        <Settings {...{ s, act, host }} help={() => setHelp(true)} />
        {ayuda}
      </div>
    );

  const us = s.me % 2,
    turn = s.turn === null ? null : s.players[s.turn],
    mine = s.turn === s.me,
    current = s.lance === "juego" && s.punto ? "punto" : s.lance,
    choosing = s.phase === "discard" && !me.discarded,
    missing =
      s.phase === "discard"
        ? s.players.filter((p) => !p.discarded)
        : s.phase === "count"
          ? s.players.filter((p) => !p.ready)
          : turn
            ? [turn]
            : [],
    showCount = (s.phase === "count" || s.phase === "finished") && !notice,
    names = (t) => `${s.players[t].name} y ${s.players[t + 2].name}`,
    partner = s.players[(s.me + 2) % 4];

  let status = "";
  if (s.phase === "mus")
    status = mine ? "¿Quieres cambiar cartas?" : `¿Mus, ${turn.name}?`;
  else if (s.phase === "discard")
    status = choosing
      ? "Toca o lanza a la mesa las que no quieras"
      : `Faltan por tirar: ${missing.map((p) => p.name).join(", ")}`;
  else if (s.phase === "bet")
    status = s.bet
      ? mine
        ? s.bet.waiting.length > 1
          ? `Te toca responder. Si no quieres, decide ${partner.name}`
          : "Contestas tú por la pareja"
        : `A ver qué dice ${turn.name}`
      : mine
        ? "Hablas tú"
        : `Habla ${turn.name}`;

  return (
    <div
      className={`mus ${notice && notice.kind === "ordago" ? "mus-tiembla" : ""}`}
    >
      <Bodegon side="left" />
      <Bodegon side="right" />
      <header className="mus-marcador">
        {[us, 1 - us].map((t) => (
          <div key={t} className={t === us ? "mus-nos" : "mus-ellos"}>
            <b className="mus-tantos">{s.scores[t]}</b>
            <span className="mus-equipo">
              <span>{names(t)}</span>
              <Piedras n={s.scores[t]} />
            </span>
            {s.settings.games > 1 && (
              <i
                className="mus-vacas"
                aria-label={`${s.games[t]} juegos ganados`}
              >
                {[0, 1].map((k) => (
                  <u key={k} className={k < s.games[t] ? "mus-vaca" : ""} />
                ))}
              </i>
            )}
          </div>
        ))}
        <button className="mus-ayuda" onClick={() => setHelp(true)}>
          <span aria-hidden="true">?</span>
          <em>Ayuda</em>
        </button>
      </header>

      <main className="mus-tapete">
        {["oros", "copas", "espadas", "bastos"].map((p) => (
          <Palo key={p} suit={p} className="mus-esquina" />
        ))}
        <span className="mus-casa" aria-hidden="true">
          Casa Paca, vinos y comidas
        </span>
        {[
          ["frente", 2],
          ["izda-seat", 3],
          ["dcha-seat", 1],
        ].map(([place, k]) => (
          <Seat
            key={k}
            i={(s.me + k) % 4}
            {...{ s, place, room, gesture, act }}
          />
        ))}
        <div className="mus-centro">
          <ol className="mus-lances">
            {LANCES.map((l) => {
              const r = s.lances[l];
              return (
                <li
                  key={l}
                  className={`${s.lance === l ? "mus-ahora" : ""} ${r ? "mus-hecho" : ""}`}
                  aria-current={s.lance === l ? "step" : undefined}
                >
                  <b>
                    {l === "juego" && s.punto && (r || s.lance === l)
                      ? "Punto"
                      : NAMES[l]}
                  </b>
                  <span>{lanceNote(s, r, us)}</span>
                </li>
              );
            })}
          </ol>
          <div className="mus-monton">
            {s.bet ? (
              <p className="mus-bote">
                <b>{s.bet.ordago ? "Órdago" : s.bet.total}</b>
                <span>
                  {s.players[s.bet.by].name}
                  {s.bet.ordago ? " se lo juega todo a " : " apuesta a "}
                  {NAMES[current].toLowerCase()}
                </span>
              </p>
            ) : current ? (
              <p className="mus-bote mus-libre">
                <b>{NAMES[current]}</b>
                <span>
                  {
                    {
                      grande: "Gana la carta más alta",
                      chica: "Gana la carta más baja",
                      pares: "Duples, medias y par",
                      juego: "31 es lo mejor; luego 32 y 40",
                      punto: "Nadie llega a 31: gana quien más sume",
                    }[current]
                  }
                </span>
              </p>
            ) : (
              <div
                className="mus-mazo"
                aria-label={`Quedan ${s.deck} cartas en el mazo`}
              >
                <Dorso />
                <Dorso />
                <Dorso />
              </div>
            )}
          </div>
          <p className="mus-estado" role="status">
            {status}
          </p>
        </div>
        {notice && (
          <p className={`mus-aviso mus-aviso-${notice.kind}`} key={notice.n}>
            {notice.text}
          </p>
        )}
      </main>

      <section className={`mus-abajo ${mine || choosing ? "mus-mio" : ""}`}>
        <div className="mus-jugada">
          <span className="mus-yo">
            {me.said && <em className="mus-dice">{me.said}</em>}
            <Cara
              look={s.me}
              sign={gesture && gesture.from === s.me ? gesture.sign : null}
            />
          </span>
          <p>
            {me.hand.length === 4 ? (
              describe(me.hand).map((t) => <b key={t}>{t}</b>)
            ) : (
              <b>Esperando cartas</b>
            )}
            {s.mano === s.me && <b className="mus-soy-mano">Eres mano</b>}
          </p>
          {s.settings.signs && (
            <button
              className="mus-b-senas"
              aria-expanded={winks}
              disabled={!s.legalSigns.length}
              onClick={() => setWinks(!winks)}
            >
              Señas
            </button>
          )}
        </div>
        <Hand
          key={s.hand}
          hand={me.hand}
          {...{ choosing, chosen, setChosen }}
        />
        <div className="mus-acciones">
          {s.phase === "mus" && mine && (
            <div className="mus-botones">
              <button
                className="mus-b mus-b-si"
                onClick={() => act({ type: "mus" })}
              >
                Mus
              </button>
              <button
                className="mus-b mus-b-no"
                onClick={() => act({ type: "cut" })}
              >
                No hay mus
              </button>
            </div>
          )}
          {choosing && (
            <div className="mus-botones">
              <button
                className="mus-b mus-b-si"
                disabled={!chosen.length}
                onClick={() => act({ type: "discard", cards: chosen })}
              >
                {chosen.length
                  ? `Tirar ${chosen.length === 4 ? "las cuatro" : chosen.length}`
                  : "Elige al menos una"}
              </button>
            </div>
          )}
          {s.phase === "bet" && mine && (
            <Bet
              key={`${s.lance}${s.bet ? s.bet.total : ""}`}
              {...{ s, act }}
            />
          )}
          {!mine && !choosing && turn && (
            <p className="mus-espera">Espera: habla {turn.name}</p>
          )}
          {!mine &&
            !choosing &&
            s.phase !== "count" &&
            s.phase !== "finished" && (
              <Cover {...{ missing, room, host, act }} verb="Hablar por" />
            )}
        </div>
        {winks && (
          <div className="mus-senas" role="dialog" aria-label="Tus señas">
            <header>
              <b>Para {partner.name}, y que no te pillen</b>
              <button className="mus-cerrar" onClick={() => setWinks(false)}>
                Cerrar
              </button>
            </header>
            <ul>
              {s.legalSigns.map((k) => (
                <li key={k}>
                  <button
                    onClick={() => {
                      act({ type: "sign", sign: k });
                      setWinks(false);
                    }}
                  >
                    <Cara look={s.me} sign={k} />
                    <b>{SIGNS[k].name}</b>
                    <span>{SIGNS[k].gesture}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      {showCount && <Ticket {...{ s, act, room, host, missing }} />}
      {ayuda}
    </div>
  );
}
