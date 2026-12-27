import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Carta, Dorso, PALOS, Palo } from "../shared/Espanola.jsx";
import { LENGTHS, RACES, SUITS } from "./engine.js";
import { Caballo, HORSES, Vaso } from "./Dibujos.jsx";
import Ayuda from "./Ayuda.jsx";
import "./style.css";

const words = (mode) =>
  mode === "puntos"
    ? { one: "punto", many: "puntos", take: "Te apuntas", took: "se apunta" }
    : { one: "sorbo", many: "sorbos", take: "Bebes", took: "bebe" };
const amount = (n, w) => `${n} ${n === 1 ? w.one : w.many}`;

// El feriante no repite siempre lo mismo.
const CALLS = [
  (h) => `¡Avanza ${h}!`,
  (h) => `¡${h} aprieta!`,
  (h) => `¡Tira, ${h}, tira!`,
  (h) => `¡Un paso más de ${h}!`,
  (h) => `¡${h} no se rinde!`,
];
function shout(s, showing) {
  if (!s.last) return "¡Todos a sus puestos!";
  const { suit, flips, n } = s.last,
    name = HORSES[suit].name;
  if (s.winner) return `¡Gana ${name}!`;
  if (showing)
    return `¡${flips.map((f) => HORSES[f.suit].name).join(" y ")}, para atrás!`;
  const left = s.settings.length + 1 - s.position[suit];
  if (left === 1) return `¡${name} está a un paso!`;
  return CALLS[n % CALLS.length](name);
}

// Algo que se coge y se suelta sobre un elemento con data-suelta. Un toque no arrastra.
function Arrastra({ onDrop, children, className, label }) {
  const start = useRef(null),
    [at, setAt] = useState(null),
    over = useRef(null);
  const mark = (el) => {
    if (over.current === el) return;
    if (over.current) over.current.classList.remove("cab-encima");
    if (el) el.classList.add("cab-encima");
    over.current = el;
  };
  const end = (drop) => {
    const target = over.current;
    mark(null);
    start.current = null;
    setAt(null);
    if (drop && target) onDrop(target.getAttribute("data-suelta"));
  };
  return (
    <span
      className={`cab-suelto ${at ? "cab-cogido" : ""} ${className || ""}`}
      style={at ? { transform: `translate(${at.x}px, ${at.y}px)` } : undefined}
      title={label}
      onPointerDown={(e) => {
        if (e.button) return;
        start.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        setAt({
          x: e.clientX - start.current.x,
          y: e.clientY - start.current.y,
        });
        const el = document
          .elementsFromPoint(e.clientX, e.clientY)
          .map((x) => x.closest("[data-suelta]"))
          .find(Boolean);
        mark(el || null);
      }}
      onPointerUp={() => end(true)}
      onPointerCancel={() => end(false)}
    >
      {children}
    </span>
  );
}

