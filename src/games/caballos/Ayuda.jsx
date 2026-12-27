import React, { useEffect, useRef } from "react";
import { Carta, Dorso } from "../shared/Espanola.jsx";
import { Caballo, Vaso } from "./Dibujos.jsx";

export default function Ayuda({ close, mode }) {
  const box = useRef(null),
    unit = mode === "puntos" ? "puntos" : "sorbos";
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
    <div className="cab-velo" onClick={close}>
      <div
        className="cab-cartel cab-cartel-ayuda"
        role="dialog"
        aria-modal="true"
        aria-label="Cómo se juega"
        tabIndex="-1"
        ref={box}
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2>Cómo va esto</h2>
          <button className="cab-cerrar" onClick={close}>
            Cerrar
          </button>
        </header>
        <div className="cab-pagina">
          <section>
            <span className="cab-dibujo">
              <Vaso />
              <Vaso />
              <Vaso />
              <Caballo suit="copas" />
            </span>
            <p>
              <b>Apuesta.</b> Elige cuántos {unit} te juegas, del 1 al 10, y
              toca un caballo. Se puede cambiar hasta la salida.
            </p>
          </section>
          <section>
            <span className="cab-dibujo">
              <Carta id="copas-7" />
              <Caballo suit="copas" />
            </span>
            <p>
              <b>Corre.</b> Cada carta del mazo hace avanzar un paso al caballo
              de su palo. Da igual el número: aquí el 7 de copas mueve a Vermú,
              el de copas.
            </p>
          </section>
          <section>
            <span className="cab-dibujo">
              <Dorso />
              <Carta id="espadas-4" />
              <Caballo suit="espadas" className="cab-atras" />
            </span>
            <p>
              <b>Las tapadas.</b> Encima de la pista hay una carta boca abajo
              por tramo. Cuando los cuatro caballos han pasado por un tramo, se
              levanta la suya y el caballo de ese palo retrocede uno.
            </p>
          </section>
          <section>
            <span className="cab-dibujo">
              <b className="cab-doble">x2</b>
              <Vaso />
              <Vaso />
            </span>
            <p>
              <b>Se paga.</b> Si gana tu caballo, repartes el doble de lo
              apostado entre los demás. Si pierde, te quedas con lo tuyo.
              Ejemplo: apuestas 3 y aciertas, repartes 6; fallas,{" "}
              {mode === "puntos" ? "te apuntas" : "bebes"} 3.
            </p>
          </section>
          <p>
            La clasificación resta lo que has{" "}
            {mode === "puntos" ? "recibido" : "bebido"} a lo que has repartido.
            Gana quien más tenga a favor.
          </p>
          {mode !== "puntos" && (
            <p>
              Un sorbo puede ser de agua, de refresco o de lo que cada cual
              quiera. Si alguien prefiere no beber, elegid «puntos» antes de la
              primera carrera.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
