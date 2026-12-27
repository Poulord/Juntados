import React from "react";
import { carta, GENTE } from "./caso.js";
const L = {
  stroke: "#17130F",
  strokeWidth: 3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
const PELO = {
  perla: (
    <>
      <path d="M26 44Q18 8 50 10T74 44Q66 30 50 30T26 44Z" fill="#D9D4C8" />
      <circle cx="50" cy="10" r="10" fill="#D9D4C8" />
    </>
  ),
  azafran: (
    <>
      <path d="M30 26V4H70V26Z" fill="#17130F" />
      <path d="M20 27H80" strokeWidth="6" />
    </>
  ),
  indigo: (
    <path
      d="M24 60Q14 14 50 12T76 60Q74 34 60 30Q40 40 28 34Z"
      fill="#17130F"
    />
  ),
  pistacho: (
    <path d="M28 34Q28 14 50 16T72 34Q62 28 50 28T28 34Z" fill="#8A4F24" />
  ),
  carmin: (
    <>
      <path
        d="M22 66Q12 12 50 10T78 66Q76 34 56 28Q36 32 22 66Z"
        fill="#5A1D14"
      />
      <path d="M66 20q10-10 14 2-10 8-14-2z" fill="#FF9EC4" />
    </>
  ),
  mora: (
    <>
      <path d="M24 28Q50 2 76 28Q50 20 24 28Z" fill="#4B2C74" />
      <path d="M20 30Q50 20 80 30" strokeWidth="6" fill="none" />
      <circle cx="50" cy="18" r="4" fill="#FFC629" />
    </>
  ),
};
const EXTRA = {
  perla: (
    <path
      d="M36 74q14 10 28 0"
      fill="none"
      stroke="#fff"
      strokeWidth="5"
      strokeDasharray="1 7"
    />
  ),
  azafran: (
    <>
      <path
        d="M50 55Q40 50 30 58Q42 62 50 57Q58 62 70 58Q60 50 50 55Z"
        fill="#17130F"
      />
      <circle cx="60" cy="43" r="9" fill="#ffffff55" />
      <path d="M69 45l6 20" fill="none" strokeWidth="2" />
    </>
  ),
  indigo: (
    <g fill="#ffffff66">
      <circle cx="40" cy="44" r="9" />
      <circle cx="60" cy="44" r="9" />
      <path d="M49 43h2" />
    </g>
  ),
  pistacho: (
    <>
      <path d="M40 62Q50 66 60 62" fill="none" />
      <path d="M42 82L50 76 58 82 50 88Z" fill="#EE4B2B" />
    </>
  ),
  carmin: (
    <>
      <path d="M42 59Q50 54 58 59Q50 67 42 59Z" fill="#EE4B2B" />
      <circle cx="63" cy="55" r="1.500" fill="#17130F" />
    </>
  ),
  mora: (
    <path
      d="M34 54Q42 50 50 55Q58 50 66 54Q64 72 50 72T34 54Z"
      fill="#8D857C"
    />
  ),
};
const ARMA = {
  sarten: (
    <>
      <path d="M58 58L88 88" strokeWidth="11" />
      <circle cx="40" cy="40" r="28" fill="#4B4F57" />
      <circle cx="40" cy="40" r="20" fill="#6D737D" />
    </>
  ),
  botijo: (
    <>
      <path
        d="M30 30Q50 4 70 30"
        fill="none"
        strokeWidth="8"
        stroke="#C9723F"
      />
      <path
        d="M50 24Q86 28 82 60Q78 86 50 88T18 60Q14 28 50 24Z"
        fill="#E08A4F"
      />
      <path d="M76 34L90 22 94 28 82 42Z" fill="#E08A4F" />
      <path d="M22 54Q50 62 80 54" fill="none" stroke="#fff" />
    </>
  ),
  jamon: (
    <>
      <path d="M62 28L84 8Q92 4 92 12T90 18L70 38Z" fill="#fff" />
      <path
        d="M66 24Q80 40 64 64Q44 94 22 82Q4 66 24 42Q44 18 66 24Z"
        fill="#B8442E"
      />
      <path
        d="M56 36Q64 46 54 58Q40 76 28 70Q20 60 32 48Q44 34 56 36Z"
        fill="#E88A72"
      />
    </>
  ),
  tijeras: (
    <>
      <path
        d="M48 50L84 8Q90 22 58 58ZM52 50L16 8Q10 22 42 58Z"
        fill="#C9D2D8"
      />
      <path
        d="M46 56Q30 60 26 90M54 56Q70 60 74 90"
        fill="none"
        strokeWidth="13"
      />
      <path
        d="M46 56Q30 60 26 90M54 56Q70 60 74 90"
        fill="none"
        stroke="#2FA36B"
        strokeWidth="7"
      />
    </>
  ),
  cuerda: (
    <>
      <path
        d="M20 70Q20 30 50 30T80 60Q80 82 52 82T30 60Q32 44 50 46T64 62"
        fill="none"
        strokeWidth="13"
      />
      <path
        d="M20 70Q20 30 50 30T80 60Q80 82 52 82T30 60Q32 44 50 46T64 62"
        fill="none"
        stroke="#E8C98B"
        strokeWidth="7"
      />
      <path d="M62 14h10v24H62z" fill="#C98B5A" />
    </>
  ),
  veneno: (
    <>
      <path d="M42 8H58V30Q74 38 74 54V90H26V54Q26 38 42 30Z" fill="#BFE6D0" />
      <path d="M42 4H58V14H42Z" fill="#8A4F24" />
      <path d="M26 54H74V80H26Z" fill="#fff" />
      <path d="M42 66a8 8 0 1 1 16 0v5H42z" fill="#17130F" />
    </>
  ),
};
const SALA = {
  cocina: (
    <>
      <path d="M14 40H86V88H14Z" fill="#EE4B2B" />
      <path d="M26 54H60V80H26Z" fill="#17130F" />
      <path d="M30 40V22H58V40" fill="#C9D2D8" />
      <path d="M58 28H70" />
      <circle cx="73" cy="56" r="4" fill="#FFC629" />
      <circle cx="73" cy="70" r="4" fill="#FFC629" />
    </>
  ),
  comedor: (
    <>
      <path d="M22 60V88M78 60V88" strokeWidth="7" />
      <ellipse cx="50" cy="54" rx="42" ry="16" fill="#C98B5A" />
      <ellipse cx="50" cy="50" rx="18" ry="7" fill="#fff" />
      <path d="M50 46V20M50 20q6-8 0-14q-6 6 0 14" fill="#FFC629" />
    </>
  ),
  invernadero: (
    <>
      <path d="M34 62H66L60 90H40Z" fill="#E08A4F" />
      <path
        d="M50 62Q20 56 18 24Q46 26 50 62Q54 20 84 20Q82 56 50 62Q40 30 52 6Q64 34 50 62"
        fill="#4DA167"
      />
    </>
  ),
  biblioteca: (
    <>
      <path d="M12 14H88V88H12Z" fill="#8A4F24" />
      <path d="M20 22H30V48H20Z" fill="#EE4B2B" />
      <path d="M32 26H42V48H32Z" fill="#FFC629" />
      <path d="M46 22H56V48H46Z" fill="#2E7DD1" />
      <path d="M62 24L72 22 78 47 68 49Z" fill="#7CC36A" />
      <path d="M20 56H34V82H20Z" fill="#FF9EC4" />
      <path d="M40 60H50V82H40Z" fill="#fff" />
      <path d="M56 56H78V82H56Z" fill="#8E5BC0" />
    </>
  ),
  patio: (
    <>
      <path d="M16 70H84L76 90H24Z" fill="#C9D2D8" />
      <path d="M44 70V44H56V70Z" fill="#C9D2D8" />
      <ellipse cx="50" cy="44" rx="24" ry="8" fill="#8FD3F4" />
      <path
        d="M50 40Q50 12 30 24M50 40Q50 12 70 24M50 40V10"
        fill="none"
        stroke="#2E7DD1"
        strokeWidth="5"
      />
    </>
  ),
  musica: (
    <>
      <path d="M12 40Q12 18 44 22Q56 48 88 44V62H12Z" fill="#17130F" />
      <path d="M12 62H88V70H12Z" fill="#fff" />
      <path d="M24 62V70M36 62V70M48 62V70M60 62V70M72 62V70" />
      <path d="M20 70V90M80 70V90" strokeWidth="6" />
    </>
  ),
  bodega: (
    <>
      <circle cx="50" cy="52" r="36" fill="#C98B5A" />
      <circle cx="50" cy="52" r="24" fill="#E3AF7D" />
      <path d="M50 28V76M38 31V73M62 31V73" strokeWidth="2" />
      <path d="M46 66H54V82H46Z" fill="#17130F" />
    </>
  ),
  salon: (
    <>
      <path d="M14 44Q14 24 32 26H68Q86 24 86 44V54H14Z" fill="#2FA36B" />
      <path d="M6 50Q6 42 16 44V64H84V44Q94 42 94 50V82H6Z" fill="#2FA36B" />
      <path d="M20 82V92M80 82V92" strokeWidth="6" />
    </>
  ),
  despacho: (
    <>
      <path d="M10 50H90V60H10Z" fill="#8A4F24" />
      <path d="M16 60H38V90H16ZM62 60H84V90H62Z" fill="#C98B5A" />
      <path d="M36 48V34M24 34Q24 18 38 18T52 34Z" fill="#2FA36B" />
      <path d="M58 44H80V50H58Z" fill="#fff" />
    </>
  ),
};
export function Dibujo({ id, className = "cl-dibujo" }) {
  const c = carta(id);
  if (c.tipo === "quien") {
    const g = GENTE.find((x) => x.id === id);
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <g {...L}>
          <path d="M10 104Q12 74 40 72H60Q88 74 90 104Z" fill={g.color} />
          <path d="M42 62V74Q50 82 58 74V62Z" fill="#F2C79F" />
          <circle cx="50" cy="46" r="23" fill="#F6CFA8" />
          {PELO[id]}
        </g>
        <circle cx="41" cy="44" r="3" fill="#17130F" />
        <circle cx="59" cy="44" r="3" fill="#17130F" />
        <g {...L}>{EXTRA[id]}</g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g {...L}>{ARMA[id] || SALA[id]}</g>
    </svg>
  );
}
export const Naipe = ({ id, className = "" }) => (
  <span className={`cl-naipe cl-${carta(id).tipo} ${className}`}>
    <Dibujo id={id} />
    <b>{carta(id).nombre}</b>
  </span>
);
