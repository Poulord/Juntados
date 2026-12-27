// Las cuatro salas, en lienzos de 1000 × 640. Todo lo que se puede tocar va en <Toca>.
import React, { useId, useState } from "react";
import { ESTRELLAS, SIMBOLOS } from "./datos.js";
import { Bandera, K, Objeto, Rueda, Simbolo } from "./Dibujos.jsx";

// Centro de cada cosa, para señalarla a los demás.
export const SITIOS = {
  nevera: [95, 330],
  azulejos: [382, 232],
  cajon: [400, 418],
  reloj: [610, 95],
  lata: [765, 160],
  gato: [640, 470],
  rejilla: [230, 575],
  cuerda: [858, 215],
  puerta: [935, 330],
  trampilla: [470, 575],
  ventana: [250, 120],
  diario: [330, 372],
  abrelatas: [210, 392],
  radio: [455, 350],
  mapa: [330, 160],
  cuadro: [625, 150],
  baul: [770, 490],
  volver: [60, 350],
  cama: [780, 330],
  tubos: [330, 230],
  valvulas: [610, 215],
  palancas: [840, 230],
  farol: [90, 200],
  generador: [560, 480],
  escalera: [900, 500],
  lente: [500, 270],
  cielo: [190, 180],
  placa: [830, 230],
  lampara: [500, 270],
  senal: [760, 510],
  barco: [190, 330],
};
export const Toca = ({ id, nombre, quien, children, x, y, w, h }) => (
  <g
    className="es-toca"
    role="button"
    tabIndex={0}
    aria-label={nombre}
    data-drop={id}
    onClick={() => quien(id)}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        quien(id);
      }
    }}
  >
    {/* Zona generosa: con el dedo cuesta acertar en lo pequeño. */}
    <rect x={x} y={y} width={w} height={h} rx="16" className="es-zona" />
    {children}
  </g>
);
const Suelto = ({ id, x, y, s = 0.6 }) => (
  <svg
    x={x}
    y={y}
    width={100 * s}
    height={100 * s}
    viewBox="0 0 100 100"
    className="es-suelto"
  >
    <Objeto id={id} />
  </svg>
);
const Noche = ({ x, y, w, h }) => (
  <>
    <rect x={x} y={y} width={w} height={h} fill="#1B3A61" />
    <path
      className="es-lluvia"
      d={Array.from(
        { length: 14 },
        (_, i) =>
          `M${x + 8 + ((i * 37) % (w - 14))} ${y + 6 + ((i * 53) % (h - 34))}l-7 22`,
      ).join("")}
      stroke="#8FD3F4"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </>
);
export const Reloj = ({ hora, minuto, r = 44 }) => {
  const m = minuto * 6,
    h = hora * 30 + minuto / 2;
  return (
    <g {...K}>
      <circle r={r} fill="#fff" strokeWidth={r / 6} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${-r * 0.84}V${-r * (i % 3 ? 0.76 : 0.66)}`}
          transform={`rotate(${i * 30})`}
          strokeWidth={r / 16}
        />
      ))}
      <path
        d={`M0 0V${-r * 0.46}`}
        transform={`rotate(${h})`}
        strokeWidth={r / 8}
      />
      <path
        d={`M0 0V${-r * 0.7}`}
        transform={`rotate(${m})`}
        strokeWidth={r / 13}
        stroke="#EE4B2B"
      />
      <circle r={r / 14} fill="#17130F" />
    </g>
  );
};
export function Cocina({ s, toca }) {
  const h = s.hecho,
    v = s.ver,
    esta = (o) => !s.cogidos.includes(o);
  return (
    <>
      <rect width="1000" height="640" fill="#7FB8A4" />
      <path
        d={Array.from({ length: 13 }, (_, i) => `M${i * 80 + 20} 0V500`).join(
          "",
        )}
        stroke="#71AA96"
        strokeWidth="22"
      />
      <rect y="490" width="1000" height="150" fill="#B97A48" />
      <path
        d="M0 490H1000M0 540H1000M0 590H1000M120 490V540M420 490V540M760 490V540M250 540V590M600 540V590M900 540V590M80 590V640M520 590V640M800 590V640"
        stroke="#8A5530"
        strokeWidth="4"
      />
      <Toca
        id="ventana"
        nombre="Ventana"
        quien={toca}
        x={175}
        y={42}
        w={150}
        h={132}
      >
        <Noche x={185} y={52} w={130} h={112} />
        <path
          d="M185 52H315V164H185ZM250 52V164M185 108H315"
          fill="none"
          {...K}
          strokeWidth="9"
          stroke="#17130F"
        />
        <path
          d="M185 52H315V164H185ZM250 52V164M185 108H315"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
        />
        <path d="M172 166H328V178H172Z" fill="#fff" {...K} />
      </Toca>
      {/* Encimera y azulejos */}
      <g {...K}>
        <path d="M184 340H560V490H184Z" fill="#F2E3C6" />
        <path d="M174 322H572V344H174Z" fill="#8A4F24" />
        <path d="M196 360H300V478H196Z" fill="#E3CDA2" />
        <path d="M286 412h.1" strokeWidth="13" />
        <path d="M444 272H544V322H444Z" fill="#C9D2D8" />
        <path d="M456 262H532V272H456Z" fill="#17130F" />
        <path d="M468 262V226H520V262Z" fill="#EE4B2B" />
        <path d="M520 236H540" />
        <path
          className="es-vapor"
          d="M484 216q-8-12 0-22t0-22M504 216q-8-12 0-22t0-22"
          stroke="#fff"
          fill="none"
        />
      </g>
      <Toca
        id="azulejos"
        nombre="Azulejos pintados"
        quien={toca}
        x={318}
        y={174}
        w={122}
        h={122}
      >
        {v.azulejos.map((a, i) => (
          <g
            key={a.id}
            transform={`translate(${340 + (i % 3) * 39} ${206 + Math.floor(i / 3) * 52})`}
          >
            <rect
              x="-19"
              y="-25"
              width="38"
              height="50"
              fill="#fff"
              {...K}
              strokeWidth="3"
            />
            <Simbolo id={a.id} transform="translate(0 -5) scale(.72)" />
            {Array.from({ length: a.n }, (_, k) => (
              <circle
                key={k}
                cx={(k - (a.n - 1) / 2) * 5.6}
                cy="18"
                r="2.100"
                fill="#2E7DD1"
              />
            ))}
          </g>
        ))}
      </Toca>
      <Toca
        id="cajon"
        nombre={h.cajon ? "Cajón abierto" : "Cajón con candado"}
        quien={toca}
        x={312}
        y={352}
        w={242}
        h={134}
      >
        <g {...K}>
          <path
            d="M322 366H544V470H322Z"
            fill={h.cajon ? "#5E3315" : "#E3CDA2"}
          />
          {h.cajon ? (
            <path d="M310 420H556V492H310Z" fill="#E3CDA2" />
          ) : (
            <>
              <path
                d="M418 408V396a16 16 0 0 1 32 0V408"
                fill="none"
                strokeWidth="8"
              />
              <path d="M406 408H462V450H406Z" fill="#FFC629" />
              <path d="M420 422V438M434 422V438M448 422V438" strokeWidth="7" />
            </>
          )}
        </g>
      </Toca>
      {/* Nevera con la postal y el pulpo */}
      <Toca
        id="nevera"
        nombre="Nevera"
        quien={toca}
        x={20}
        y={178}
        w={150}
        h={324}
      >
        <g {...K}>
          <path d="M28 186H162V500H28Z" fill="#EE4B2B" />
          <path d="M28 290H162M44 226V262M44 318V380" strokeWidth="7" />
          <path d="M36 500H56V512H36ZM134 500H154V512H134Z" fill="#17130F" />
          <g transform="rotate(5 110 360)">
            <path d="M68 320H156V384H68Z" fill="#fff" />
            <path d="M74 326H150V362H74Z" fill="#8FD3F4" strokeWidth="2" />
          </g>
        </g>
        <g transform="rotate(5 110 360)">
          {v.postal.map((p, i) => (
            <Simbolo
              key={i}
              id={p}
              transform={`translate(${88 + i * 24} 344) scale(.55)`}
            />
          ))}
        </g>
      </Toca>
      {esta("iman") && (
        <Toca
          id="iman"
          nombre="Imán con forma de pulpo"
          quien={toca}
          x={82}
          y={216}
          w={62}
          h={56}
        >
          <Suelto id="iman" x={88} y={220} s={0.5} />
        </Toca>
      )}
      <Toca
        id="reloj"
        nombre="Reloj parado"
        quien={toca}
        x={556}
        y={42}
        w={108}
        h={108}
      >
        <g transform="translate(610 95)">
          <Reloj {...v.reloj} />
        </g>
      </Toca>
      <g {...K}>
        <path
          d="M690 206H840V220H690ZM706 220V236M824 220V236"
          fill="#8A4F24"
        />
        <path d="M790 206V166H824V206Z" fill="#2E7DD1" />
        <path d="M790 180H824" stroke="#fff" />
      </g>
      {esta("lata") && (
        <Toca
          id="lata"
          nombre="Lata de sardinas"
          quien={toca}
          x={696}
          y={136}
          w={84}
          h={72}
        >
          <Suelto id="lata" x={704} y={140} s={0.68} />
        </Toca>
      )}
      {/* Butaca y gato */}
      <Toca
        id="gato"
        nombre={h.gato ? "El gato, comiendo" : "Un gato dormido"}
        quien={toca}
        x={572}
        y={330}
        w={196}
        h={194}
      >
        <g {...K}>
          <path d="M590 420Q584 338 670 338T750 420V486H590Z" fill="#2E7DD1" />
          <path
            d="M574 424Q574 404 594 406T612 428V460H730V428Q730 406 748 406T766 424V504H574Z"
            fill="#4F97E0"
          />
          <path d="M588 504V520M752 504V520" strokeWidth="9" />
          {h.gato ? (
            <g>
              <path
                d="M690 536Q674 536 676 556H720Q722 536 706 536Z"
                fill="#C9D2D8"
              />
              <path
                className="es-cola"
                d="M806 548Q836 534 824 502"
                fill="none"
                stroke="#17130F"
                strokeWidth="13"
              />
              <path d="M724 556Q722 516 762 514T812 556Z" fill="#17130F" />
              <circle cx="728" cy="528" r="19" fill="#17130F" />
              <path
                d="M714 516L712 498 726 508ZM732 510L742 498 744 516Z"
                fill="#17130F"
              />
              <path
                d="M720 526h.1M734 526h.1"
                stroke="#FFC629"
                strokeWidth="6"
              />
            </g>
          ) : (
            <g className="es-ronca">
              <path d="M618 462Q612 416 668 414T724 462Z" fill="#17130F" />
              <circle cx="642" cy="444" r="21" fill="#17130F" />
              <path
                d="M626 432L624 412 640 424ZM648 422L660 412 662 432Z"
                fill="#17130F"
              />
              <path
                d="M631 444q4 4 8 0M646 444q4 4 8 0"
                fill="none"
                stroke="#FFC629"
                strokeWidth="3"
              />
              <path d="M722 460Q742 458 738 440" fill="none" strokeWidth="12" />
            </g>
          )}
        </g>
        {!h.gato && (
          <text x="672" y="400" className="es-zeta">
            z z Z
          </text>
        )}
      </Toca>
      {esta("cuerda") && (
        <Toca
          id="cuerda"
          nombre="Cuerda colgada"
          quien={toca}
          x={796}
          y={246}
          w={74}
          h={92}
        >
          <path d="M832 252V266" {...K} strokeWidth="9" />
          <Suelto id="cuerda" x={796} y={256} s={0.72} />
        </Toca>
      )}
      <Toca
        id="puerta"
        nombre={
          h.puerta ? "Puerta abierta al cuarto de Anselmo" : "Puerta cerrada"
        }
        quien={toca}
        x={872}
        y={164}
        w={126}
        h={332}
      >
        <g {...K}>
          <path
            d="M880 172H990V490H880Z"
            fill={h.puerta ? "#FFE08A" : "#0F5B45"}
            strokeWidth="7"
          />
          {h.puerta ? (
            <path d="M880 172L914 200V516L880 490Z" fill="#0F5B45" />
          ) : (
            <>
              <path
                d="M898 192H972V300H898ZM898 330H972V470H898Z"
                fill="#187A5D"
              />
              <circle cx="900" cy="316" r="9" fill="#FFC629" />
              <path d="M906 208H964V232H906Z" fill="#fff" strokeWidth="3" />
            </>
          )}
        </g>
        {!h.puerta && (
          <text x="935" y="226" className="es-letrero">
            No entrar
          </text>
        )}
      </Toca>
      <Toca
        id="rejilla"
        nombre={h.rejilla ? "Rejilla vacía" : "Algo brilla en la rejilla"}
        quien={toca}
        x={150}
        y={530}
        w={160}
        h={90}
      >
        <path d="M160 544H300L310 606H150Z" fill="#17130F" />
        {!h.rejilla && (
          <g className="es-brilla">
            <path
              d="M206 584l22-10M222 577l6 8"
              stroke="#FFC629"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle
              cx="200"
              cy="586"
              r="7"
              fill="none"
              stroke="#FFC629"
              strokeWidth="5"
            />
          </g>
        )}
        <path
          d="M160 544H300L310 606H150ZM188 544L182 606M216 544L212 606M244 544L247 606M272 544L278 606M155 574H305"
          fill="none"
          stroke="#8D9AA5"
          strokeWidth="6"
        />
      </Toca>
      <Toca
        id="trampilla"
        nombre={
          h.trampilla ? "Trampilla abierta a las máquinas" : "Trampilla cerrada"
        }
        quien={toca}
        x={376}
        y={520}
        w={196}
        h={108}
      >
        <g {...K}>
          <path
            d="M396 530H552L570 618H378Z"
            fill={h.trampilla ? "#17130F" : "#8A5530"}
            strokeWidth="6"
          />
          {h.trampilla ? (
            <>
              <path d="M396 530H552L560 508H388Z" fill="#8A5530" />
              <path
                d="M440 540V616M508 540V616M440 560H508M440 584H508M440 606H508"
                stroke="#C98B5A"
                strokeWidth="7"
              />
            </>
          ) : (
            <>
              <path d="M392 552H557M386 584H563" />
              <circle cx="474" cy="572" r="23" fill="#8D9AA5" />
              <path d="M466 564H482V580H466Z" fill="#17130F" />
            </>
          )}
        </g>
      </Toca>
    </>
  );
}
export function Cuarto({ s, toca }) {
  const h = s.hecho,
    v = s.ver;
  return (
    <>
      <rect width="1000" height="640" fill="#E9A07A" />
      <path
        d={Array.from(
          { length: 60 },
          (_, i) =>
            `M${(i % 12) * 88 + (Math.floor(i / 12) % 2 ? 60 : 16)} ${Math.floor(i / 12) * 100 + 40}l9-14 9 14z`,
        ).join("")}
        fill="#DE8F67"
      />
      <rect y="490" width="1000" height="150" fill="#8A5530" />
      <path
        d="M0 490H1000M0 540H1000M0 590H1000M160 490V540M560 490V540M320 540V590M720 540V590M120 590V640M600 590V640"
        stroke="#643A1C"
        strokeWidth="4"
      />
      <ellipse cx="480" cy="585" rx="230" ry="42" fill="#2E7DD1" {...K} />
      <ellipse
        cx="480"
        cy="585"
        rx="176"
        ry="28"
        fill="none"
        stroke="#fff"
        strokeWidth="6"
      />
      <Toca
        id="volver"
        nombre="Volver a la cocina"
        quien={toca}
        x={4}
        y={170}
        w={104}
        h={330}
      >
        <path d="M10 176H98V490H10Z" fill="#7FB8A4" {...K} strokeWidth="7" />
        <path d="M98 176L74 200V514L98 490Z" fill="#0F5B45" {...K} />
      </Toca>
      <Toca
        id="mapa"
        nombre="Mapa del cielo"
        quien={toca}
        x={226}
        y={62}
        w={210}
        h={184}
      >
        <path d="M236 72H426V236H236Z" fill="#16304F" {...K} strokeWidth="6" />
        {v.mapa.map((m, i) => (
          <g
            key={m.signo}
            transform={`translate(${246 + (i % 3) * 60} ${82 + Math.floor(i / 3) * 76}) scale(.5)`}
          >
            <path
              d={
                "M" +
                ESTRELLAS[m.constelacion].map((p) => p.join(" ")).join("L")
              }
              fill="none"
              stroke="#8FD3F4"
              strokeWidth="4"
            />
            {ESTRELLAS[m.constelacion].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r="6" fill="#FFC629" />
            ))}
          </g>
        ))}
      </Toca>
      <Toca
        id="cuadro"
        nombre="Cuadro de banderas"
        quien={toca}
        x={492}
        y={72}
        w={266}
        h={160}
      >
        <path d="M500 80H750V224H500Z" fill="#FFC629" {...K} strokeWidth="7" />
        <path d="M514 94H736V210H514Z" fill="#8FD3F4" {...K} />
        <path
          d="M514 186q18-12 37 0t37 0 37 0 37 0 37 0 37 0V210H514Z"
          fill="#2E7DD1"
        />
        {v.banderas.map((b, i) => (
          <g key={i} transform={`translate(${526 + i * 35} 196) scale(.52)`}>
            <Bandera
              alta={b}
              color={
                ["#EE4B2B", "#fff", "#2FA36B", "#EE4B2B", "#fff", "#2FA36B"][i]
              }
            />
          </g>
        ))}
      </Toca>
      {/* Escritorio */}
      <g {...K}>
        <path d="M150 412H540V436H150Z" fill="#8A4F24" />
        <path d="M168 436H190V548H168ZM500 436H522V548H500Z" fill="#643A1C" />
        <path
          d="M170 412V380M170 380Q150 360 176 338L196 354Z"
          fill="#2FA36B"
        />
      </g>
      <path d="M184 356L150 412H250Z" fill="#FFE08A" opacity=".5" />
      <Toca
        id="diario"
        nombre="Cuaderno de Anselmo"
        quien={toca}
        x={268}
        y={334}
        w={126}
        h={84}
      >
        <g {...K}>
          <path
            d="M276 404L290 356Q314 350 332 362Q352 350 376 356L390 404Q360 396 332 408Q304 396 276 404Z"
            fill="#fff"
          />
          <path
            d="M332 362V408M298 370l22 0M294 384h26M346 370h22M346 384h26"
            strokeWidth="3"
          />
        </g>
      </Toca>
      {!s.cogidos.includes("abrelatas") && (
        <Toca
          id="abrelatas"
          nombre="Abrelatas"
          quien={toca}
          x={190}
          y={350}
          w={70}
          h={66}
        >
          <Suelto id="abrelatas" x={196} y={354} s={0.58} />
        </Toca>
      )}
      <Toca
        id="radio"
        nombre={h.radio ? "Radio encendida" : "Radio"}
        quien={toca}
        x={404}
        y={300}
        w={128}
        h={116}
      >
        <g {...K}>
          <path d="M508 326L530 276" />
          <path d="M414 326H522V410H414Z" fill="#EE4B2B" />
          <circle cx="446" cy="368" r="23" fill="#17130F" />
          <path d="M432 368H460M446 354V382" stroke="#8D857C" strokeWidth="3" />
          <path
            d="M478 340H514V356H478Z"
            fill={h.pila ? "#FFC629" : "#5B524A"}
          />
          <circle cx="486" cy="382" r="8" fill="#fff" />
          <circle cx="508" cy="382" r="8" fill="#fff" />
          <path
            d="M470 390H524V424L500 418 470 424Z"
            fill="#FFF3B0"
            strokeWidth="3"
            transform="rotate(4 490 400)"
          />
        </g>
        {h.radio && (
          <path
            className="es-ondas"
            d="M394 340q-12 26 0 52M378 328q-20 38 0 76"
            stroke="#fff"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        )}
      </Toca>
      <Toca
        id="cama"
        nombre="Cama deshecha"
        quien={toca}
        x={594}
        y={286}
        w={390}
        h={150}
      >
        <g {...K}>
          <path d="M960 290H984V470H960Z" fill="#643A1C" />
          <path d="M610 360H964V430H610Z" fill="#fff" />
          <path d="M600 330H620V470H600Z" fill="#643A1C" />
          <path d="M620 352Q700 320 780 352T880 346V436H620Z" fill="#2FA36B" />
          <path d="M880 330Q920 312 956 334V366H880Z" fill="#fff" />
          <path d="M660 344V434M740 340V434M820 354V436" stroke="#187A5D" />
        </g>
      </Toca>
      <Toca
        id="baul"
        nombre={h.baul ? "Baúl abierto" : "Baúl con cinco letras"}
        quien={toca}
        x={662}
        y={424}
        w={222}
        h={140}
      >
        <g {...K}>
          {h.baul ? (
            <>
              <path
                d="M676 480L692 424Q774 396 856 424L872 480Z"
                fill="#8A4F24"
              />
              <path d="M684 484H864V500H684Z" fill="#17130F" />
            </>
          ) : (
            <path d="M676 494Q676 446 774 446T872 494Z" fill="#8A4F24" />
          )}
          <path d="M676 494H872V556H676Z" fill="#C98B5A" />
          <path
            d="M700 494V556M848 494V556"
            stroke="#FFC629"
            strokeWidth="11"
          />
          {!h.baul &&
            [0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M${722 + i * 21} 506H${741 + i * 21}V534H${722 + i * 21}Z`}
                fill="#fff"
                strokeWidth="3"
              />
            ))}
        </g>
      </Toca>
    </>
  );
}
export function Maquinas({ s, toca }) {
  const h = s.hecho,
    [luz, setLuz] = useState([500, 330]),
    id = useId().replace(/:/g, "");
  const alumbra = (e) => {
    if (h.farol) return;
    const b = e.currentTarget.ownerSVGElement.getBoundingClientRect();
    setLuz([
      ((e.clientX - b.left) / b.width) * 1000,
      ((e.clientY - b.top) / b.height) * 640,
    ]);
  };
  return (
    <g onPointerMove={alumbra} onPointerDown={alumbra}>
      <rect width="1000" height="640" fill="#5F7382" />
      <path
        d="M0 0H1000M0 80H1000M0 160H1000M0 240H1000M0 320H1000M0 400H1000M90 0V80M330 0V80M570 0V80M810 0V80M210 80V160M450 80V160M690 80V160M930 80V160M90 160V240M330 160V240M570 160V240M810 160V240M210 240V320M450 240V320M690 240V320M930 240V320M90 320V400M330 320V400M570 320V400M810 320V400"
        stroke="#536674"
        strokeWidth="7"
      />
      <rect y="500" width="1000" height="140" fill="#3F4C57" />
      <path d="M0 500H1000" {...K} />
      <Toca
        id="volver"
        nombre="Subir a la cocina"
        quien={toca}
        x={8}
        y={344}
        w={92}
        h={200}
      >
        <path
          d="M24 344V544M84 344V544M24 380H84M24 420H84M24 460H84M24 500H84"
          fill="none"
          {...K}
          strokeWidth="13"
        />
        <path
          d="M24 344V544M84 344V544M24 380H84M24 420H84M24 460H84M24 500H84"
          fill="none"
          stroke="#C98B5A"
          strokeWidth="6"
        />
      </Toca>
      {/* Depósito, tuberías y generador */}
      <g {...K}>
        <path d="M160 96H220V250H160Z" fill="#EE4B2B" />
        <path d="M160 130H220" />
        <path d="M446 300V400H520" fill="none" strokeWidth="24" />
        <path
          d="M446 300V400H520"
          fill="none"
          stroke={h.tubos ? "#FFC629" : "#8D9AA5"}
          strokeWidth="13"
        />
        <path d="M610 290V400" strokeWidth="24" />
        <path
          d="M610 290V400"
          stroke={h.valvulas ? "#8FD3F4" : "#8D9AA5"}
          strokeWidth="13"
        />
        <path d="M840 330V440H760" fill="none" strokeWidth="13" />
        <path
          d="M840 330V440H760"
          fill="none"
          stroke={h.palancas ? "#FFC629" : "#8D857C"}
          strokeWidth="6"
        />
      </g>
      <Toca
        id="farol"
        nombre={h.farol ? "Farol encendido" : "Farol apagado"}
        quien={toca}
        x={44}
        y={120}
        w={96}
        h={170}
      >
        {h.farol && (
          <circle cx="92" cy="212" r="105" fill="#FFE08A" opacity=".35" />
        )}
        <g {...K}>
          <path d="M92 126V156M72 156H112" fill="none" strokeWidth="8" />
          <path
            d="M66 176L74 156H110L118 176V252H66Z"
            fill={h.farol ? "#FFF3B0" : "#8FA3AE"}
          />
          <path d="M60 252H124V268H60Z" fill="#17130F" />
          {h.farol && (
            <path
              className="es-llama"
              d="M92 244Q74 232 88 208Q92 198 92 188Q112 214 102 236Q98 244 92 244Z"
              fill="#F58A1F"
            />
          )}
        </g>
      </Toca>
      <Toca
        id="tubos"
        nombre="Panel de tuberías"
        quien={toca}
        x={228}
        y={128}
        w={208}
        h={196}
      >
        <path d="M238 138H426V314H238Z" fill="#17130F" {...K} strokeWidth="7" />
        {s.tubos.map((t, i) => (
          <g
            key={i}
            transform={`translate(${260 + (i % 4) * 48} ${159 + Math.floor(i / 4) * 45}) scale(.42)`}
          >
            <Tubo t={t} lleno={h.tubos} />
          </g>
        ))}
      </Toca>
      <Toca
        id="valvulas"
        nombre="Cuatro válvulas"
        quien={toca}
        x={496}
        y={98}
        w={228}
        h={206}
      >
        <path d="M508 110H712V292H508Z" fill="#C9D2D8" {...K} strokeWidth="7" />
        {["roja", "azul", "verde", "amarilla"].map((c, i) => (
          <g
            key={c}
            transform={`translate(${562 + (i % 2) * 96} ${158 + Math.floor(i / 2) * 86}) scale(.76)`}
          >
            <Rueda color={c} abierta={h.valvulas || s.pulsadas.includes(c)} />
          </g>
        ))}
      </Toca>
      <Toca
        id="palancas"
        nombre="Cuadro de palancas"
        quien={toca}
        x={742}
        y={108}
        w={204}
        h={226}
      >
        <g {...K}>
          <path d="M752 118H936V326H752Z" fill="#FFC629" strokeWidth="7" />
          <path
            d="M770 136H834V166H770Z"
            fill={h.fusible ? "#CDEBF7" : "#17130F"}
          />
          <path
            d="M850 132H922V174H850Z"
            fill="#fff"
            strokeWidth="3"
            transform="rotate(3 886 152)"
          />
          {s.palancas.map((p, i) => (
            <g key={i} transform={`translate(${776 + i * 27} 250)`}>
              <path d="M-7-40H7V40H-7Z" fill="#17130F" />
              <path
                d={p ? "M0 0V-34" : "M0 0V34"}
                stroke={h.palancas ? "#2FA36B" : "#EE4B2B"}
                strokeWidth="11"
              />
            </g>
          ))}
        </g>
      </Toca>
      <Toca
        id="generador"
        nombre={h.generador ? "Generador en marcha" : "Generador"}
        quien={toca}
        x={440}
        y={384}
        w={334}
        h={196}
      >
        <g {...K} className={h.generador ? "es-tiembla" : ""}>
          <path d="M456 560H764V584H456Z" fill="#17130F" />
          <path d="M470 416H700V562H470Z" fill="#2FA36B" strokeWidth="6" />
          <path d="M700 440H752V540H700Z" fill="#8D9AA5" />
          <circle cx="534" cy="490" r="46" fill="#17130F" />
          <path
            d="M534 452V528M496 490H572M508 463L560 517M560 463L508 517"
            stroke="#8D9AA5"
            strokeWidth="6"
            className={h.generador ? "es-gira" : ""}
            style={{ transformOrigin: "534px 490px" }}
          />
          <circle
            cx="646"
            cy="478"
            r="26"
            fill={h.generador ? "#7ED08F" : "#EE4B2B"}
            strokeWidth="6"
          />
          <path d="M606 530H686M606 544H686" />
          <path d="M724 440V404H742V440" fill="#17130F" />
        </g>
        {h.generador && (
          <g fill="#fff" className="es-humo">
            <circle cx="734" cy="388" r="13" />
            <circle cx="742" cy="366" r="18" />
          </g>
        )}
      </Toca>
      <Toca
        id="escalera"
        nombre={
          h.generador ? "Escalera a la linterna" : "Escalera, sin luz arriba"
        }
        quien={toca}
        x={812}
        y={360}
        w={184}
        h={230}
      >
        <path
          d="M824 588V546H862V504H900V462H938V420H996V588Z"
          fill="#8D9AA5"
          {...K}
          strokeWidth="6"
        />
        <path d="M818 520L936 392" {...K} strokeWidth="9" />
        {h.generador && (
          <path d="M940 360L1000 340V420H938Z" fill="#FFE08A" opacity=".8" />
        )}
      </Toca>
      {!h.farol && (
        <>
          <defs>
            <radialGradient id={"foco" + id}>
              <stop offset=".45" stopColor="#000" />
              <stop offset="1" stopColor="#fff" />
            </radialGradient>
            <mask id={"negro" + id}>
              <rect width="1000" height="640" fill="#fff" />
              <circle
                cx={luz[0]}
                cy={luz[1]}
                r="150"
                fill={`url(#foco${id})`}
              />
            </mask>
          </defs>
          <rect
            width="1000"
            height="640"
            fill="#0B0F14"
            opacity=".94"
            mask={`url(#negro${id})`}
            pointerEvents="none"
          />
        </>
      )}
    </g>
  );
}
// Un tubo de 100 × 100 centrado en 0,0.
export function Tubo({ t, lleno }) {
  const d = [
    [1, "M0 0V-50"],
    [2, "M0 0H50"],
    [4, "M0 0V50"],
    [8, "M0 0H-50"],
  ]
    .filter(([b]) => t & b)
    .map(([, p]) => p)
    .join("");
  return (
    <g fill="none" strokeLinecap="butt">
      <path d={d} stroke="#0B0908" strokeWidth="38" />
      <circle r="19" fill="#0B0908" />
      <path d={d} stroke={lleno ? "#FFC629" : "#8D9AA5"} strokeWidth="25" />
      <circle r="12.500" fill={lleno ? "#FFC629" : "#8D9AA5"} />
      <path
        d={d}
        stroke="#fff"
        strokeWidth="5"
        opacity=".35"
        transform="translate(-5 -5)"
      />
    </g>
  );
}
export const Constelacion = ({ id }) => (
  <g>
    <path
      d={"M" + ESTRELLAS[id].map((p) => p.join(" ")).join("L")}
      fill="none"
      stroke="#8FD3F4"
      strokeWidth="1.500"
      strokeDasharray="4 4"
    />
    {ESTRELLAS[id].map(([x, y], k) => (
      <path
        key={k}
        d="M0-6L1.500-1.500 6 0 1.500 1.500 0 6-1.500 1.500-6 0-1.500-1.500Z"
        transform={`translate(${x} ${y})`}
        fill="#FFE08A"
      />
    ))}
  </g>
);
export const Anillos = ({ anillos, bien }) => (
  <g>
    {[150, 104, 58].map((r, a) => (
      <g key={a}>
        <circle
          r={r}
          fill={["#C98B5A", "#FFC629", "#F2E3C6"][a]}
          {...K}
          strokeWidth="5"
        />
        <g
          style={{
            transform: `rotate(${-anillos[a] * 60}deg)`,
            transition: "transform .35s",
          }}
        >
          {SIMBOLOS.map((x, i) => (
            <g key={x} transform={`rotate(${i * 60}) translate(0 ${-r + 23})`}>
              <Simbolo
                id={x}
                transform={`rotate(${(anillos[a] - i) * 60}) scale(${[0.86, 0.8, 0.66][a]})`}
              />
            </g>
          ))}
        </g>
      </g>
    ))}
    <circle r="16" fill={bien ? "#FFF3B0" : "#8FD3F4"} {...K} />
    <path d="M-14-176H14L0-152Z" fill="#EE4B2B" {...K} />
  </g>
);
export function Linterna({ s, toca, cerca }) {
  const h = s.hecho,
    v = s.ver,
    luz = h.bombilla && h.lente,
    fin = h.senal;
  return (
    <>
      <rect width="1000" height="640" fill="#16304F" />
      {Array.from({ length: 34 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 137) % 1000}
          cy={(i * 71) % 300}
          r={i % 4 ? 2 : 3.5}
          fill="#fff"
          opacity=".7"
        />
      ))}
      <path d="M0 372H1000V520H0Z" fill="#1F5C8A" />
      <path
        d="M0 392q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0"
        fill="none"
        stroke="#8FD3F4"
        strokeWidth="4"
        opacity=".5"
      />
      {fin && (
        <path className="es-haz" d="M500 270L-60 180V460Z" fill="#FFF3B0" />
      )}
      <Toca
        id="cielo"
        nombre="Tres constelaciones en la ventana"
        quien={toca}
        x={44}
        y={56}
        w={336}
        h={190}
      >
        {v.cielo.map((c, i) => (
          <g
            key={c}
            transform={`translate(${56 + i * 108} ${100 + (i === 1 ? -26 : 14)})`}
          >
            <Constelacion id={c} />
          </g>
        ))}
      </Toca>
      <Toca
        id="barco"
        nombre="El Santa Rita, a lo lejos"
        quien={toca}
        x={120}
        y={300}
        w={170}
        h={120}
      >
        <g
          transform={`translate(${200 - cerca * 20} ${372 + cerca * 8}) scale(${0.7 + cerca * 0.9})`}
          className="es-barco"
        >
          <g {...K}>
            <path d="M-46 0H48L34 24H-34Z" fill="#EE4B2B" />
            <path d="M-20 0V-20H20V0Z" fill="#fff" />
            <path d="M-4-20V-40H10V-20Z" fill="#FFC629" />
          </g>
          <circle cx="40" cy="-8" r="5" fill="#7ED08F" />
        </g>
      </Toca>
      <path
        d="M390 0V520M620 0V520M0 250H40"
        stroke="#17130F"
        strokeWidth="19"
      />
      <path d="M390 0V520M620 0V520" stroke="#EE4B2B" strokeWidth="9" />
      <rect y="510" width="1000" height="130" fill="#8D9AA5" />
      <path
        d="M0 510H1000M60 510V640M200 510V640M340 510V640M480 510V640M620 510V640M760 510V640M900 510V640M0 575H1000"
        stroke="#6D7A85"
        strokeWidth="5"
      />
      <path d="M0 510H1000" {...K} strokeWidth="7" />
      <g {...K}>
        <path
          d="M430 560L454 420H546L570 560Z"
          fill="#EE4B2B"
          strokeWidth="6"
        />
        <path d="M442 490H558" strokeWidth="6" />
      </g>
      <Toca
        id="lente"
        nombre={h.lente ? "Lente enfocada" : "Lente de tres anillos"}
        quien={toca}
        x={346}
        y={92}
        w={308}
        h={350}
      >
        {luz && (
          <circle
            cx="500"
            cy="270"
            r="225"
            fill="#FFF3B0"
            opacity=".45"
            className="es-llama"
          />
        )}
        <g transform="translate(500 270)">
          <Anillos anillos={s.anillos} bien={luz} />
        </g>
      </Toca>
      <Toca
        id="lampara"
        nombre={h.bombilla ? "Lámpara con bombilla" : "Lámpara sin bombilla"}
        quien={toca}
        x={444}
        y={434}
        w={112}
        h={84}
      >
        <path d="M470 448H530V506H470Z" fill="#17130F" {...K} />
        {h.bombilla ? (
          <Suelto id="bombilla" x={474} y={450} s={0.52} />
        ) : (
          <path d="M484 470H516M484 484H516" stroke="#8D9AA5" strokeWidth="6" />
        )}
      </Toca>
      <Toca
        id="placa"
        nombre="Placa con las señales de los faros"
        quien={toca}
        x={690}
        y={110}
        w={250}
        h={230}
      >
        <path d="M700 120H930V330H700Z" fill="#C98B5A" {...K} strokeWidth="7" />
        {[
          [714, 134],
          [916, 134],
          [714, 316],
          [916, 316],
        ].map(([x, y]) => (
          <circle key={x + "," + y} cx={x} cy={y} r="5" fill="#17130F" />
        ))}
        {v.placa.map((p, i) => (
          <g key={p.faro} transform={`translate(730 ${166 + i * 42})`}>
            <path
              d="M-6 8L-3-14H7L10 8Z"
              fill="#fff"
              stroke="#17130F"
              strokeWidth="3"
            />
            {[...p.luz].map((c, k) => (
              <path
                key={k}
                d={c === "." ? `M${40 + k * 31} 0h.1` : `M${33 + k * 31} 0h15`}
                stroke="#17130F"
                strokeWidth="9"
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
      </Toca>
      <Toca
        id="senal"
        nombre="Pulsador de señales"
        quien={toca}
        x={684}
        y={430}
        w={156}
        h={148}
      >
        <g {...K}>
          <path d="M700 520H824V570H700Z" fill="#17130F" />
          <path d="M716 484H808V522H716Z" fill="#8D9AA5" />
          <path
            d="M736 484V462Q762 446 788 462V484Z"
            fill={luz ? "#7ED08F" : "#EE4B2B"}
            strokeWidth="6"
          />
        </g>
      </Toca>
      <Toca
        id="volver"
        nombre="Bajar a las máquinas"
        quien={toca}
        x={872}
        y={470}
        w={124}
        h={150}
      >
        <path d="M884 520H996V612H872Z" fill="#17130F" {...K} />
        <path
          d="M912 470V604M966 470V604M912 500H966M912 534H966M912 568H966"
          stroke="#C98B5A"
          strokeWidth="8"
        />
      </Toca>
    </>
  );
}
