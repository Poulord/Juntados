// Tapas de los juegos de la segunda tanda. Mismo lienzo que las demás: 240 × 240.
import React from "react";
import { T, Tinta, Rotulo, Peon, Cara, Carta, Bocadillo } from "./dibujos.jsx";

const Fondo = ({ c }) => <rect width="240" height="240" fill={c} />;
const rayos = (x, y, n, r = 340) =>
  Array.from({ length: n }, (_, i) => {
    const p = (g) => `${x + r * Math.sin(g)} ${y - r * Math.cos(g)}`,
      a = (i * 2 * Math.PI) / n;
    return `M${x} ${y}L${p(a)}L${p(a + Math.PI / n)}Z`;
  }).join("");
const Letrero = ({ children, ...p }) => (
  <Rotulo borde={11} sombra={6} {...p}>
    {children}
  </Rotulo>
);

function Stratego() {
  return (
    <>
      <Fondo c="#A8C66C" />
      <path d="M120 0H240V240H120Z" fill="#8FD3F4" />
      <path
        d="M120 0l-14 24 28 24-28 24 28 24-28 24 28 24-28 24 28 24-28 24 14 24H240V0Z"
        fill="#8FD3F4"
      />
      <Tinta>
        <g transform="translate(66 200)">
          <path d="M-38 34Q-34-8 0-10T38 34Z" fill={T.tomate} />
          <circle cy="-34" r="26" fill="#F6CBA4" />
          <path d="M-34-44Q0-64 34-44Q0-30-34-44Z" fill={T.tinta} />
          <path d="M-24-49Q0-92 24-49Z" fill={T.sol} />
          <path
            d="M0-22Q-14-30-20-18Q-8-10 0-17Q8-10 20-18Q14-30 0-22Z"
            fill="#5B3A26"
          />
          <path d="M-9-33h.1M9-33h.1" strokeWidth="7" />
        </g>
        <g transform="translate(178 196)">
          <circle r="34" cy="8" fill={T.tinta} />
          <path
            d="M16-22Q24-44 42-36"
            fill="none"
            stroke="#C98B5A"
            strokeWidth="7"
          />
          <path
            d="M42-54l4 10 11 0-8 8 4 11-11-6-10 7 3-12-9-7 11-1z"
            fill={T.sol}
          />
          <path
            d="M-19-4Q-13-17 0-17"
            stroke={T.papel}
            fill="none"
            strokeWidth="6"
          />
        </g>
      </Tinta>
      <Letrero x={120} y={76} size={56} w={208} rot={-4}>
        Stratego
      </Letrero>
    </>
  );
}
function Trenes() {
  return (
    <>
      <Fondo c="#4FB0C6" />
      <path d="M0 150Q60 100 120 140T240 120V240H0Z" fill="#F2E3B3" />
      <path d={rayos(190, 60, 14, 60)} fill={T.sol} />
      <Tinta>
        <circle cx="190" cy="60" r="28" fill={T.sol} />
        <path
          d="M-10 214H250M10 206v18M50 206v18M90 206v18M130 206v18M170 206v18M210 206v18"
          strokeWidth="6"
        />
        <path d="M42 196V146H120V122H176V196Z" fill={T.tomate} />
        <path d="M54 146V112H76V146" fill={T.tinta} />
        <path d="M134 134H164V158H134Z" fill="#8FD3F4" />
        <path d="M42 178L18 202H52Z" fill={T.sol} />
        <path d="M176 156H236V196H176Z" fill={T.azul} />
        <path d="M190 166H206V180H190ZM214 166H230V180H214Z" fill={T.papel} />
        {[68, 104, 152, 204].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="198"
            r="15"
            fill={T.tinta}
            stroke={T.papel}
          />
        ))}
        <path d="M64 100q-12-20 8-24t10-20q26-4 24 14" fill={T.papel} />
      </Tinta>
      <Letrero x={104} y={46} size={31} w={184} rot={-3} fill={T.sol}>
        Aventureros
      </Letrero>
      <Letrero x={150} y={92} size={38} w={128} rot={-3}>
        al tren
      </Letrero>
    </>
  );
}
function Cluedo() {
  return (
    <>
      <Fondo c="#23513F" />
      <path d="M120-20L250 250H-10Z" fill="#FFE08A" opacity=".9" />
      <Tinta>
        <g transform="translate(120 152)">
          <path d="M-52 96Q-50 34 0 32T52 96Z" fill={T.sol} />
          <circle r="35" fill="#F6CFA8" />
          <path d="M-34-28V-76H34V-28Z" fill={T.tinta} />
          <path d="M-52-28H52" strokeWidth="11" />
          <path
            d="M0 12Q-16 4-32 17Q-14 24 0 15Q14 24 32 17Q16 4 0 12Z"
            fill={T.tinta}
          />
          <circle cx="14" cy="-7" r="13" fill="#ffffff88" />
          <path d="M-13-8h.1M14-8h.1" strokeWidth="7" />
        </g>
        <g transform="translate(52 186) rotate(-40)">
          <path d="M0 26V62" strokeWidth="13" />
          <circle r="28" fill="#4B4F57" />
          <circle r="18" fill="#6D737D" />
        </g>
        <path
          d="M196 146Q172 144 172 170T200 204T228 172T206 146Z"
          fill="#E08A4F"
        />
        <path
          d="M182 150Q200 122 218 150"
          fill="none"
          stroke="#C9723F"
          strokeWidth="8"
        />
      </Tinta>
      <Letrero x={120} y={58} size={60} w={184} fill={T.tomate} rot={3}>
        Cluedo
      </Letrero>
    </>
  );
}
const Letra = ({ x, y, r = 0, l, n, c = "#F0C987" }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <Tinta>
      <path d="M-24-20H24V28H-24Z" fill="#B57B35" />
      <rect x="-24" y="-24" width="48" height="46" rx="6" fill={c} />
    </Tinta>
    <text
      className="rotulo-titulo"
      textAnchor="middle"
      y="13"
      fontSize="36"
      fill={T.tinta}
    >
      {l}
    </text>
    <text
      className="rotulo-texto"
      x="17"
      y="18"
      textAnchor="middle"
      fontSize="11"
      fill={T.tinta}
    >
      {n}
    </text>
  </g>
);
function Intelect() {
  return (
    <>
      <Fondo c="#D9483B" />
      <path
        d={Array.from(
          { length: 4 },
          (_, i) => `M${i * 64} 0h32v240h-32zM0 ${i * 64}h240v32H0z`,
        ).join("")}
        fill="#fff"
        opacity=".2"
      />
      {[..."INTEL"].map((l, i) => (
        <Letra
          key={i}
          l={l}
          n={[1, 1, 1, 1, 1][i]}
          x={34 + i * 43}
          y={62 + (i % 2) * 9}
          r={[-7, 4, -3, 6, -5][i]}
        />
      ))}
      <Letra l="E" n="1" x={78} y={118} r={3} />
      <Letra l="C" n="2" x={122} y={122} r={-4} c={T.sol} />
      <Letra l="T" n="1" x={166} y={117} r={5} />
      <Tinta>
        <path d="M8 208L22 178H218L232 208V226H8Z" fill="#8A4F24" />
        <path d="M8 208H232" />
      </Tinta>
      {["Ñ", "X", "Ú", "?"].map((l, i) => (
        <Letra
          key={l}
          l={l}
          n={[8, 9, 1, 0][i]}
          x={50 + i * 47}
          y={176}
          r={[-3, 2, 0, 9][i]}
          c={i === 3 ? "#FFF3D8" : undefined}
        />
      ))}
    </>
  );
}
function Simon() {
  const p = "M-6-6H-92A92 92 0 0 1-6-92Z";
  return (
    <>
      <Fondo c="#6B2F6E" />
      <path
        d="M-20 250L250-20V60L60 250ZM-20 130L130-20H170L-20 170Z"
        fill="#EE7B3A"
      />
      <path d="M90 250L250 90V120L120 250Z" fill={T.sol} />
      <g transform="translate(120 146)">
        <Tinta>
          <circle r="94" cy="7" fill={T.tinta} />
          {["#2FA36B", T.tomate, T.sol, T.azul].map((c, i) => (
            <path key={c} d={p} fill={c} transform={`rotate(${i * 90})`} />
          ))}
          <circle r="40" fill={T.tinta} />
        </Tinta>
        <circle r="27" fill={T.papel} />
        <Cara tipo={3} />
        <path
          d="M-62-62L-82-96M-76-46L-108-60M-46-78L-52-112"
          stroke={T.papel}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
      <Letrero x={128} y={52} size={54} w={156} rot={-4}>
        Simon
      </Letrero>
    </>
  );
}
function Tabu() {
  return (
    <>
      <Fondo c={T.rosa} />
      <path d={rayos(120, 150, 14)} fill="#FFB9D4" />
      <Bocadillo x={150} y={122} w={150} h={84} />
      <Tinta>
        <path d="M94 108H206M94 126H184" stroke="#C9C2B8" strokeWidth="9" />
        <path
          d="M88 100L212 142M212 100L88 142"
          stroke={T.tomate}
          strokeWidth="11"
        />
      </Tinta>
      <Peon transform="translate(62 226) scale(1.15)" color={T.azul} cara={3} />
      <Tinta>
        <path d="M44 172Q62 160 82 172L78 184Q62 176 48 184Z" fill="#F6CFA8" />
      </Tinta>
      <Letrero x={126} y={66} size={74} w={164} fill={T.tomate} rot={-3}>
        Tabú
      </Letrero>
    </>
  );
}
function Quien() {
  const g = [
    [T.tomate, 1, "M-24-8Q-26-32 0-32T24-8Q0-22-24-8Z", T.tinta],
    [
      T.azul,
      4,
      "M-28-6Q-34-38 0-36T28-6Q26 16 20 20Q24-12 0-20T-20 20Q-28 12-28-6Z",
      "#F58A1F",
    ],
    [T.sol, 2, "M-32-14H32M-20-14V-38H20V-14Z", "#2FA36B"],
    [T.verde, 0, "M-22-14Q0-36 22-14Q10-22 0-20T-22-14Z", "#D9D4C8"],
  ];
  return (
    <>
      <Fondo c="#8FD3F4" />
      <path d={rayos(120, 160, 16)} fill="#A9DDF6" />
      {g.map(([c, cara, pelo, tono], i) => (
        <g
          key={i}
          transform={`translate(${66 + (i % 2) * 108} ${128 + Math.floor(i / 2) * 74}) rotate(${[-3, 3, 2, -4][i]})`}
        >
          <Tinta>
            <rect x="-44" y="-36" width="88" height="72" rx="9" fill={c} />
            <circle r="24" cy="4" fill="#F6CFA8" />
            <path d={pelo} fill={tono} transform="scale(.92) translate(0 2)" />
          </Tinta>
          <g transform="translate(0 8) scale(.9)">
            <Cara tipo={cara} />
          </g>
        </g>
      ))}
      <Letrero x={120} y={42} size={37} w={150} rot={-2}>
        ¿Quién es
      </Letrero>
      <Letrero x={120} y={82} size={43} w={146} fill={T.sol} rot={-2}>
        quién?
      </Letrero>
    </>
  );
}
function Flota() {
  return (
    <>
      <Fondo c="#2F93C4" />
      <path
        d="M0 40H240M0 80H240M0 120H240M0 160H240M0 200H240M40 0V240M80 0V240M120 0V240M160 0V240M200 0V240"
        stroke="#fff"
        strokeWidth="3"
        opacity=".35"
      />
      <Tinta>
        <g transform="translate(112 170) rotate(13)">
          <path d="M-96 0H92L66 42H-74Z" fill="#9FB0BD" />
          <path d="M-52 0V-28H34V0Z" fill={T.papel} />
          <path d="M-20-28V-54H8V-28Z" fill={T.tomate} />
          <path
            d="M-36-14h.1M-14-14h.1M8-14h.1"
            strokeWidth="9"
            stroke={T.azul}
          />
          <path d="M40-8H78" strokeWidth="9" />
        </g>
        <path
          d="M0 208Q20 192 40 208T80 208T120 208T160 208T200 208T240 208V244H0Z"
          fill="#1F6F9C"
        />
        <path
          d="M186 96l8 20 20-10-6 22 24 4-20 14 14 18-24-2-2 24-16-18-16 18-2-24-24 2 14-18-20-14 24-4-6-22 20 10z"
          fill={T.sol}
        />
      </Tinta>
      <Letrero x={106} y={48} size={38} w={170} rot={-3}>
        Hundir la
      </Letrero>
      <Letrero x={92} y={96} size={52} w={134} fill={T.sol} rot={-3}>
        flota
      </Letrero>
    </>
  );
}
function Tres() {
  return (
    <>
      <Fondo c="#26594A" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M92 84Q90 150 94 226M150 82Q152 150 148 228M36 130Q120 126 206 131M34 180Q110 183 208 179"
          stroke="#F3F0E4"
          strokeWidth="6"
        />
        <g stroke="#FFE27A" strokeWidth="9">
          <path d="M48 92L78 118M78 92L50 118M106 142L136 168M136 142L108 168M164 192L194 220M194 192L166 220" />
        </g>
        <g stroke={T.rosa} strokeWidth="9">
          <circle cx="178" cy="106" r="15" />
          <circle cx="64" cy="204" r="15" />
        </g>
        <path d="M36 82L206 230" stroke={T.papel} strokeWidth="7" />
      </g>
      <Tinta>
        <path
          d="M-6 0H246V13H-6ZM-6 0V246M246 0V246"
          fill="#8C5A30"
          stroke="#8C5A30"
          strokeWidth="16"
        />
      </Tinta>
      <Rotulo
        x={120}
        y={60}
        size={37}
        w={186}
        borde={0}
        sombra={0}
        fill="#F3F0E4"
        rot={-2}
      >
        Tres en raya
      </Rotulo>
    </>
  );
}
function Cuatro() {
  const f = [0, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 1];
  return (
    <>
      <Fondo c="#8FD3F4" />
      <path d="M0 200H240V240H0Z" fill="#FFE0A0" />
      <Tinta w={5}>
        <path d="M22 100V236M218 100V236" strokeWidth="13" />
        <rect x="16" y="92" width="208" height="128" rx="15" fill={T.azul} />
        {f.map((k, i) => (
          <circle
            key={i}
            cx={48 + (i % 4) * 48}
            cy={116 + Math.floor(i / 4) * 40}
            r="16"
            fill={["#8FD3F4", T.tomate, T.sol][k]}
            strokeWidth="4"
          />
        ))}
      </Tinta>
      <Letrero x={120} y={48} size={46} w={150} fill={T.sol} rot={-3}>
        Cuatro
      </Letrero>
      <Letrero x={120} y={84} size={32} w={116} rot={-3}>
        en raya
      </Letrero>
    </>
  );
}
function Patata() {
  return (
    <>
      <Fondo c={T.sol} />
      <path d={rayos(120, 152, 18)} fill="#FFDB73" />
      <Tinta w={5}>
        <path
          d="M62 142Q64 96 112 94Q160 86 184 122Q206 160 176 196Q140 226 94 214Q50 196 62 142Z"
          fill="#C98B5A"
        />
        <path
          d="M84 126q8-8 14-4M160 196q9-3 11-10M80 184q3 8 9 9"
          fill="none"
        />
        <path
          d="M156 94Q160 66 186 74"
          fill="none"
          stroke="#8A4F24"
          strokeWidth="7"
        />
        <path
          d="M192 54l5 12 14 0-10 9 5 13-13-7-12 8 3-14-11-8 14-2z"
          fill={T.tomate}
          strokeWidth="4"
        />
      </Tinta>
      <g transform="translate(120 152) scale(2)">
        <Cara tipo={3} />
      </g>
      <Letrero x={112} y={48} size={42} w={186} rot={-3}>
        La patata
      </Letrero>
      <Letrero x={96} y={86} size={34} w={128} fill={T.tomate} rot={-3}>
        caliente
      </Letrero>
    </>
  );
}
function Escalera() {
  return (
    <>
      <Fondo c="#6CC08B" />
      <Tinta>
        <path
          d="M0 240V200H48V166H96V132H144V98H192V64H250V240Z"
          fill="#0F5B45"
        />
      </Tinta>
      {["oros", "copas", "espadas", "bastos"].map((p, i) => (
        <Carta
          key={p}
          transform={`translate(${34 + i * 56} ${186 - i * 34}) rotate(${[-8, 4, -3, 7][i]}) scale(.82)`}
          palo={p}
          n={String([4, 5, 6, 7][i])}
        />
      ))}
      <Letrero x={96} y={56} size={40} w={164} fill={T.sol} rot={-5}>
        La escalera
      </Letrero>
    </>
  );
}
function Furor() {
  return (
    <>
      <Fondo c="#EE4B2B" />
      <path d={rayos(120, 250, 20, 380)} fill="#F58A1F" />
      <Peon transform="translate(56 222)" color={T.azul} cara={1} />
      <Peon transform="translate(186 222)" color={T.rosa} cara={3} />
      <Tinta>
        <g transform="translate(120 158) rotate(18)">
          <path d="M-9 10H9L6 72H-6Z" fill={T.tinta} />
          <circle r="25" cy="-10" fill="#C9D2D8" />
          <path
            d="M-23-18Q0-8 23-18M-24-6Q0 4 24-6M-10-33Q-14-10-8 13M10-33Q14-10 8 13"
            fill="none"
            strokeWidth="2.500"
          />
          <path d="M-13 12H13" strokeWidth="8" stroke={T.sol} />
        </g>
        <path
          d="M40 116V88L62 82V110M40 116a8 7 0 1 1-1-2M62 110a8 7 0 1 1-1-2M196 124V94"
          fill={T.tinta}
          strokeWidth="6"
        />
        <path
          d="M196 94Q212 98 208 112M196 124a8 7 0 1 1-1-2"
          strokeWidth="6"
          fill="none"
        />
      </Tinta>
      <Letrero x={120} y={66} size={68} w={186} fill={T.sol} rot={-4}>
        Furor
      </Letrero>
    </>
  );
}
function Verdad() {
  return (
    <>
      <Fondo c="#F58A1F" />
      <Tinta w={5}>
        <circle cx="120" cy="156" r="70" fill={T.sol} />
      </Tinta>
      <Tinta>
        <g transform="translate(120 156) rotate(52)">
          <path
            d="M-15 58V-8Q-15-22-7-28V-54H7V-28Q15-22 15-8V58Q0 66-15 58Z"
            fill="#2FA36B"
          />
          <path d="M-15 8H15V40H-15Z" fill={T.papel} />
          <path d="M-7-54H7" strokeWidth="9" />
        </g>
      </Tinta>
      <Peon
        transform="translate(34 178) scale(.66)"
        color={T.tomate}
        cara={3}
      />
      <Peon transform="translate(208 178) scale(.66)" color={T.azul} cara={1} />
      <Peon transform="translate(120 244) scale(.6)" color={T.rosa} cara={4} />
      <Letrero x={96} y={48} size={44} w={160} rot={-3}>
        Verdad
      </Letrero>
      <Letrero x={146} y={86} size={42} w={148} fill={T.tomate} rot={-3}>
        o reto
      </Letrero>
    </>
  );
}
function Escape() {
  return (
    <>
      <Fondo c="#16304F" />
      <path
        d="M120 104L-20 60V150ZM120 104L260 40V160Z"
        fill={T.sol}
        opacity=".85"
      />
      <g fill={T.papel}>
        {[
          [22, 30],
          [64, 18],
          [210, 24],
          [28, 190],
          [216, 188],
          [180, 14],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" />
        ))}
      </g>
      <Tinta>
        <path d="M96 128H144L156 236H84Z" fill={T.papel} />
        <path
          d="M93 154H147L150 180H90ZM87 206H153L156 236H84Z"
          fill={T.tomate}
        />
        <path d="M88 118H152V130H88Z" fill={T.tinta} />
        <path d="M100 90H140V118H100Z" fill={T.sol} />
        <path d="M94 90L120 70 146 90Z" fill={T.tomate} />
        <path d="M112 236V216a8 8 0 0 1 16 0V236Z" fill={T.tinta} />
        <path
          d="M0 224Q20 210 40 224T80 224V244H0ZM160 224Q180 210 200 224T240 224V244H160Z"
          fill={T.azul}
        />
        <g transform="translate(196 206) rotate(-28)">
          <circle r="13" fill="none" stroke={T.sol} strokeWidth="8" />
          <path d="M14 0H50M42 0V12M50 0V10" stroke={T.sol} strokeWidth="8" />
        </g>
      </Tinta>
      <Letrero x={120} y={52} size={37} w={204} rot={-3}>
        Escape room
      </Letrero>
    </>
  );
}
function Palmera() {
  return (
    <>
      <Fondo c={T.sol} />
      <path d={rayos(120, 176, 16)} fill="#FFDB73" />
      <Tinta>
        <ellipse cx="120" cy="204" rx="104" ry="27" fill="#0F5B45" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <rect
              key={i}
              x="-15"
              y="-10"
              width="30"
              height="20"
              rx="3"
              fill={T.tomate}
              strokeWidth="3"
              transform={`translate(${120 + 78 * Math.cos(a)} ${204 + 16 * Math.sin(a)}) rotate(${i * 40})`}
            />
          );
        })}
        <path d="M98 204L106 134H134L142 204Z" fill="#CDEBF7" />
        {[
          [-46, 8],
          [-22, -16],
          [10, -20],
          [44, 0],
        ].map(([r, y], i) => (
          <g
            key={r}
            transform={`translate(${120 + r * 0.7} ${122 + y * 0.5}) rotate(${r})`}
          >
            <rect
              x="-18"
              y="-34"
              width="36"
              height="52"
              rx="4"
              fill={T.papel}
            />
            <circle
              r="8"
              cy="-8"
              fill={[T.sol, T.tomate, T.azul, "#2FA36B"][i]}
            />
          </g>
        ))}
      </Tinta>
      <Letrero x={120} y={54} size={42} w={196} fill="#6CC08B" rot={-3}>
        La palmera
      </Letrero>
    </>
  );
}
export default {
  stratego: Stratego,
  trenes: Trenes,
  cluedo: Cluedo,
  intelect: Intelect,
  simon: Simon,
  tabu: Tabu,
  quien: Quien,
  flota: Flota,
  tres: Tres,
  cuatro: Cuatro,
  patata: Patata,
  escalera: Escalera,
  furor: Furor,
  verdad: Verdad,
  escape: Escape,
  palmera: Palmera,
};
