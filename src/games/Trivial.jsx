import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES, TRIVIA_BOARD, triviaNode } from "./party-public.js";
import "./trivial.css";

const COLORS = [
  "#fff3d6",
  "#ff5a4d",
  "#4fc3c7",
  "#ffd23f",
  "#b9e36c",
  "#f7a1c4",
];
const LETTERS = "ABCD";

/* ---------- Dibujos ---------- */
const ICONS = [
  <path d="M4 20h16M6 17h12M7 9v8M12 9v8M17 9v8M4 9h16L12 4z" />,
  <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3.500 9.500h17M3.500 14.500h17M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" />,
  <path d="M9 3h6M10 3v6l-5.500 9a2 2 0 002 3h11a2 2 0 002-3L14 9V3M7.500 15h9" />,
  <path d="M4 5c5 2 11 2 16 0v7c0 5-4 8-8 9-4-1-8-4-8-9zM8 10.500h2.500M13.500 10.500H16M8.500 15c2 2 5 2 7 0" />,
  <path d="M12 6c-3-2-6-2-9-1.500V19c3-.5 6-.5 9 1.500 3-2 6-2 9-1.500V4.500C18 4 15 4 12 6zM12 6v14" />,
  <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 3v5M16 11l4.500-1.500M14.500 15.500L17 19.500M9.500 15.500L7 19.500M8 11L3.500 9.500" />,
];
const Strokes = ({ children, width = 2.2 }) => (
  <g
    fill="none"
    stroke="currentColor"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </g>
);
export const CategoryIcon = ({ index }) => (
  <svg viewBox="0 0 24 24" className="tv-icon" aria-hidden="true">
    <Strokes>{ICONS[index]}</Strokes>
  </svg>
);
const polar = (r, deg) => [
  r * Math.sin((deg * Math.PI) / 180),
  -r * Math.cos((deg * Math.PI) / 180),
];
const sector = (r0, r1, a0, a1) => {
  const p = [polar(r1, a0), polar(r1, a1), polar(r0, a1), polar(r0, a0)].map(
      (xy) => xy.map((n) => n.toFixed(2)).join(" "),
    ),
    big = a1 - a0 > 180 ? 1 : 0;
  return `M${p[0]}A${r1} ${r1} 0 ${big} 1 ${p[1]}L${p[2]}A${r0} ${r0} 0 ${big} 0 ${p[3]}Z`;
};
// Ficha redonda con seis huecos: cada quesito ganado se rellena de su color.
function Wheel({ wedges, color, r = 15 }) {
  return (
    <g>
      <circle r={r + 2.5} fill={color} stroke="#1c1410" strokeWidth="2" />
      {CATEGORIES.map((c, i) => (
        <path
          key={c.name}
          d={sector(0, r - 0.5, i * 60, i * 60 + 60)}
          fill={wedges.includes(i) ? c.color : "#3a2a22"}
          stroke="#1c1410"
          strokeWidth="1.2"
          className={wedges.includes(i) ? "tv-slice-on" : ""}
        />
      ))}
    </g>
  );
}
const Token = (props) => (
  <svg viewBox="-19 -19 38 38" className="tv-token" aria-hidden="true">
    <Wheel {...props} />
  </svg>
);

/* ---------- Tablero ---------- */
const HQ = 15,
  CELL = 7.5,
  R0 = 180,
  R1 = 240,
  HUB = 48,
  STEP = (R0 - HUB) / 5;
