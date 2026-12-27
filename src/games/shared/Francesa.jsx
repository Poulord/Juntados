// Baraja francesa dibujada en SVG. <Francesa card="As" /> · sin `card`, el dorso.
// La carta es valor (2-9, T, J, Q, K, A) + palo (s picas, h corazones, d diamantes, c tréboles).
import React from "react";

const INK = "#1a1614",
  RED = "#c9182b",
  GOLD = "#e9ae33",
  SKIN = "#f4c9a2";
export const PALOS = {
  s: "M12 1c7 6 11 9.500 11 14a5 5 0 0 1-9.500 2c.2 3 1 4.500 2.500 6H8c1.500-1.500 2.300-3 2.500-6A5 5 0 0 1 1 15C1 10.500 5 7 12 1z",
  h: "M12 22C5 16 1 12 1 7.500A5.700 5.700 0 0 1 12 5.500 5.700 5.700 0 0 1 23 7.500C23 12 19 16 12 22z",
  d: "M12 .5L21 12l-9 11.500L3 12z",
  c: "M12 1a5.300 5.300 0 0 1 4.600 8A5.300 5.300 0 1 1 13.500 17c.2 3 1 4.500 2.500 6H8c1.500-1.500 2.300-3 2.500-6A5.300 5.300 0 1 1 7.400 9 5.300 5.300 0 0 1 12 1z",
};
const NOMBRES = {
    A: "As",
    K: "Rey",
    Q: "Reina",
    J: "Jota",
    T: "Diez",
  },
  DE = { s: "picas", h: "corazones", d: "diamantes", c: "tréboles" };
export const nombreCarta = (card) =>
  `${NOMBRES[card[0]] || card[0]} de ${DE[card[1]]}`;

export function Palo({ suit, ...props }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d={PALOS[suit]} fill={"hd".includes(suit) ? RED : INK} />
    </svg>
  );
}
function Pip({ suit, x, y, size, fill }) {
  return (
    <path
      d={PALOS[suit]}
      fill={fill}
      transform={`translate(${x} ${y}) scale(${size / 24})`}
    />
  );
}
// Jota, reina y rey: tres habituales de la timba, no la baraja de siempre.
function Figura({ rank, suit, tint }) {
  const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round" };
  return (
    <g strokeLinecap="round">
      <path d="M27 134c0-24 10-32 37-32s34 8 34 32z" fill={tint} {...line} />
      <path d="M47 103l17 17 17-17z" fill="#fff" {...line} />
      {rank === "Q" && (
        <path d="M42 100c-8-10-6-46 22-46s30 36 22 46z" fill={GOLD} {...line} />
      )}
      <path
        d="M46 74c0-12 7-18 18-18s18 6 18 18c0 15-6 29-18 29S46 89 46 74z"
        fill={SKIN}
        {...line}
      />
      {rank === "K" && (
        <>
          <path
            d="M45 78c6 7 12 5 19 5s13 2 19-5c1 20-6 34-19 34S44 98 45 78z"
            fill="#fff"
            {...line}
          />
          <path d="M57 92q7 5 14 0" fill="none" {...line} />
          <path
            d="M44 64l-4-26 13 11 11-17 11 17 13-11-4 26q-20-7-40 0z"
            fill={GOLD}
            {...line}
          />
          <circle cx="64" cy="53" r="4" fill={tint} />
        </>
      )}
      {rank === "Q" && (
        <>
          <path
            d="M46 74c2-12 8-15 18-20 10 5 16 8 18 20 3-16-4-25-18-25s-21 9-18 25z"
            fill={GOLD}
            {...line}
          />
          <path
            d="M47 50l-1-14 9 7 9-10 9 10 9-7-1 14q-17-7-34 0z"
            fill={tint}
            {...line}
          />
          <path d="M58 91q6 7 12 0-6-4-12 0z" fill={RED} />
          <circle cx="45" cy="93" r="3.600" fill="#fff" {...line} />
          <circle cx="83" cy="93" r="3.600" fill="#fff" {...line} />
        </>
      )}
      {rank === "J" && (
        <>
          <path
            d="M42 66q22-9 44 0l6-5q-4-25-28-25T36 61z"
            fill={tint}
            {...line}
          />
          <path d="M83 44q14-22 9-28-13 4-17 24z" fill={GOLD} {...line} />
          <path
            d="M64 86c-4-3-9-2-14 4 7 2 11 1 14-1 3 2 7 3 14 1-5-6-10-7-14-4z"
            fill={INK}
          />
        </>
      )}
      <g fill={INK}>
        <circle cx="57" cy="75" r="2.500" />
        <circle cx="71" cy="75" r="2.500" />
      </g>
      {rank === "J" && <path d="M66 70q5-4 10 0" fill="none" {...line} />}
      <Pip suit={suit} x="55" y="116" size={17} fill="#fff" />
    </g>
  );
}
export default function Francesa({ card, className = "" }) {
  if (!card)
    return (
      <svg
        viewBox="0 0 100 140"
        className={"fr-carta " + className}
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="98"
          height="138"
          rx="9"
          fill="#fffdf7"
          stroke={INK}
          strokeWidth="2"
        />
        <rect x="8" y="8" width="84" height="124" rx="4" fill="#a31621" />
        <path
          d="M8 50L50 8M8 92L92 8M8 132L92 48M50 132l42-42M50 8l42 42M8 8l84 84M8 48l84 84M8 90l42 42"
          stroke="#f3d9b0"
          strokeWidth="3"
        />
        <circle
          cx="50"
          cy="70"
          r="22"
          fill="#fffdf7"
          stroke={INK}
          strokeWidth="2"
        />
        <Pip suit="s" x="36" y="55" size={28} fill="#a31621" />
      </svg>
    );
  const [rank, suit] = card,
    color = "hd".includes(suit) ? RED : INK,
    court = "JQK".includes(rank);
  return (
    <svg
      viewBox="0 0 100 140"
      className={"fr-carta " + className}
      role="img"
      aria-label={nombreCarta(card)}
    >
      <rect
        x="1"
        y="1"
        width="98"
        height="138"
        rx="9"
        fill="#fffdf7"
        stroke={INK}
        strokeWidth="2"
      />
      {court && <Figura rank={rank} suit={suit} tint={color} />}
      <text
        x={rank === "T" ? 27 : 23}
        y="43"
        textAnchor="middle"
        fontFamily="Rubik, 'Arial Black', Arial, sans-serif"
        fontWeight="800"
        fontSize="46"
        letterSpacing={rank === "T" ? -5 : 0}
        fill={color}
        stroke="#fffdf7"
        strokeWidth={court ? 6 : 0}
        paintOrder="stroke"
      >
        {rank === "T" ? "10" : rank}
      </text>
      <Pip suit={suit} x="10" y="50" size={26} fill={color} />
      {!court && (
        <Pip
          suit={suit}
          x={rank === "A" ? 28 : 39}
          y={rank === "A" ? 68 : 78}
          size={rank === "A" ? 64 : 53}
          fill={color}
        />
      )}
    </svg>
  );
}
