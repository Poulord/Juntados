import React from "react";

export const INK = "#1b1420";
export const TINTS = {
  red: "#f0342f",
  yellow: "#ffc400",
  green: "#16a34a",
  blue: "#1769e0",
};
const NAMES = {
  red: "roja",
  yellow: "amarilla",
  green: "verde",
  blue: "azul",
};
// Cada color tiene su silueta: se distinguen también sin ver el color.
export const SHAPES = {
  red: "M50.0 33.0L57.9 44.1L70.0 38.8L71.7 52.7L84.6 54.5L79.6 67.5L90.0 76.0L79.6 84.5L84.6 97.5L71.7 99.3L70.0 113.2L57.9 107.9L50.0 119.0L42.1 107.9L30.0 113.2L28.3 99.3L15.4 97.5L20.4 84.5L10.0 76.0L20.4 67.5L15.4 54.5L28.3 52.7L30.0 38.8L42.1 44.1z",
  yellow: "M12 76a38 38 0 1 1 76 0a38 38 0 1 1 -76 0z",
  green:
    "M50 43C52 22 90 26 82 60 102 78 84 108 56 104 54 112 46 112 44 104 16 108-2 78 18 60 10 26 48 22 50 43z",
  blue: "M50 24c17 25 38 36 38 57a38 36 0 0 1-76 0c0-21 21-32 38-57z",
};
export const describe = (c) =>
  ({
    wild: "comodín, cambia el color",
    wild4: "comodín, más cuatro",
    skip: "salta " + NAMES[c.color],
    reverse: "cambio de sentido " + NAMES[c.color],
    draw2: "más dos " + NAMES[c.color],
  })[c.value] || c.value + " " + NAMES[c.color];