const CELLS = TRIVIA_BOARD.nodes.map((n) => {
  if (n.kind === "center") return { ...n, x: 0, y: 0, angle: 0 };
  if (n.id[0] === "r") {
    const i = +n.id.slice(1),
      off = i % 7,
      start =
        Math.floor(i / 7) * 60 - HQ / 2 + (off ? HQ + (off - 1) * CELL : 0),
      end = start + (off ? CELL : HQ),
      angle = (start + end) / 2,
      [x, y] = polar((R0 + R1) / 2, angle);
    return { ...n, x, y, angle, d: sector(R0, R1, start, end) };
  }
  const [c, j] = n.id.slice(1).split("-").map(Number),
    [x, y] = polar(HUB + (j - 0.5) * STEP, c * 60);
  return { ...n, x, y, angle: c * 60, spoke: true };
});
const cellOf = (id) => CELLS.find((c) => c.id === id);
const CellShape = ({ cell, ...rest }) =>
  cell.kind === "center" ? (
    <circle r={HUB} {...rest} />
  ) : cell.spoke ? (
    <rect
      x={-19}
      y={-STEP / 2}
      width={38}
      height={STEP}
      transform={`translate(${cell.x} ${cell.y}) rotate(${cell.angle})`}
      {...rest}
    />
  ) : (
    <path d={cell.d} {...rest} />
  );
const labelOf = (cell) =>
  cell.kind === "center"
    ? "Centro: eliges categoría"
    : cell.kind === "reroll"
      ? "Tira otra vez"
      : `${cell.kind === "wedge" ? "Quesito de " : ""}${CATEGORIES[cell.category].name}`;
