import React, { useEffect, useRef, useState } from "react";
import {
  SQUARES,
  GROUPS,
  groupOf,
  mortgageOf,
  interestOf,
  rentOf,
  whyNot,
  groupBuilt,
  ownsGroup,
  deedsOf,
  worth,
} from "./board.js";
import {
  Awning,
  Emblem,
  Houses,
  Icon,
  Note,
  NOTES,
  Token,
  colorOf,
} from "./art.jsx";

export const eur = (n) => n.toLocaleString("es-ES") + " €";
let uid = 0;
export function Roof({ color, waves = 10 }) {
  const id = useRef("mp-r" + ++uid);
  return (
    <svg
      className="mp-roof"
      viewBox="-1 -1 202 42"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <Awning w={200} h={34} waves={waves} color={color} uid={id.current} />
    </svg>
  );
}
export function Title({ state, pos, on, onClick, small }) {
  const q = SQUARES[pos],
    d = state.deeds[pos],
    inner = (
      <>
        <Roof color={colorOf(q)} waves={6} />
        <b>{q.name}</b>
        {d.mortgaged ? (
          <i>Hipoteca</i>
        ) : d.level ? (
          <Houses level={d.level} size={14} />
        ) : small ? null : (
          <i className="mp-rent">
            {q.kind === "utility" ? "según dados" : eur(rentOf(state, pos))}
          </i>
        )}
      </>
    ),
    cls = "mp-title" + (on ? " mp-on" : "") + (d.mortgaged ? " mp-mort" : "");
  return onClick ? (
    <button
      type="button"
      className={cls}
      aria-pressed={on === undefined ? undefined : !!on}
      onClick={onClick}
    >
      {inner}
    </button>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
export function JailCard({ deck, on, onClick }) {
  return (
    <button
      type="button"
      className={"mp-title mp-key" + (on ? " mp-on" : "")}
      disabled={!onClick}
      aria-pressed={!!on}
      onClick={onClick}
    >
      <svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true">
        <path
          d="M4 12a7 7 0 1 1 13 3h20v6h-5v-3h-3v3h-5v-3h-7A7 7 0 0 1 4 12z"
          fill="#ffc93c"
          stroke="#14202b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="12" r="2.4" fill="#14202b" />
      </svg>
      <b>Salir de la cárcel</b>
    </button>
  );
}
export function Cash({ n }) {
  let rest = n;
  const list = NOTES.map((v) => {
    const c = Math.floor(rest / v);
    rest -= c * v;
    return [v, c];
  }).filter(([, c]) => c);
  return (
    <div className="mp-cash" aria-label={eur(n)}>
      {list.map(([v, c]) => (
        <span key={v} className="mp-wad">
          {Array.from({ length: Math.min(c, 3) }, (_, i) => (
            <span
              key={i}
              style={{ transform: `translate(${i * 3}px, ${-i * 3}px)` }}
            >
              <Note value={v} />
            </span>
          ))}
          {c > 1 && <em>×{c}</em>}
        </span>
      ))}
      {!n && <span className="mp-broke">Ni un euro</span>}
    </div>
  );
}
// Botón que pide un segundo toque antes de hacer algo sin vuelta atrás.
export function Sure({ children, ask, onSure, ...rest }) {
  const [armed, arm] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => arm(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      {...rest}
      className={"mp-btn mp-red" + (armed ? " mp-armed" : "")}
      onClick={() => (armed ? (arm(false), onSure()) : arm(true))}
    >
      {armed ? ask : children}
    </button>
  );
}
export function Sheet({ title, onClose, wide, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const all = [...ref.current.querySelectorAll("button:not(:disabled)")];
      if (!all.length) return;
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (
        document.activeElement === edge ||
        document.activeElement === ref.current
      ) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0]).focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, []);
  return (
    <div
      className="mp-veil"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={"mp-sheet" + (wide ? " mp-wide" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex="-1"
        ref={ref}
      >
        <header>
          <h2>{title}</h2>
          <button
            type="button"
            className="mp-x"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <Icon name="cerrar" />
          </button>
        </header>
        <div className="mp-sheet-body">{children}</div>
      </div>
    </div>
  );
}
// Título de propiedad completo, con sus obras si es tuyo.
export function Deed({ state, pos, me, act, busy, onPick, bare }) {
  const q = SQUARES[pos],
    d = state.deeds[pos],
    owner = state.players.find((p) => p.id === d.owner),
    own = owner?.id === me,
    myTurn = state.players[state.turn].id === me,
    calm = state.phase === "roll" || state.phase === "main",
    group = groupOf(pos),
    live = !["settings", "finished"].includes(state.phase);
  const rows =
    q.kind === "street"
      ? [
          ["Solar", q.rent[0]],
          ["Grupo completo", q.rent[0] * 2],
          ...[1, 2, 3, 4].map((n) => [n, q.rent[n]]),
          [5, q.rent[5]],
        ]
      : q.kind === "station"
        ? [25, 50, 100, 200].map((n, i) => [
            i ? `Con ${i + 1} estaciones` : "Una estación",
            n,
          ])
        : [
            ["Un servicio", "4 × dados"],
            ["Los dos servicios", "10 × dados"],
          ];
  const owned = owner
      ? group.filter((x) => state.deeds[x].owner === owner.id).length
      : 0,
    current =
      !owner || d.mortgaged
        ? -1
        : q.kind === "street"
          ? d.level
            ? d.level + 1
            : ownsGroup(state, owner.id, pos)
              ? 1
              : 0
          : owned - 1;
  const cannot = (what) =>
    whyNot(state, me, what, pos) ||
    (what === "build" && !myTurn
      ? "Se edifica en tu turno."
      : (what === "build" || what === "unmortgage") && !calm
        ? "Espera a que se resuelva la mesa."
        : "");
  const button = (what, text, cls = "") => (
    <button
      type="button"
      className={"mp-btn " + cls}
      disabled={busy || !!cannot(what)}
      onClick={() => act({ type: what, pos })}
    >
      {text}
    </button>
  );
  const why = q.kind === "street" && !d.mortgaged && cannot("build");
  return (
    <div className={"mp-deed" + (bare ? " mp-bare" : "")}>
      <div className="mp-deed-top">
        <Roof color={colorOf(q)} waves={12} />
        {GROUPS[q.group] && (
          <span className="mp-city">
            <Emblem group={q.group} size={18} color="#14202b" />{" "}
            {GROUPS[q.group].name}
          </span>
        )}
        <h3>{q.name}</h3>
      </div>
      <table>
        <tbody>
          {rows.map(([k, n], i) => (
            <tr key={i} className={i === current ? "mp-now" : ""}>
              <th scope="row">
                {typeof k === "number" ? <Houses level={k} size={17} /> : k}
              </th>
              <td>{typeof n === "number" ? eur(n) : n}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mp-small">
        Hipoteca {eur(mortgageOf(pos))}
        {q.kind === "street" && (
          <>, cada edificio {eur(GROUPS[q.group].house)}</>
        )}
      </p>
      {!bare && (
        <>
          <p className="mp-ownerline">
            {owner ? (
              <>
                <Token token={owner.token} size={30} />{" "}
                {own ? "Es tuya" : `Es de ${owner.name}`}
                {d.mortgaged && ", hipotecada: no cobra"}
              </>
            ) : (
              <>Libre por {eur(q.price)}</>
            )}
          </p>
          {own && live && (
            <>
              <div className="mp-works">
                {q.kind === "street" &&
                  button(
                    "build",
                    d.level === 4
                      ? `Hotel −${houseOf(q)} €`
                      : `Casa −${houseOf(q)} €`,
                    "mp-green",
                  )}
                {d.level > 0 && button("sell", `Vender +${houseOf(q) / 2} €`)}
                {d.mortgaged
                  ? button(
                      "unmortgage",
                      `Deshipotecar −${mortgageOf(pos) + interestOf(pos)} €`,
                      "mp-green",
                    )
                  : !groupBuilt(state, pos) &&
                    button("mortgage", `Hipotecar +${mortgageOf(pos)} €`)}
                {groupBuilt(state, pos) && (
                  <Sure
                    ask="¿Todo el grupo?"
                    disabled={busy}
                    onSure={() => act({ type: "sell-group", pos })}
                  >
                    Vender el grupo
                  </Sure>
                )}
              </div>
              {why && <p className="mp-why">{why}</p>}
            </>
          )}
          <div className="mp-sib">
            {group.map((x) => (
              <Title
                key={x}
                state={state}
                pos={x}
                small
                on={x === pos}
                onClick={() => onPick(x)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
const houseOf = (q) => GROUPS[q.group].house;
export function Titles({ state, id, onPick }) {
  const own = deedsOf(state, id),
    p = state.players.find((x) => x.id === id),
    groups = [...new Set(own.map((x) => SQUARES[x].group))];
  if (!own.length && !p.cards.length)
    return (
      <p className="mp-empty">
        Aún no hay títulos. Las calles libres se compran al caer en ellas.
      </p>
    );
  return (
    <div className="mp-titles">
      {groups.map((g) => {
        const all = groupOf(own.find((x) => SQUARES[x].group === g)),
          full = all.every((x) => state.deeds[x].owner === id);
        return (
          <div key={g} className={"mp-set" + (full ? " mp-full" : "")}>
            <h4>
              {GROUPS[g]?.name ||
                (g === "station" ? "Estaciones" : "Servicios")}{" "}
              <span>
                {full
                  ? "completo"
                  : `${all.filter((x) => state.deeds[x].owner === id).length} de ${all.length}`}
              </span>
            </h4>
            <div>
              {all
                .filter((x) => state.deeds[x].owner === id)
                .map((x) => (
                  <Title
                    key={x}
                    state={state}
                    pos={x}
                    onClick={() => onPick(x)}
                  />
                ))}
            </div>
          </div>
        );
      })}
      {p.cards.map((d) => (
        <JailCard key={d} deck={d} />
      ))}
    </div>
  );
}
export function Ranking({ state, me }) {
  const quick = state.options.mode === "quick",
    list = [...state.players].sort((a, b) =>
      a.out && b.out
        ? b.out - a.out
        : a.out
          ? 1
          : b.out
            ? -1
            : worth(state, b) - worth(state, a),
    ),
    top = Math.max(1, ...list.map((p) => (p.out ? 0 : worth(state, p))));
  return (
    <div className="mp-podium">
      {list.map((p, i) => {
        const v = p.out ? 0 : worth(state, p),
          win = state.winners.includes(p.id);
        return (
          <div key={p.id} className={win ? "mp-win" : ""}>
            <Token token={p.token} size={win ? 62 : 44} />
            <div
              className="mp-tower"
              style={{
                height: 34 + (v / top) * 130,
                animationDelay: i * 0.12 + "s",
              }}
            />
            <strong>{p.id === me ? "Tú" : p.name}</strong>
            <span>{p.out ? "en la ruina" : eur(v)}</span>
          </div>
        );
      })}
      {quick && (
        <p className="mp-small">
          Cuenta el dinero, los títulos (los hipotecados, a la mitad) y los
          edificios a su precio.
        </p>
      )}
    </div>
  );
}
