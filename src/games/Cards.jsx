import React from "react";
import { RESOURCES, RESOURCE_NAMES, COSTS } from "./catan-engine.js";
import { City3D, Road3D, Settlement3D } from "./catan-pieces.jsx";
import wood from "./catan-art/wood.webp";
import brick from "./catan-art/brick.webp";
import sheep from "./catan-art/sheep.webp";
import wheat from "./catan-art/wheat.webp";
import ore from "./catan-art/ore.webp";
import woodIcon from "./catan-art/wood-icon.webp";
import brickIcon from "./catan-art/brick-icon.webp";
import sheepIcon from "./catan-art/sheep-icon.webp";
import wheatIcon from "./catan-art/wheat-icon.webp";
import oreIcon from "./catan-art/ore-icon.webp";

const cards = { wood, brick, sheep, wheat, ore };
const icons = {
  wood: woodIcon,
  brick: brickIcon,
  sheep: sheepIcon,
  wheat: wheatIcon,
  ore: oreIcon,
};
export const Art = ({ r }) => (
  <img className="ct-art" src={cards[r]} alt="" draggable="false" />
);
export const Icon = ({ r }) => (
  <img
    className="ct-icon"
    src={icons[r]}
    alt=""
    title={RESOURCE_NAMES[r]}
    draggable="false"
  />
);
export const names = {
  road: "Carretera",
  settlement: "Poblado",
  city: "Ciudad",
  development: "Desarrollo",
};
export const listing = (bundle) =>
  Object.entries(bundle)
    .filter(([, n]) => n)
    .map(([r, n]) => n + " de " + RESOURCE_NAMES[r].toLowerCase())
    .join(", ");

