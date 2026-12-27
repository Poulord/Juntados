// Piezas de dibujo compartidas por las tapas, la sala de espera y las guías.
import React from "react";

export const T = {
  sol: "#FFC629",
  tomate: "#EE4B2B",
  azul: "#2E7DD1",
  verde: "#0F5B45",
  rosa: "#FF9EC4",
  tinta: "#17130F",
  papel: "#FFFFFF",
};
export const colores = [
  T.tomate,
  T.azul,
  T.rosa,
  T.verde,
  T.sol,
  T.papel,
  "#8FD3F4",
  "#F58A1F",
];

// Contorno negro para todo lo que lleve dentro.
export const Tinta = ({ w = 4, children, ...p }) => (
  <g
    stroke={T.tinta}
    strokeWidth={w}
    strokeLinejoin="round"
    strokeLinecap="round"
    {...p}
  >
    {children}
  </g>
);

export function Rotulo({
  x,
  y,
  size,
  w,
  fill = T.papel,
  sombra = 5,
  borde = 9,
  rot = 0,
  fuente = "titulo",
  children,
}) {
  const p = {
    textAnchor: "middle",
    fontSize: size,
    textLength: w,
    lengthAdjust: "spacingAndGlyphs",
    className: "rotulo-" + fuente,
    strokeLinejoin: "round",
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {sombra > 0 && (
        <text
          {...p}
          x={sombra * 0.7}
          y={sombra}
          fill={T.tinta}
          stroke={T.tinta}
          strokeWidth={borde}
        >
          {children}
        </text>
      )}
      {borde > 0 && (
        <text {...p} fill={T.tinta} stroke={T.tinta} strokeWidth={borde}>
          {children}
        </text>
      )}
      <text {...p} fill={fill}>
        {children}
      </text>
    </g>
  );
}

const bocas = [
  <path key="b" d="M-7 6Q0 14 7 6" fill="none" />,
  <path key="b" d="M-8 5H8Q7 15 0 15T-8 5Z" fill={T.papel} />,
  <path key="b" d="M-6 9H6" fill="none" />,
  <circle key="b" cy="9" r="4" fill={T.tinta} />,
  <path key="b" d="M-7 9Q-3 4 0 9T7 9" fill="none" />,
  <path key="b" d="M-7 11Q0 4 7 11" fill="none" />,
];
export function Cara({ tipo = 0 }) {
  const t = tipo % 6;
  return (
    <g>
      <g fill={T.tinta} stroke="none">
        {t === 4 ? (
          <path d="M-11-5h7v3h-7zM4-6h7v3H4z" />
        ) : (
          <>
            <circle cx={t === 2 ? -5 : -7} cy="-3" r="2.8" />
            <circle cx={t === 2 ? 9 : 7} cy="-3" r={t === 3 ? 4 : 2.8} />
          </>
        )}
      </g>
      <g
        stroke={T.tinta}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {bocas[t]}
      </g>
    </g>
  );
}

// Peón de parchís con cara. Ocupa de -34 a 34 en horizontal y de -84 a 20 en vertical.
export function Peon({ color = T.tomate, cara = 0, corona, ...p }) {
  return (
    <g {...p}>
      <Tinta>
        <path
          d="M-13-40C-13-20-29-10-29 8H29C29-10 13-20 13-40Z"
          fill={color}
        />
        <rect x="-34" y="6" width="68" height="13" rx="6" fill={color} />
        <circle cy="-56" r="23" fill={color} />
        <circle cy="-56" r="17" fill={T.papel} stroke="none" />
        {corona && (
          <path d="M-17-73L-20-94L-8-84L0-98L8-84L20-94L17-73Z" fill={T.sol} />
        )}
      </Tinta>
      <g transform="translate(0 -56)">
        <Cara tipo={cara} />
      </g>
    </g>
  );
}

// Palos de la baraja española, centrados en 0,0 y de unos 40 de alto.
export function Palo({ palo, ...p }) {
  return (
    <g {...p}>
      <Tinta w="3">
        {palo === "oros" && (
          <>
            <circle r="18" fill={T.sol} />
            <circle r="10" fill={T.tomate} />
            <path d="M0-5L5 0L0 5L-5 0Z" fill={T.sol} />
          </>
        )}
        {palo === "copas" && (
          <>
            <path d="M-4 4H4V13H12V19H-12V13H-4Z" fill={T.sol} />
            <path d="M-15-19H15C16-2 8 7 0 7S-16-2-15-19Z" fill={T.tomate} />
            <path d="M-15-12H15" fill="none" />
          </>
        )}
        {palo === "espadas" && (
          <>
            <path d="M0-24L6-16V6H-6V-16Z" fill="#8FD3F4" />
            <path d="M-13 6H13V11H-13Z" fill={T.sol} />
            <path d="M-3 11H3V20H-3Z" fill={T.azul} />
          </>
        )}
        {palo === "bastos" && (
          <path
            d="M-6-20Q2-26 8-19L5-10L12-13L13-7L5-2L4 5L9 5L8 10L3 12L2 21H-5L-6 8L-13 5L-12 0L-6 1Z"
            fill="#4DA167"
          />
        )}
      </Tinta>
    </g>
  );
}

export function Carta({
  w = 64,
  h = 92,
  fill = T.papel,
  n,
  palo,
  children,
  ...p
}) {
  return (
    <g {...p}>
      <Tinta w="3.5">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="6" fill={fill} />
      </Tinta>
      {n && (
        <text
          x={-w / 2 + 6}
          y={-h / 2 + 18}
          fontSize="17"
          className="rotulo-texto"
          fill={T.tinta}
        >
          {n}
        </text>
      )}
      {palo && <Palo palo={palo} transform="translate(0 6)" />}
      {children}
    </g>
  );
}

export function Jarra(p) {
  return (
    <g {...p}>
      <Tinta>
        <path d="M22-18H36Q42-18 42-10V10Q42 18 34 18H22" fill="none" />
        <path d="M-26-28H26L22 34H-22Z" fill={T.sol} />
        <path d="M-10-12V20M8-12V20" fill="none" />
        <path
          d="M-30-22Q-38-38-22-42Q-16-56-2-48Q12-58 20-44Q36-44 31-28Q28-18 20-24Q14-14 6-24Q-4-12-12-24Q-22-14-30-22Z"
          fill={T.papel}
        />
      </Tinta>
    </g>
  );
}

export function Bocadillo({ x, y, w, h, pico = "abajo", fill = T.papel }) {
  const l = x - w / 2,
    t = y - h / 2,
    s = pico === "abajo" ? 1 : -1,
    b = s > 0 ? t + h : t;
  return (
    <Tinta>
      <rect x={l} y={t} width={w} height={h} rx="14" fill={fill} />
      <path
        d={`M${x - 14} ${b}L${x - 20} ${b + 20 * s}L${x + 6} ${b}`}
        fill={fill}
      />
      <path
        d={`M${x - 11} ${b - 1.5 * s}H${x + 3}`}
        stroke={fill}
        strokeWidth="7"
        strokeLinecap="butt"
      />
    </Tinta>
  );
}