function Track({ s, me, room, onPick, showing }) {
  const steps = s.settings.length + 2,
    betting = s.phase === "bets",
    flips = showing ? s.last.flips : [],
    // Salida y meta son algo más anchas (1,35) para que quepa el caballo.
    place = (at) =>
      at === 0 ? 0.675 : at === steps - 1 ? steps + 0.025 : at + 0.85;
  return (
    <div
      className={`cab-pista ${betting ? "cab-apostando" : ""}`}
      style={{
        "--casillas": s.settings.length,
        "--tramo": `calc(100% / ${steps + 0.7})`,
      }}
    >
      <div className="cab-tapadas">
        <span className="cab-letrero">Salida</span>
        {s.side.map((c, k) => {
          const open = c.open && !flips.some((f) => f.at === k);
          return (
            <span key={k} className={`cab-tapada ${open ? "cab-abierta" : ""}`}>
              {open ? <Carta id={c.card} mini /> : <Dorso color="#0f6f6c" />}
            </span>
          );
        })}
        <span className="cab-letrero">Meta</span>
      </div>
      {SUITS.map((suit) => {
        const h = HORSES[suit],
          at = s.position[suit] + flips.filter((f) => f.suit === suit).length,
          bets = s.players
            .filter((p) => p.bet && p.bet.suit === suit)
            .sort((a, b) => (b.id === me.id) - (a.id === me.id)),
          mine = me.bet && me.bet.suit === suit,
          Tag = betting ? "button" : "div";
        return (
          <Tag
            key={suit}
            className={`cab-calle ${mine ? "cab-mia" : ""} ${s.winner === suit ? "cab-ganadora" : ""}`}
            data-suelta={betting ? suit : undefined}
            onClick={betting ? () => onPick(suit) : undefined}
            aria-label={
              betting
                ? `Apostar a ${h.name}, el de ${suit}`
                : `${h.name}, ${suit}: paso ${at} de ${steps - 1}`
            }
          >
            <span className="cab-valla">
              <Palo suit={suit} />
              <b>{h.name}</b>
              <i>
                {bets.map((p) => (
                  <u key={p.id} className={p.id === me.id ? "cab-yo" : ""}>
                    {p.id === me.id ? "Tú" : p.name} {p.bet.amount}
                  </u>
                ))}
              </i>
            </span>
            <span className="cab-rail">
              <span
                className={`cab-corredor ${s.last && s.last.suit === suit && !showing ? "cab-mueve" : ""} ${showing && flips.some((f) => f.suit === suit) ? "cab-susto" : ""}`}
                key={suit}
                style={{ left: `${(place(at) / (steps + 0.7)) * 100}%` }}
              >
                <span
                  className="cab-bote"
                  key={s.last && s.last.suit === suit ? s.last.n : 0}
                >
                  <Caballo suit={suit} />
                </span>
              </span>
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

function Stepper({ n, set, min = 1, max = 10, children, less, more }) {
  return (
    <div className="cab-paso">
      <button aria-label={less} disabled={n <= min} onClick={() => set(n - 1)}>
        −
      </button>
      <span>{children}</span>
      <button aria-label={more} disabled={n >= max} onClick={() => set(n + 1)}>
        +
      </button>
    </div>
  );
}

function Settings({ s, act, close }) {
  const Option = ({ on, set, children }) => (
    <button aria-pressed={on} onClick={() => act({ type: "settings", ...set })}>
      {children}
    </button>
  );
  return (
    <div className="cab-velo" onClick={close}>
      <div
        className="cab-cartel"
        role="dialog"
        aria-label="Ajustes de la feria"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Antes de abrir</h2>
        <fieldset>
          <legend>Nos jugamos</legend>
          <Option on={s.settings.mode === "sorbos"} set={{ mode: "sorbos" }}>
            Sorbos
          </Option>
          <Option on={s.settings.mode === "puntos"} set={{ mode: "puntos" }}>
            Puntos, sin beber
          </Option>
        </fieldset>
        <fieldset>
          <legend>Carreras</legend>
          {RACES.map((n) => (
            <Option key={n} on={s.settings.races === n} set={{ races: n }}>
              {n}
            </Option>
          ))}
        </fieldset>
        <fieldset>
          <legend>Tramos de la pista</legend>
          {LENGTHS.map((n) => (
            <Option key={n} on={s.settings.length === n} set={{ length: n }}>
              {n}
            </Option>
          ))}
        </fieldset>
        <button className="cab-b cab-b-si" onClick={close}>
          Listo
        </button>
      </div>
    </div>
  );
}

function Betting({ s, me, host, act, n, setN, openSettings }) {
  const w = words(s.settings.mode),
    missing = s.players.filter((p) => !p.bet),
    [sure, setSure] = useState(false),
    change = (next) => {
      setN(next);
      if (me.bet) act({ type: "bet", suit: me.bet.suit, amount: next });
    };
  useEffect(() => setSure(false), [missing.length]);
  return (
    <div className="cab-mostrador">
      <div className="cab-apuesta">
        <Stepper
          n={n}
          set={change}
          less="Apostar uno menos"
          more="Apostar uno más"
        >
          <Arrastra
            onDrop={(suit) => act({ type: "bet", suit, amount: n })}
            label="Arrástralo hasta un caballo"
            className="cab-boleto"
          >
            <b>{n}</b>
            <i>{n === 1 ? w.one : w.many}</i>
          </Arrastra>
        </Stepper>
        <p className="cab-pista-texto">
          {me.bet ? (
            <>
              Vas con <b>{HORSES[me.bet.suit].name}</b>. Toca otro para cambiar.
            </>
          ) : (
            <b>Toca tu caballo o llévale el boleto</b>
          )}
        </p>
      </div>
      <div className="cab-espera">
        <p>
          {missing.length
            ? `Faltan: ${missing.map((p) => (p.id === me.id ? "tú" : p.name)).join(", ")}`
            : "Todos han apostado"}
        </p>
        {host ? (
          <div className="cab-fila">
            {s.race === 1 && (
              <button className="cab-b" onClick={openSettings}>
                Ajustes
              </button>
            )}
            <button
              className="cab-b cab-b-si"
              disabled={missing.length === s.players.length}
              onClick={() => {
                if (missing.length && !sure) return setSure(true);
                act({ type: "start", force: missing.length > 0 });
              }}
            >
              {sure ? "Salir sin ellos" : "¡Que corran!"}
            </button>
          </div>
        ) : (
          <p className="cab-suave">
            {missing.length ? "" : "Da la salida quien ha creado la sala."}
          </p>
        )}
      </div>
    </div>
  );
}

function Racing({ s, host, act, showing, hostHere }) {
  const [auto, setAuto] = useState(false),
    send = useRef(act);
  send.current = act;
  useEffect(() => {
    if (!host || !auto || s.phase !== "race") return;
    // Intervalo y no un solo aviso: si un envío se pierde, el siguiente sigue.
    const wait = s.last && s.last.flips.length ? 2700 : 1450,
      t = setInterval(() => send.current({ type: "card" }), wait);
    return () => clearInterval(t);
  }, [auto, host, s.drawn, s.phase]);
  const running = s.phase === "race";
  return (
    <div className="cab-mostrador cab-carrera">
      <div className="cab-mazo">
        {host && running && !auto ? (
          <button
            className="cab-robar"
            disabled={showing}
            onClick={() => act({ type: "card" })}
          >
            <Dorso color="#0f6f6c" />
            <span>Saca carta</span>
          </button>
        ) : (
          <Dorso color="#0f6f6c" />
        )}
        <div className="cab-ultima" key={s.drawn}>
          {s.last && <Carta id={s.last.card} />}
        </div>
      </div>
      <div className="cab-feriante">
        <p
          className="cab-grito"
          key={`${s.drawn}${showing}`}
          role="status"
          style={
            s.last && {
              color: PALOS[showing ? s.last.flips[0].suit : s.last.suit].color,
            }
          }
        >
          {shout(s, showing)}
        </p>
        {host && running && (
          <button
            className={`cab-b ${auto ? "cab-b-no" : "cab-b-si"}`}
            aria-pressed={auto}
            onClick={() => setAuto(!auto)}
          >
            {auto ? "Parar" : "Que corran solos"}
          </button>
        )}
        {!host && running && (
          <p className="cab-suave">
            {hostHere
              ? "Las cartas las saca el anfitrión."
              : "El anfitrión se ha ido. La carrera espera a que vuelva."}
          </p>
        )}
      </div>
    </div>
  );
}

function Give({ s, me, act }) {
  const w = words(s.settings.mode),
    others = s.players.filter((p) => p.id !== me.id),
    [shares, setShares] = useState({}),
    left = me.toGive - Object.values(shares).reduce((total, n) => total + n, 0);
  const add = (id, n) => {
    if (n > 0 && !left) return;
    setShares((x) => ({ ...x, [id]: Math.max(0, (x[id] || 0) + n) }));
  };
  return (
    <>
      <p className="cab-titular">
        Has acertado. <b>Reparte {amount(me.toGive, w)}</b>
      </p>
      <div className="cab-bandeja" aria-label={`Te quedan ${left}`}>
        {left > 0 ? (
          <>
            <Arrastra
              onDrop={(id) => add(id, 1)}
              label="Llévaselo a alguien"
              className="cab-vaso-suelto"
            >
              <Vaso />
            </Arrastra>
            <b>x{left}</b>
            <span>Toca a quien le toque</span>
          </>
        ) : (
          <span>Bandeja vacía. ¿Lo dejas así?</span>
        )}
      </div>
      <ul className={`cab-gente ${others.length > 6 ? "cab-muchos" : ""}`}>
        {others.map((p) => (
          <li key={p.id} data-suelta={p.id}>
            <button
              className="cab-sirve"
              disabled={!left}
              onClick={() => add(p.id, 1)}
              aria-label={`Dar uno a ${p.name}, lleva ${shares[p.id] || 0}`}
            >
              <span>{p.name}</span>
              <b>{shares[p.id] || 0}</b>
            </button>
            {shares[p.id] > 0 && (
              <button
                className="cab-quita"
                aria-label={`Quitar uno a ${p.name}`}
                onClick={() => add(p.id, -1)}
              >
                −
              </button>
            )}
          </li>
        ))}
      </ul>
      <button
        className="cab-b cab-b-si"
        disabled={left > 0}
        onClick={() => act({ type: "give", shares })}
      >
        {left ? `Te quedan ${left}` : "Servido"}
      </button>
    </>
  );
}

function Payout({ s, me, host, act, room }) {
  const w = words(s.settings.mode),
    horse = HORSES[s.winner],
    pending = s.players.filter((p) => p.toGive && !p.given),
    gone = pending.find(
      (p) => p.id !== me.id && !room.players.find((x) => x.id === p.id)?.online,
    ),
    mine = me.lost + me.got,
    giving = pending.some((p) => p.id === me.id);
  return (
    <div className="cab-velo cab-velo-pago">
      <div className="cab-cartel cab-pago" role="dialog" aria-label="Se paga">
        <div className="cab-gana">
          <Caballo suit={s.winner} />
          <h2>¡{horse.name}!</h2>
        </div>
        {giving ? (
          <Give {...{ s, me, act }} />
        ) : (
          <>
            <p className="cab-titular">
              {mine ? (
                <>
                  {w.take} <b>{amount(mine, w)}</b>
                </>
              ) : me.toGive ? (
                <b>Hoy te libras</b>
              ) : me.bet ? (
                <b>De momento, nada</b>
              ) : (
                <b>No apostabas en esta</b>
              )}
            </p>
            {pending.length > 0 && (
              <p className="cab-pendiente" role="status">
                {pending.map((p) => `${p.name} reparte ${p.toGive}`).join(". ")}
                …
              </p>
            )}
            <ul className="cab-cuentas">
              {s.players.map((p) => (
                <li key={p.id} className={p.id === me.id ? "cab-yo" : ""}>
                  <span className="cab-quien">
                    {p.bet && <Palo suit={p.bet.suit} title={p.bet.suit} />}
                    <b>{p.name}</b>
                  </span>
                  <span className="cab-porque">
                    {[
                      p.lost && `${p.lost} de su apuesta`,
                      p.got && `${p.got} de regalo`,
                      p.toGive && `reparte ${p.toGive}`,
                      !p.bet && "sin apostar",
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <strong>
                    {p.lost + p.got}
                    <Vaso full={p.lost + p.got > 0} />
                  </strong>
                </li>
              ))}
            </ul>
          </>
        )}
        {host && gone && !giving && (
          <button
            className="cab-b"
            onClick={() => act({ type: "cover", player: gone.id })}
          >
            {gone.name} se ha ido: repartir a partes iguales
          </button>
        )}
        {s.phase === "results" &&
          (host ? (
            <button
              className="cab-b cab-b-si"
              onClick={() => act({ type: "next" })}
            >
              {s.race >= s.settings.races
                ? "Entregar premios"
                : `A por la carrera ${s.race + 1}`}
            </button>
          ) : (
            <p className="cab-suave">La siguiente la abre el anfitrión.</p>
          ))}
      </div>
    </div>
  );
}

function Ranking({ s, me, close }) {
  const end = s.phase === "finished",
    first = s.ranking.filter((r) => r.place === 1);
  return (
    <div className="cab-velo" onClick={close}>
      <div
        className="cab-cartel cab-clasificacion"
        role="dialog"
        aria-label="Clasificación"
        onClick={(e) => e.stopPropagation()}
      >
        {end ? (
          <div className="cab-gana">
            <Caballo suit={s.history[s.history.length - 1].winner} />
            <h2>
              {first.map((r) => r.name).join(" y ")}
              {first.length > 1 ? " mandan en la feria" : " manda en la feria"}
            </h2>
          </div>
        ) : (
          <h2>Cómo va la tarde</h2>
        )}
        <ol className="cab-tabla">
          {s.ranking.map((r) => (
            <li key={r.id} className={r.id === me.id ? "cab-yo" : ""}>
              <b>{r.place}</b>
              <span>{r.name}</span>
              <small>
                {r.hits} {r.hits === 1 ? "acierto" : "aciertos"}
              </small>
              <strong>{r.saldo > 0 ? `+${r.saldo}` : r.saldo}</strong>
            </li>
          ))}
        </ol>
        <p className="cab-suave">
          {words(s.settings.mode).many[0].toUpperCase() +
            words(s.settings.mode).many.slice(1)}{" "}
          repartidos menos{" "}
          {s.settings.mode === "puntos" ? "recibidos" : "bebidos"}.
        </p>
        <p className="cab-historial">
          {s.history.map((h, i) => (
            <span key={i}>
              {i + 1}ª <Palo suit={h.winner} title={HORSES[h.winner].name} />
            </span>
          ))}
        </p>
        {!end && (
          <button className="cab-b cab-b-si" onClick={close}>
            Volver a la pista
          </button>
        )}
      </div>
    </div>
  );
}

export default function Caballos({ room, act }) {
  const s = room.state,
    me = s.players.find((p) => p.id === room.me) || s.players[0],
    host = room.me === s.host,
    hostHere = room.players.find((p) => p.id === s.host)?.online,
    [panel, setPanel] = useState(null),
    [n, setN] = useState(me.bet ? me.bet.amount : 3),
    [showing, setShowing] = useState(false),
    [hold, setHold] = useState(false),
    seen = useRef({ race: s.race, drawn: s.drawn, phase: s.phase });

  // Primero avanza el caballo; luego se levanta la tapada y alguien retrocede.
  // Al cruzar la meta se deja ver la llegada antes de pagar.
  useLayoutEffect(() => {
    const before = seen.current;
    seen.current = { race: s.race, drawn: s.drawn, phase: s.phase };
    const timers = [];
    if (s.drawn > before.drawn && s.last && s.last.flips.length) {
      setShowing(true);
      timers.push(setTimeout(() => setShowing(false), 1100));
    } else setShowing(false);
    if (before.phase === "race" && s.winner) {
      setHold(true);
      timers.push(setTimeout(() => setHold(false), 2600));
    }
    return () => timers.forEach(clearTimeout);
  }, [s.drawn, s.race, !!s.winner]);
  useEffect(() => setPanel(null), [s.phase === "race"]);

  const paying = (s.phase === "give" || s.phase === "results") && !hold,
    w = words(s.settings.mode);
  return (
    <div className="cab">
      <header className="cab-toldo">
        <h1>
          Carrera {s.race} <small>de {s.settings.races}</small>
        </h1>
        <button onClick={() => setPanel("ranking")}>Clasificación</button>
        <button onClick={() => setPanel("help")}>Ayuda</button>
      </header>
      <Track
        {...{ s, me, room, showing }}
        onPick={(suit) => act({ type: "bet", suit, amount: n })}
      />
      {s.phase === "bets" ? (
        <Betting
          {...{ s, me, host, act, n, setN }}
          openSettings={() => setPanel("settings")}
        />
      ) : (
        <Racing {...{ s, host, act, showing, hostHere, w }} />
      )}
      {paying && <Payout {...{ s, me, host, act, room }} />}
      {(panel === "ranking" || s.phase === "finished") && (
        <Ranking {...{ s, me }} close={() => setPanel(null)} />
      )}
      {panel === "settings" && s.phase === "bets" && (
        <Settings {...{ s, act }} close={() => setPanel(null)} />
      )}
      {panel === "help" && (
        <Ayuda mode={s.settings.mode} close={() => setPanel(null)} />
      )}
    </div>
  );
}
