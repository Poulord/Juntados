// La ayuda es la carta del bar: cada lance es un plato y su precio, los tantos.
import React, { useEffect, useRef, useState } from "react";
import { Carta } from "../shared/Espanola.jsx";
import { SIGNS } from "./engine.js";
import { Cara } from "./Dibujos.jsx";

const Mano = ({ cards }) => (
  <span className="mus-ejemplo">
    {cards.split(" ").map((c) => (
      <Carta key={c} id={c} mini />
    ))}
  </span>
);
const Plato = ({ name, price, cards, children }) => (
  <li className="mus-plato">
    <h4>
      <span>{name}</span>
      <i />
      <b>{price}</b>
    </h4>
    {cards && <Mano cards={cards} />}
    <p>{children}</p>
  </li>
);
const PAGES = {
  Empezar: () => (
    <>
      <p>
        Jugáis por parejas: quien tienes enfrente va contigo. Gana quien llega
        antes a <b>40 tantos</b>.
      </p>
      <ol className="mus-pasos">
        <li>
          <b>¿Mus?</b> Si los cuatro dicen «mus», cada cual tira de una a cuatro
          cartas y coge otras. Con que alguien diga «no hay mus», se juega.
        </li>
        <li>
          <b>Cuatro apuestas</b>, siempre en este orden: grande, chica, pares y
          juego. Puedes pasar o envidar en cada una.
        </li>
        <li>
          <b>Cartas arriba</b> y se cuenta en el mismo orden. Quien llega a 40,
          gana ahí mismo.
        </li>
      </ol>
      <Mano cards="oros-12 copas-3 espadas-1 bastos-2" />
      <p>
        Se juega a ocho reyes: <b>el 3 es un rey más y el 2 es un as más</b>.
        Esta mano son dos reyes y dos ases.
      </p>
      <p>
        «La mano» es quien habla primero. Si dos jugadas son iguales, gana quien
        esté más cerca de la mano.
      </p>
    </>
  ),
  "Los lances": () => (
    <ul className="mus-carta-lista">
      <Plato name="Grande" price="1" cards="oros-12 copas-12 bastos-11 oros-4">
        Gana la carta más alta. Si empatan, se mira la siguiente. Orden: rey,
        caballo, sota, 7, 6, 5, 4 y as.
      </Plato>
      <Plato name="Chica" price="1" cards="oros-1 copas-2 bastos-4 oros-5">
        Al revés: gana la carta más baja. Los ases mandan.
      </Plato>
      <Plato name="Par" price="1" cards="copas-7 oros-7 espadas-11 bastos-4">
        Dos cartas iguales.
      </Plato>
      <Plato
        name="Medias"
        price="2"
        cards="copas-12 oros-3 espadas-12 bastos-6"
      >
        Tres iguales. Ganan a cualquier par.
      </Plato>
      <Plato name="Duples" price="3" cards="copas-5 oros-5 espadas-1 bastos-1">
        Dos parejas. Ganan a las medias, aunque sean de cincos.
      </Plato>
      <Plato
        name="Juego de 31"
        price="3"
        cards="oros-12 copas-11 espadas-10 oros-1"
      >
        Figuras y reyes valen 10; los demás, su número. Sumar 31 es lo mejor que
        hay. Luego 32, 40, 37, 36, 35, 34 y 33.
      </Plato>
      <Plato
        name="Otro juego"
        price="2"
        cards="oros-12 copas-11 espadas-7 oros-5"
      >
        De 32 para arriba. Esta mano suma 32.
      </Plato>
      <Plato name="Punto" price="1" cards="oros-12 copas-7 espadas-7 oros-6">
        Solo si nadie llega a 31. Gana quien más se acerque a 30.
      </Plato>
    </ul>
  ),
  Envidar: () => (
    <>
      <ul className="mus-carta-lista">
        <Plato name="Envido" price="2 o más">
          Apuestas a que ganáis el lance. Los rivales pueden querer, no querer o
          subir.
        </Plato>
        <Plato name="Quiero" price="todo al final">
          Lo apostado se lo lleva la mejor jugada cuando se levantan las cartas.
        </Plato>
        <Plato name="No quiero" price="el deje">
          Quien apostó cobra al momento: 1 si era el primer envite o, si alguien
          había subido, lo que ya iba antes de subir.
        </Plato>
        <Plato name="Órdago" price="el juego">
          Todo o nada. Si lo quieren, se levantan las cartas y quien gane ese
          lance gana el juego entero.
        </Plato>
      </ul>
      <p>
        <b>Ejemplo.</b> Ana envida 2. Beto sube 3: van 5. Si Ana y su pareja no
        quieren, Beto cobra 2. Si quieren, los 5 esperan al final.
      </p>
      <p>
        Responde primero un rival y luego el otro: basta con que uno quiera. En
        pares y juego solo hablan quienes los llevan, y la pareja que gana suma
        los de los dos.
      </p>
    </>
  ),
  Señas: () => (
    <>
      <p>
        Sirven para contarle a tu pareja qué llevas. Solo puedes hacer las que
        son verdad. Los rivales notan que ha habido un gesto y, a veces, lo
        pillan.
      </p>
      <p>
        <b>Toca la cara de un rival para vigilarle:</b> le cazarás 6 de cada 10
        gestos. Sin mirar, apenas 1 o 2 de cada 10.
      </p>
      <ul className="mus-caras">
        {Object.entries(SIGNS).map(([k, s], i) => (
          <li key={k}>
            <Cara look={(i % 3) + 1} sign={k} />
            <b>{s.name}</b>
            <span>{s.gesture}</span>
          </li>
        ))}
      </ul>
    </>
  ),
};
export default function Ayuda({ close }) {
  const [page, setPage] = useState("Empezar"),
    box = useRef(null),
    Page = PAGES[page];
  useEffect(() => {
    const before = document.activeElement;
    box.current.focus();
    const key = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      if (before && before.focus) before.focus();
    };
  }, []);
  return (
    <div className="mus-velo" onClick={close}>
      <div
        className="mus-carta-bar"
        role="dialog"
        aria-modal="true"
        aria-label="Cómo se juega al mus"
        tabIndex="-1"
        ref={box}
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2>La carta</h2>
          <button className="mus-cerrar" onClick={close}>
            Cerrar
          </button>
        </header>
        <nav>
          {Object.keys(PAGES).map((p) => (
            <button
              key={p}
              aria-pressed={p === page}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
        </nav>
        <div className="mus-pagina" key={page}>
          <Page />
        </div>
      </div>
    </div>
  );
}
