// Mesa de tratos: dos bandejas, títulos que se tocan y billetes que se añaden.
import React, { useState } from "react";
import { SQUARES, deedsOf, groupBuilt, interestOf } from "./board.js";
import { Note, Token } from "./art.jsx";
import { Title, JailCard, eur } from "./parts.jsx";

const none = () => ({ cash: 0, deeds: [], cards: [] });
const isEmpty = (p) => !p.cash && !p.deeds.length && !p.cards.length;
const interest = (state, part) =>
  part.deeds
    .filter((x) => state.deeds[x].mortgaged)
    .reduce((n, x) => n + interestOf(x), 0);
function Tray({ state, p, part, label, onChange }) {
  const own = deedsOf(state, p.id).sort((a, b) => a - b),
    locked = own.filter((x) => groupBuilt(state, x)).length,
    flip = (key, x) =>
      onChange({
        ...part,
        [key]: part[key].includes(x)
          ? part[key].filter((y) => y !== x)
          : [...part[key], x],
      });
  return (
    <section className="mp-tray">
      <h3>
        <Token token={p.token} size={30} /> {label}
      </h3>
      <div className="mp-money">
        <strong>{eur(part.cash)}</strong>
        <button
          type="button"
          disabled={!part.cash}
          onClick={() => onChange({ ...part, cash: 0 })}
        >
          Quitar
        </button>
      </div>
      <div className="mp-notes">
        {[500, 100, 50, 10, 5, 1].map((v) => (
          <button
            type="button"
            key={v}
            aria-label={`Añadir ${v} euros`}
            disabled={part.cash + v > p.cash}
            onClick={() => onChange({ ...part, cash: part.cash + v })}
          >
            <Note value={v} />
          </button>
        ))}
      </div>
      <div className="mp-pool">
        {own
          .filter((x) => !groupBuilt(state, x))
          .map((x) => (
            <Title
              key={x}
              state={state}
              pos={x}
              small
              on={part.deeds.includes(x)}
              onClick={() => flip("deeds", x)}
            />
          ))}
        {p.cards.map((d) => (
          <JailCard
            key={d}
            deck={d}
            on={part.cards.includes(d)}
            onClick={() => flip("cards", d)}
          />
        ))}
        {!own.length && !p.cards.length && (
          <p className="mp-small">Solo tiene dinero.</p>
        )}
        {locked > 0 && (
          <p className="mp-small">
            Las calles de grupos con edificios no se cambian.
          </p>
        )}
      </div>
    </section>
  );
}
export function TradeMaker({ state, me, start, busy, act, onDone }) {
  const rivals = state.players.filter((p) => !p.out && p.id !== me),
    [to, setTo] = useState(
      start?.to || (rivals.length === 1 ? rivals[0].id : null),
    ),
    [give, setGive] = useState(start?.give || none()),
    [want, setWant] = useState(start?.want || none()),
    mine = state.players.find((p) => p.id === me),
    rival = rivals.find((p) => p.id === to),
    open = ["roll", "main", "debt"].includes(state.phase);
  if (!rival)
    return (
      <div className="mp-who">
        <p>¿Con quién quieres tratar?</p>
        {rivals.map((p) => (
          <button type="button" key={p.id} onClick={() => setTo(p.id)}>
            <Token token={p.token} size={58} />
            <strong>{p.name}</strong>
            <span>{eur(p.cash)}</span>
          </button>
        ))}
      </div>
    );
  const cost = interest(state, want);
  return (
    <div className="mp-trade">
      <div className="mp-trays">
        <Tray
          state={state}
          p={mine}
          part={give}
          label="Tú das"
          onChange={setGive}
        />
        <Tray
          state={state}
          p={rival}
          part={want}
          label={`${rival.name} da`}
          onChange={setWant}
        />
      </div>
      <footer>
        <p className="mp-small">
          {!open
            ? "Podrás enviarlo cuando se resuelva lo que hay en la mesa."
            : cost
              ? `Recibes hipotecas: pagarás además ${eur(cost)} al banco.`
              : "Toca lo que entra en el trato."}
        </p>
        {rivals.length > 1 && (
          <button
            type="button"
            className="mp-btn"
            onClick={() => {
              setTo(null);
              setWant(none());
            }}
          >
            Otra persona
          </button>
        )}
        <button
          type="button"
          className="mp-btn mp-green"
          disabled={busy || !open || (isEmpty(give) && isEmpty(want))}
          onClick={() => {
            act({ type: "offer", to, give, want });
            onDone();
          }}
        >
          Proponer
        </button>
      </footer>
    </div>
  );
}
function Side({ state, p, part, label }) {
  return (
    <section className="mp-tray">
      <h3>
        <Token token={p.token} size={30} /> {label}
      </h3>
      {part.cash > 0 && <strong className="mp-sum">{eur(part.cash)}</strong>}
      <div className="mp-pool">
        {part.deeds.map((x) => (
          <Title key={x} state={state} pos={x} />
        ))}
        {part.cards.map((d) => (
          <JailCard key={d} deck={d} />
        ))}
        {isEmpty(part) && <p className="mp-small">Nada.</p>}
      </div>
    </section>
  );
}
export function Offer({ state, trade, me, busy, act, onCounter, host, away }) {
  const from = state.players.find((p) => p.id === trade.from),
    to = state.players.find((p) => p.id === trade.to),
    mine = to.id === me,
    open = ["roll", "main", "debt"].includes(state.phase),
    cost = interest(state, trade.give);
  return (
    <div className="mp-trade">
      <div className="mp-trays">
        <Side
          state={state}
          p={from}
          part={trade.give}
          label={from.id === me ? "Tú das" : `${from.name} da`}
        />
        <Side
          state={state}
          p={to}
          part={trade.want}
          label={mine ? "Tú das" : `${to.name} da`}
        />
      </div>
      <footer>
        {mine && (
          <>
            <p className="mp-small">
              {!open
                ? "Espera a que se resuelva lo que hay en la mesa."
                : trade.want.cash > to.cash
                  ? "No te llega el dinero."
                  : cost
                    ? `Incluye hipotecas: pagarás ${eur(cost)} al banco.`
                    : ""}
            </p>
            <button
              type="button"
              className="mp-btn mp-red"
              disabled={busy}
              onClick={() => act({ type: "reject", id: trade.id })}
            >
              No, gracias
            </button>
            <button
              type="button"
              className="mp-btn"
              disabled={busy}
              onClick={onCounter}
            >
              Cambiarlo
            </button>
            <button
              type="button"
              className="mp-btn mp-green"
              disabled={busy || !open || trade.want.cash > to.cash}
              onClick={() => act({ type: "accept", id: trade.id })}
            >
              Trato hecho
            </button>
          </>
        )}
        {from.id === me && (
          <button
            type="button"
            className="mp-btn mp-red"
            disabled={busy}
            onClick={() => act({ type: "reject", id: trade.id })}
          >
            Retirar mi trato
          </button>
        )}
        {!mine && host && away && (
          <button
            type="button"
            className="mp-btn"
            disabled={busy}
            onClick={() => act({ type: "reject", id: trade.id, as: to.id })}
          >
            Rechazar por {to.name}
          </button>
        )}
      </footer>
    </div>
  );
}
export const describe = (part) =>
  [
    part.cash ? eur(part.cash) : "",
    ...part.deeds.map((x) => SQUARES[x].name),
    part.cards.length ? "carta de cárcel" : "",
  ]
    .filter(Boolean)
    .join(" + ") || "nada";
