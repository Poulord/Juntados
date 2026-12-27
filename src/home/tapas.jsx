// La tapa de la caja de cada juego. Todas dibujadas a mano en SVG, sin imágenes.
import React from "react";
import nuevas from "./tapas-nuevas.jsx";
import {
  T,
  Tinta,
  Rotulo,
  Peon,
  Cara,
  Palo,
  Carta,
  Jarra,
  Bocadillo,
} from "./dibujos.jsx";

const sector = (r, a, b, x = 0, y = 0) => {
  const p = (g) =>
    `${x + r * Math.sin((g * Math.PI) / 180)} ${y - r * Math.cos((g * Math.PI) / 180)}`;
  return `M${x} ${y}L${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}Z`;
};
const rayos = (x, y, n, r = 340) =>
  Array.from({ length: n }, (_, i) =>
    sector(r, (i * 360) / n, ((i + 0.5) * 360) / n, x, y),
  ).join("");
const hex = (x, y, r) =>
  "M" +
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${x + r * Math.cos(a)} ${y + r * Math.sin(a)}`;
  }).join("L") +
  "Z";
const Fondo = ({ c, w = 240 }) => <rect width={w} height="240" fill={c} />;

function Catan() {
  const arbol = "M0-16L11 2H5L13 14H-13L-5 2H-11Z";
  return (
    <>
      <Fondo c={T.azul} w="320" />
      <path
        d="M10 96q10-9 20 0t20 0M262 104q10-9 20 0t20 0M6 176q10-9 20 0t20 0M274 172q10-9 20 0t20 0M14 226q10-9 20 0t20 0M258 226q10-9 20 0t20 0"
        fill="none"
        stroke={T.papel}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Tinta>
        <path
          d="M76 106L125 70L160 84L196 70L244 106L280 150V204L262 250H58L40 204V150Z"
          fill="#FFE7A3"
          strokeWidth="5"
        />
        <path d={hex(125, 118, 40)} fill="#4DA167" />
        <path d={hex(195, 118, 40)} fill={T.sol} />
        <path d={hex(90, 178, 40)} fill={T.tomate} />
        <path d={hex(160, 178, 40)} fill="#A6D65C" />
        <path d={hex(230, 178, 40)} fill="#B9B4AD" />
        <path d={hex(125, 238, 40)} fill={T.sol} />
        <path d={hex(195, 238, 40)} fill="#4DA167" />
      </Tinta>
      <Tinta w="3">
        <path d={arbol} transform="translate(110 112)" fill={T.verde} />
        <path d={arbol} transform="translate(139 122)" fill={T.verde} />
        <path
          d="M180 140Q178 118 184 98M196 142V96M212 140Q214 118 208 98"
          fill="none"
        />
        <path
          d="M184 98l-7 8M184 98l6 9M196 94l-7 10M196 94l7 10M208 98l-6 9M208 98l7 8"
          fill="none"
        />
        <path
          d="M68 168H92V180H68ZM92 168H114V180H92ZM76 180H102V192H76Z"
          fill={T.papel}
        />
        <path d="M204 194L222 162L232 178L240 166L256 194Z" fill={T.papel} />
      </Tinta>
      <Tinta>
        <path d="M146 194v12M154 196v10M168 196v10M175 194v12" fill="none" />
        <path
          d="M138 180Q132 164 146 162Q150 150 162 156Q176 148 180 162Q194 166 186 180Q188 196 174 194Q162 204 152 195Q136 198 138 180Z"
          fill={T.papel}
        />
        <path
          d="M128 168Q144 158 150 170Q150 188 139 188Q128 186 128 168Z"
          fill={T.tinta}
        />
      </Tinta>
      <circle cx="136" cy="173" r="2.6" fill={T.papel} />
      <circle cx="144" cy="173" r="2.6" fill={T.papel} />
      <Tinta>
        <path d="M150 132V114L164 100L178 114V132Z" fill={T.tomate} />
        <path d="M242 142V122H260V130H274V142Z" fill={T.rosa} />
        <path d="M242 122L251 111L260 122Z" fill={T.rosa} />
      </Tinta>
      <Rotulo
        x={160}
        y={67}
        size={76}
        w={244}
        fill={T.sol}
        borde={12}
        sombra={6}
      >
        CATAN
      </Rotulo>
    </>
  );
}

function Trivial() {
  const cs = [T.azul, T.rosa, T.sol, T.tomate, T.papel, "#8FD3F4"];
  return (
    <>
      <Fondo c={T.verde} w="320" />
      <path d={rayos(140, 160, 16)} fill="#17705A" />
      <Tinta w="5">
        <circle cx="136" cy="162" r="84" fill={T.tinta} />
        {cs.slice(1).map((c, i) => (
          <path
            key={c}
            d={sector(74, 72 + i * 60, 132 + i * 60, 136, 162)}
            fill={c}
          />
        ))}
        <circle cx="136" cy="162" r="17" fill={T.papel} />
      </Tinta>
      <Tinta w="5">
        <path d="M246 182l-6 32h-13M272 176l12 30h12" fill="none" />
        <path d="M222 142l-22-6M296 126l14-22" fill="none" />
        <path d="M212 118Q244 92 296 98L268 186Z" fill={T.azul} />
        <path
          d="M212 118Q244 92 296 98L292 111Q246 106 219 128Z"
          fill={T.papel}
        />
      </Tinta>
      <g transform="translate(261 139) rotate(-8)">
        <circle cx="-8" cy="-5" r="9" fill={T.papel} />
        <circle cx="11" cy="-5" r="9" fill={T.papel} />
        <g transform="scale(1.25)">
          <Cara tipo={1} />
        </g>
      </g>
      <Rotulo
        x={158}
        y={64}
        size={66}
        w={272}
        rot={-4}
        borde={12}
        sombra={6}
        fill={T.sol}
      >
        TRIVIAL
      </Rotulo>
    </>
  );
}

function Monopoly() {
  const casa = (x, y, c, s = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30 0V-34L0-60L30-34V0Z" fill={c} />
      <path d="M14-50V-66H24V-40" fill={c} />
    </g>
  );
  return (
    <>
      <Fondo c="#8FD3F4" />
      <circle
        cx="198"
        cy="98"
        r="24"
        fill={T.sol}
        stroke={T.tinta}
        strokeWidth="4"
      />
      <Tinta>
        <path d="M-10 214H250V250H-10Z" fill={T.verde} />
        {casa(24, 214, T.rosa, 1.05)}
        {casa(190, 214, T.papel, 1.05)}
        {casa(92, 220, T.tomate, 1.6)}
      </Tinta>
      <g transform="translate(88 178) scale(1.45)">
        <Cara tipo={5} />
      </g>
      <Tinta>
        <path d="M182 240V200" fill="none" strokeWidth="7" />
        <g transform="translate(180 196) rotate(5)">
          <rect x="-46" y="-19" width="92" height="38" rx="3" fill={T.sol} />
          <text
            className="rotulo-texto"
            textAnchor="middle"
            y="6"
            fontSize="15"
            stroke="none"
            fill={T.tinta}
            textLength="78"
            lengthAdjust="spacingAndGlyphs"
          >
            HIPOTECADA
          </text>
        </g>
      </Tinta>
      <Tinta w="5">
        <rect x="8" y="16" width="224" height="58" fill={T.tomate} />
      </Tinta>
      <Rotulo x={120} y={60} size={44} w={202} borde={0} sombra={0}>
        MONOPOLY
      </Rotulo>
    </>
  );
}

function Impostor() {
  return (
    <>
      <Fondo c={T.rosa} />
      <path d={rayos(120, 210, 18)} fill="#FFB7D3" />
      {[36, 204].map((x, i) => (
        <Peon
          key={x}
          transform={`translate(${x} 196) scale(1.05)`}
          color={T.azul}
          cara={i ? 3 : 0}
        />
      ))}
      {[78, 162].map((x, i) => (
        <Peon
          key={x}
          transform={`translate(${x} 214) scale(1.15)`}
          color={T.azul}
          cara={i ? 0 : 2}
        />
      ))}
      <g transform="translate(120 238) scale(1.5)">
        <Peon color={T.tomate} cara={4} />
        <Tinta w="3">
          <circle cx="-9" cy="-60" r="8" fill={T.papel} />
          <circle cx="9" cy="-60" r="8" fill={T.papel} />
          <path d="M-1-60H1M-17-61l-7-3M17-61l7-3" fill="none" />
          <path d="M-4-57Q-9-44 0-45Q9-44 4-57Z" fill={T.rosa} />
          <path
            d="M-17-43Q-8-50 0-43Q8-50 17-43Q9-34 0-39Q-9-34-17-43Z"
            fill={T.tinta}
          />
        </Tinta>
        <circle cx="-6" cy="-60" r="3" fill={T.tinta} />
        <circle cx="12" cy="-60" r="3" fill={T.tinta} />
      </g>
      <Rotulo
        x={50}
        y={42}
        size={38}
        w={44}
        rot={-5}
        fill={T.sol}
        borde={8}
        sombra={3}
      >
        El
      </Rotulo>
      <Rotulo x={122} y={84} size={48} w={208} rot={-3} fill={T.sol} borde={10}>
        Impostor
      </Rotulo>
    </>
  );
}

function Cartas() {
  return (
    <>
      <Fondo c={T.papel} />
      <g transform="translate(120 166) rotate(3)">
        <Carta w={96} h={132} fill={T.tomate} />
      </g>
      <g transform="translate(62 180) rotate(-7)">
        <Carta w={108} h={150} fill={T.tinta} />
        <g className="rotulo-texto" fontSize="16" fill={T.papel}>
          <text x="-44" y="-40">
            ¿Qué arruinó
          </text>
          <text x="-44" y="-20">
            la boda?
          </text>
        </g>
        <path d="M-42 8H36" stroke={T.papel} strokeWidth="4" />
      </g>
      <g transform="translate(180 186) rotate(8)">
        <Carta w={104} h={150} />
        <g className="rotulo-texto" fontSize="16" fill={T.tinta}>
          <text x="-42" y="-42">
            Mi cuñado
          </text>
          <text x="-42" y="-22">
            explicando
          </text>
          <text x="-42" y="-2">
            el vino.
          </text>
        </g>
      </g>
      <rect width="240" height="88" fill={T.tinta} />
      <g fill={T.papel} className="rotulo-titulo" fontSize="31">
        <text x="14" y="34" textLength="184" lengthAdjust="spacingAndGlyphs">
          Cartas contra
        </text>
        <text
          x="14"
          y="70"
          textLength="212"
          lengthAdjust="spacingAndGlyphs"
          fill={T.sol}
        >
          la humanidad
        </text>
      </g>
    </>
  );
}

function Ruleta() {
  const cs = [T.tomate, T.sol, T.azul, T.papel, T.verde, T.rosa];
  const cortes = [0, 95, 140, 200, 235, 305, 360];
  return (
    <>
      <Fondo c={T.azul} />
      <circle cx="120" cy="154" r="112" fill="#4A92DE" />
      <g transform="rotate(-14 120 154)">
        <Tinta w="5">
          <circle cx="120" cy="154" r="86" fill={T.tinta} />
          {cs.map((c, i) => (
            <path
              key={c}
              d={sector(78, cortes[i], cortes[i + 1], 120, 154)}
              fill={c}
            />
          ))}
        </Tinta>
        <g className="rotulo-texto" fontSize="18" fill={T.tinta}>
          <text x="146" y="138" transform="rotate(-43 120 154) translate(6 20)">
            Pizza
          </text>
          <text x="80" y="204">
            Tú
          </text>
        </g>
      </g>
      <g transform="translate(120 154)">
        <Tinta w="5">
          <circle r="25" fill={T.papel} />
        </Tinta>
        <g transform="scale(1.1)">
          <Cara tipo={3} />
        </g>
      </g>
      <Tinta w="5">
        <path d="M102 54H138L120 88Z" fill={T.tomate} />
      </Tinta>
      <Rotulo x={120} y={50} size={46} w={200} fill={T.sol} rot={-2} borde={10}>
        La ruleta
      </Rotulo>
    </>
  );
}

function Pinturillo() {
  return (
    <>
      <Fondo c={T.sol} />
      <Tinta w="5">
        <path d="M24 78L212 70L220 222L30 226Z" fill={T.papel} />
      </Tinta>
      <g
        fill="none"
        stroke={T.azul}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M62 148Q50 110 70 104L82 122Q98 114 112 122L128 100Q142 112 130 150Q134 180 98 180Q62 184 62 148Z" />
        <path d="M130 158Q176 140 182 176Q184 200 164 204M92 180V204M112 178V206M150 196V208M40 144L70 150M40 164L70 160M124 150L148 142M124 160L150 164" />
        <path d="M184 180Q206 178 200 150" />
        <path d="M80 142v5M108 140v6M90 160Q96 168 102 158" />
      </g>
      <Tinta>
        <g transform="translate(190 118) rotate(38)">
          <path d="M-11-66H11V26L0 50L-11 26Z" fill={T.tomate} />
          <path d="M-11 26H11L0 50Z" fill="#FFE7A3" />
          <path d="M-11-66H11V-48H-11Z" fill={T.rosa} />
          <path d="M-4 41H4L0 50Z" fill={T.azul} />
        </g>
      </Tinta>
      <Rotulo
        x={108}
        y={50}
        size={43}
        w={190}
        fill={T.papel}
        rot={-3}
        borde={10}
      >
        Pinturillo 2
      </Rotulo>
    </>
  );
}

function Gartic() {
  return (
    <>
      <Fondo c={T.verde} />
      <path
        d="M34 156C-6 190 30 236 74 214S130 226 160 214S250 224 222 150S190 96 206 82"
        fill="none"
        stroke={T.sol}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <Tinta w="5">
        <path d="M66 210Q62 150 94 132H148Q180 150 176 210Z" fill={T.tomate} />
        <circle cx="121" cy="174" r="28" fill={T.papel} />
        <path
          d="M34 140Q30 104 62 100Q120 84 180 100Q212 104 208 140Q206 152 190 150L172 146Q160 142 162 128Q120 120 80 128Q82 142 70 146L52 150Q36 152 34 140Z"
          fill={T.rosa}
        />
      </Tinta>
      <g transform="translate(121 173) scale(1.5)">
        <Cara tipo={4} />
      </g>
      <Rotulo x={86} y={44} size={42} w={130} fill={T.sol} borde={9} rot={-4}>
        Gartic
      </Rotulo>
      <Rotulo
        x={160}
        y={78}
        size={38}
        w={122}
        fill={T.papel}
        borde={9}
        rot={-4}
      >
        Phone
      </Rotulo>
    </>
  );
}

function Kahoot() {
  return (
    <>
      <Fondo c={T.tomate} />
      <path d={rayos(120, 150, 14)} fill="#F4694D" />
      <Tinta w="5">
        <path
          d="M58 238L74 88Q76 78 86 78H156Q166 78 168 88L184 238Z"
          fill={T.tinta}
        />
        <path d="M86 92H121V148H80Z" fill={T.sol} />
        <path d="M121 92H156L162 148H121Z" fill={T.azul} />
        <path d="M80 148H121V204H74Z" fill={T.rosa} />
        <path d="M121 148H162L168 204H121Z" fill={T.papel} />
        <path
          d="M250 170L186 136Q170 128 162 138Q158 148 172 156L196 172Q180 180 190 194Q190 208 204 210Q214 222 250 214Z"
          fill="#FFE7A3"
        />
      </Tinta>
      <Tinta w="5">
        <circle cx="42" cy="118" r="29" fill={T.papel} />
        <path d="M42 100V118L54 126M34 82H50" fill="none" />
      </Tinta>
      <Rotulo x={120} y={58} size={56} w={192} fill={T.sol} borde={11} rot={2}>
        Kahoot
      </Rotulo>
    </>
  );
}

function Uno() {
  return (
    <>
      <Fondo c={T.sol} />
      <path d={rayos(120, 250, 20, 400)} fill="#FFD75E" />
      {[
        [58, 168, -26, T.azul],
        [92, 152, -9, "#4DA167"],
      ].map(([x, y, r, c]) => (
        <g key={c} transform={`translate(${x} ${y}) rotate(${r})`}>
          <Carta w={74} h={108} fill={T.papel} />
          <rect x="-29" y="-46" width="58" height="92" rx="4" fill={c} />
        </g>
      ))}
      <g transform="translate(150 146) rotate(12)">
        <Carta w={86} h={124} />
        <rect x="-35" y="-54" width="70" height="108" rx="4" fill={T.tomate} />
        <Rotulo x={0} y={26} size={78} w={38} borde={8} sombra={4}>
          1
        </Rotulo>
      </g>
      <Tinta w="5">
        <path
          d="M116 250Q92 214 104 200Q118 192 130 208L136 196Q150 186 156 200Q170 190 176 206Q192 200 192 220L188 250Z"
          fill={T.rosa}
        />
      </Tinta>
      <Rotulo
        x={88}
        y={72}
        size={74}
        w={142}
        fill={T.papel}
        rot={-7}
        borde={12}
        sombra={6}
      >
        UNO
      </Rotulo>
    </>
  );
}

function Poker() {
  const ficha = (x, y, c) => (
    <g key={x + "-" + y}>
      <path d={`M${x - 32} ${y}v11a32 11 0 0 0 64 0v-11`} fill={c} />
      <ellipse cx={x} cy={y} rx="32" ry="11" fill={c} />
      <ellipse cx={x} cy={y} rx="18" ry="6" fill={T.papel} />
    </g>
  );
  return (
    <>
      <Fondo c={T.verde} />
      <Tinta w="5">
        <path
          d="M120 54C132 86 186 104 186 146C186 178 150 184 132 166L146 212H94L108 166C90 184 54 178 54 146C54 104 108 86 120 54Z"
          fill={T.tinta}
          stroke={T.papel}
        />
      </Tinta>
      <g fill={T.sol} stroke={T.papel} strokeWidth="4" strokeLinejoin="round">
        <path d="M70 122H114V136Q112 150 92 150T70 136ZM126 122H170V136Q168 150 148 150T126 136Z" />
        <path d="M114 128H126" />
      </g>
      <path
        d="M104 166H138"
        stroke={T.papel}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Tinta>
        {[216, 202, 188].map((y) => ficha(46, y, T.tomate))}
        {[218, 204].map((y) => ficha(200, y, T.azul))}
        {ficha(194, 190, T.rosa)}
      </Tinta>
      <Rotulo
        x={120}
        y={56}
        size={56}
        w={178}
        fill={T.papel}
        borde={11}
        rot={-3}
      >
        Poker
      </Rotulo>
    </>
  );
}

export const Rey = ({ guino = true }) => (
  <Tinta w="5">
    <path d="M-44 44Q-60 104-66 130H66Q60 104 44 44Z" fill={T.tomate} />
    <path d="M-40-30H40V30Q40 84 0 84T-40 30Z" fill="#FFE1C2" />
    <path
      d="M-42 14Q-20 4 0 16Q20 4 42 14Q46 92 0 100Q-46 92-42 14Z"
      fill={T.papel}
    />
    <path d="M-46-24L-54-74L-26-52L0-84L26-52L54-74L46-24Z" fill={T.sol} />
    <path d="M-46-36H46" fill="none" />
    <circle cx="-18" cy="-4" r="4" fill={T.tinta} />
    {guino ? (
      <path d="M8-4Q18-12 28-4" fill="none" />
    ) : (
      <circle cx="18" cy="-4" r="4" fill={T.tinta} />
    )}
    <path d="M-4 0Q8 8-2 14" fill="none" />
    <path d="M-14 34H18Q14 48 4 46Q-10 46-14 34Z" fill={T.tinta} />
    {guino && <path d="M2 40Q16 34 18 48Q14 60 6 50Z" fill={T.rosa} />}
  </Tinta>
);

function Mus() {
  return (
    <>
      <Fondo c={T.tomate} />
      <path d={rayos(96, 170, 18, 320)} fill="#F4694D" />
      <g transform="translate(88 170)">
        <Rey />
      </g>
      <Bocadillo x={184} y={116} w={104} h={40} />
      <text
        x="184"
        y="123"
        className="rotulo-texto"
        fontSize="20"
        textAnchor="middle"
        fill={T.tinta}
      >
        ¡Órdago!
      </text>
      <Rotulo
        x={166}
        y={74}
        size={76}
        w={134}
        fill={T.sol}
        borde={12}
        sombra={6}
        rot={4}
      >
        Mus
      </Rotulo>
    </>
  );
}

function Bingo() {
  const bola = (x, y, r, c, n) => (
    <g key={n} transform={`translate(${x} ${y})`}>
      <Tinta>
        <circle r={r} fill={c} />
        <circle r={r * 0.62} fill={T.papel} strokeWidth="3" />
      </Tinta>
      <text
        className="rotulo-texto"
        textAnchor="middle"
        y={r * 0.25}
        fontSize={r * 0.72}
        fill={T.tinta}
      >
        {n}
      </text>
    </g>
  );
  const pato = (x) => (
    <g transform={`translate(${x} 0)`}>
      <Tinta w="5">
        <path d="M-26-46L-40-39L-25-34" fill={T.tomate} />
        <path
          d="M-6-64Q-28-64-26-44Q-24-34-14-30Q-34-22-32 0Q-30 22 0 22H16Q36 20 38-12Q24-2 12-14Q2-22 8-34Q18-62-6-64Z"
          fill={T.sol}
        />
      </Tinta>
      <circle cx="-11" cy="-48" r="4" fill={T.tinta} />
    </g>
  );
  return (
    <>
      <Fondo c={T.rosa} />
      {bola(36, 196, 32, T.tomate, 15)}
      {bola(204, 200, 32, T.verde, 88)}
      {bola(26, 118, 23, T.azul, 7)}
      {bola(216, 130, 24, T.sol, 90)}
      <g transform="translate(120 160)">
        <Tinta w="5">
          <circle r="66" fill={T.azul} />
          <circle r="52" fill={T.papel} />
        </Tinta>
        <g transform="translate(-19 14) scale(.62)">{pato(-4)}</g>
        <g transform="translate(23 14) scale(.62)">{pato(0)}</g>
        <text
          className="rotulo-texto"
          textAnchor="middle"
          y="44"
          fontSize="17"
          fill={T.tinta}
        >
          22
        </text>
      </g>
      <Rotulo
        x={120}
        y={66}
        size={64}
        w={208}
        fill={T.sol}
        borde={12}
        sombra={6}
        rot={-3}
      >
        BINGO
      </Rotulo>
    </>
  );
}

export const Caballito = ({ color, ...p }) => (
  <g {...p}>
    <Tinta w="4">
      <path d="M-8 30V130" fill="none" strokeWidth="11" />
      <path d="M-8 30V130" fill="none" stroke={T.papel} strokeWidth="4" />
      <path
        d="M-28 44L-24 0C-22-26-2-40 14-40L17-56L28-40C40-32 54-8 58 6C60 18 48 24 38 16L18 8C12 18 14 32 16 44Z"
        fill={color}
      />
      <path
        d="M-28 44Q-42 34-31 24Q-44 12-29 4Q-38-12-22-16Q-26-34-8-32Q-2-46 14-40Q0-30-6-16Q-14 4-14 44Z"
        fill={T.tinta}
      />
      <path
        d="M20-14L46 4M36 14L46-10"
        fill="none"
        stroke={T.papel}
        strokeWidth="4"
      />
    </Tinta>
    <circle
      cx="19"
      cy="-24"
      r="4.5"
      fill={T.papel}
      stroke={T.tinta}
      strokeWidth="3"
    />
  </g>
);

function Caballos() {
  return (
    <>
      <Fondo c="#8FD3F4" />
      <Tinta>
        <path d="M-10 172H250V250H-10Z" fill="#4DA167" />
        <path
          d="M-10 198H250M-10 224H250"
          fill="none"
          stroke={T.papel}
          strokeWidth="4"
          strokeDasharray="16 14"
        />
        <path d="M212 96h28v90h-28z" fill={T.papel} />
      </Tinta>
      <path
        d="M212 96h14v15h-14zM226 111h14v15h-14zM212 126h14v15h-14zM226 141h14v15h-14zM212 156h14v15h-14zM226 171h14v15h-14z"
        fill={T.tinta}
      />
      <Caballito
        color={T.rosa}
        transform="translate(120 134) scale(.72) rotate(6)"
      />
      <Caballito
        color={T.sol}
        transform="translate(56 158) scale(.86) rotate(10)"
      />
      <Caballito
        color={T.tomate}
        transform="translate(138 180) scale(1.05) rotate(12)"
      />
      <Rotulo
        x={120}
        y={36}
        size={30}
        w={150}
        fill={T.papel}
        borde={8}
        sombra={3}
      >
        Apuesta de
      </Rotulo>
      <Rotulo x={120} y={78} size={48} w={206} fill={T.sol} borde={10}>
        Caballos
      </Rotulo>
    </>
  );
}

/* Libretos: juegos que se explican aquí y se juegan en la mesa de verdad. */
function El40() {
  return (
    <>
      <Fondo c={T.sol} />
      <Rotulo
        x={48}
        y={52}
        size={42}
        w={56}
        fill={T.papel}
        borde={9}
        sombra={4}
        rot={-6}
      >
        El
      </Rotulo>
      <Rotulo
        x={70}
        y={184}
        size={168}
        w={104}
        fill={T.tomate}
        borde={14}
        sombra={8}
      >
        4
      </Rotulo>
      <g transform="translate(166 150) scale(1.45)">
        <Jarra />
        <g transform="translate(0 6)">
          <Cara tipo={1} />
        </g>
      </g>
      <Bocadillo x={164} y={40} w={138} h={40} />
      <text
        x="164"
        y="46"
        className="rotulo-texto"
        fontSize="18"
        textAnchor="middle"
        fill={T.tinta}
      >
        ¡Beben todos!
      </text>
    </>
  );
}
function Camavinga() {
  return (
    <>
      <Fondo c={T.azul} />
      <g transform="translate(172 232) scale(1.55)">
        <Peon color={T.rosa} cara={1} />
        <Tinta w="3">
          <path d="M-11-54H11Q12-37 0-37T-11-54Z" fill={T.tomate} />
        </Tinta>
      </g>
      {["1", "2", "3"].map((n, i) => (
        <Rotulo
          key={n}
          x={30 + i * 38}
          y={214 - i * 14}
          size={46 - i * 4}
          w={22}
          fill={[T.sol, T.papel, T.rosa][i]}
          borde={9}
          sombra={4}
          rot={-10 + i * 8}
        >
          {n}
        </Rotulo>
      ))}
      <Tinta w="5">
        <path
          d="M8 34L36 40L48 16L74 34L104 10L124 32L160 10L170 32L206 14L208 38L234 42L218 64L236 92L204 92L186 116L160 98L138 126L124 102L88 118L78 98L44 110L42 90L8 92L22 64Z"
          fill={T.sol}
        />
      </Tinta>
      <text
        x="121"
        y="76"
        className="rotulo-titulo"
        fontSize="32"
        textAnchor="middle"
        textLength="172"
        lengthAdjust="spacingAndGlyphs"
        fill={T.tinta}
      >
        ¡Camavinga!
      </text>
    </>
  );
}
function Cinquillo() {
  const palos = ["oros", "copas", "espadas", "bastos"];
  return (
    <>
      <Fondo c={T.verde} />
      {palos.map((p, i) => (
        <g key={p}>
          {i !== 2 && (
            <Carta
              w={46}
              h={60}
              n="6"
              transform={`translate(${36 + i * 56} 102)`}
            />
          )}
          {i !== 1 && i !== 3 && (
            <Carta
              w={46}
              h={60}
              n="4"
              transform={`translate(${36 + i * 56} 214)`}
            />
          )}
          <Carta
            w={50}
            h={74}
            n="5"
            palo={p}
            transform={`translate(${36 + i * 56} 156) rotate(${[-3, 2, -1, 4][i]})`}
          />
        </g>
      ))}
      <Tinta w="5">
        <rect x="-10" y="-10" width="260" height="82" fill={T.rosa} />
      </Tinta>
      <Rotulo
        x={120}
        y={53}
        size={46}
        w={214}
        fill={T.papel}
        borde={10}
        rot={-2}
      >
        El cinquillo
      </Rotulo>
    </>
  );
}
function Tute() {
  return (
    <>
      <Fondo c={T.azul} />
      <path d={rayos(120, 190, 16)} fill="#4A92DE" />
      <g transform="translate(70 178) rotate(-7) scale(.92)">
        <Carta w={112} h={150} fill={T.papel} />
        <g transform="translate(0 8) scale(.62)">
          <Rey guino={false} />
        </g>
      </g>
      <g transform="translate(168 182) rotate(9) scale(.92)">
        <Carta w={112} h={150} fill={T.papel} />
        <Caballito color={T.sol} transform="translate(-8 0) scale(.78)" />
        <Carta w={112} h={150} fill="none" />
      </g>
      <Bocadillo x={156} y={92} w={150} h={38} fill={T.sol} />
      <text
        x="156"
        y="99"
        className="rotulo-texto"
        fontSize="18"
        textAnchor="middle"
        fill={T.tinta}
      >
        ¡Las cuarenta!
      </text>
      <Rotulo
        x={84}
        y={66}
        size={68}
        w={140}
        fill={T.papel}
        borde={12}
        sombra={6}
        rot={-5}
      >
        Tute
      </Rotulo>
    </>
  );
}

/* Por estrenar: el paquete sigue envuelto y solo asoma una pista. */
function Paquete({
  papel,
  dibujo,
  cuerda = T.papel,
  nombre,
  w,
  size = 26,
  children,
}) {
  return (
    <>
      <Fondo c={papel} />
      {dibujo}
      <Tinta w="4">
        <path d="M112-10H128V250H112ZM-10 172H250V188H-10Z" fill={cuerda} />
        <path
          d="M120 180Q70 120 62 154T120 180Q172 120 180 154T120 180L92 224M120 180L150 226"
          fill="none"
          strokeWidth="14"
        />
        <path
          d="M120 180Q70 120 62 154T120 180Q172 120 180 154T120 180L92 224M120 180L150 226"
          fill="none"
          stroke={cuerda}
          strokeWidth="7"
        />
        <circle cx="120" cy="180" r="11" fill={cuerda} />
      </Tinta>
      {children}
      <g transform="translate(120 66) rotate(-4)">
        <Tinta w="4">
          <path d="M-104-30H86L106 0L86 30H-104Z" fill={T.papel} />
          <circle cx="88" r="5" fill={T.tinta} />
        </Tinta>
        <text
          className="rotulo-titulo"
          x="-10"
          y="10"
          textAnchor="middle"
          fontSize={size}
          textLength={w}
          lengthAdjust="spacingAndGlyphs"
          fill={T.tinta}
        >
          {nombre}
        </text>
      </g>
    </>
  );
}
const lunares = (c, d) => (
  <g fill={c}>
    {Array.from({ length: 30 }, (_, i) => (
      <path
        key={i}
        d={d}
        transform={`translate(${(i % 5) * 54 + (Math.floor(i / 5) % 2 ? 38 : 11)} ${Math.floor(i / 5) * 44 + 8})`}
      />
    ))}
  </g>
);
const Dni = () => (
  <Paquete
    papel="#8FD3F4"
    cuerda={T.tomate}
    nombre="Juego de los DNI"
    w={168}
    size={23}
    dibujo={lunares(
      T.azul,
      "M-13-8H13V8H-13ZM-9-4V4H-2V-4ZM2-3H9V-1H2ZM2 2H9V4H2Z",
    )}
  />
);
const Pasapalabra = () => (
  <Paquete
    papel={T.azul}
    cuerda={T.papel}
    nombre="Pasapalabra"
    w={160}
    size={27}
    dibujo={lunares("#4F97E0", "M0-14A14 14 0 1 0 .1-14ZM0-8A8 8 0 1 1-.1-8Z")}
  />
);
const Cifras = () => (
  <Paquete
    papel="#6CC08B"
    cuerda={T.sol}
    nombre="Cifras y letras"
    w={166}
    size={25}
    dibujo={lunares(
      "#0F5B45",
      "M-13-10H-5V10H-9V-6H-13ZM0-10H12V10H8V3H4V10H0ZM4-6V-1H8V-6Z",
    )}
  />
);
const PartyGo = () => (
  <Paquete
    papel={T.sol}
    cuerda={T.tomate}
    nombre="Party & Co."
    w={156}
    size={28}
    dibujo={lunares(
      "#F58A1F",
      "M0-14L4-4 14-4 6 3 9 14 0 7-9 14-6 3-14-4-4-4Z",
    )}
  />
);
const Oros = () => (
  <Paquete
    papel={T.rosa}
    cuerda={T.sol}
    nombre="La Puta de Oros"
    w={166}
    size={24}
    dibujo={lunares(T.tomate, "M0-13A13 13 0 1 0 .1-13ZM0-6L6 0L0 6L-6 0Z")}
  />
);

const tapas = {
  catan: Catan,
  trivial: Trivial,
  monopoly: Monopoly,
  impostor: Impostor,
  cartas: Cartas,
  ruleta: Ruleta,
  pinturillo: Pinturillo,
  gartic: Gartic,
  kahoot: Kahoot,
  uno: Uno,
  poker: Poker,
  mus: Mus,
  bingo: Bingo,
  caballos: Caballos,
  el40: El40,
  camavinga: Camavinga,
  cinquillo: Cinquillo,
  tute: Tute,
  dni: Dni,
  oros: Oros,
  pasapalabra: Pasapalabra,
  cifras: Cifras,
  partygo: PartyGo,
  ...nuevas,
};
export default function Tapa({ id }) {
  const Dibujo = tapas[id];
  const ancha = id === "catan" || id === "trivial";
  return (
    <svg
      className="tapa"
      viewBox={`0 0 ${ancha ? 320 : 240} 240`}
      aria-hidden="true"
      focusable="false"
    >
      {Dibujo && <Dibujo />}
    </svg>
  );
}