function Glyph({ value, small }) {
  if (value === "skip")
    // Una suela que pasa de largo por encima de una persona.
    return (
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M25 74c4-34 46-34 50 0" strokeWidth="11" />
        <path d="M60 66l16 10 9-17" strokeWidth="11" />
        <circle cx="50" cy="88" r="9" fill={INK} strokeWidth="0" />
      </g>
    );
  if (value === "reverse")
    return (
      <g
        fill="none"
        stroke={INK}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M27 80V60q0-10 10-10h30M56 37l13 13-13 13" />
        <path d="M73 72v20q0 10-10 10H34M45 89l-13 13 13 13" />
      </g>
    );
  const wide = small || value === "draw2";
  return (
    <text
      x="50"
      y={small ? 89 : wide ? 94 : 100}
      textAnchor="middle"
      className="uno-num"
      fontSize={small ? 38 : wide ? 48 : 70}
      fill={INK}
    >
      {value === "draw2" ? "+2" : value === "wild4" ? "+4" : value}
    </text>
  );
}
const corner = { skip: "»", reverse: "⇄", draw2: "+2", wild4: "+4", wild: "" };
function Corner({ value }) {
  const text = corner[value] ?? value;
  const mark = (
    <text
      x="19"
      y="32"
      textAnchor="middle"
      className="uno-num"
      fontSize="25"
      fill="#fff"
      stroke={INK}
      strokeWidth="5"
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {text}
    </text>
  );
  return (
    <>
      {mark}
      <g transform="rotate(180 50 75)">{mark}</g>
    </>
  );
}
function Quarters() {
  return (
    <>
      <path d="M9 9h41v66H9z" fill={TINTS.red} />
      <path d="M50 9h41v66H50z" fill={TINTS.yellow} />
      <path d="M9 75h41v66H9z" fill={TINTS.blue} />
      <path d="M50 75h41v66H50z" fill={TINTS.green} />
    </>
  );
}
export default function Carta({ card, className = "" }) {
  return (
    <svg
      viewBox="0 0 100 150"
      className={"uno-svg " + className}
      role={card ? "img" : undefined}
      aria-label={card ? describe(card) : undefined}
      aria-hidden={card ? undefined : true}
    >
      <rect
        x="2"
        y="2"
        width="96"
        height="146"
        rx="13"
        fill="#fff"
        stroke={INK}
        strokeWidth="4"
      />
      {!card ? (
        <>
          <rect x="9" y="9" width="82" height="132" rx="8" fill={INK} />
          <g strokeWidth="13" strokeLinecap="round" fill="none">
            <path d="M22 48q28-34 56 0" stroke={TINTS.red} />
            <path d="M22 102q28 34 56 0" stroke={TINTS.blue} />
          </g>
          <circle cx="50" cy="75" r="25" fill={TINTS.yellow} />
          <g fill={INK}>
            <circle cx="42" cy="70" r="3.6" />
            <circle cx="58" cy="70" r="3.6" />
            <path d="M39 79h22q-2 12-11 12t-11-12z" />
          </g>
          <path d="M46 86h9v9q-4.500 5-9 0z" fill={TINTS.red} />
        </>
      ) : card.color === "wild" ? (
        <>
          <clipPath id="uno-clip">
            <rect x="9" y="9" width="82" height="132" rx="8" />
          </clipPath>
          <g clipPath="url(#uno-clip)">
            <Quarters />
          </g>
          <circle
            cx="50"
            cy="75"
            r="31"
            fill="#fff"
            stroke={INK}
            strokeWidth="4"
          />
          {card.value === "wild4" ? (
            <Glyph value="wild4" small />
          ) : (
            <g fill={INK}>
              <circle cx="39" cy="68" r="4.500" />
              <circle cx="61" cy="68" r="4.500" />
              <path d="M34 80h32q-3 16-16 16t-16-16z" />
            </g>
          )}
          <Corner value={card.value} />
        </>
      ) : (
        <>
          <rect
            x="9"
            y="9"
            width="82"
            height="132"
            rx="8"
            fill={TINTS[card.color]}
          />
          <path d={SHAPES[card.color]} fill="#fff" />
          <Glyph value={card.value} />
          {/^[69]$/.test(card.value) && (
            <path d="M36 109h28" stroke={INK} strokeWidth="5" />
          )}
          <Corner value={card.value} />
        </>
      )}
    </svg>
  );
}
// Mancha de color con su silueta: se usa en la mesa y para elegir.
export function Mancha({ color }) {
  return (
    <svg viewBox="0 12 100 128" className="uno-stain" aria-hidden="true">
      <path
        d={SHAPES[color]}
        fill={TINTS[color]}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
const HEADS = [
  [
    "#ff9f1c",
    "M20 62q0-40 30-40t30 40-30 30-30-30z",
    "M24 44q26-34 52 0-26-14-52 0z",
  ],
  [
    "#7bdff2",
    "M22 30h56v40q0 22-28 22T22 70z",
    "M22 34q10-18 20-6 8-16 18-2 12-10 18 8z",
  ],
  [
    "#c5f277",
    "M50 18q34 20 30 48T50 92 20 66t30-48z",
    "M44 20q6-18 14-12-2 8-8 14z",
  ],
  [
    "#ffd9ec",
    "M18 58q0-34 32-34t32 34-32 34-32-34z",
    "M18 50q-8-28 16-26 16-12 32 0 24-2 16 26-10-18-32-18T18 50z",
  ],
  [
    "#b69cff",
    "M24 26l52 6-4 50q-22 16-46 2z",
    "M24 28l6-14 10 12 10-14 9 15 13-10 4 16z",
  ],
  [
    "#ff7a59",
    "M50 20c28 0 34 26 30 46S62 92 50 92 24 86 20 66s2-46 30-46z",
    "M22 42q2-26 28-26t28 26z",
  ],
  ["#5be3a6", "M20 40l30-20 30 20v32L50 94 20 72z", "M30 30L50 6l20 24z"],
  [
    "#f4e04d",
    "M16 56q4-32 34-32t34 32q-4 34-34 34T16 56z",
    "M46 26q-14-20 4-18 18-6 8 18z",
  ],
];
// Caretos de quienes juegan. Con una sola carta, sudan.
export function Careto({ i, tense }) {
  const [skin, face, hair] = HEADS[i % HEADS.length];
  return (
    <svg viewBox="8 0 84 98" className="uno-face" aria-hidden="true">
      <path d={face} fill={skin} stroke={INK} strokeWidth="4" />
      <path d={hair} fill={INK} />
      <g fill="#fff" stroke={INK} strokeWidth="3">
        <circle cx="39" cy="56" r="8" />
        <circle cx="61" cy="56" r="8" />
      </g>
      <circle cx={tense ? 39 : 41} cy="57" r="3.500" fill={INK} />
      <circle cx={tense ? 61 : 63} cy="57" r="3.500" fill={INK} />
      {tense ? (
        <>
          <path
            d="M38 78l5-5 5 5 5-5 5 5 5-5"
            fill="none"
            stroke={INK}
            strokeWidth="4"
          />
          <path
            d="M80 34q8 12 0 15-8-3 0-15z"
            fill="#4bb7ff"
            stroke={INK}
            strokeWidth="2.500"
          />
        </>
      ) : (
        <path d="M39 72h22q-3 11-11 11t-11-11z" fill={INK} />
      )}
    </svg>
  );
}
