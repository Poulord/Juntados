import React from "react";
import { COLORES } from "./datos.js";

export const K = {
  stroke: "#17130F",
  strokeWidth: 4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
const F = "none";
// Símbolos marineros en una caja de 40 × 40 centrada en 0,0.
const SIMBOLO = {
  ancla: (
    <path
      d="M0-12V16M-9-5H9M-15 4Q-14 16 0 16T15 4M-15 4l-3 6M15 4l3 6M0-12a4 4 0 1 1 .1 0"
      fill={F}
    />
  ),
  pez: (
    <>
      <path d="M-16 0Q-4-14 9 0Q-4 14-16 0Z" fill="#F58A1F" />
      <path d="M8 0L18-9V9Z" fill="#F58A1F" />
      <path d="M-8-2h.1" strokeWidth="5" />
    </>
  ),
  gaviota: (
    <path d="M-18 2Q-10-12 0 2Q10-12 18 2M0 2Q-3 8 0 11Q3 8 0 2" fill="#fff" />
  ),
  barco: (
    <>
      <path d="M-17 6H17L10 15H-10Z" fill="#EE4B2B" />
      <path d="M-2 3V-16L-14 3ZM3 3V-11L13 3Z" fill="#fff" />
    </>
  ),
  concha: (
    <path
      d="M-6 14H6L16-4Q12-16 0-16T-16-4ZM0 14V-15M-4 13L-10-11M4 13L10-11"
      fill="#FF9EC4"
    />
  ),
  cangrejo: (
    <>
      <path d="M-12 6l-6 6M12 6l6 6M-10 0L-17-5M10 0L17-5" />
      <path d="M-17-5q-5-8 3-10l1 6zM17-5q5-8-3-10l-1 6z" fill="#EE4B2B" />
      <ellipse cy="4" rx="13" ry="9" fill="#EE4B2B" />
      <path d="M-4 1h.1M4 1h.1" strokeWidth="5" />
    </>
  ),
};
export const Simbolo = ({ id, ...p }) => (
  <g {...K} strokeWidth="2.500" {...p}>
    {SIMBOLO[id]}
  </g>
);
// Objetos del inventario, en una caja de 100 × 100.
const OBJETO = {
  iman: (
    <>
      <path
        d="M26 50Q20 14 50 14T74 50Q70 60 78 72Q70 82 64 66Q62 84 52 82Q48 80 50 66Q44 88 34 80Q32 74 38 64Q26 80 20 70Q28 60 26 50Z"
        fill="#8E5BC0"
      />
      <path d="M41 40h.1M59 40h.1" strokeWidth="10" />
      <path d="M43 53q7 6 14 0" fill={F} />
    </>
  ),
  cuerda: (
    <>
      <ellipse cx="50" cy="52" rx="32" ry="26" fill={F} strokeWidth="19" />
      <ellipse
        cx="50"
        cy="52"
        rx="32"
        ry="26"
        fill={F}
        stroke="#E8C98B"
        strokeWidth="11"
      />
      <path d="M76 66L88 90" strokeWidth="13" />
      <path d="M76 66L88 90" stroke="#E8C98B" strokeWidth="6" />
    </>
  ),
  anzuelo: (
    <>
      <path d="M78 8Q30 10 48 46" fill={F} strokeWidth="9" />
      <path d="M78 8Q30 10 48 46" fill={F} stroke="#E8C98B" strokeWidth="4" />
      <path
        d="M32 66Q28 44 49 44T68 66Q66 72 72 80Q64 88 59 76Q57 90 49 88Q46 86 47 77Q42 92 34 85Q32 80 37 74Q27 84 23 76Q30 70 32 66Z"
        fill="#8E5BC0"
      />
      <path d="M43 60h.1M56 60h.1" strokeWidth="7" />
    </>
  ),
  llave: (
    <>
      <path d="M46 46L82 82M72 72l9-9M62 62l7-7" strokeWidth="15" fill={F} />
      <circle cx="33" cy="33" r="17" fill={F} strokeWidth="17" />
      <path
        d="M46 46L82 82M72 72l9-9M62 62l7-7"
        stroke="#FFC629"
        strokeWidth="7"
        fill={F}
      />
      <circle
        cx="33"
        cy="33"
        r="17"
        fill={F}
        stroke="#FFC629"
        strokeWidth="9"
      />
    </>
  ),
  pila: (
    <g transform="rotate(20 50 50)">
      <path d="M42 8H58V18H42Z" fill="#C9D2D8" />
      <path d="M32 18H68V90H32Z" fill="#17130F" />
      <path d="M32 18H68V46H32Z" fill="#F58A1F" />
      <path d="M50 24V40M42 32H58" stroke="#fff" strokeWidth="5" />
    </g>
  ),
  lata: (
    <>
      <path d="M10 44Q10 30 50 30T90 44V64Q90 78 50 78T10 64Z" fill="#C9D2D8" />
      <ellipse cx="50" cy="44" rx="40" ry="14" fill="#EE4B2B" />
      <path
        d="M32 44Q46 34 60 44Q46 54 32 44ZM60 44l10-6v12z"
        fill="#fff"
        strokeWidth="3"
      />
    </>
  ),
  abrelatas: (
    <>
      <path d="M50 46L22 88" strokeWidth="19" />
      <path d="M50 46L22 88" stroke="#EE4B2B" strokeWidth="11" />
      <path d="M44 52L56 18Q80 6 86 26L74 34L68 26L56 50Z" fill="#C9D2D8" />
    </>
  ),
  sardinas: (
    <>
      <path d="M10 52Q10 40 50 40T90 52V70Q90 84 50 84T10 70Z" fill="#C9D2D8" />
      <ellipse cx="50" cy="53" rx="38" ry="13" fill="#FFC629" />
      <path
        d="M22 52Q40 42 58 52Q40 62 22 52ZM44 57Q60 48 76 57Q60 66 44 57Z"
        fill="#7FA6BD"
        strokeWidth="3"
      />
      <path d="M18 40Q14 16 44 14Q70 12 76 26Q50 26 40 40Z" fill="#EE4B2B" />
    </>
  ),
  manivela: (
    <>
      <path d="M22 78L64 36M64 36H86" strokeWidth="19" fill={F} />
      <path d="M22 78L64 36" stroke="#8D9AA5" strokeWidth="11" />
      <path d="M68 36H88" stroke="#C98B5A" strokeWidth="13" />
      <path d="M10 66H34V90H10Z" fill="#8D9AA5" />
      <path d="M17 73H27V83H17Z" fill="#17130F" />
    </>
  ),
  cerillas: (
    <>
      <path d="M58 40L74 8M68 42L88 16" stroke="#E8C98B" strokeWidth="6" />
      <path d="M72 12l3-6M86 19l4-5" stroke="#EE4B2B" strokeWidth="10" />
      <path d="M12 42H80V84H12Z" fill="#2E7DD1" />
      <path d="M12 72H80V84H12Z" fill="#8A4F24" />
      <path
        d="M46 48l4 8 9 0-7 6 3 8-9-5-8 5 2-8-7-6 9 0z"
        fill="#FFC629"
        strokeWidth="3"
      />
    </>
  ),
  fusible: (
    <>
      <path d="M28 36H72V64H28Z" fill="#CDEBF7" />
      <path d="M30 50q10-12 20 0t20 0" fill={F} stroke="#EE4B2B" />
      <path d="M8 32H30V68H8ZM70 32H92V68H70Z" fill="#C9D2D8" />
    </>
  ),
  bombilla: (
    <>
      <path
        d="M34 62Q12 46 18 28Q26 6 50 6T82 28Q88 46 66 62V70H34Z"
        fill="#FFF3B0"
      />
      <path d="M40 66L36 36L50 46L64 36L60 66" fill={F} stroke="#F58A1F" />
      <path d="M34 70H66V86Q50 96 34 86Z" fill="#C9D2D8" />
      <path d="M34 78H66" />
    </>
  ),
};
export const Objeto = ({ id }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <g {...K}>{OBJETO[id]}</g>
  </svg>
);
export const Bandera = ({ alta, color }) => (
  <g {...K}>
    <path d="M0 0V-92" strokeWidth="5" />
    <path
      d={
        alta
          ? "M0-90Q18-100 30-88T56-88V-58Q42-50 30-58T0-60Z"
          : "M0-34Q18-44 30-32T56-32V-2Q42 6 30-2T0-4Z"
      }
      fill={color}
    />
  </g>
);
export const Rueda = ({ color, abierta }) => (
  <g
    {...K}
    style={{
      transform: `rotate(${abierta ? 135 : 0}deg)`,
      transition: "transform .6s",
    }}
  >
    <circle r="36" fill={F} strokeWidth="17" />
    <circle r="36" fill={F} stroke={COLORES[color]} strokeWidth="9" />
    <path d="M-34 0H34M0-34V34" strokeWidth="13" />
    <path d="M-32 0H32M0-32V32" stroke={COLORES[color]} strokeWidth="6" />
    <circle r="10" fill="#fff" />
  </g>
);