export const development = {
  knight: [
    "Caballero",
    14,
    "Mueve el ladrón a otro terreno y roba una carta al azar a un rival que toque ese terreno. Con tres caballeros jugados, el mayor ejército vale 2 puntos.",
  ],
  roads: [
    "Construcción de carreteras",
    2,
    "Coloca dos carreteras sin pagar nada.",
  ],
  plenty: [
    "Año de abundancia",
    2,
    "Coge del banco las dos materias que quieras. Pueden ser iguales.",
  ],
  monopoly: [
    "Monopolio",
    2,
    "Di una materia: todos te entregan las cartas que tengan de ella.",
  ],
  vp: [
    "Punto de victoria",
    5,
    "Vale un punto desde que la compras y nadie lo sabe. No hay que jugarla: se cuenta sola.",
  ],
};
const scenes = {
  knight: (
    <>
      <path fill="#7fa7c4" d="M0 0h100v110H0z" />
      <path fill="#5d8453" d="M0 84q30-14 58-4t42-6v36H0z" />
      <path fill="#f2efe6" d="M76 14h3v66h-3z" />
      <path fill="#c33a2a" d="M79 16h19l-6 8 6 8H79z" />
      <path
        fill="#5b3a26"
        d="M22 96V76q-1-14 14-14h22l8-16q6-7 13-1l2 10-9 3-3 16v22h-7V80H36v16z"
      />
      <path fill="#d9dde2" d="M36 62V42q0-9 10-9t10 9v20z" />
      <circle cx="46" cy="26" r="8" fill="#eef1f4" />
      <path fill="#2c3440" d="M40 25h13v3H40z" />
      <path fill="#c33a2a" d="M45 18q-9-8-13 2 6-4 13 0z" />
      <path fill="#c33a2a" d="M30 44l11-2v13q-1 7-6 9-5-3-6-10z" />
      <path fill="#f3c64e" d="M34 47h3v11h-3zM31 50h9v3h-9z" />
    </>
  ),
  roads: (
    <>
      <path fill="#a9d1de" d="M0 0h100v110H0z" />
      <path fill="#7f9f5b" d="M0 42q28-16 52-3t48-6v77H0z" />
      <path
        fill="#d8b98a"
        d="M30 110Q56 80 40 64t22-28l8 2Q50 56 60 68t14 42z"
      />
      <path
        fill="none"
        stroke="#8c6a43"
        strokeWidth="2"
        d="M36 100h34M40 88h28M42 76h18M40 65h16M46 54h12"
      />
      <path fill="#80512d" d="M10 74l24-14 4 7-24 14zM6 86l24-14 4 7-24 14z" />
      <path fill="#4b4f57" d="M76 52l16-9 4 8-16 9z" />
      <path stroke="#80512d" strokeWidth="4" d="M85 54l8 34" />
    </>
  ),
  plenty: (
    <>
      <path fill="#f5b83d" d="M0 0h100v110H0z" />
      <circle cx="50" cy="38" r="20" fill="#fde28b" />
      <path
        stroke="#fde28b"
        strokeWidth="4"
        d="M50 4v8M20 14l6 7M80 14l-6 7M10 40h10M80 40h10"
      />
      <path fill="#8d5a2b" d="M16 66h68l-9 36H25z" />
      <path
        stroke="#6b4018"
        strokeWidth="2"
        d="M20 78h60M23 90h54M34 66l4 36M50 66v36M66 66l-4 36"
      />
      <circle cx="32" cy="60" r="9" fill="#c33a2a" />
      <circle cx="49" cy="56" r="10" fill="#6f9a3c" />
      <circle cx="66" cy="60" r="9" fill="#d9602b" />
      <path fill="#f7e2a0" d="M76 64q14-14 8-28-12 8-14 26z" />
    </>
  ),
  monopoly: (
    <>
      <path fill="#304a72" d="M0 0h100v110H0z" />
      <path fill="#e8c46a" d="M48 16h4v72h-4zM34 88h32v6H34z" />
      <path fill="#e8c46a" d="M16 26q34-12 68 0v4q-34-12-68 0z" />
      <path
        fill="none"
        stroke="#e8c46a"
        strokeWidth="1.5"
        d="M20 28L8 62M20 28l12 34M80 26L68 48M80 26l12 22"
      />
      <path
        fill="#c99b37"
        d="M5 62h30q-3 12-15 12T5 62zM65 48h30q-3 12-15 12T65 48z"
      />
      <path fill="#f3dc95" d="M11 52h18v10H11zM14 43h12v9H14z" />
      <circle cx="50" cy="14" r="5" fill="#f3dc95" />
    </>
  ),
  vp: (
    <>
      <path fill="#7c3b58" d="M0 0h100v110H0z" />
      <path fill="#d9c3a0" d="M20 48h60v50H20z" />
      <path fill="#b3483a" d="M14 50l36-26 36 26z" />
      <path fill="#f3e6cb" d="M44 10h12v30H44z" />
      <path fill="#b3483a" d="M40 12L50 0l10 12z" />
      <path fill="#5b3a26" d="M43 74q7-10 14 0v24H43z" />
      <path fill="#5b7f9c" d="M27 60h10v14H27zM63 60h10v14H63z" />
      <path
        fill="#ffd34d"
        d="M50 40l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z"
        stroke="#7a4a10"
        strokeWidth="1.5"
      />
    </>
  ),
};
export function DevArt({ kind }) {
  return (
    <span className={"ct-dev ct-dev-" + kind}>
      <svg viewBox="0 0 100 110" aria-hidden="true">
        {scenes[kind]}
      </svg>
      <b>{development[kind][0]}</b>
    </span>
  );
}
export function Piece({ kind, color }) {
  const line = { stroke: "#2b1a10", strokeWidth: 2, strokeLinejoin: "round" };
  return (
    <svg className="ct-piece" viewBox="0 0 48 48" aria-hidden="true">
      {kind === "road" && (
        <g transform="translate(24 27)">
          <Road3D color={color} angle={-30} length={38} />
        </g>
      )}
      {kind === "settlement" && (
        <g transform="translate(24 30) scale(1.45)">
          <Settlement3D color={color} />
        </g>
      )}
      {kind === "city" && (
        <g transform="translate(27 32) scale(.98)">
          <City3D color={color} />
        </g>
      )}
      {kind === "development" && (
        <g {...line}>
          <rect
            x="7"
            y="7"
            width="24"
            height="35"
            rx="3"
            fill="#8f9a62"
            transform="rotate(-9 19 24)"
          />
          <rect x="16" y="6" width="25" height="36" rx="3" fill="#d6bd7c" />
          <path
            stroke="none"
            fill="#7a5a26"
            d="M28.500 14l3 6 6.500.8-4.800 4.500 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500-4.800-4.500 6.500-.8z"
          />
        </g>
      )}
    </svg>
  );
}
// Una carta física por cada materia. Se solapan solas cuando no caben.
export function Hand({ me, raised, drag, onTap, onDev }) {
  const list = RESOURCES.flatMap((r) =>
    Array.from({ length: me.resources[r] }, (_, i) => ({ r, i })),
  );
  const n = list.length,
    mid = (n - 1) / 2,
    tilt = Math.min(3, 26 / Math.max(n, 1));
  return (
    <div className="ct-hand" role="group" aria-label="Tu mano">
      {!n && (
        <p className="ct-empty">
          Sin materias. Cuando salga el número de tus terrenos, te llegarán
          aquí.
        </p>
      )}
      {list.map(({ r, i }, k) => {
        const up = i < (raised[r] || 0);
        return (
          <span
            key={r + i}
            className={"ct-slot" + (i === 0 && k ? " ct-slot-first" : "")}
            style={{
              "--tilt": (k - mid) * tilt + "deg",
              "--drop": Math.min(16, ((k - mid) * tilt) ** 2 / 14) + "px",
            }}
          >
            <button
              type="button"
              className="ct-card"
              // Con teclado basta una parada por materia.
              tabIndex={i === 0 ? 0 : -1}
              aria-label={
                RESOURCE_NAMES[r] +
                ", tienes " +
                me.resources[r] +
                (raised[r] ? ", " + raised[r] + " apartadas" : "")
              }
              aria-pressed={up}
              onPointerDown={(e) => drag.start(e, { type: "card", r })}
              onClick={drag.tap(() => onTap(r, up))}
            >
              <Art r={r} />
              {i === 0 && me.resources[r] > 1 && <b>{me.resources[r]}</b>}
            </button>
          </span>
        );
      })}
      {me.development.map((c, i) => (
        <span
          key={"d" + i}
          className={"ct-slot" + (i === 0 ? " ct-slot-dev" : "")}
          style={{ "--tilt": "0deg", "--drop": "0px" }}
        >
          <button
            type="button"
            className="ct-card"
            aria-label={"Carta de desarrollo: " + development[c.kind][0]}
            onPointerDown={(e) =>
              drag.start(e, { type: "dev", i, kind: c.kind })
            }
            onClick={drag.tap(() => onDev(i))}
          >
            <DevArt kind={c.kind} />
          </button>
        </span>
      ))}
    </div>
  );
}
export function Price({ cost, stock }) {
  const left = { ...stock };
  return (
    <span className="ct-price" role="img" aria-label={listing(cost)}>
      {Object.entries(cost).flatMap(([r, n]) =>
        n > 5
          ? [
              <span key={r}>
                <Icon r={r} />
                <b>{n}</b>
              </span>,
            ]
          : Array.from({ length: n }, (_, i) => (
              <span
                key={r + i}
                className={stock && --left[r] < 0 ? "ct-short" : ""}
              >
                <Icon r={r} />
              </span>
            )),
      )}
    </span>
  );
}
export function CostCard({ stock, onPick, onHelp, onClose, canDrop }) {
  return (
    <div className="ct-cost" role="region" aria-label="Costes de construcción">
      <button
        className="ct-x"
        aria-label="Guardar la tarjeta"
        onClick={onClose}
      >
        ×
      </button>
      <h3>
        Costes de
        <br />
        construcción
      </h3>
      {Object.entries(COSTS).map(([kind, cost]) => (
        <button
          key={kind}
          className={"ct-row ct-row-" + kind}
          data-drop={canDrop ? "build:" + kind : undefined}
          onClick={() => onPick(kind)}
        >
          <Price cost={cost} stock={stock} />
          <span className="ct-ribbon">
            {kind === "development" ? "Carta de desarrollo" : names[kind]}
          </span>
        </button>
      ))}
      {stock && <p>Apagado: lo que te falta.</p>}
      <button className="ct-more" onClick={onHelp}>
        ¿Para qué sirve cada cosa?
      </button>
    </div>
  );
}
export function Help({ goal = 10 }) {
  const uses = {
    road: "Une tus poblados y abre camino hacia cruces nuevos. Cinco seguidas o más pueden darte la gran ruta comercial: 2 puntos.",
    settlement:
      "Vale 1 punto y da una carta cada vez que sale el número de un terreno que toca. Entre dos poblados siempre queda al menos un cruce libre.",
    city: "Sustituye a un poblado tuyo. Vale 2 puntos y da dos cartas en vez de una.",
    development:
      "Una carta sorpresa del mazo. Se juega a partir de tu turno siguiente.",
  };
  return (
    <div className="ct-help">
      <p className="ct-lead">
        Gana quien llega a <b>{goal} puntos</b> en su turno.
      </p>
      <h3>Tu turno, en orden</h3>
      <ol>
        <li>
          <b>Tira los dados.</b> Cada terreno con ese número da una carta a
          quien tenga un poblado en sus esquinas, y dos si tiene una ciudad.
        </li>
        <li>
          <b>Comercia.</b> Arrastra una carta hasta un rival o hasta el banco.
        </li>
        <li>
          <b>Construye.</b> Arrastra una pieza al tablero, o tócala y toca
          después un sitio iluminado. Se paga sola.
        </li>
        <li>
          <b>Pasa.</b> Pulsa «Fin de turno».
        </li>
      </ol>
      <h3>Qué cuesta y para qué sirve</h3>
      {Object.entries(COSTS).map(([kind, cost]) => (
        <div className="ct-use" key={kind}>
          <Piece kind={kind} color="#d8362a" />
          <div>
            <b>{names[kind]}</b> <Price cost={cost} />
            <p>{uses[kind]}</p>
          </div>
        </div>
      ))}
      <h3>Las 25 cartas de desarrollo</h3>
      <p>
        Solo una por turno, y nunca la que acabas de comprar. Puedes jugarla
        antes de tirar los dados.
      </p>
      <div className="ct-devs">
        {Object.entries(development).map(([kind, [title, n, text]]) => (
          <div key={kind}>
            <DevArt kind={kind} />
            <div>
              <b>{title}</b> <small>hay {n}</small>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <h3>Cuando sale un 7</h3>
      <p>
        Nadie recibe cartas. Quien tenga más de siete devuelve la mitad.
        Después, quien ha tirado mueve el ladrón y roba una carta a un vecino.
        El terreno del ladrón no produce hasta que se vaya.
      </p>
      <p className="ct-example">
        Ejemplo: tienes 9 cartas y sale un 7. Devuelves 4, las que tú elijas.
      </p>
      <h3>Banco y puertos</h3>
      <p>
        El banco cambia 4 cartas iguales por 1. Con un poblado en un puerto 3:1
        pagas 3 de cualquier materia. En un puerto 2:1 pagas solo 2 de la
        materia dibujada.
      </p>
      <p className="ct-example">
        Ejemplo: tienes un poblado en el puerto de lana 2:1. Dos lanas se
        convierten en un mineral.
      </p>
      <h3>Si te equivocas</h3>
      <p>
        Pulsa «Atrás» y pide deshacer tu última jugada. Si todos aceptan, la
        mesa vuelve a como estaba, y también se deshace lo que haya venido
        después. No se puede volver más atrás de una tirada de dados, un robo o
        la compra de una carta de desarrollo.
      </p>
      <p className="ct-example">
        Ejemplo: pones tu primera carretera hacia el mar y ya ha jugado Luis.
        Pides ir atrás, los demás aceptan, y Luis repetirá su jugada después de
        la tuya.
      </p>
      <h3>El principio de la partida</h3>
      <p>
        Cada persona pone gratis un poblado y una carretera. Luego otra vez, en
        orden inverso. El segundo poblado te da una carta por cada terreno que
        toca.
      </p>
      <h3>Los puntos</h3>
      <ul>
        <li>Poblado: 1. Ciudad: 2. Carta de punto de victoria: 1.</li>
        <li>Gran ruta comercial, desde 5 carreteras seguidas: 2.</li>
        <li>Mayor ejército, desde 3 caballeros jugados: 2.</li>
        <li>
          Para quitarle un premio a alguien hay que superarlo, no empatar.
        </li>
      </ul>
      <p>Tienes 15 carreteras, 5 poblados y 4 ciudades. No hay más.</p>
    </div>
  );
}
const pips = [
  [],
  [5],
  [1, 9],
  [1, 5, 9],
  [1, 3, 7, 9],
  [1, 3, 5, 7, 9],
  [1, 3, 4, 6, 7, 9],
];
export function Dice({ values }) {
  return (
    <span className="ct-dice" role="img" aria-label={values.join(" y ")}>
      {values.map((n, i) => (
        <span key={i}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => (
            <i key={p} style={{ opacity: pips[n].includes(p) ? 1 : 0 }} />
          ))}
        </span>
      ))}
    </span>
  );
}
