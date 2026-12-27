import React, { useEffect, useRef, useState } from "react";
import "./cartas.css";

const GOALS = [3, 5, 7, 10];

/* ---------- Piezas ---------- */
// La frase con sus huecos; los rellenos van en blanco sobre la carta negra.
function Phrase({ prompt, fill = [] }) {
  const parts = prompt.split("___");
  return (
    <>
      {parts.map((text, i) => (
        <React.Fragment key={i}>
          {text}
          {i < parts.length - 1 &&
            (fill[i] ? (
              <mark key={fill[i]}>
                {i === 0 && !parts[0].trim()
                  ? fill[i][0].toUpperCase() + fill[i].slice(1)
                  : fill[i]}
              </mark>
            ) : (
              <span className="ct-gap" role="img" aria-label="hueco" />
            ))}
        </React.Fragment>
      ))}
    </>
  );
}
const Gavel = () => (
  <svg viewBox="0 0 24 24" className="ct-gavel" aria-hidden="true">
    <path d="M9 3l7 7-3 3-7-7zM4 7l3-3 1.500 1.500-3 3zM13 14l3-3 1.500 1.500-3 3zM10.500 10.500l2 2L5 20l-2-2zM12 20h9v2h-9z" />
  </svg>
);
function Roster({ s, room, names }) {
  return (
    <ol className={`ct-roster ${s.order.length > 5 ? "many" : ""}`}>
      {s.order.map((id) => {
        const offline = room.players.find((p) => p.id === id)?.online === false,
          judge = id === s.judge && s.phase !== "setup",
          sent = s.phase === "submit" && s.submitted.includes(id);
        return (
          <li
            key={id}
            className={`${judge ? "judge" : ""} ${sent ? "sent" : ""} ${id === room.me ? "me" : ""} ${offline || s.away.includes(id) ? "off" : ""}`}
            title={judge ? `${names[id]} juzga esta ronda` : undefined}
          >
            <b>{names[id]}</b>
            <span>
              {judge && <Gavel />}
              {s.away.includes(id)
                ? "fuera"
                : offline
                  ? "sin red"
                  : judge
                    ? "juez"
                    : sent
                      ? "lista"
                      : ""}
              <i aria-label={`${s.scores[id]} puntos`}>{s.scores[id]}</i>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Mano ---------- */
function Hand({ s, picked, toggle, drop, disabled }) {
  const [drag, setDrag] = useState(null);
  const start = useRef(null);
  const moved = useRef(false);
  const end = (e, card) => {
    const from = start.current;
    start.current = null;
    setDrag(null);
    if (!from || !moved.current) return;
    const zone = document.querySelector(".ct-black")?.getBoundingClientRect();
    if (
      zone &&
      e.clientX > zone.left - 20 &&
      e.clientX < zone.right + 20 &&
      e.clientY > zone.top - 20 &&
      e.clientY < zone.bottom + 30
    )
      drop(card.id);
  };
  const mid = (s.hand.length - 1) / 2;
  return (
    <ul className={`ct-hand ${disabled ? "is-off" : ""}`}>
      {s.hand.map((card, i) => {
        const at = picked.indexOf(card.id);
        return (
          <li
            key={card.id}
            style={{ "--k": i - mid, "--lift": Math.abs(i - mid) }}
          >
            <button
              type="button"
              disabled={disabled}
              aria-pressed={at >= 0}
              className={`ct-white ${at >= 0 ? "is-picked" : ""} ${drag?.id === card.id ? "is-dragged" : ""}`}
              style={
                drag?.id === card.id
                  ? { transform: `translate(${drag.x}px, ${drag.y}px)` }
                  : undefined
              }
              onPointerDown={(e) => {
                if (e.button > 0) return;
                moved.current = false;
                start.current = { x: e.clientX, y: e.clientY };
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {}
              }}
              onPointerMove={(e) => {
                const from = start.current;
                if (!from) return;
                const x = e.clientX - from.x,
                  y = e.clientY - from.y;
                if (!moved.current && Math.hypot(x, y) < 9) return;
                moved.current = true;
                setDrag({ id: card.id, x, y });
              }}
              onPointerUp={(e) => end(e, card)}
              onPointerCancel={() => {
                start.current = null;
                setDrag(null);
              }}
              onClick={(e) => {
                // Tras arrastrar, el navegador también manda un clic.
                if (moved.current && e.detail > 0) {
                  moved.current = false;
                  return;
                }
                toggle(card.id);
              }}
            >
              {card.text}
              {at >= 0 && s.pick > 1 && <em>{at + 1}</em>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Mesa de respuestas ---------- */
function Table({ s, judge, act, names }) {
  const done = s.phase === "result" || s.phase === "finished";
  return (
    <ul
      className={`ct-table n${s.responses.length} ${s.pick > 1 ? "double" : ""}`}
    >
      {s.responses.map((r, i) => {
        const open = !!r.cards,
          action = !judge
            ? null
            : s.phase === "reveal" && !open
              ? "reveal"
              : ["reveal", "judge"].includes(s.phase) && open
                ? "spot"
                : null;
        return (
          <li
            key={r.id}
            className={`${s.spot === r.id ? "is-spot" : ""} ${done && r.player === s.roundWinner ? "is-winner" : ""}`}
          >
            <button
              type="button"
              className={`ct-flip ${open ? "is-open" : ""}`}
              disabled={!action}
              onClick={() => act({ type: action, id: r.id })}
              aria-label={
                open ? r.cards.join(" / ") : `Voltear la respuesta ${i + 1}`
              }
            >
              <span className="ct-side ct-back">
                <span>?</span>
              </span>
              <span className="ct-side ct-front">
                {r.cards?.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            </button>
            {done && <b>{names[r.player]}</b>}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Ajustes, ayuda y final ---------- */
function Setup({ s, host, act, names }) {
  return (
    <section className="ct-setup">
      <div className="ct-title">
        <h2>Cartas contra la humanidad</h2>
        <p>Humor negro. Para mayores de edad y gente que no se ofende.</p>
      </div>
      <p className="ct-question">
        {host
          ? "¿A cuántos puntos?"
          : `${names[s.host]} decide a cuántos puntos`}
      </p>
      <div className="ct-goals">
        {GOALS.map((goal) => (
          <button
            type="button"
            key={goal}
            disabled={!host}
            aria-pressed={s.goal === goal}
            aria-label={`${goal} puntos`}
            className={s.goal === goal ? "is-on" : ""}
            onClick={() => act({ type: "goal", goal })}
          >
            {goal}
          </button>
        ))}
      </div>
      {host ? (
        <button
          type="button"
          className="ct-go"
          onClick={() => act({ type: "begin" })}
        >
          Repartir
        </button>
      ) : (
        <p>Ahora reparte.</p>
      )}
    </section>
  );
}
function Help({ goal, onClose }) {
  const box = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    box.current.focus();
    const key = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, []);
  return (
    <div className="ct-veil" onClick={onClose}>
      <section
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Reglas de Cartas contra la Humanidad"
        className="ct-help"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Las reglas, en corto</h2>
        <div className="ct-demo" aria-hidden="true">
          <div>
            <Phrase
              prompt="El ascensor huele a ___."
              fill={["domingo por la tarde"]}
            />
          </div>
        </div>
        <ul>
          <li>
            Cada ronda juzga una persona. Las demás completan la carta negra con
            una blanca de su mano.
          </li>
          <li>
            Toca una carta para probar cómo queda, o arrástrala hasta la negra.
            Cuando te convenza, pulsa «Echarla». Ya no hay vuelta atrás.
          </li>
          <li>
            Si hay <b>dos huecos</b>, echas dos cartas. El orden en que las
            tocas es el orden en que se leen.
          </li>
          <li>
            El juez voltea las respuestas sin saber de quién son y se queda con
            la más bestia. Vale un punto. Todo el mundo ve lo mismo.
          </li>
          <li>
            <b>Cambiar la mano:</b> una vez por partida, siete cartas nuevas a
            cambio de un punto.
          </li>
          <li>
            Gana quien llegue a <b>{goal} puntos</b>.
          </li>
          <li>
            Si alguien se desconecta, el anfitrión puede saltarle. Si era el
            juez y ya había cartas en la mesa, el punto se sortea.
          </li>
        </ul>
        <p>Todas las cartas están escritas para esta web.</p>
        <button type="button" className="ct-go" onClick={onClose}>
          Entendido
        </button>
      </section>
    </div>
  );
}

export default function Cartas({ room, act }) {
  const s = room.state,
    me = room.me,
    host = s.host === me,
    judge = s.judge === me,
    names = Object.fromEntries(room.players.map((p) => [p.id, p.name]));
  const [help, setHelp] = useState(false);
  const [picked, setPicked] = useState([]);
  const [swap, setSwap] = useState(false);
  const sent = s.submitted?.includes(me);
  useEffect(() => {
    setPicked([]);
    setSwap(false);
  }, [s.round, s.phase]);
  const inHand = picked.filter((id) => s.hand.some((c) => c.id === id));
  const toggle = (id) =>
    setPicked(
      inHand.includes(id)
        ? inHand.filter((x) => x !== id)
        : s.pick === 1
          ? [id]
          : [...inHand, id].slice(-s.pick),
    );
  const drop = (id) => !inHand.includes(id) && toggle(id);
  // Aviso de ronda nueva: pasa solo y no tapa el toque.
  const [flash, setFlash] = useState("");
  const seen = useRef(s.round);
  useEffect(() => {
    if (seen.current === s.round) return;
    seen.current = s.round;
    setFlash(judge ? "Juzgas tú" : `Juzga ${names[s.judge]}`);
    const t = setTimeout(() => setFlash(""), 1500);
    return () => clearTimeout(t);
  }, [s.round]);

  if (s.phase === "setup")
    return (
      <div className="ct">
        <Roster s={s} room={room} names={names} />
        <Setup s={s} host={host} act={act} names={names} />
        <button
          type="button"
          className="ct-ask ct-ask-corner"
          aria-label="Reglas"
          onClick={() => setHelp(true)}
        >
          ?
        </button>
        {help && <Help goal={s.goal} onClose={() => setHelp(false)} />}
      </div>
    );

  const textOf = (id) => s.hand.find((c) => c.id === id)?.text,
    spot = s.responses.find((r) => r.id === s.spot),
    writing = s.phase === "submit",
    out = s.away.includes(me),
    fill = writing ? (sent ? s.mine : inHand.map(textOf)) : (spot?.cards ?? []);
  const missing = s.order.filter(
      (id) =>
        id !== s.judge && !s.submitted.includes(id) && !s.away.includes(id),
    ),
    offline = (id) =>
      room.players.find((p) => p.id === id)?.online === false &&
      !s.away.includes(id) &&
      id !== me;
  const blocked =
    s.phase === "finished" || s.phase === "result"
      ? null
      : offline(s.judge)
        ? s.judge
        : writing
          ? missing.find(offline)
          : null;
  const left = s.responses.filter((r) => !r.cards).length;
  const total = s.order.filter(
    (id) => id !== s.judge && !s.away.includes(id),
  ).length;
  const line = writing
    ? judge
      ? `Eres el juez. Han echado ${s.submitted.length} de ${total}.`
      : sent
        ? `Echada. Faltan ${missing.length}.`
        : inHand.length === s.pick
          ? "¿Así? Pues échala."
          : s.pick === 2
            ? inHand.length
              ? "Ahora la segunda."
              : "Dos huecos: elige dos cartas."
            : "Toca una carta para probarla."
    : s.phase === "reveal"
      ? judge
        ? "Toca las cartas para voltearlas."
        : `${names[s.judge]} va volteando. Quedan ${left}.`
      : s.phase === "judge"
        ? judge
          ? spot
            ? "¿Te quedas con esta?"
            : "Toca la que más te guste."
          : `${names[s.judge]} se lo está pensando.`
        : s.phase === "finished"
          ? `${s.winner === me ? "Has ganado" : `Gana ${names[s.winner]}`} con ${s.goal} puntos.`
          : `Punto para ${s.roundWinner === me ? "ti" : names[s.roundWinner]}.`;
  return (
    <div className={`ct ct-${s.phase}`}>
      <Roster s={s} room={room} names={names} />
      <div className="ct-stage">
        <article
          key={`${s.round}`}
          className={`ct-black ${s.pick > 1 ? "long" : ""}`}
          aria-live="polite"
        >
          <p>
            <Phrase prompt={s.prompt} fill={fill} />
          </p>
          <footer>
            <span>Ronda {s.round}</span>
            <span>{s.pick === 2 ? "Echa dos" : `A ${s.goal} puntos`}</span>
          </footer>
          {(s.phase === "result" || s.phase === "finished") && (
            <strong className="ct-stamp">{names[s.roundWinner]}</strong>
          )}
        </article>
      </div>
      <div className="ct-bar">
        <p aria-live="polite">{line}</p>
        <div className="ct-actions">
          {writing && !judge && !sent && (
            <>
              {!s.swapped.includes(me) &&
                s.scores[me] > 0 &&
                !inHand.length && (
                  <button
                    type="button"
                    className={`ct-alt ${swap ? "is-sure" : ""}`}
                    onClick={() =>
                      swap ? act({ type: "swap" }) : setSwap(true)
                    }
                  >
                    {swap ? "¿Seguro? Pierdes un punto" : "Cambiar la mano"}
                  </button>
                )}
              {inHand.length === s.pick && (
                <button
                  type="button"
                  className="ct-go"
                  onClick={() => act({ type: "submit", cards: inHand })}
                >
                  {s.pick === 2 ? "Echarlas" : "Echarla"}
                </button>
              )}
            </>
          )}
          {s.phase === "reveal" && judge && (
            <button
              type="button"
              className="ct-alt"
              onClick={() => act({ type: "skip" })}
            >
              Voltear todas
            </button>
          )}
          {s.phase === "judge" && judge && spot && (
            <button
              type="button"
              className="ct-go"
              onClick={() => act({ type: "choose", id: spot.id })}
            >
              Gana esta
            </button>
          )}
          {s.phase === "result" && (judge || host) && (
            <button
              type="button"
              className="ct-go"
              onClick={() => act({ type: "next" })}
            >
              Otra ronda
            </button>
          )}
          {blocked && host && (
            <button
              type="button"
              className="ct-alt"
              onClick={() => act({ type: "skip-player", player: blocked })}
            >
              {names[blocked]} no está: saltar
            </button>
          )}
          {out && (
            <button
              type="button"
              className="ct-alt"
              onClick={() => act({ type: "back" })}
            >
              Volver a la mesa
            </button>
          )}
          <button
            type="button"
            className="ct-ask"
            aria-label="Reglas"
            onClick={() => setHelp(true)}
          >
            ?
          </button>
        </div>
      </div>
      <div className="ct-low">
        {writing ? (
          judge || sent ? (
            <ul className="ct-pile" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <li key={i} className={i < s.submitted.length ? "is-in" : ""}>
                  ?
                </li>
              ))}
            </ul>
          ) : (
            <Hand s={s} picked={inHand} toggle={toggle} drop={drop} />
          )
        ) : (
          <Table s={s} judge={judge} act={act} names={names} />
        )}
      </div>
      {flash && !help && (
        <div className="ct-air">
          <div className="ct-flash">{flash}</div>
        </div>
      )}
      {help && <Help goal={s.goal} onClose={() => setHelp(false)} />}
    </div>
  );
}
