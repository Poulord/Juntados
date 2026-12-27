import React, { memo, useRef } from "react";
import { SQUARES, GROUPS, JAIL } from "./board.js";
import { TokenShape, Awning, EMBLEMS, House, TOKEN_COLORS } from "./art.jsx";

const C = 131,
  W = 82,
  FAR = 1000 - C;
// Se recorre como se lee: Salida arriba a la izquierda y en el sentido del reloj.
export function box(i) {
  const n = i % 10,
    along = n ? C + (n - 1) * W : 0;
  if (i < 10)
    return { x: along, y: 0, w: n ? W : C, h: C, side: n ? "top" : "corner" };
  if (i < 20)
    return {
      x: FAR,
      y: along,
      w: C,
      h: n ? W : C,
      side: n ? "right" : "corner",
    };
  if (i < 30)
    return {
      x: n ? 1000 - along - W : FAR,
      y: FAR,
      w: n ? W : C,
      h: C,
      side: n ? "bottom" : "corner",
    };
  return {
    x: 0,
    y: n ? 1000 - along - W : FAR,
    w: C,
    h: n ? W : C,
    side: n ? "left" : "corner",
  };
}
export const center = (i) => {
  const b = box(i);
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
};
const lines = (name) => {
  const i = name.lastIndexOf(" ");
  return i < 0 || name.length < 9
    ? [name]
    : [name.slice(0, i), name.slice(i + 1)];
};
const INK = "#14202b";
const PICTURES = {
  station: (
    <>
      <path d="M-17 11V-5h12v-9H7v9h9v16z" fill="#5cc8ff" />
      <path d="M-1-10h5v6h-5zM-13-15h5v10h-5z" fill="#fff" />
      <circle cx="-9" cy="12" r="5" fill="#fff" />
      <circle cx="9" cy="12" r="5" fill="#fff" />
    </>
  ),
  luz: (
    <>
      <path
        d="M0-17a11 11 0 0 1 6 20v5h-12V3A11 11 0 0 1 0-17z"
        fill="#ffc93c"
      />
      <path d="M-6 12H6M-3 17h6" />
    </>
  ),
  agua: (
    <>
      <path d="M-17-6h12v-6h10v6q10 0 10 11H6q0-3-4-3h-19z" fill="#c4ced8" />
      <path d="M-7-16h14" strokeWidth="4" />
      <path d="M10 9q6 9 0 9t0-9z" fill="#5cc8ff" />
    </>
  ),
  suerte: (
    <>
      <path
        d="M-14 15h8V6q-9-13 6-13T6 6v9h8V7q8-24-14-24T-14 7z"
        fill="#ff8f6b"
      />
      <path d="M-13-3h.1M-8-10h.1M8-10h.1M13-3h.1" strokeWidth="4" />
    </>
  ),
  junta: (
    <>
      <path d="M-12-17h24v34h-24z" fill="#8fdc7a" />
      <path d="M-6-11H6M-6-7H6" />
      <circle cx="-5" cy="1" r="2.6" fill="#fff" />
      <circle cx="5" cy="1" r="2.6" fill="#fff" />
      <circle cx="-5" cy="10" r="2.6" fill="#fff" />
      <circle cx="5" cy="10" r="2.6" fill="#ff5a4a" />
    </>
  ),
  tax: (
    <>
      <path d="M-12-17h24v32l-6-4-6 4-6-4-6 4z" fill="#ffb0cf" />
      <path d="M-6-9H6M-6-3H6M-6 3h7" />
    </>
  ),
};
const Corner = ({ i, pot }) => {
  const t = (y, text, size = 17) => (
    <text x="65" y={y} fontSize={size} textAnchor="middle" className="mp-t-big">
      {text}
    </text>
  );
  if (i === 0)
    return (
      <>
        <rect width={C} height={C} fill="#ff5a4a" />
        <path
          d="M20 44h48V24l44 34-44 34V72H20z"
          fill="#fff"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <g className="mp-label" fill="#fff">
          {t(116, "Salida +200", 17)}
        </g>
      </>
    );
  if (i === JAIL)
    return (
      <>
        <rect width={C} height={C} fill="#c4ced8" />
        <path d="M0 0h96v88H0z" fill="#5d6b7a" stroke={INK} strokeWidth="2.5" />
        <path
          d="M12 0v88M32 0v88M52 0v88M72 0v88"
          stroke={INK}
          strokeWidth="6"
        />
        <path d="M0 9h96v8H0z" fill={INK} />
        <g className="mp-label" fill={INK}>
          {t(109, "Cárcel", 18)}
          <text
            x="65"
            y="125"
            fontSize="12"
            textAnchor="middle"
            className="mp-t"
          >
            o solo de visita
          </text>
        </g>
      </>
    );
  if (i === 20)
    return (
      <>
        <rect width={C} height={C} fill="#5cc8ff" />
        <path
          d="M18 84V66l14-3 10-21h42l14 21 16 4v17z"
          fill="#ffc93c"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M48 48h12v14H42zM66 48h14l9 14H66z"
          fill="#fff"
          stroke={INK}
          strokeWidth="2"
        />
        <circle
          cx="39"
          cy="85"
          r="10"
          fill="#fff"
          stroke={INK}
          strokeWidth="5"
        />
        <circle
          cx="93"
          cy="85"
          r="10"
          fill="#fff"
          stroke={INK}
          strokeWidth="5"
        />
        <g className="mp-label" fill={INK}>
          {t(26, "Parking")}
          {pot === null ? null : t(118, `Bote ${pot} €`)}
        </g>
      </>
    );
  return (
    <>
      <rect width={C} height={C} fill="#2456b8" />
      <path
        d="M34 78V60q0-28 31-28t31 28v18z"
        fill="#ff5a4a"
        stroke={INK}
        strokeWidth="3"
      />
      <path d="M26 78h78v14H26z" fill="#fff" stroke={INK} strokeWidth="3" />
      <path
        d="M65 12v12M24 26l9 10M106 26l-9 10"
        stroke="#ffc93c"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <g className="mp-label" fill="#fff">
        {t(116, "¡A la cárcel!", 16)}
      </g>
    </>
  );
};
const Tile = memo(function Tile({
  i,
  owner,
  level,
  mortgaged,
  pot,
  hot,
  far,
  onPick,
}) {
  const q = SQUARES[i],
    b = box(i),
    vertical = b.side === "top" || b.side === "bottom",
    toldo = 34,
    name = vertical || q.kind === "street" ? lines(q.name) : [q.name];
  // Zona de papel que deja libre el toldo, que siempre cae hacia la plaza.
  const free = {
    top: { x: 0, y: 0, w: W, h: C - toldo },
    bottom: { x: 0, y: toldo, w: W, h: C - toldo },
    right: { x: toldo, y: 0, w: C - toldo, h: W },
    left: { x: 0, y: 0, w: C - toldo, h: W },
  }[b.side];
  let body;
  if (b.side === "corner") body = <Corner i={i} pot={pot} />;
  else {
    const street = q.kind === "street",
      f = street ? free : { x: 0, y: 0, w: b.w, h: b.h },
      cx = f.x + f.w / 2,
      size = vertical ? 13.5 : 14.5,
      showPrice = q.price && !owner,
      textTop = street ? f.y + (vertical ? 34 : 32) : vertical ? 72 : 50,
      pic = q.icon || q.deck || q.kind;
    body = (
      <>
        <rect
          width={b.w}
          height={b.h}
          fill={
            owner
              ? "#fff"
              : q.kind === "card"
                ? "#e4f3ff"
                : q.kind === "tax"
                  ? "#fff0f5"
                  : "#fff"
          }
        />
        {street && (
          <g
            transform={
              {
                top: `translate(${W} ${C}) rotate(180)`,
                bottom: "",
                right: `translate(0 ${W}) rotate(-90)`,
                left: `translate(${C} 0) rotate(90)`,
              }[b.side]
            }
          >
            <Awning
              w={W}
              h={toldo}
              color={GROUPS[q.group].color}
              uid={"mp-aw" + i}
            />
          </g>
        )}
        {street && !level && (
          <g
            transform={`translate(${{ top: "32 104", bottom: "32 5", right: "5 32", left: "108 32" }[b.side]}) scale(.76)`}
          >
            <path
              d={EMBLEMS[q.group]}
              fill="#fff"
              stroke={INK}
              strokeWidth="3.4"
              paintOrder="stroke"
              strokeLinejoin="round"
            />
          </g>
        )}
        {!street && (
          <g
            transform={
              vertical
                ? `translate(${W / 2} 32) scale(1.1)`
                : `translate(${C / 2} 21) scale(.85)`
            }
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {PICTURES[pic]}
          </g>
        )}
        {q.kind !== "card" && (
          <g className="mp-label" fill={INK}>
            {name.map((l, k) => (
              <text
                key={l}
                x={cx}
                y={
                  textTop +
                  k * (size + 1) -
                  (vertical || !street ? 0 : (name.length - 1) * 7)
                }
                fontSize={size}
                textAnchor="middle"
                className="mp-t"
              >
                {l}
              </text>
            ))}
            {(showPrice || q.amount) && (
              <text
                x={cx}
                y={
                  b.side === "bottom" || (!street && vertical)
                    ? 122
                    : vertical
                      ? f.h - 12
                      : 73
                }
                fontSize="13"
                textAnchor="middle"
                className="mp-t-price"
              >
                {q.amount ? "−" + q.amount : q.price} €
              </text>
            )}
          </g>
        )}
        {q.kind === "card" && (
          <g className="mp-label" fill={INK}>
            {(q.deck === "suerte"
              ? ["Golpe de", "suerte"]
              : ["Junta de", "vecinos"]
            ).map((l, k) => (
              <text
                key={l}
                x={b.w / 2}
                y={(vertical ? 80 : 53) + k * 15}
                fontSize="14"
                textAnchor="middle"
                className="mp-t"
              >
                {l}
              </text>
            ))}
          </g>
        )}
        {mortgaged && (
          <g>
            <rect width={b.w} height={b.h} fill="url(#mp-hatch)" />
            <g
              transform={`translate(${cx} ${vertical ? f.y + 78 : 62}) rotate(-9)`}
            >
              <rect x="-37" y="-11" width="74" height="21" fill={INK} />
              <text
                y="5"
                fontSize="12.5"
                fill="#fff"
                textAnchor="middle"
                className="mp-t"
              >
                Hipoteca
              </text>
            </g>
          </g>
        )}
        {owner && (
          <g>
            <path
              d={
                {
                  top: `M0 0h${W}v9H0z`,
                  bottom: `M0 ${C - 9}h${W}v9H0z`,
                  right: `M${C - 9} 0h9v${W}h-9z`,
                  left: `M0 0h9v${W}H0z`,
                }[b.side]
              }
              fill={TOKEN_COLORS[owner]}
              stroke={INK}
              strokeWidth="2"
            />
            {!mortgaged && (
              <g
                className="mp-owner"
                transform={`translate(${{ top: `${W / 2} ${street ? 80 : 112}`, bottom: `${W / 2} 108`, right: `${street ? 78 : C / 2} 64`, left: `${street ? 50 : C / 2} 64` }[b.side]})`}
              >
                <TokenShape token={owner} size={far ? 46 : 28} />
              </g>
            )}
          </g>
        )}
        {level > 0 &&
          Array.from({ length: level === 5 ? 1 : level }, (_, k) => {
            const n = level === 5 ? 1 : level,
              s = level === 5 ? 29 : 19,
              o = (W - n * s) / 2 + k * s;
            const [x, y] = {
              top: [o, C - toldo + (toldo - s) / 2 + 1],
              bottom: [o, (toldo - s) / 2 - 1],
              right: [(toldo - s) / 2, o],
              left: [C - toldo + (toldo - s) / 2, o],
            }[b.side];
            return (
              <g key={k + "-" + n} transform={`translate(${x} ${y})`}>
                <g className="mp-rise">
                  <House hotel={level === 5} size={s} />
                </g>
              </g>
            );
          })}
      </>
    );
  }
  const what =
    q.name +
    (q.price ? `, ${q.price} euros` : "") +
    (mortgaged ? ", hipotecada" : "") +
    (level ? (level === 5 ? ", hotel" : `, ${level} casas`) : "");
  return (
    <g
      className={"mp-tile" + (hot ? " mp-hot" : "")}
      transform={`translate(${b.x} ${b.y})`}
      onClick={() => onPick(i)}
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))
      }
      role="button"
      tabIndex="0"
      aria-label={what}
    >
      {body}
      <rect
        className="mp-edge"
        x="1"
        y="1"
        width={b.w - 2}
        height={b.h - 2}
        fill="none"
        stroke={INK}
        strokeWidth="2.6"
      />
    </g>
  );
});
const City = memo(() => (
  <g>
    <rect x={C} y={C} width="738" height="738" fill="#ffcb3d" />
    <circle cx="700" cy="330" r="92" fill="#ff7a59" />
    <path
      d="M131 560q90-120 210-60 90-130 230-30 120-110 298 20v379H131z"
      fill="#2aa58f"
    />
    <path d="M131 650q170-90 330-20t408-30v269H131z" fill="#17776b" />
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path
        d="M150 869V700h66v169zM216 869V650l45-34 45 34v219z"
        fill="#ff8f6b"
      />
      <path d="M306 869V724h80v145z" fill="#fff" />
      <path d="M606 869V712h74v157z" fill="#ffb0cf" />
      <path
        d="M680 869V640h58v229zM738 869V694l52-30 52 30v175z"
        fill="#5cc8ff"
      />
    </g>
    <g fill={INK}>
      {[
        [164, 722],
        [190, 722],
        [164, 758],
        [190, 758],
        [164, 794],
        [190, 794],
        [234, 676],
        [272, 676],
        [234, 716],
        [272, 716],
        [234, 756],
        [272, 756],
        [324, 746],
        [354, 746],
        [324, 786],
        [354, 786],
        [622, 736],
        [650, 736],
        [622, 776],
        [650, 776],
        [694, 664],
        [714, 664],
        [694, 700],
        [714, 700],
        [694, 736],
        [714, 736],
        [694, 772],
        [714, 772],
        [758, 712],
        [806, 712],
        [758, 752],
        [806, 752],
        [758, 792],
        [806, 792],
      ].map(([x, y]) => (
        <rect key={x + "." + y} x={x} y={y} width="13" height="19" />
      ))}
    </g>
    <path
      d="M131 826q200-26 369-8t369-4v55H131z"
      fill="#8fdc7a"
      stroke={INK}
      strokeWidth="3"
    />
    <g stroke={INK} strokeWidth="3">
      <path d="M430 830v-46M570 834v-40" strokeWidth="7" />
      <path
        d="M430 800q-30-8-22-34t22-34q16 10 22 34t-22 34zM570 806q-24-6-18-28t18-28q12 8 18 28t-18 28z"
        fill="#3ecf7a"
      />
    </g>
    <path d="M190 250q8-26 34-18 16-26 42-6 30-4 28 24z" fill="#fff" />
    <path d="M520 214q6-20 26-14 12-20 32-4 24-4 22 18z" fill="#fff" />
    <rect
      x={C}
      y={C}
      width="738"
      height="738"
      fill="none"
      stroke={INK}
      strokeWidth="4"
    />
  </g>
));
export default function Board({
  state,
  positions,
  hot,
  far,
  zoom,
  cam,
  onPick,
  onPan,
  children,
}) {
  const drag = useRef(null);
  const by = (id) => state.players.find((p) => p.id === id);
  const here = {};
  for (const p of state.players)
    if (!p.out) (here[positions[p.id] ?? p.pos] ||= []).push(p);
  const f = zoom ? 2.5 : 1,
    lim = (v) => Math.min(0, Math.max(1 - f, 0.5 - (v / 1000) * f)) * 100,
    move = zoom
      ? `translate(${lim(cam.x)}%, ${lim(cam.y)}%) scale(${f})`
      : "none";
  return (
    <div
      className={
        "mp-board" + (far && !zoom ? " mp-far" : "") + (zoom ? " mp-near" : "")
      }
      onPointerDown={(e) =>
        zoom &&
        (drag.current = {
          x: e.clientX,
          y: e.clientY,
          cam,
          w: e.currentTarget.clientWidth,
          moved: false,
        })
      }
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const k = 1000 / (d.w * f),
          x = d.cam.x - (e.clientX - d.x) * k,
          y = d.cam.y - (e.clientY - d.y) * k;
        if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 8)
          d.moved = true;
        const m = 500 / f;
        if (d.moved)
          onPan({
            x: Math.min(1000 - m, Math.max(m, x)),
            y: Math.min(1000 - m, Math.max(m, y)),
          });
      }}
      onPointerUp={() => setTimeout(() => (drag.current = null))}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <svg
        viewBox="0 0 1000 1000"
        className="mp-map"
        style={{ transform: move }}
      >
        <defs>
          <pattern
            id="mp-hatch"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="12" height="12" fill="#c4ced8" opacity=".55" />
            <rect width="4" height="12" fill="#14202b" opacity=".45" />
          </pattern>
        </defs>
        <City />
        {SQUARES.map((q) => {
          const d = state.deeds[q.id];
          return (
            <Tile
              key={q.id}
              i={q.id}
              owner={d?.owner ? by(d.owner)?.token : null}
              level={d?.level || 0}
              mortgaged={!!d?.mortgaged}
              pot={state.options.parking && q.id === 20 ? state.pot : null}
              hot={hot === q.id}
              far={far && !zoom}
              onPick={(i) => !drag.current?.moved && onPick(i)}
            />
          );
        })}
        {state.players.map((p) => {
          if (p.out) return null;
          const at = positions[p.id] ?? p.pos,
            all = here[at],
            k = all.indexOf(p),
            c = center(at),
            n = all.length,
            inside = at === JAIL && p.jail,
            gap = n > 1 ? 24 : 0,
            cols = n > 3 ? 3 : n,
            x = c.x + (inside ? -18 : 0) + ((k % 3) - (cols - 1) / 2) * gap,
            y =
              c.y +
              (inside ? -16 : at === JAIL ? 26 : 0) +
              (n > 3 ? (Math.floor(k / 3) - 0.5) * 30 : 0);
          return (
            <g
              key={p.id}
              className="mp-piece"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              <g
                className={
                  "mp-hop" +
                  (positions[p.id] === undefined ? "" : " mp-hopping")
                }
                key={at}
              >
                <TokenShape token={p.token} size={far && !zoom ? 74 : 54} />
              </g>
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}
