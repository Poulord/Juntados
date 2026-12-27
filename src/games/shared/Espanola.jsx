// Baraja española propia, dibujada en SVG. La pinta va en el marco, como en las
// de verdad: oros sin cortes, copas uno, espadas dos y bastos tres.
import React from "react";

const INK = "#2b1a12",
  SKIN = "#f3c79c",
  GOLD = "#f4b223",
  CREAM = "#fffaf0";
export const PALOS = {
  oros: { name: "oros", color: "#b86a00", main: "#d9541e", second: "#f4b223" },
  copas: {
    name: "copas",
    color: "#c9252d",
    main: "#c9252d",
    second: "#2c6fb5",
  },
  espadas: {
    name: "espadas",
    color: "#1f5fa8",
    main: "#2468b0",
    second: "#f4b223",
  },
  bastos: {
    name: "bastos",
    color: "#1e7a3c",
    main: "#23884a",
    second: "#c9252d",
  },
};
const FIGURES = { 1: "as", 10: "sota", 11: "caballo", 12: "rey" };
export const splitCard = (id) => {
  const [suit, rank] = id.split("-");
  return { suit, rank: Number(rank) };
};
export const cardName = (id) => {
  const { suit, rank } = splitCard(id);
  return `${FIGURES[rank] || rank} de ${suit}`;
};

