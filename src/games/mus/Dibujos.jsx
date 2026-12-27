// Parroquianos del bar (hacen las señas con la cara) y piedras del marcador.
import React from "react";

const INK = "#2b1a12";
const PEOPLE = [
  { skin: "#eebd90", hair: "#3b2a20", shirt: "#c4472f" },
  { skin: "#d99e6e", hair: "#1f1a1c", shirt: "#2f6f9f" },
  { skin: "#f4cba6", hair: "#d9d4c8", shirt: "#d9a021" },
  { skin: "#f0c49c", hair: "#b4501f", shirt: "#4c8a4f" },
];
function Mouth({ sign }) {
  if (sign === "reyes2" || sign === "reyes3")
    return (
      <g transform={sign === "reyes3" ? "translate(5 0) rotate(-8 32 45)" : ""}>
        <path d="M25 44q7 7 14 0l-1 4q-6 4-12 0z" fill="#c9443c" />
        <path d="M28 43h8v4h-8z" fill="#fff" />
        <path d="M32 43v4" />
      </g>
    );
  if (sign === "ases2" || sign === "ases3")
    return (
      <g>
        <path d="M24 42q8 5 16 0-2 7-8 7t-8-7z" fill="#7d1f1f" />
        <path
          d={
            sign === "ases2"
              ? "M29 46h6v6q-3 4-6 0z"
              : "M34 45l7 4q2 5-3 5l-6-6z"
          }
          fill="#f0787c"
        />
      </g>
    );
  if (sign === "medias")
    return <path d="M30 47q5 1 8-2 3-4 6-3" fill="none" strokeWidth="2.6" />;
  return <path d="M25 43q7 6 14 0" fill="none" strokeWidth="2.2" />;
}
export function Cara({ look, sign, className = "" }) {
  const { skin, hair, shirt } = PEOPLE[look % 4],
    closed = sign === "ciego",
    wink = sign === "juego31",
    up = sign === "duples" ? -6 : 0,
    shrug = sign === "punto30" ? -7 : 0;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M4 72q0-17 20-17h16q20 0 20 17z"
        fill={shirt}
        transform={`translate(0 ${shrug})`}
      />
      {look % 4 === 1 && (
        <>
          <circle cx="32" cy="8" r="7" fill={hair} />
          <path d="M13 34q-3-23 19-23t19 23l-2 12H15z" fill={hair} />
        </>
      )}
      {look % 4 === 3 && (
        <path
          d="M12 44q-8-4-4-11-5-6 1-11 0-8 8-9 4-7 13-5 9-4 14 4 8 0 9 9 6 5 1 11 4 8-4 12z"
          fill={hair}
        />
      )}
      <path d="M27 48h10v10q-5 4-10 0z" fill={skin} />
      <circle cx="15" cy="34" r="4" fill={skin} />
      <circle cx="49" cy="34" r="4" fill={skin} />
      <path d="M16 26q0-13 16-13t16 13v9q0 18-16 18T16 35z" fill={skin} />
      {look % 4 === 0 && (
        <>
          <path d="M15 32v-9h34v9l-3-6H18z" fill={hair} />
          <path
            d="M9 21q2-13 24-14 22 0 23 11-3 7-20 5-17-2-27-2z"
            fill="#26292e"
          />
          <path d="M33 7l2-4" strokeWidth="3" />
        </>
      )}
      {look % 4 === 1 && (
        <>
          <path
            d="M16 30q0-17 16-17t16 17q-11-3-14-12-5 10-18 12z"
            fill={hair}
          />
          <circle cx="15" cy="41" r="2.4" fill="#f4b223" />
          <circle cx="49" cy="41" r="2.4" fill="#f4b223" />
        </>
      )}
      {look % 4 === 2 && (
        <path d="M16 33q-1 21 16 21t16-21q-2 6-5 6H21q-4 0-5-6z" fill={hair} />
      )}
      {look % 4 === 3 && (
        <path
          d="M17 26q3-13 16-13 12 0 14 13-5-6-10-5-4-4-9 1-6-1-11 4z"
          fill={hair}
        />
      )}
      <g fill="none" strokeWidth="2.2" transform={`translate(0 ${up})`}>
        <path d="M21 28q3-3 7-1M36 27q4-2 7 1" />
      </g>
      {closed ? (
        <path d="M21 33q3 3 6 0M37 33q3 3 6 0" fill="none" strokeWidth="2.2" />
      ) : (
        <>
          <circle cx="25" cy="33" r="2" fill={INK} />
          {wink ? (
            <path d="M36 34q4-4 8 0" fill="none" strokeWidth="2.6" />
          ) : (
            <circle cx="40" cy="33" r="2" fill={INK} />
          )}
        </>
      )}
      {look % 4 === 2 && (
        <g fill="#ffffff55">
          <circle cx="25" cy="33" r="6" />
          <circle cx="40" cy="33" r="6" />
          <path d="M31 33h3" />
        </g>
      )}
      <path d="M32 33l-2 6h4" fill="none" />
      {look % 4 === 0 && !sign && (
        <path d="M22 43q5-5 10-2 5-3 10 2-5 1-10 0-5 1-10 0z" fill={hair} />
      )}
      {!(look % 4 === 0 && !sign) && <Mouth sign={sign} />}
    </svg>
  );
}
export function Ojo({ className }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <path
        d="M1 8q11-14 22 0-11 14-22 0z"
        fill="#fff"
        stroke={INK}
        strokeWidth="1.8"
      />
      <circle cx="12" cy="8" r="4" fill={INK} />
    </svg>
  );
}
// Ocho amarracos (de cinco) y hasta cuatro piedras sueltas.
export function Piedras({ n }) {
  const big = Math.floor(n / 5),
    small = n % 5;
  return (
    <svg
      viewBox="0 0 172 22"
      className="mus-piedras"
      role="img"
      aria-label={`${big} amarracos y ${small} piedras`}
    >
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx={10 + i * 16}
          cy="11"
          rx="7"
          ry="8"
          fill={i < big ? "#8f3b2a" : "#0002"}
          stroke={i < big ? INK : "#0005"}
          strokeWidth="1.5"
          transform={`rotate(${(i % 3) * 12 - 12} ${10 + i * 16} 11)`}
        />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <circle
          key={i}
          cx={140 + (i % 2) * 14 + (i > 1 ? 6 : 0)}
          cy={i > 1 ? 16.5 : 6}
          r="4.6"
          fill={i < small ? "#f1cf8b" : "none"}
          stroke={i < small ? INK : "none"}
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
export function Bodegon({ side }) {
  return side === "left" ? (
    <svg
      viewBox="0 0 170 420"
      className="mus-bodegon mus-izda"
      aria-hidden="true"
    >
      <circle
        cx="82"
        cy="92"
        r="58"
        fill="none"
        stroke="#3b1c0f55"
        strokeWidth="7"
      />
      <g stroke={INK} strokeWidth="2.5">
        <circle cx="96" cy="112" r="52" fill="#e9e2d0" />
        <circle cx="96" cy="112" r="40" fill="#f8f3e6" />
        <circle cx="96" cy="112" r="28" fill="#6b1622" />
        <path
          d="M80 100q8-12 24-10"
          fill="none"
          stroke="#e08a92"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
      <g stroke={INK} strokeWidth="2.5">
        <ellipse cx="78" cy="300" rx="64" ry="58" fill="#e8b34b" />
        <ellipse cx="78" cy="300" rx="48" ry="43" fill="#f5d58c" />
        {[
          [60, 282],
          [90, 276],
          [104, 304],
          [74, 312],
          [52, 312],
          [90, 328],
        ].map(([x, y], i) => (
          <g key={i} transform={`rotate(${i * 50} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="14" ry="11" fill="#7d8c2c" />
            <circle cx={x + 8} cy={y} r="4" fill="#c9443c" />
          </g>
        ))}
        <path d="M100 268l46-34" stroke="#e9d3a5" strokeWidth="4" />
      </g>
    </svg>
  ) : (
    <svg
      viewBox="0 0 170 420"
      className="mus-bodegon mus-dcha"
      aria-hidden="true"
    >
      <g stroke={INK} strokeWidth="2.5">
        <path d="M22 60l110-22 14 92-112 20z" fill="#fff" />
        <path d="M40 78l84-16M44 96l84-16M48 114l50-9" stroke="#8aa3c4" />
        <path d="M100 118l22-3" stroke="#c9443c" strokeWidth="5" />
        <path d="M118 30l26 78-9 3-26-78z" fill="#2f6f9f" />
        <path d="M144 108l-1 12-8-9z" fill="#f3d7a4" />
      </g>
      <g stroke={INK} strokeWidth="2" fill="#dca765">
        {[
          [52, 220, 20],
          [92, 236, -30],
          [64, 262, 70],
          [112, 280, 10],
          [46, 300, -50],
        ].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <path d="M-19 0q0-11 10-10 9 5 18 0 11-1 11 10t-11 10q-9-5-18 0-10 1-10-10z" />
            <path d="M-12-4v8M-3-3v7M6-3v7M13-4v8" stroke="#a0692f" />
          </g>
        ))}
      </g>
      <circle
        cx="98"
        cy="360"
        r="44"
        fill="none"
        stroke="#3b1c0f44"
        strokeWidth="6"
      />
    </svg>
  );
}
