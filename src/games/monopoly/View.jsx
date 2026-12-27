import React, { useEffect, useRef, useState } from "react";
import "./style.css";
import Board from "./Board.jsx";
import { usePlayback } from "./playback.js";
import {
  SQUARES,
  CARDS,
  ROUNDS,
  FINE,
  deedsOf,
  raisable,
  whyNot,
  waitingFor,
  worth,
} from "./board.js";
import { Die, Icon, Token, TOKEN_NAMES } from "./art.jsx";
import {
  eur,
  Cash,
  Deed,
  JailCard,
  Ranking,
  Sheet,
  Sure,
  Titles,
} from "./parts.jsx";
import { TradeMaker, Offer, describe } from "./Trade.jsx";

function useLayout() {
  const read = () => ({
    tall: innerWidth < 900 && innerWidth <= innerHeight,
    short: innerHeight < 560,
  });
  const [l, set] = useState(read);
  useEffect(() => {
    const f = () => set(read());
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  return l;
}
function Setup({ s, me, host, act, players }) {
  const mine = s.players.find((p) => p.id === me),
    o = s.options,
    set = (options) => act({ type: "options", options });
  const Choice = ({ on, go, children }) => (
    <button
      type="button"
      className={"mp-choice" + (on ? " mp-on" : "")}
      aria-pressed={on}
      disabled={!host}
      onClick={go}
    >
      {children}
    </button>
  );
  return (
    <div className="mp-setup">
      <h1 className="mp-logo">El Casero</h1>
      <section>
        <h2>Elige tu ficha</h2>
        <div className="mp-tokens">
          {Object.keys(TOKEN_NAMES).map((t) => {
            const who = s.players.find((p) => p.token === t);
            return (
              <button
                type="button"
                key={t}
                disabled={who && who !== mine}
                className={who === mine ? "mp-on" : ""}
                aria-pressed={who === mine}
                onClick={() => act({ type: "token", token: t })}
              >
                <Token token={t} size={58} />
                <span>
                  {who ? (who === mine ? "Tú" : who.name) : TOKEN_NAMES[t]}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <section>
        <h2>
          {host ? "¿Cómo jugamos?" : "Lo decide quien ha abierto la sala"}
        </h2>
        <div className="mp-choices">
          <Choice on={o.mode === "full"} go={() => set({ mode: "full" })}>
            <strong>Hasta la ruina</strong>
            <span>Gana quien quede en pie. Una tarde larga.</span>
          </Choice>
          {ROUNDS.map((n) => (
            <Choice
              key={n}
              on={o.mode === "quick" && o.rounds === n}
              go={() => set({ mode: "quick", rounds: n })}
            >
              <strong>{n} rondas</strong>
              <span>Gana quien más tenga al acabar.</span>
            </Choice>
          ))}
        </div>
        <div className="mp-choices mp-two">
          <Choice on={!o.parking} go={() => set({ parking: false })}>
            <strong>Parking vacío</strong>
            <span>La regla de siempre: no pasa nada.</span>
          </Choice>
          <Choice on={o.parking} go={() => set({ parking: true })}>
            <strong>Parking con bote</strong>
            <span>Multas e impuestos para quien caiga.</span>
          </Choice>
        </div>
      </section>
      {host ? (
        <button
          type="button"
          className="mp-btn mp-green mp-huge"
          onClick={() => act({ type: "begin" })}
        >
          Repartir 1500 € y jugar
        </button>
      ) : (
        <p className="mp-wait">
          {players.find((p) => p.id === s.host)?.name} está preparando la mesa.
        </p>
      )}
    </div>
  );
}
function PlayerTag({ p, state, turn, waiting, online, me, onClick }) {
  const last = useRef(p.cash),
    [delta, setDelta] = useState(null);
  useEffect(() => {
    const d = p.cash - last.current;
    last.current = p.cash;
    if (!d) return;
    setDelta({ d, k: Date.now() });
    const t = setTimeout(() => setDelta(null), 2200);
    return () => clearTimeout(t);
  }, [p.cash]);
  return (
    <button
      type="button"
      className={
        "mp-player" +
        (turn ? " mp-turn" : "") +
        (p.out ? " mp-gone" : "") +
        (me ? " mp-me" : "")
      }
      onClick={onClick}
      aria-label={`${p.name}, ${p.out ? "fuera de juego" : eur(p.cash)}${turn ? ", es su turno" : ""}`}
    >
      <Token token={p.token} size={42} className={waiting ? "mp-bob" : ""} />
      <span className="mp-pn">
        <strong>{me ? "Tú" : p.name}</strong>
        <span>{p.out ? "Fuera" : eur(p.cash)}</span>
        <small>
          {p.out
            ? ""
            : !online
              ? "Sin conexión"
              : p.jail
                ? "En la cárcel"
                : titles(deedsOf(state, p.id).length)}
        </small>
      </span>
      {delta && (
        <em key={delta.k} className={delta.d > 0 ? "mp-up" : "mp-down"}>
          {delta.d > 0 ? "+" : "−"}
          {Math.abs(delta.d)}
        </em>
      )}
    </button>
  );
}
const titles = (n) => (n === 1 ? "1 título" : `${n} títulos`);
function Notice({ e, s, me }) {
  const who = (id) => s.players.find((p) => p.id === id),
    n = (id) => (id === me ? "Tú" : who(id)?.name),
    v = (id, you, other) => (id === me ? you : other),
    q = e.pos === undefined ? null : SQUARES[e.pos].name;
  let text,
    tok = e.p || e.from;
  switch (e.k) {
    case "turn":
      text = e.p === me ? "¡Te toca!" : `Turno de ${n(e.p)}`;
      break;
    case "begin":
      return (
        <div className="mp-notice">
          <div className="mp-opening">
            {s.players.map((p) => {
              const r = e.rolls.find((x) => x.p === p.id);
              return (
                <span key={p.id} className={p.id === e.p ? "mp-on" : ""}>
                  <Token token={p.token} size={34} />
                  {r.dice[0] + r.dice[1]}
                </span>
              );
            })}
          </div>
          <p>
            {e.p === me
              ? "Sacas la más alta: empiezas tú"
              : `${n(e.p)} saca la más alta y empieza`}
          </p>
        </div>
      );
    case "pay":
      text = `${n(e.from)} ${v(e.from, "pagas", "paga")} ${eur(e.amount)}${e.to ? (e.to === me ? " a ti" : ` a ${n(e.to)}`) : ""}: ${e.why}`;
      break;
    case "gain":
      text = `${n(e.p)} ${v(e.p, "cobras", "cobra")} ${eur(e.amount)}: ${e.why}`;
      break;
    case "jail":
      text = `${n(e.p)} ${v(e.p, "vas", "va")} a la cárcel`;
      break;
    case "free":
      text = `${n(e.p)} ${v(e.p, "sales", "sale")} de la cárcel`;
      break;
    case "buy":
      text = `${n(e.p)} ${v(e.p, "compras", "compra")} ${q}`;
      break;
    case "auction":
      tok = null;
      text = `Se subasta ${q}`;
      break;
    case "bid":
      text = `${n(e.p)}: ${eur(e.amount)}`;
      break;
    case "pass":
      text = `${n(e.p)} ${v(e.p, "te retiras", "se retira")}`;
      break;
    case "sold":
      text = `¡Vendida! ${q} para ${e.p === me ? "ti" : n(e.p)} por ${eur(e.amount)}`;
      break;
    case "unsold":
      tok = null;
      text = `Nadie quiere ${q}`;
      break;
    case "build":
      text = `${e.level === 5 ? "Hotel" : "Casa nueva"} en ${q}`;
      break;
    case "sell":
      text = `${n(e.p)} ${v(e.p, "vendes", "vende")} obra en ${q}`;
      break;
    case "mortgage":
      text = `${q}, hipotecada`;
      break;
    case "unmortgage":
      text = `${q} vuelve a cobrar`;
      break;
    case "offer":
      text =
        e.to === me
          ? `${n(e.from)} te propone un trato`
          : `${n(e.from)} ${v(e.from, "propones", "propone")} un trato a ${n(e.to)}`;
      break;
    case "deal":
      text = `Trato hecho entre ${e.from === me ? "tú" : n(e.from)} y ${e.to === me ? "tú" : n(e.to)}`;
      break;
    case "nodeal":
      text = "No hay trato";
      break;
    case "debt":
      text = `A ${e.from === me ? "ti" : n(e.from)} no ${v(e.from, "te", "le")} llega para pagar`;
      break;
    case "out":
      text = `${n(e.p)} ${v(e.p, "te quedas", "se queda")} fuera${e.to ? `; todo para ${e.to === me ? "ti" : n(e.to)}` : ""}`;
      break;
    default:
      return null;
  }
  return (
    <div className={"mp-notice mp-k-" + e.k} role="status" key={e.n}>
      {tok && <Token token={who(tok).token} size={38} />}
      <p>{text}</p>
    </div>
  );
}
function Drawn({ card, s, onSkip }) {
  const c = CARDS[card.deck][card.id],
    p = s.players.find((x) => x.id === card.p);
  return (
    <button
      type="button"
      className={"mp-drawn mp-" + card.deck}
      onClick={onSkip}
    >
      <strong>
        {card.deck === "suerte" ? "Golpe de suerte" : "Junta de vecinos"}
      </strong>
      <p>{c.text}</p>
      <span>
        <Token token={p.token} size={30} /> {p.name}
      </span>
    </button>
  );
}
function Auction({ s, me, act, busy }) {
  const a = s.auction,
    p = s.players.find((x) => x.id === me),
    lead = s.players.find((x) => x.id === a.leader),
    inside = a.active.includes(me),
    winning = a.leader === me;
  return (
    <div className="mp-auction">
      <div className="mp-lot">
        <span>Subasta</span>
        <strong>{SQUARES[a.pos].name}</strong>
        <span>En el banco vale {eur(SQUARES[a.pos].price)}</span>
      </div>
      <div className="mp-bid" key={a.bid}>
        {lead ? <Token token={lead.token} size={46} /> : null}
        <strong>{a.bid ? eur(a.bid) : "Sin pujas"}</strong>
      </div>
      <div className="mp-bidders">
        {s.players
          .filter((x) => !x.out)
          .map((x) => (
            <span
              key={x.id}
              className={a.active.includes(x.id) ? "" : "mp-off"}
              title={x.name}
            >
              <Token token={x.token} size={30} />
            </span>
          ))}
      </div>
      {inside && !winning ? (
        <>
          <div className="mp-row">
            {[1, 10, 50, 100].map((n) => (
              <button
                type="button"
                key={n}
                className="mp-btn mp-green"
                disabled={busy || a.bid + n > p.cash}
                onClick={() => act({ type: "bid", amount: a.bid + n })}
              >
                +{n}
              </button>
            ))}
            <button
              type="button"
              className="mp-btn mp-red"
              disabled={busy}
              onClick={() => act({ type: "pass" })}
            >
              Paso
            </button>
          </div>
          <p className="mp-small">
            Tienes {eur(p.cash)}. Si pasas, no vuelves a entrar.
          </p>
        </>
      ) : (
        <p className="mp-say">
          {winning
            ? "Vas ganando tú. A ver si alguien sube."
            : "Estás fuera de esta subasta."}
        </p>
      )}
    </div>
  );
}

function Stage({ s, me, act, busy, dice, online, isHost, open }) {
  const p = s.players.find((x) => x.id === me),
    t = s.players[s.turn],
    mine = t.id === me,
    wait = waitingFor(s),
    away = isHost
      ? s.players.filter(
          (x) => wait.includes(x.id) && x.id !== me && !online(x.id),
        )
      : [],
    canBuild = mine && deedsOf(s, me).some((x) => !whyNot(s, me, "build", x)),
    faces = dice.v || s.dice || [6, 5];
  const pair = (
    <span
      className={"mp-pair" + (dice.rolling ? " mp-rolling" : "")}
      key={dice.n}
    >
      <Die value={faces[0]} />
      <Die value={faces[1]} tint="#ffc93c" />
    </span>
  );
  let body;
  if (dice.rolling || (busy && s.phase === "roll"))
    body = (
      <>
        {pair}
        <p className="mp-say mp-dock-only">
          {mine ? "Tu ficha está en marcha." : `Juega ${t.name}.`}
        </p>
      </>
    );
  else if (s.phase === "auction")
    body = <Auction s={s} me={me} act={act} busy={busy} />;
  else if (s.phase === "debt") {
    const d = s.debts[0],
      who = s.players.find((x) => x.id === d.from),
      to = s.players.find((x) => x.id === d.to),
      left = d.amount - p.cash,
      can = raisable(s, p) >= d.amount;
    body =
      d.from === me ? (
        <div className="mp-panel mp-debt">
          <h3>
            Debes {eur(d.amount)}
            {to ? ` a ${to.name}` : ""}
          </h3>
          <p>
            {left > 0
              ? can
                ? `Te faltan ${eur(left)}. Hipoteca o vende desde tus títulos, o propón un trato.`
                : `Ni vendiéndolo todo llegas: juntarías ${eur(raisable(s, p))}. Prueba con un trato.`
              : "Ya te llega. Paga y seguimos."}
          </p>
          <div className="mp-row">
            <button
              type="button"
              className="mp-btn mp-green"
              disabled={busy || left > 0}
              onClick={() => act({ type: "pay" })}
            >
              Pagar
            </button>
            {left > 0 && can && (
              <button
                type="button"
                className="mp-btn"
                disabled={busy}
                onClick={() => act({ type: "raise" })}
              >
                Reunirlo por mí
              </button>
            )}
            <button
              type="button"
              className="mp-btn"
              onClick={() => open({ type: "trade" })}
            >
              Tratar
            </button>
            {!can && (
              <Sure
                ask="¿Lo das por perdido?"
                disabled={busy}
                onSure={() => act({ type: "bankrupt" })}
              >
                Quebrar
              </Sure>
            )}
          </div>
        </div>
      ) : (
        <p className="mp-say">
          {who.name} busca {eur(d.amount)} para pagar
          {to ? (to.id === me ? "te" : ` a ${to.name}`) : ""}.
        </p>
      );
  } else if (s.phase === "buy") {
    const q = SQUARES[t.pos];
    body = mine ? (
      <div className="mp-panel mp-buy">
        <Deed state={s} pos={t.pos} me={me} act={act} busy={busy} bare />
        <div>
          <h3>{q.name} está libre</h3>
          <p>
            {p.cash < q.price
              ? `Te faltan ${eur(q.price - p.cash)}. Puedes hipotecar algo antes de decidir.`
              : `Tienes ${eur(p.cash)}. Si no la quieres, sale a subasta y pujáis todos.`}
          </p>
          <div className="mp-row">
            <button
              type="button"
              className="mp-btn mp-green"
              disabled={busy || p.cash < q.price}
              onClick={() => act({ type: "buy" })}
            >
              Comprar por {eur(q.price)}
            </button>
            <button
              type="button"
              className="mp-btn"
              disabled={busy}
              onClick={() => act({ type: "decline" })}
            >
              A subasta
            </button>
          </div>
        </div>
      </div>
    ) : (
      <>
        {pair}
        <p className="mp-say">
          {t.name} se piensa si compra {q.name}.
        </p>
      </>
    );
  } else if (s.phase === "roll")
    body = mine ? (
      <>
        <button
          type="button"
          className="mp-throw"
          disabled={busy}
          onClick={() => act({ type: "roll" })}
          aria-label="Tirar los dados"
        >
          {pair}
          <span>
            {p.jail
              ? "Tira a dobles"
              : s.doubles
                ? "¡Dobles! Otra vez"
                : "Tira los dados"}
          </span>
        </button>
        {p.jail > 0 && (
          <>
            <div className="mp-row">
              <button
                type="button"
                className="mp-btn"
                disabled={busy || p.cash < FINE}
                onClick={() => act({ type: "jail-pay" })}
              >
                Pagar {FINE} € y salir
              </button>
              {p.cards.length > 0 && (
                <button
                  type="button"
                  className="mp-btn mp-green"
                  disabled={busy}
                  onClick={() => act({ type: "jail-card" })}
                >
                  Usar mi carta
                </button>
              )}
            </div>
            <p className="mp-small">
              {p.jail === 3
                ? `Último intento: sin dobles, pagas ${FINE} € y sales igual.`
                : `Intento ${p.jail} de 3.`}
            </p>
          </>
        )}
      </>
    ) : (
      <>
        {pair}
        <p className="mp-say">
          {t.jail
            ? `${t.name} intenta salir de la cárcel.`
            : `${t.name} va a tirar.`}
        </p>
      </>
    );
  else if (s.phase === "main")
    body = (
      <>
        {pair}
        {mine ? (
          <div className="mp-row">
            {canBuild && (
              <button
                type="button"
                className="mp-btn"
                onClick={() =>
                  open({
                    type: "deed",
                    pos: deedsOf(s, me).find((x) => !whyNot(s, me, "build", x)),
                  })
                }
              >
                Edificar
              </button>
            )}
            <button
              type="button"
              className="mp-btn mp-green mp-end"
              disabled={busy}
              onClick={() => act({ type: "end" })}
            >
              Pasar el turno
            </button>
          </div>
        ) : (
          <p className="mp-say">{t.name} termina su turno.</p>
        )}
      </>
    );
  return (
    <div className="mp-stage">
      {body}
      {!busy &&
        away.map((x) => {
          const debt = s.debts[0],
            step =
              s.phase === "auction"
                ? ["pass", "Pasar por"]
                : s.phase === "buy"
                  ? ["decline", "Subastar por"]
                  : s.phase === "roll"
                    ? ["roll", "Tirar por"]
                    : s.phase === "main"
                      ? ["end", "Pasar turno por"]
                      : raisable(s, x) >= debt.amount
                        ? ["raise", "Pagar con lo de"]
                        : null;
          return (
            <div key={x.id} className="mp-away">
              <p>{x.name}, sin conexión</p>
              {step && (
                <button
                  type="button"
                  className="mp-btn"
                  onClick={() => act({ type: step[0], as: x.id })}
                >
                  {step[1]} {x.name}
                </button>
              )}
              <Sure
                ask={`¿Fuera ${x.name}?`}
                onSure={() => act({ type: "retire", as: x.id })}
              >
                Retirar
              </Sure>
            </div>
          );
        })}
    </div>
  );
}
function Help() {
  return (
    <div className="mp-help">
      <h3>De qué va</h3>
      <p>
        Compra calles, cobra a quien caiga en ellas y arruina a los demás. En la
        partida por rondas gana quien tenga más patrimonio.
      </p>
      <h3>Tu turno</h3>
      <p>
        Pulsa los dados. Con dobles repites; al tercer doble seguido vas a la
        cárcel. Al pasar por la Salida cobras 200 €.
      </p>
      <h3>Calle libre</h3>
      <p>
        La compras por su precio o sale a subasta. En la subasta puja
        cualquiera, también quien no la quiso comprar. Quien pasa ya no vuelve.
      </p>
      <h3>Alquileres</h3>
      <p>
        Con toda una ciudad en tu mano, los solares cobran el doble. Las
        estaciones cobran 25, 50, 100 o 200 € según cuántas tengas. Los
        servicios, 4 veces los dados; con los dos, 10 veces.
      </p>
      <p className="mp-example">
        Ejemplo: tienes La Luz y alguien cae con un 7. Paga 28 €. Si también es
        tuya El Agua, paga 70 €.
      </p>
      <h3>Edificar</h3>
      <p>
        En tu turno, con la ciudad completa y sin hipotecas. Toca un título tuyo
        y levanta casas por igual: no puedes poner la segunda si a otra calle le
        falta la primera. Tras cuatro casas llega el hotel. Hay 32 casas y 12
        hoteles para toda la mesa.
      </p>
      <h3>Si no llega el dinero</h3>
      <p>
        Vende edificios a mitad de precio, hipoteca títulos o propón un trato.
        Levantar una hipoteca cuesta un 10 % más. Quien no puede pagar entrega
        todo a quien se lo debe.
      </p>
      <h3>Tratos</h3>
      <p>
        Cambia dinero, títulos y cartas de cárcel con quien quieras, aunque no
        sea tu turno. Las ciudades con edificios no se tocan. Si recibes algo
        hipotecado pagas al momento el 10 %.
      </p>
      <h3>Cárcel</h3>
      <p>
        Paga 50 €, usa una carta o saca dobles. Al tercer intento fallido pagas
        y sales. Mientras tanto sigues cobrando alquileres.
      </p>
    </div>
  );
}

export default function MonopolyView({ room, act: send }) {
  const live = room.state,
    me = room.me,
    { tall, short } = useLayout(),
    {
      shown: s,
      positions,
      dice,
      card,
      note,
      follow,
      busy,
      skip,
    } = usePlayback(live),
    [sheet, setSheet] = useState(null),
    [lens, setLens] = useState(false),
    [cam, setCam] = useState({ x: 500, y: 500 }),
    [seen, setSeen] = useState([]),
    mine = s.players.find((p) => p.id === me),
    isHost = s.host === me,
    online = (id) => room.players.find((p) => p.id === id)?.online !== false,
    act = (a) => send(a),
    close = () => setSheet(null);
  useEffect(() => {
    if (follow) setCam(follow);
  }, [follow]);
  useEffect(() => {
    if (s.phase === "finished" && !busy) setSheet({ type: "end" });
    else if (s.phase === "settings") setSheet(null);
  }, [s.phase, busy]);
  const phase = s.phase === "settings" && live.phase === "settings";
  if (phase)
    return (
      <div className="mp-table mp-pre">
        {
          <Setup
            s={live}
            me={me}
            host={isHost}
            act={act}
            players={room.players}
          />
        }
      </div>
    );
  const wait = waitingFor(s),
    offer = sheet?.type === "offer" && s.trades.find((t) => t.id === sheet.id),
    forMe = s.trades.filter((t) => t.to === me && !seen.includes(t.id)),
    stuck = isHost ? s.trades.filter((t) => t.to !== me && !online(t.to)) : [],
    zoom = tall && (!!follow || lens),
    pick = (pos) =>
      SQUARES[pos].price
        ? setSheet({ type: "deed", pos })
        : setSheet({ type: "square", pos });
  const over = s.phase === "finished",
    stage = over ? (
      <div className="mp-stage">
        <p className="mp-say">
          {s.winners
            .map((id) => s.players.find((p) => p.id === id).name)
            .join(" y ")}{" "}
          gana la partida.
        </p>
        <button
          type="button"
          className="mp-btn mp-green"
          onClick={() => setSheet({ type: "end" })}
        >
          Ver cómo queda
        </button>
      </div>
    ) : s.phase === "settings" ? (
      <div className="mp-stage" />
    ) : mine.out && !["auction"].includes(s.phase) && !isHost ? (
      <div className="mp-stage">
        <p className="mp-say">Te has quedado sin nada, pero puedes mirar.</p>
      </div>
    ) : (
      <Stage
        s={s}
        me={me}
        act={act}
        busy={busy}
        dice={dice}
        online={online}
        isHost={isHost}
        open={setSheet}
      />
    );
  const inBoard = !tall && !short;
  const slips = (
    <>
      {forMe.map((t) => (
        <button
          type="button"
          key={t.id}
          className="mp-slip"
          onClick={() => setSheet({ type: "offer", id: t.id })}
        >
          <Token
            token={s.players.find((p) => p.id === t.from).token}
            size={34}
          />
          <span>
            <strong>
              {s.players.find((p) => p.id === t.from).name} te propone un trato
            </strong>
            Te da {describe(t.give)} por {describe(t.want)}
          </span>
        </button>
      ))}
      {stuck.map((t) => (
        <button
          type="button"
          key={t.id}
          className="mp-slip"
          onClick={() => setSheet({ type: "offer", id: t.id })}
        >
          Trato pendiente de {s.players.find((p) => p.id === t.to).name}, que no
          está
        </button>
      ))}
    </>
  );
  const wallet = (
    <>
      <div className="mp-wallet-top">
        <strong>{eur(mine.cash)}</strong>
        <Cash n={mine.cash} />
      </div>
      <Titles state={s} id={me} onPick={pick} />
    </>
  );
  const pending = s.trades.filter((t) => t.from === me || t.to === me);
  const tools = (
    <nav className="mp-tools">
      {tall && (
        <button
          type="button"
          className="mp-tool mp-tool-cash"
          onClick={() => setSheet({ type: "wallet" })}
        >
          <Icon name="cartera" />
          <span>{eur(mine.cash)}</span>
        </button>
      )}
      <button
        type="button"
        className="mp-tool"
        disabled={mine.out > 0 || over}
        onClick={() => setSheet({ type: pending.length ? "deals" : "trade" })}
      >
        <Icon name="trato" />
        <span>Tratos</span>
        {pending.length > 0 && <b>{pending.length}</b>}
      </button>
      {(tall || short) && (
        <button
          type="button"
          className="mp-tool"
          onClick={() => setSheet({ type: "log" })}
        >
          <Icon name="historia" />
          <span>Historia</span>
        </button>
      )}
      <button
        type="button"
        className="mp-tool"
        onClick={() => setSheet({ type: "help" })}
      >
        <Icon name="ayuda" />
        <span>Ayuda</span>
      </button>
    </nav>
  );
  const player =
    sheet?.type === "player" && s.players.find((p) => p.id === sheet.id);
  return (
    <div
      className={
        "mp-table " +
        (tall ? "mp-tall" : "mp-wide-table") +
        (short && !tall ? " mp-short" : "")
      }
    >
      {tall && (
        <div className={"mp-players mp-n" + s.players.length}>
          {s.players.map((p) => (
            <PlayerTag
              key={p.id}
              p={p}
              state={s}
              me={p.id === me}
              turn={!over && s.players[s.turn].id === p.id}
              waiting={wait.includes(p.id)}
              online={online(p.id)}
              onClick={() => setSheet({ type: "player", id: p.id })}
            />
          ))}
        </div>
      )}
      <div className="mp-frame">
        <Board
          state={s}
          positions={positions}
          far={tall}
          zoom={zoom}
          cam={follow || cam}
          onPan={setCam}
          onPick={pick}
          hot={
            busy
              ? null
              : s.phase === "auction"
                ? s.auction.pos
                : s.players[s.turn].pos
          }
        >
          <div className={"mp-center" + (zoom ? " mp-center-near" : "")}>
            <div className="mp-top">
              {card ? (
                <Drawn card={card} s={s} onSkip={skip} />
              ) : note ? (
                <Notice e={note} s={s} me={me} />
              ) : zoom ? null : (
                <p className="mp-logo">El Casero</p>
              )}
            </div>
            {inBoard
              ? !card && stage
              : tall &&
                !zoom &&
                !card && (
                  <span
                    className={
                      "mp-pair mp-mini" + (dice.rolling ? " mp-rolling" : "")
                    }
                    key={dice.n}
                  >
                    {(dice.v || s.dice) && (
                      <>
                        <Die value={(dice.v || s.dice)[0]} />
                        <Die value={(dice.v || s.dice)[1]} tint="#ffc93c" />
                      </>
                    )}
                  </span>
                )}
          </div>
          {tall && (
            <button
              type="button"
              className={"mp-lens" + (lens ? " mp-on" : "")}
              aria-pressed={lens}
              aria-label={lens ? "Ver todo el tablero" : "Acercar el tablero"}
              onClick={() => {
                if (!lens) setCam(centerOf(mine.pos));
                setLens(!lens);
              }}
            >
              <Icon name={lens ? "cerrar" : "lupa"} />
            </button>
          )}
        </Board>
      </div>
      {tall ? (
        <>
          <div className="mp-dock">
            {slips}
            {stage}
            {["roll", "main"].includes(s.phase) && !forMe.length && (
              <ol className="mp-ticker">
                {s.log
                  .slice(-3)
                  .reverse()
                  .map((l) => (
                    <li key={l.n}>{l.text}</li>
                  ))}
              </ol>
            )}
          </div>
          {tools}
        </>
      ) : (
        <aside className="mp-side">
          <div className={"mp-players mp-n" + s.players.length}>
            {s.players.map((p) => (
              <PlayerTag
                key={p.id}
                p={p}
                state={s}
                me={p.id === me}
                turn={!over && s.players[s.turn].id === p.id}
                waiting={wait.includes(p.id)}
                online={online(p.id)}
                onClick={() => setSheet({ type: "player", id: p.id })}
              />
            ))}
          </div>
          {s.options.mode === "quick" && (
            <p className="mp-round">
              Ronda {s.round} de {s.options.rounds}
            </p>
          )}
          {slips}
          {short && stage}
          <div className="mp-wallet">{wallet}</div>
          {!short && (
            <section className="mp-recent">
              <h2>Qué ha pasado</h2>
              <ol className="mp-log">
                {[...s.log].reverse().map((l) => (
                  <li key={l.n}>{l.text}</li>
                ))}
              </ol>
            </section>
          )}
          {tools}
        </aside>
      )}
      {sheet?.type === "wallet" && (
        <Sheet title="Tu cartera" onClose={close}>
          {wallet}
        </Sheet>
      )}
      {sheet?.type === "deed" && (
        <Sheet title="Título de propiedad" onClose={close}>
          <Deed
            key={sheet.pos}
            state={s}
            pos={sheet.pos}
            me={me}
            act={act}
            busy={busy}
            onPick={pick}
          />
        </Sheet>
      )}
      {sheet?.type === "square" && (
        <Sheet title={SQUARES[sheet.pos].name} onClose={close}>
          <p className="mp-info">{explain(SQUARES[sheet.pos], s)}</p>
        </Sheet>
      )}
      {sheet?.type === "trade" && (
        <Sheet title="Mesa de tratos" wide onClose={close}>
          <TradeMaker
            state={s}
            me={me}
            start={sheet.start}
            busy={busy}
            act={act}
            onDone={close}
          />
        </Sheet>
      )}
      {sheet?.type === "deals" && (
        <Sheet title="Tratos en la mesa" onClose={close}>
          <div className="mp-list">
            {pending.map((t) => (
              <button
                type="button"
                className="mp-slip"
                key={t.id}
                onClick={() => setSheet({ type: "offer", id: t.id })}
              >
                <Token
                  token={
                    s.players.find(
                      (p) => p.id === (t.from === me ? t.to : t.from),
                    ).token
                  }
                  size={34}
                />
                <span>
                  <strong>
                    {t.from === me
                      ? `Tu trato con ${s.players.find((p) => p.id === t.to).name}`
                      : `${s.players.find((p) => p.id === t.from).name} te propone`}
                  </strong>
                  {describe(t.give)} por {describe(t.want)}
                </span>
              </button>
            ))}
            <button
              type="button"
              className="mp-btn"
              onClick={() => setSheet({ type: "trade" })}
            >
              Proponer{" "}
              {pending.some((t) => t.from === me)
                ? "otro, en vez del mío"
                : "un trato"}
            </button>
          </div>
        </Sheet>
      )}
      {offer && (
        <Sheet
          title="Trato"
          wide
          onClose={() => (setSeen([...seen, offer.id]), close())}
        >
          <Offer
            state={s}
            trade={offer}
            me={me}
            busy={busy}
            host={isHost}
            away={!online(offer.to)}
            act={act}
            onCounter={() => {
              act({ type: "reject", id: offer.id });
              setSheet({
                type: "trade",
                start: { to: offer.from, give: offer.want, want: offer.give },
              });
            }}
          />
        </Sheet>
      )}
      {sheet?.type === "log" && (
        <Sheet title="Qué ha pasado" onClose={close}>
          <ol className="mp-log">
            {[...s.log].reverse().map((l) => (
              <li key={l.n}>{l.text}</li>
            ))}
          </ol>
        </Sheet>
      )}
      {sheet?.type === "help" && (
        <Sheet title="Cómo se juega" onClose={close}>
          <Help />
        </Sheet>
      )}
      {player && (
        <Sheet title={player.id === me ? "Tú" : player.name} onClose={close}>
          <div className="mp-wallet-top">
            <Token token={player.token} size={54} />
            <strong>{player.out ? "En la ruina" : eur(player.cash)}</strong>
            {!player.out && (
              <span className="mp-small">
                Patrimonio: {eur(worth(s, player))}
              </span>
            )}
          </div>
          {!player.out && <Titles state={s} id={player.id} onPick={pick} />}
          {!player.out && !over && (
            <div className="mp-row">
              {player.id !== me && !mine.out && (
                <button
                  type="button"
                  className="mp-btn mp-green"
                  onClick={() =>
                    setSheet({ type: "trade", start: { to: player.id } })
                  }
                >
                  Proponer un trato
                </button>
              )}
              {player.id === me ? (
                <Sure
                  ask="¿Abandonar del todo?"
                  disabled={busy}
                  onSure={() => (act({ type: "retire" }), close())}
                >
                  Rendirme
                </Sure>
              ) : (
                isHost &&
                !online(player.id) && (
                  <Sure
                    ask={`¿Fuera ${player.name}?`}
                    disabled={busy}
                    onSure={() => (
                      act({ type: "retire", as: player.id }),
                      close()
                    )}
                  >
                    Retirar de la partida
                  </Sure>
                )
              )}
            </div>
          )}
        </Sheet>
      )}
      {sheet?.type === "end" && over && (
        <Sheet
          title={
            s.winners.includes(me)
              ? "¡Has ganado!"
              : `Gana ${s.winners.map((id) => s.players.find((p) => p.id === id).name).join(" y ")}`
          }
          wide
          onClose={close}
        >
          <Ranking state={s} me={me} />
        </Sheet>
      )}
    </div>
  );
}
const centerOf = (i) => {
  const n = i % 10,
    a = n ? 172 + (n - 1) * 82 : 65;
  return i < 10
    ? { x: a, y: 65 }
    : i < 20
      ? { x: 935, y: a }
      : i < 30
        ? { x: 1000 - a, y: 935 }
        : { x: 65, y: 1000 - a };
};
function explain(q, s) {
  if (q.kind === "go") return "Cada vez que pasas o caes aquí cobras 200 €.";
  if (q.kind === "jail")
    return "Si caes aquí por los dados, estás de visita y no pasa nada. Para salir cuando te encierran: 50 €, una carta o dobles.";
  if (q.kind === "police")
    return "Quien cae aquí va directo a la cárcel, sin cobrar en la Salida.";
  if (q.kind === "parking")
    return s.options.parking
      ? `Aquí se juntan multas, impuestos y pagos de cartas. Ahora hay ${eur(s.pot)} para quien caiga.`
      : "Un respiro: aquí no pasa nada.";
  if (q.kind === "tax")
    return `Quien cae aquí paga ${eur(q.amount)}${s.options.parking ? " al bote del parking" : " al banco"}.`;
  return "Quien cae aquí levanta una carta y hace lo que diga.";
}