export function Pip({ suit, x = 0, y = 0, size = 40, turn = 0 }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 40})`}
      stroke={INK}
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {suit === "oros" && (
        <>
          <circle r="18.5" fill={GOLD} />
          <circle r="13.5" fill="#ffd45e" strokeDasharray="2.4 2.4" />
          {[0, 45, 90, 135].map((a) => (
            <ellipse
              key={a}
              rx="10"
              ry="2.9"
              fill="#d9541e"
              stroke="none"
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="4.6" fill={GOLD} />
        </>
      )}
      {suit === "copas" && (
        <>
          <path d="M-3 4h6l1.5 9h-9z" fill={GOLD} />
          <path d="M-11 19q1-7 11-7t11 7z" fill="#c9252d" />
          <path d="M-15-14h30c0 13-5 20-15 20s-15-7-15-20z" fill="#dd3a34" />
          <path d="M-13.6-6h27.2l-1.6 4.6h-24z" fill={GOLD} />
          <ellipse cy="-14.5" rx="15" ry="4.2" fill="#8d1720" />
        </>
      )}
      {suit === "espadas" && (
        <>
          <path d="M0-20l4.6 7V8h-9.2v-21z" fill="#5fa3dd" />
          <path d="M0-20V8h4.6v-21z" fill="#2468b0" stroke="none" />
          <path d="M-11 6.500q0 4 3 4h16q3 0 3-4l-3 1.500h-16z" fill={GOLD} />
          <path d="M-2.2 10.500h4.400V16h-4.400z" fill="#c9252d" />
          <circle cy="17.5" r="2.6" fill={GOLD} />
        </>
      )}
      {suit === "bastos" && (
        <>
          <path d="M-6-3l-7-5 3-4.5 7 5zM5 5l7-5 3 4.5-8 5z" fill="#a9713b" />
          <path
            d="M-3 19C-4 8-7 2-7.5-6-8-12-8-16-7-17H7c1 1 1.5 5 .5 11C6.5 1 4 8 3 19z"
            fill="#2f9a50"
          />
          <path
            d="M-2-9q3 1 2 5M2-1q-2 3-1 6M-3 2q1 2 1 4"
            fill="none"
            stroke="#135a2b"
          />
          <ellipse cy="-17" rx="7" ry="2.8" fill="#d9a066" />
          <path d="M-3.6 14h7.2L3 20h-6z" fill="#c9252d" />
        </>
      )}
    </g>
  );
}

const LAYOUT = {
  1: [[50, 79, 62]],
  2: [
    [50, 46, 42],
    [50, 110, 42],
  ],
  3: [
    [50, 40, 34],
    [50, 78, 34],
    [50, 116, 34],
  ],
  4: [
    [33, 50, 32],
    [67, 50, 32],
    [33, 108, 32],
    [67, 108, 32],
  ],
  5: [
    [32, 48, 30],
    [68, 48, 30],
    [50, 79, 30],
    [32, 110, 30],
    [68, 110, 30],
  ],
  6: [
    [33, 46, 29],
    [67, 46, 29],
    [33, 79, 29],
    [67, 79, 29],
    [33, 112, 29],
    [67, 112, 29],
  ],
  7: [
    [31, 50, 25],
    [69, 50, 25],
    [50, 36, 25],
    [31, 82, 25],
    [69, 82, 25],
    [31, 114, 25],
    [69, 114, 25],
  ],
};

// Espadas y bastos son estrechos: crecen lo que deja el hueco.
const TALL = { 1: 1.6, 2: 1.35, 3: 1.05, 4: 1.35, 5: 1.05, 6: 1.1, 7: 1.15 };

function Face({ x, y, beard, hair }) {
  return (
    <g>
      <path d={`M${x - 12} ${y - 3}q0 15 3 19h18q3-4 3-19z`} fill={hair} />
      <path d={`M${x - 9} ${y - 6}h18v8q0 11-9 11t-9-11z`} fill={SKIN} />
      {beard && (
        <path
          d={`M${x - 9.5} ${y + 1}q0 21 9.5 21t9.5-21l-4 4q-5.5-3-11 0z`}
          fill={hair}
        />
      )}
      <path
        d={`M${x - 6} ${y - 2.5}h4M${x + 2} ${y - 2.5}h4M${x} ${y}v3.5`}
        fill="none"
        strokeWidth="1.3"
      />
      <circle cx={x - 4} cy={y + 0.5} r="1.1" fill={INK} stroke="none" />
      <circle cx={x + 4} cy={y + 0.5} r="1.1" fill={INK} stroke="none" />
      <path
        d={`M${x - 3} ${y + 7}q3 2 6 0`}
        fill="none"
        stroke="#b2332b"
        strokeWidth="1.6"
      />
    </g>
  );
}
function King({ suit, main, second }) {
  return (
    <>
      <path d="M24 139l7-62q13-13 27 0l8 62z" fill={main} />
      <path d="M39 72h12l3 67H36z" fill={CREAM} />
      <path
        d="M42 88l3 4 3-4M41 104l4 4 4-4M41 120l4 4 4-4"
        fill="none"
        strokeWidth="1.8"
      />
      <path d="M25 130l40 0 1 9H24z" fill={second} />
      <path d="M57 78l19 6-3 11-17-2z" fill={second} />
      <circle cx="76" cy="88" r="5" fill={SKIN} />
      <path d="M29 82q0-13 16-13t16 13q-16 7-32 0z" fill={CREAM} />
      <path
        d="M35 78v3M41 80v3M48 80v3M55 78v3"
        fill="none"
        strokeWidth="1.8"
      />
      <Face
        x={45}
        y={50}
        beard
        hair={second === "#c9252d" ? "#7b4a24" : "#5b3a24"}
      />
      <path d="M33 45l-3-19 8 7 7-12 7 12 8-7-3 19q-12 4-24 0z" fill={GOLD} />
      <circle cx="45" cy="38" r="2.6" fill="#c9252d" />
      <Pip suit={suit} x={74} y={62} size={33} />
    </>
  );
}
function Page({ suit, main, second }) {
  return (
    <>
      <path d="M33 106h10v26h-9z" fill={second} />
      <path d="M46 106h10l-1 26h-9z" fill={CREAM} />
      <path d="M34 131h9v7H27q0-5 7-7zM46 131h9q7 2 7 7H46z" fill="#6b3a1c" />
      <path d="M26 112l7-38q12-9 24 0l7 38-7-3-6 4-6-4-6 4-6-4z" fill={main} />
      <path d="M30 92h30l1 6H29z" fill={GOLD} />
      <path d="M42 70h6l2 22h-10z" fill={second} />
      <path d="M33 76l-9 16 6 13 6-3-3-10 5-9z" fill={second} />
      <path d="M55 74l18 12-4 9-16-7z" fill={second} />
      <circle cx="73" cy="90" r="4.6" fill={SKIN} />
      <Face x={45} y={52} hair="#8a4b1e" />
      <path d="M29 45q2-15 17-15t17 9q0 6-7 6z" fill={main} />
      <path d="M57 34q6-15 17-12-1 12-14 15z" fill={CREAM} />
      <path d="M31 45q14-4 27 0" fill="none" strokeWidth="2.6" />
      <Pip suit={suit} x={73} y={66} size={36} />
    </>
  );
}
function Rider({ suit, main, second }) {
  const coat = suit === "oros" || suit === "bastos" ? "#f1e3cd" : "#a8683a";
  return (
    <>
      <path d="M73 96q14 2 11 26-7-3-8-14z" fill="#4a2c18" />
      <path
        d="M30 112l-7 11 4 15h7l-2-14 9-7zM60 112l2 14-3 12h8l4-14v-14z"
        fill={coat}
      />
      <path
        d="M24 106q-1-12 2-20l-8 4q-6-1-6-6l11-15q3-4 9-3l12 16q14 6 26 5 9 3 8 16-1 14-14 14H40q-13 0-16-11z"
        fill={coat}
      />
      <path
        d="M26 66l-1-7 5 5zM31 66q10 4 14 18l-6 2q-2-12-8-20z"
        fill="#4a2c18"
      />
      <circle cx="22" cy="76" r="1.5" fill={INK} stroke="none" />
      <path d="M12 85l13-6 3 14" fill="none" stroke="#c9252d" strokeWidth="2" />
      <path d="M38 91h27l3 22q-15 6-30 0z" fill={second} />
      <path d="M39 109q14 5 29 0" fill="none" stroke={GOLD} strokeWidth="2.6" />
      <path d="M46 90l-4 27 9 1 7-26z" fill={main} />
      <path d="M41 116h11v5H38q0-4 3-5z" fill="#6b3a1c" />
      <path d="M41 92l3-24q9-7 17 0l2 24z" fill={main} />
      <path d="M42 86h21v5H41z" fill={GOLD} />
      <path d="M46 71l-14 14 3 5 14-8z" fill={second} />
      <path d="M58 70l14 6-2 8-13-3z" fill={second} />
      <circle cx="73" cy="79" r="4.2" fill={SKIN} />
      <Face x={52} y={51} hair="#5b3a24" />
      <path
        d="M36 44q2-4 7-4 0-10 10-10t10 10q5 0 6 4-16 5-33 0z"
        fill={second}
      />
      <path d="M43 40q10 3 20 0" fill="none" stroke={GOLD} strokeWidth="2.6" />
      <Pip suit={suit} x={76} y={58} size={29} />
    </>
  );
}
const FIGURE = { 10: Page, 11: Rider, 12: King };
const BREAKS = {
  oros: [],
  copas: [50],
  espadas: [40, 60],
  bastos: [32, 50, 68],
};

export function Palo({ suit, className, title }) {
  return (
    <svg
      viewBox="-21 -21 42 42"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <Pip suit={suit} />
    </svg>
  );
}
// `mini` cambia el dibujo por número y palo grandes: para cartas de menos de 50 px.
export function Carta({ id, mini = false, className = "" }) {
  const { suit, rank } = splitCard(id),
    palo = PALOS[suit],
    Figure = FIGURE[rank];
  return (
    <svg
      viewBox="0 0 100 154"
      className={className}
      role="img"
      aria-label={cardName(id)}
    >
      <rect
        x="1"
        y="1"
        width="98"
        height="152"
        rx="8"
        fill={CREAM}
        stroke={INK}
        strokeWidth="1.5"
      />
      {mini ? (
        <>
          <text
            x="50"
            y="62"
            textAnchor="middle"
            fontFamily="Rubik, system-ui, sans-serif"
            fontSize={rank > 9 ? 60 : 66}
            fontWeight="800"
            letterSpacing="-3"
            fill={palo.color}
          >
            {rank}
          </text>
          <Pip suit={suit} x={50} y={108} size={68} />
        </>
      ) : (
        <>
          <rect
            x="8"
            y="8"
            width="84"
            height="138"
            rx="3"
            fill="none"
            stroke={palo.color}
            strokeWidth="1.8"
          />
          {BREAKS[suit].map((x) => (
            <path
              key={x}
              d={`M${x - 3.5} 8h7M${x - 3.5} 146h7`}
              stroke={CREAM}
              strokeWidth="4"
            />
          ))}
          {Figure ? (
            <g
              stroke={INK}
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <Figure suit={suit} {...palo} />
            </g>
          ) : (
            LAYOUT[rank].map(([x, y, size], i) => (
              <Pip
                key={i}
                suit={suit}
                x={x}
                y={y}
                size={
                  suit === "oros" || suit === "copas" ? size : size * TALL[rank]
                }
              />
            ))
          )}
          {[0, 180].map((a) => (
            <g key={a} transform={`rotate(${a} 50 77)`}>
              <rect
                x="4"
                y="4"
                width={rank > 9 ? 27 : 18}
                height="25"
                fill={CREAM}
              />
              <text
                x="6"
                y="25"
                fontFamily="Rubik, system-ui, sans-serif"
                fontSize="25"
                fontWeight="700"
                letterSpacing="-1.5"
                fill={palo.color}
              >
                {rank}
              </text>
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
export function Dorso({ className = "", color = "#a3242b" }) {
  return (
    <svg
      viewBox="0 0 100 154"
      className={className}
      role="img"
      aria-label="Carta boca abajo"
    >
      <rect
        x="1"
        y="1"
        width="98"
        height="152"
        rx="8"
        fill={CREAM}
        stroke={INK}
        strokeWidth="1.5"
      />
      <rect x="8" y="8" width="84" height="138" rx="4" fill={color} />
      <g fill="none" stroke={CREAM} strokeWidth="2" opacity=".85">
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2].map((c) => (
            <path
              key={`${r}${c}`}
              d={`M${22 + c * 28} ${10 + r * 27}l12 13.5-12 13.5-12-13.500zM${22 + c * 28} ${19 + r * 27}v9M${17.5 + c * 28} ${23.5 + r * 27}h9`}
            />
          )),
        )}
      </g>
      <rect
        x="12"
        y="12"
        width="76"
        height="130"
        rx="2"
        fill="none"
        stroke={GOLD}
        strokeWidth="2"
      />
    </svg>
  );
}