// Lleva cada ficha casilla a casilla por el camino que ha seguido.
function useWalk(s) {
  const [shown, setShown] = useState(s.positions);
  const walked = useRef(JSON.stringify(s.step));
  const latest = useRef(s.positions);
  latest.current = s.positions;
  const key = JSON.stringify(s.step);
  useEffect(() => {
    if (!s.step || walked.current === key) {
      walked.current = key;
      setShown(latest.current);
      return;
    }
    walked.current = key;
    const { player, path } = s.step;
    let i = 0;
    const t = setInterval(() => {
      i++;
      if (i >= path.length) {
        clearInterval(t);
        setShown(latest.current);
      } else setShown((now) => ({ ...now, [player]: path[i] }));
    }, 170);
    return () => {
      clearInterval(t);
      setShown(latest.current);
    };
  }, [key]);
  const moving = s.order.some((id) => shown[id] !== s.positions[id]);
  return [shown, moving];
}
function Board({ s, me, names, act, targets }) {
  const svg = useRef(null);
  const [shown] = useWalk(s);
  const can = targets.length > 0 && s.turn === me;
  // En el móvil las casillas son estrechas: vale tocar cerca de una encendida.
  const tap = (e) => {
    if (!can) return;
    const box = svg.current.getBoundingClientRect(),
      k = 500 / Math.min(box.width, box.height),
      x = (e.clientX - box.left - box.width / 2) * k,
      y = (e.clientY - box.top - box.height / 2) * k;
    const near = targets
      .map((id) => ({ id, c: cellOf(id) }))
      .map(({ id, c }) => ({ id, d: Math.hypot(c.x - x, c.y - y) }))
      .sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 48) act({ type: "move", node: near.id });
  };
  return (
    <svg
      ref={svg}
      className={`tv-board ${targets.length ? "is-choosing" : ""}`}
      viewBox="-250 -250 500 500"
      onClick={tap}
      role="group"
      aria-label="Tablero"
    >
      <circle r="248" fill="#1c1410" />
      {Array.from({ length: 48 }, (_, i) => {
        const [x, y] = polar(244, i * 7.5 + 3.75);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="2.3"
            className={`tv-bulb ${i % 2 ? "odd" : ""}`}
          />
        );
      })}
      <circle r={R0} fill="#fbe9c0" />
      {CATEGORIES.map((c, i) => (
        <g key={c.name} transform={`rotate(${i * 60 + 30})`}>
          <path d={sector(HUB, 168, -21, 21)} fill="#f4c95d" />
          <path d={sector(HUB, 140, -20, 20)} fill="#ee8434" />
          <path d={sector(HUB, 112, -18, 18)} fill="#c8412f" />
          <path d={sector(HUB, 84, -14, 14)} fill="#5c2a1e" />
        </g>
      ))}
      {CELLS.map((cell) => {
        const on = targets.includes(cell.id);
        const fill =
          cell.kind === "center"
            ? "#1c1410"
            : cell.kind === "reroll"
              ? "#fffaf0"
              : CATEGORIES[cell.category].color;
        return (
          <g
            key={cell.id}
            className={`tv-cell ${on ? "is-on" : ""} ${on && can ? "is-mine" : ""}`}
            role={on && can ? "button" : undefined}
            tabIndex={on && can ? 0 : undefined}
            aria-label={on && can ? `Ir a ${labelOf(cell)}` : undefined}
            data-node={cell.id}
            onKeyDown={(e) => {
              if (on && can && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                act({ type: "move", node: cell.id });
              }
            }}
          >
            <title>{labelOf(cell)}</title>
            <CellShape
              cell={cell}
              fill={fill}
              stroke="#1c1410"
              strokeWidth="3"
            />
            {cell.kind === "center" ? (
              <g color="#ffd23f">
                {CATEGORIES.map((c, i) => (
                  <path
                    key={c.name}
                    d={sector(12, 40, i * 60 + 3, i * 60 + 57)}
                    fill={c.color}
                  />
                ))}
              </g>
            ) : (
              <g
                transform={`translate(${cell.x} ${cell.y}) rotate(${cell.angle})`}
                color="#1c1410"
              >
                {cell.kind === "wedge" ? (
                  <>
                    <path
                      d={sector(0, 42, -27, 27)}
                      transform="translate(0 24)"
                      fill="#fffaf0"
                      stroke="#1c1410"
                      strokeWidth="2.5"
                    />
                    <g transform="translate(-11 -14) scale(.92)">
                      <Strokes>{ICONS[cell.category]}</Strokes>
                    </g>
                  </>
                ) : cell.kind === "reroll" ? (
                  <g>
                    <rect
                      x="-9"
                      y="-9"
                      width="18"
                      height="18"
                      rx="3"
                      fill="#c8412f"
                      stroke="#1c1410"
                      strokeWidth="2"
                    />
                    {[-4, 0, 4].map((p) => (
                      <circle key={p} cx={p} cy={p} r="1.900" fill="#fff" />
                    ))}
                  </g>
                ) : (
                  <g
                    transform={
                      cell.spoke
                        ? "translate(-9 -9) scale(.75)"
                        : "translate(-8.500 -8.500) scale(.71)"
                    }
                  >
                    <Strokes width={2.6}>{ICONS[cell.category]}</Strokes>
                  </g>
                )}
              </g>
            )}
          </g>
        );
      })}
      {targets.map((id) => (
        <CellShape key={id} cell={cellOf(id)} className="tv-target" />
      ))}
      {s.order.map((id, i) => {
        const here = s.order.filter((x) => shown[x] === shown[id]),
          k = here.indexOf(id),
          c = cellOf(shown[id]),
          [dx, dy] =
            here.length > 1 ? polar(13, (k * 360) / here.length) : [0, 0];
        return (
          <g
            key={id}
            className={`tv-pawn ${id === s.turn ? "is-turn" : ""} ${s.away.includes(id) ? "is-away" : ""}`}
            style={{ transform: `translate(${c.x + dx}px, ${c.y + dy}px)` }}
          >
            <title>{names[id]}</title>
            <Wheel wedges={s.wedges[id]} color={COLORS[i]} r={14} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Dado ---------- */
const PIPS = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
};
// Sin 3D a propósito: cara que cambia y dado que bota. Va igual en todos los navegadores.
function Dice({ value, rolling, ready, onRoll }) {
  const [face, setFace] = useState(value ?? 5);
  useEffect(() => {
    if (!rolling) {
      setFace(value ?? 5);
      return;
    }
    const t = setInterval(
      () => setFace((f) => ((f + Math.floor(Math.random() * 5)) % 6) + 1),
      85,
    );
    return () => clearInterval(t);
  }, [rolling, value]);
  return (
    <button
      type="button"
      className={`tv-dice ${ready ? "is-ready" : ""} ${rolling ? "is-rolling" : ""}`}
      disabled={!ready}
      onClick={onRoll}
      aria-label={
        ready
          ? "Tirar el dado"
          : value && !rolling
            ? `Dado: ${value}`
            : "Dado en espera"
      }
    >
      <span className="tv-face">
        {PIPS[face].map((p) => (
          <i
            key={p}
            style={{
              gridArea: `${Math.ceil(p / 3)} / ${((p - 1) % 3) + 1}`,
            }}
          />
        ))}
      </span>
    </button>
  );
}

/* ---------- Atriles ---------- */
function Desks({ s, room, names }) {
  return (
    <ol className={`tv-desks n${s.order.length}`}>
      {s.order.map((id, i) => {
        const offline = room.players.find((p) => p.id === id)?.online === false;
        return (
          <li
            key={id}
            className={`tv-desk ${id === s.turn ? "is-turn" : ""} ${offline || s.away.includes(id) ? "is-off" : ""}`}
            style={{ "--who": COLORS[i] }}
          >
            <Token wedges={s.wedges[id]} color={COLORS[i]} />
            <span className="tv-name">{id === room.me ? "Tú" : names[id]}</span>
            <span className="tv-points">
              {s.away.includes(id)
                ? "fuera"
                : offline
                  ? "sin conexión"
                  : `${s.wedges[id].length} de 6`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Tarjeta de pregunta ---------- */
const sourceName = (url) => {
  try {
    const u = new URL(url);
    return u.hostname.includes("wikipedia")
      ? `Wikipedia, «${decodeURIComponent(u.pathname.split("/").pop()).replace(/_/g, " ")}»`
      : u.hostname.replace(/^www\./, "");
  } catch {
    return "ver fuente";
  }
};
const KINDS = { tf: "Verdadero o falso", open: "Sin opciones" };
// Los demás deciden: dar una pista o dar por buena una respuesta escrita.
function Vote({ s, me, names, act, box, ask, wait }) {
  const left = s.voters.filter((id) => !box.yes.includes(id));
  return (
    <div className="tv-vote" role="status">
      {left.includes(me) ? (
        <>
          <p>{ask}</p>
          <button type="button" onClick={() => act({ type: "vote", ok: true })}>
            Sí
          </button>
          <button
            type="button"
            onClick={() => act({ type: "vote", ok: false })}
          >
            No
          </button>
        </>
      ) : (
        <p>
          {wait} Falta {left.map((id) => names[id]).join(" y ")}.
        </p>
      )}
    </div>
  );
}
function Hint({ s, me, names, act }) {
  const { help } = s,
    mine = s.turn === me;
  if (!help)
    return (
      mine && (
        <button
          type="button"
          className="tv-hint-ask"
          onClick={() => act({ type: "hint" })}
        >
          Pedir pista
        </button>
      )
    );
  if (help.denied)
    return (
      <p className="tv-hint">
        {help.denied === me ? "Has dicho" : `${names[help.denied]} dice`} que
        sin pista.
      </p>
    );
  if (!help.hint)
    return (
      <Vote
        {...{ s, me, names, act }}
        box={help}
        ask={`${names[s.turn]} pide una pista. ¿Se la dais?`}
        wait="Pista pedida."
      />
    );
  const { text, shape, gone } = help.hint;
  return (
    <p className="tv-hint">
      <b>Pista.</b> {text || (gone && "Dos respuestas menos.")}
      {shape && <code>{shape}</code>}
    </p>
  );
}
function WriteAnswer({ onSend, sent }) {
  const [text, setText] = useState("");
  return (
    <form
      className="tv-write"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim() && !sent) onSend(text.trim());
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={60}
        placeholder="Tu respuesta"
        aria-label="Tu respuesta"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
      />
      <button type="submit" className="tv-go" disabled={!text.trim() || sent}>
        Responder
      </button>
    </form>
  );
}
function QuestionCard({ s, me, names, act }) {
  const q = s.question ?? s.result,
    r = s.result,
    mine = s.turn === me,
    c = CATEGORIES[q.category],
    open = q.kind === "open",
    gone = s.help?.hint?.gone ?? [];
  const send = (answer) => {
    setPicked(answer);
    act({ type: "answer", answer });
  };
  const [picked, setPicked] = useState(null);
  useEffect(() => setPicked(null), [q.text]);
  // Si el servidor rechaza la respuesta, se puede volver a tocar.
  useEffect(() => {
    if (picked === null || r) return;
    const t = setTimeout(() => setPicked(null), 2500);
    return () => clearTimeout(t);
  }, [picked, r]);
  return (
    <div className="tv-veil">
      <section
        className={`tv-card ${r ? (r.correct ? "is-right" : "is-wrong") : ""}`}
        style={{ "--cat": c.color }}
        aria-live="polite"
      >
        <div className="tv-card-back" aria-hidden="true">
          <CategoryIcon index={q.category} />
          <b>{c.name}</b>
        </div>
        <div className="tv-card-front">
          <header>
            <CategoryIcon index={q.category} />
            <span>{s.final ? `Pregunta final: ${c.name}` : c.name}</span>
            <em>
              {[KINDS[q.kind], q.hard && "Difícil"].filter(Boolean).join(" · ")}
            </em>
          </header>
          <h2>{q.text}</h2>
          {!open ? (
            <ol className={`tv-answers ${q.kind === "tf" ? "is-tf" : ""}`}>
              {q.options.map((o, i) => (
                <li key={o}>
                  <button
                    type="button"
                    disabled={
                      !mine || !!r || picked !== null || gone.includes(i)
                    }
                    className={
                      r
                        ? i === r.answer
                          ? "good"
                          : i === r.picked
                            ? "bad"
                            : "rest"
                        : gone.includes(i)
                          ? "gone"
                          : picked === i
                            ? "sent"
                            : ""
                    }
                    onClick={() => send(i)}
                  >
                    <b>{q.kind === "tf" ? o[0] : LETTERS[i]}</b>
                    <span>{o}</span>
                    {r && i === r.answer && (
                      <svg viewBox="0 0 24 24" role="img" aria-label="Correcta">
                        <Strokes width={4}>
                          <path d="M4 13l5 5L20 6" />
                        </Strokes>
                      </svg>
                    )}
                    {r && i === r.picked && i !== r.answer && (
                      <svg viewBox="0 0 24 24" role="img" aria-label="Fallada">
                        <Strokes width={4}>
                          <path d="M5 5l14 14M19 5L5 19" />
                        </Strokes>
                      </svg>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          ) : r ? (
            <dl className="tv-said">
              <div className={r.correct ? "good" : "bad"}>
                <dt>{mine ? "Has escrito" : `${names[s.turn]} ha escrito`}</dt>
                <dd>{r.picked}</dd>
              </div>
              {(!r.correct || r.picked !== r.answer) && (
                <div>
                  <dt>Respuesta</dt>
                  <dd>{r.answer}</dd>
                </div>
              )}
            </dl>
          ) : (
            mine && <WriteAnswer onSend={send} sent={picked !== null} />
          )}
          {r?.note && <p className="tv-note">{r.note}</p>}
          {!r && <Hint {...{ s, me, names, act }} />}
          {r?.appeal &&
            (r.appeal.denied ? (
              <p className="tv-hint">
                {r.appeal.denied === me
                  ? "No la das"
                  : `${names[r.appeal.denied]} no la da`}{" "}
                por buena.
              </p>
            ) : (
              <Vote
                {...{ s, me, names, act }}
                box={r.appeal}
                ask={`¿Dais por buena «${r.picked}»?`}
                wait="Lo decide la mesa."
              />
            ))}
          {mine &&
            open &&
            r &&
            !r.correct &&
            r.appeal === null &&
            s.voters.length > 0 && (
              <button
                type="button"
                className="tv-hint-ask"
                onClick={() => act({ type: "appeal" })}
              >
                Es lo mismo: que decida la mesa
              </button>
            )}
          {r ? (
            <footer>
              <p className="tv-outcome">
                {r.correct
                  ? r.wedge
                    ? `Quesito de ${c.short ?? c.name} para ${mine ? "ti" : names[s.turn]}.`
                    : `${mine ? "Sigues tirando" : `Sigue tirando ${names[s.turn]}`}.`
                  : mine
                    ? "Se acabó tu turno."
                    : `${names[s.turn]} pierde el turno.`}
                <a href={r.source} target="_blank" rel="noreferrer">
                  Fuente: {sourceName(r.source)}
                </a>
              </p>
              {mine ? (
                <button
                  type="button"
                  className="tv-go"
                  onClick={() => act({ type: "continue" })}
                >
                  {r.correct ? "Seguir" : "Pasar turno"}
                </button>
              ) : (
                <span className="tv-wait">Sigue {names[s.turn]}</span>
              )}
            </footer>
          ) : (
            <footer>
              <p className="tv-outcome">
                {mine
                  ? open
                    ? "Da igual si faltan tildes. Va a la primera."
                    : "Toca tu respuesta. Va a la primera."
                  : `Responde ${names[s.turn]}. Chitón.`}
              </p>
            </footer>
          )}
        </div>
        {r && (
          <strong className="tv-verdict">
            {r.correct
              ? r.wedge
                ? "¡Quesito!"
                : r.pardoned
                  ? "¡Vale!"
                  : "¡Correcto!"
              : "¡Meeec!"}
          </strong>
        )}
      </section>
    </div>
  );
}
function CategoryChoice({ s, me, names, act }) {
  const last = s.phase === "final-category",
    chooser = last ? s.chooser : s.turn,
    mine = chooser === me;
  return (
    <div className="tv-veil">
      <section className="tv-card is-flat">
        <div className="tv-card-front">
          <h2>
            {last
              ? mine
                ? `${names[s.turn]} se juega el programa. Elige lo que peor se le dé.`
                : s.turn === me
                  ? `Última pregunta. El tema lo elige ${names[chooser]}.`
                  : `${names[chooser]} elige el tema de la pregunta final.`
              : mine
                ? "Estás en el centro: elige tema."
                : `${names[chooser]} elige tema.`}
          </h2>
          <div className="tv-picks">
            {CATEGORIES.map((c, i) => (
              <button
                type="button"
                key={c.name}
                disabled={!mine}
                style={{ "--cat": c.color }}
                onClick={() => act({ type: s.phase, category: i })}
              >
                <CategoryIcon index={i} />
                {c.short ?? c.name}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Ayuda y final ---------- */
function Help({ onClose }) {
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
    <div className="tv-veil tv-veil-top" onClick={onClose}>
      <section
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Reglas del Trivial"
        className="tv-help"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Cómo se gana el programa</h2>
        <div className="tv-example">
          <Token wedges={[0, 1, 4]} color="#ff5a4d" />
          <p>
            Llena tu ficha con los seis quesitos, vuelve al centro y acierta la
            pregunta final. El tema lo elige quien va detrás de ti.
          </p>
        </div>
        <ul>
          <li>
            <b>Pulsa el dado.</b> Se encienden las casillas a las que llegas con
            ese número justo. Puedes ir en cualquier dirección, sin pisar dos
            veces la misma casilla en una tirada.
          </li>
          <li>
            <b>Aciertas:</b> tiras otra vez. <b>Fallas:</b> pasa el turno.
          </li>
          <li>
            <b>Quesitos:</b> solo se ganan en las seis casillas grandes del
            borde.
          </li>
          <li>
            <b>Dado rojo:</b> tiras de nuevo sin pregunta.
          </li>
          <li>
            <b>Centro:</b> eliges tema mientras te falten quesitos.
          </li>
        </ul>
        <h2>Tres tipos de pregunta</h2>
        <ul>
          <li>
            <b>Cuatro opciones:</b> tocas una.
          </li>
          <li>
            <b>Verdadero o falso:</b> decides si la frase es cierta.
          </li>
          <li>
            <b>Sin opciones:</b> escribes la respuesta. No importan las tildes,
            las mayúsculas ni una errata pequeña, y suele bastar el apellido. Si
            el juego no reconoce algo que está bien, pide que decida la mesa.
          </li>
          <li>
            <b>Pedir pista:</b> una vez por pregunta, y solo si todos los demás
            aceptan. Quita dos opciones, enseña las iniciales o da una ayuda.
          </li>
        </ul>
        <p className="tv-case">
          Ejemplo: estás a 3 pasos del quesito de Ciencia y sacas un 3. Lo
          tocas, aciertas, y la porción verde de tu ficha se rellena. Con un 4
          te pasarías: tocaría buscar otra casilla.
        </p>
        <div className="tv-legend">
          {CATEGORIES.map((c, i) => (
            <span key={c.name} style={{ "--cat": c.color }}>
              <CategoryIcon index={i} />
              {c.short ?? c.name}
            </span>
          ))}
        </div>
        <p>
          Todas las preguntas enlazan su fuente al responder. Si alguien se
          desconecta, el anfitrión puede saltarle; al volver, se reincorpora.
        </p>
        <button type="button" className="tv-go" onClick={onClose}>
          A jugar
        </button>
      </section>
    </div>
  );
}
function Finale({ s, names, me }) {
  const rank = [...s.order].sort(
    (a, b) =>
      (b === s.winner) - (a === s.winner) ||
      s.wedges[b].length - s.wedges[a].length ||
      s.scores[b] - s.scores[a],
  );
  return (
    <div className="tv-veil">
      <section className="tv-card is-flat tv-finale">
        <div className="tv-confetti" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: CATEGORIES[i % 6].color,
                animationDelay: `${(i % 9) * 0.23}s`,
              }}
            />
          ))}
        </div>
        <div className="tv-card-front">
          <svg viewBox="-24 -24 48 48" className="tv-trophy" aria-hidden="true">
            <Wheel
              wedges={[0, 1, 2, 3, 4, 5]}
              color={COLORS[s.order.indexOf(s.winner)]}
              r={19}
            />
          </svg>
          <h2>
            {s.winner === me
              ? "¡Ganas el programa!"
              : `¡${names[s.winner]} gana el programa!`}
          </h2>
          <ol className="tv-rank">
            {rank.map((id) => (
              <li key={id}>
                <Token
                  wedges={s.wedges[id]}
                  color={COLORS[s.order.indexOf(id)]}
                />
                <b>{names[id]}</b>
                <span>
                  {s.scores[id]} {s.scores[id] === 1 ? "acierto" : "aciertos"}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

export default function Trivial({ room, act }) {
  const s = room.state,
    me = room.me,
    mine = s.turn === me,
    names = Object.fromEntries(room.players.map((p) => [p.id, p.name]));
  const [help, setHelp] = useState(false);
  // El dado rueda antes de encender las casillas.
  const [settled, setSettled] = useState(s.rolls);
  useEffect(() => {
    if (settled === s.rolls) return;
    const t = setTimeout(() => setSettled(s.rolls), 950);
    return () => clearTimeout(t);
  }, [s.rolls, settled]);
  const rolling = settled !== s.rolls;
  // La tarjeta espera a que la ficha termine de andar.
  const [arrived, setArrived] = useState(true);
  const stepKey = JSON.stringify(s.step),
    seen = useRef(stepKey);
  useLayoutEffect(() => {
    if (seen.current === stepKey) return;
    seen.current = stepKey;
    if (!s.step) return;
    setArrived(false);
    const t = setTimeout(
      () => setArrived(true),
      s.step.path.length * 170 + 150,
    );
    return () => {
      clearTimeout(t);
      setArrived(true);
    };
  }, [stepKey]);
  // Aviso breve en el centro, sin bloquear el toque.
  const [flash, setFlash] = useState("");
  const turnSeen = useRef(s.turn);
  // El reloj depende solo del aviso: jugar deprisa no puede dejarlo colgado.
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(""), 1600);
    return () => clearTimeout(t);
  }, [flash]);
  useEffect(() => {
    if (s.phase !== "roll") setFlash("");
  }, [s.phase]);
  useEffect(() => {
    if (turnSeen.current === s.turn) return;
    turnSeen.current = s.turn;
    setFlash(mine ? "¡Te toca!" : `Turno de ${names[s.turn]}`);
  }, [s.turn]);
  useEffect(() => {
    if (!arrived || !s.step || s.phase !== "roll") return;
    if (triviaNode(s.positions[s.step.player]).kind !== "reroll") return;
    if (s.step.player !== s.turn) return;
    setFlash("¡Tira otra vez!");
  }, [stepKey, arrived]);

  const offline = (id) =>
    room.players.find((p) => p.id === id)?.online === false;
  const waiting = s.phase === "final-category" ? s.chooser : s.turn;
  const blocked =
    s.phase !== "finished" && offline(waiting) && waiting !== me && waiting;
  const line = rolling
    ? "Rodando..."
    : s.phase === "roll"
      ? mine
        ? "Te toca. Pulsa el dado."
        : `Tira ${names[s.turn]}.`
      : s.phase === "move"
        ? mine
          ? `Un ${s.dice}. Toca una casilla encendida.`
          : `${names[s.turn]} ha sacado un ${s.dice}. A ver dónde va.`
        : s.phase === "finished"
          ? "Fin del programa."
          : `Pregunta para ${mine ? "ti" : names[s.turn]}.`;
  return (
    <div className="tv">
      <Desks s={s} room={room} names={names} />
      <div className="tv-stage">
        <Board
          s={s}
          me={me}
          names={names}
          act={act}
          targets={s.phase === "move" && !rolling ? s.targets : []}
        />
      </div>
      <div className="tv-console">
        <Dice
          value={s.dice}
          rolling={rolling}
          ready={mine && s.phase === "roll" && !rolling && arrived}
          onRoll={() => act({ type: "roll" })}
        />
        <div className="tv-talk">
          <p aria-live="polite">{line}</p>
          {blocked ? (
            room.host === me ? (
              <button
                type="button"
                className="tv-small"
                onClick={() => act({ type: "skip-player", player: blocked })}
              >
                {names[blocked]} no está: saltar
              </button>
            ) : (
              <small>{names[blocked]} se ha desconectado.</small>
            )
          ) : s.away.includes(me) ? (
            <button
              type="button"
              className="tv-small"
              onClick={() => act({ type: "back" })}
            >
              Te han saltado. Volver a jugar
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className="tv-ask"
          onClick={() => setHelp(true)}
          aria-label="Reglas"
        >
          ?
        </button>
      </div>
      {flash && !help && <div className="tv-flash">{flash}</div>}
      {arrived && (s.phase === "answer" || s.phase === "result") && (
        <QuestionCard s={s} me={me} names={names} act={act} />
      )}
      {arrived && (s.phase === "category" || s.phase === "final-category") && (
        <CategoryChoice s={s} me={me} names={names} act={act} />
      )}
      {s.phase === "finished" && <Finale s={s} names={names} me={me} />}
      {blocked && s.phase !== "roll" && s.phase !== "move" && (
        <div className="tv-blocked">
          {names[blocked]} se ha desconectado.
          {room.host === me && (
            <button
              type="button"
              className="tv-small"
              onClick={() => act({ type: "skip-player", player: blocked })}
            >
              Saltar
            </button>
          )}
        </div>
      )}
      {help && <Help onClose={() => setHelp(false)} />}
    </div>
  );
}
