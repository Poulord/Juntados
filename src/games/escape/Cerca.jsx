// Primeros planos: lo que se ve al acercarse a cada cosa.
import React, { useState } from "react";
import { tono, suena } from "../mesa/sonido.js";
import {
  COLORES,
  CONSTELACIONES,
  LADO_TUBOS,
  SIMBOLOS,
  mojados,
} from "./datos.js";
import { Bandera, K, Objeto, Rueda, Simbolo } from "./Dibujos.jsx";
import { Anillos, Constelacion, Reloj, Tubo } from "./Escenas.jsx";

const Dial = ({ valores, i, pon, nombre }) => {
  const mueve = (d) => {
    suena.toque();
    pon((i + d + valores.length) % valores.length);
  };
  return (
    <div className="es-dial" role="group" aria-label={nombre}>
      <button type="button" aria-label="Subir" onClick={() => mueve(1)}>
        <svg viewBox="0 0 20 12" aria-hidden="true">
          <path d="M3 10L10 3 17 10" />
        </svg>
      </button>
      <output>{valores[i]}</output>
      <button type="button" aria-label="Bajar" onClick={() => mueve(-1)}>
        <svg viewBox="0 0 20 12" aria-hidden="true">
          <path d="M3 2L10 9 17 2" />
        </svg>
      </button>
    </div>
  );
};
const CIFRAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
function Cajon({ s, act }) {
  const [v, setV] = useState([0, 0, 0]);
  if (s.hecho.cajon)
    return <p>Vacío. Solo queda una goma del pelo y un tique de 1998.</p>;
  return (
    <>
      <p>
        Un candado de tres números. En la madera, a boli: «Como los recuerdos de
        la nevera».
      </p>
      <div className="es-candado">
        {v.map((n, i) => (
          <Dial
            key={i}
            nombre={`Número ${i + 1}`}
            valores={CIFRAS}
            i={n}
            pon={(x) => setV(v.map((o, k) => (k === i ? x : o)))}
          />
        ))}
      </div>
      <button
        className="mz-boton"
        onClick={() =>
          act({ type: "clave", cierre: "cajon", valor: v.join("") })
        }
      >
        Probar
      </button>
    </>
  );
}
function Radio({ s, act }) {
  const [h, setH] = useState(0),
    [m, setM] = useState(0),
    minutos = Array.from({ length: 12 }, (_, i) =>
      String(i * 5).padStart(2, "0"),
    );
  if (s.hecho.radio) {
    const c = s.ver.cancion;
    return (
      <div className="es-canta">
        <p>
          Crrr… «¡Aquí el Santa Rita! ¿Anselmo? ¿No contestas? Pues te canto lo
          de las válvulas, que siempre se te olvida»:
        </p>
        <blockquote>
          <p>
            Primero la <b className={"es-c-" + c[0]}>{c[0]}</b>, que el agua
            despierta.
          </p>
          <p>
            Detrás la <b className={"es-c-" + c[1]}>{c[1]}</b>, y deja la
            puerta.
          </p>
          <p>
            Luego la <b className={"es-c-" + c[2]}>{c[2]}</b>, sin prisa
            ninguna.
          </p>
          <p>
            Y al fin la <b className={"es-c-" + c[3]}>{c[3]}</b>, mirando a la
            luna.
          </p>
        </blockquote>
      </div>
    );
  }
  return (
    <>
      <p className="es-nota">
        Nota pegada: «Santa Rita, en la frecuencia de la hora en que se paró
        todo».
      </p>
      {s.hecho.pila ? (
        <>
          <div className="es-candado es-frecuencia">
            <Dial
              nombre="Número entero"
              valores={CIFRAS.slice(1)}
              i={h}
              pon={setH}
            />
            <b>.</b>
            <Dial nombre="Decimales" valores={minutos} i={m} pon={setM} />
          </div>
          <button
            className="mz-boton"
            onClick={() => {
              for (let i = 0; i < 7; i++)
                tono(90 + Math.random() * 900, 60, "sawtooth", 0.04, i * 45);
              act({
                type: "clave",
                cierre: "radio",
                valor: `${h + 1}${minutos[m]}`,
              });
            }}
          >
            Sintonizar
          </button>
        </>
      ) : (
        <p>No suena. El hueco de la pila está vacío.</p>
      )}
    </>
  );
}
function Baul({ s, act }) {
  const [v, setV] = useState("");
  if (s.hecho.baul)
    return <p>Dentro quedan un jersey de lana y olor a naftalina.</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v.length === 5) act({ type: "clave", cierre: "baul", valor: v });
      }}
    >
      <p>
        Cinco ruedas con letras. Grabado en la tapa: «Lo primero de cada día».
      </p>
      <input
        className="es-letras"
        aria-label="Palabra de cinco letras"
        value={v}
        maxLength={5}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck="false"
        placeholder="·····"
        onChange={(e) =>
          setV(
            e.target.value
              .toUpperCase()
              .normalize("NFD")
              .replace(/[^A-Z]/g, ""),
          )
        }
      />
      <button className="mz-boton" disabled={v.length < 5}>
        Girar las ruedas
      </button>
    </form>
  );
}
const Mirar = ({ vb, children, className = "" }) => (
  <svg viewBox={vb} className={"es-mirar " + className} aria-hidden="true">
    {children}
  </svg>
);
const Coger = ({ s, act, id, children }) =>
  s.cogidos.includes(id) ? null : (
    <button
      className="mz-boton es-coger"
      onClick={() => act({ type: "coge", objeto: id })}
    >
      <Objeto id={id} /> {children}
    </button>
  );
function Senal({ s, act }) {
  const [v, setV] = useState(""),
    lista = s.hecho.lente && s.hecho.bombilla,
    [luz, setLuz] = useState(false),
    pulsa = (c) => {
      const n = (v + c).slice(0, 5),
        ms = c === "." ? 160 : 520;
      setLuz(true);
      tono(660, ms, "sine", 0.18);
      setTimeout(() => setLuz(false), ms);
      setV(n);
    };
  if (!lista)
    return (
      <p>
        El pulsador hace clic, pero no sale luz. Falta{" "}
        {[
          !s.hecho.bombilla && "la bombilla",
          !s.hecho.lente && "enfocar la lente",
        ]
          .filter(Boolean)
          .join(" y ")}
        .
      </p>
    );
  return (
    <>
      <p>
        El Santa Rita viene de frente. Haz la señal de este faro: Punta Perdida.
      </p>
      <div className={"es-destello" + (luz ? " es-on" : "")}>
        {Array.from({ length: 5 }, (_, i) => (
          <i
            key={i}
            className={v[i] === "." ? "es-corto" : v[i] ? "es-largo" : ""}
          />
        ))}
      </div>
      <div className="mz-fila">
        <button
          className="mz-boton mz-claro"
          disabled={v.length > 4}
          onClick={() => pulsa(".")}
        >
          Corto
        </button>
        <button
          className="mz-boton mz-claro"
          disabled={v.length > 4}
          onClick={() => pulsa("-")}
        >
          Largo
        </button>
        <button
          className="mz-boton mz-claro"
          disabled={!v}
          onClick={() => setV("")}
        >
          Borrar
        </button>
        <button
          className="mz-boton"
          disabled={v.length < 5}
          onClick={() => {
            act({ type: "clave", cierre: "senal", valor: v });
            setV("");
          }}
        >
          ¡Emitir!
        </button>
      </div>
    </>
  );
}
const VISTAS = {
  ventana: [
    "La ventana",
    () => (
      <p>
        Llueve de lado. Allí abajo, una lucecita verde: el Santa Rita, y viene
        hacia las rocas.
      </p>
    ),
  ],
  cama: [
    "La cama",
    () => (
      <p>
        Deshecha y fría. Debajo hay tres calcetines, ninguno igual. Anselmo hace
        días que no duerme aquí.
      </p>
    ),
  ],
  barco: [
    "El Santa Rita",
    () => <p>Cada vez está más cerca. Sin faro no ve las rocas.</p>,
  ],
  nevera: [
    "La nevera",
    ({ s }) => (
      <>
        <Mirar vb="0 0 300 190" className="es-postal">
          <rect x="4" y="4" width="292" height="182" fill="#fff" {...K} />
          <rect x="18" y="18" width="264" height="116" fill="#8FD3F4" {...K} />
          <path
            d="M18 116q22-12 44 0t44 0 44 0 44 0 44 0 44 0V134H18Z"
            fill="#2E7DD1"
          />
          {s.ver.postal.map((p, i) => (
            <Simbolo
              key={i}
              id={p}
              transform={`translate(${72 + i * 78} 70) scale(1.8)`}
            />
          ))}
          <text
            x="150"
            y="167"
            textAnchor="middle"
            fontSize="19"
            className="es-mano"
          >
            Tres recuerdos de Punta Perdida
          </text>
        </Mirar>
        <p>
          Una postal sujeta con celo. Dentro de la nevera solo hay un limón.
        </p>
      </>
    ),
  ],
  azulejos: [
    "Los azulejos",
    ({ s }) => (
      <>
        <div className="es-azulejos">
          {s.ver.azulejos.map((a) => (
            <svg
              key={a.id}
              viewBox="-40 -40 80 96"
              role="img"
              aria-label={`${a.id}, ${a.n} puntos`}
            >
              <rect
                x="-37"
                y="-37"
                width="74"
                height="90"
                rx="5"
                fill="#fff"
                {...K}
              />
              <Simbolo id={a.id} transform="translate(0 -4) scale(1.55)" />
              {Array.from({ length: a.n }, (_, k) => (
                <circle
                  key={k}
                  cx={(k - (a.n - 1) / 2) * 11}
                  cy="40"
                  r="4"
                  fill="#2E7DD1"
                />
              ))}
            </svg>
          ))}
        </div>
        <p>Pintados a mano. Cada uno lleva sus puntitos.</p>
      </>
    ),
  ],
  cajon: ["El cajón", Cajon],
  reloj: [
    "El reloj de la cocina",
    ({ s, act }) => (
      <>
        <Mirar vb="-60 -60 120 120">
          <Reloj {...s.ver.reloj} r={50} />
        </Mirar>
        <p>
          {s.cogidos.includes("pila")
            ? "Parado, y ahora también sin pila."
            : "Está parado, aunque la pila aún tiene algo de vida."}
        </p>
        <Coger s={s} act={act} id="pila">
          Quitarle la pila
        </Coger>
      </>
    ),
  ],
  gato: [
    "El gato",
    ({ s }) => (
      <p>
        {s.hecho.gato
          ? "Come como si no hubiera mañana. Se deja tocar una oreja."
          : "Ronca encima de algo duro. Abre un ojo, te mira y lo vuelve a cerrar. Este solo se mueve por comida."}
      </p>
    ),
  ],
  rejilla: [
    "La rejilla del suelo",
    ({ s }) => (
      <p>
        {s.hecho.rejilla
          ? "Ya no hay nada más que pelusa."
          : "Ahí abajo brilla una llave de hierro. La mano no cabe."}
      </p>
    ),
  ],
  puerta: [
    "La puerta",
    () => (
      <p>Cerrada con llave. Un cartel dice «No entrar», firmado: Anselmo.</p>
    ),
  ],
  trampilla: [
    "La trampilla",
    () => (
      <p>
        Se abre con algo que encaje en ese hueco cuadrado. Abajo huele a gasoil.
      </p>
    ),
  ],
  diario: [
    "El cuaderno de Anselmo",
    ({ s }) => (
      <>
        <p>Las hojas están sueltas y desordenadas.</p>
        <div className="es-hojas">
          {s.ver.diario.map((d) => (
            <div key={d.dia}>
              <small>Día {d.dia}</small>
              <p>{d.texto}</p>
            </div>
          ))}
        </div>
      </>
    ),
  ],
  radio: ["La radio", Radio],
  mapa: [
    "El mapa del cielo",
    ({ s }) => (
      <div className="es-cielo">
        {s.ver.mapa.map((m) => (
          <figure key={m.signo}>
            <svg viewBox="-6 -6 112 92" aria-hidden="true">
              <Constelacion id={m.constelacion} />
            </svg>
            <figcaption>
              {CONSTELACIONES[m.constelacion]}
              <svg viewBox="-20 -20 40 40" role="img" aria-label={m.signo}>
                <Simbolo id={m.signo} />
              </svg>
            </figcaption>
          </figure>
        ))}
      </div>
    ),
  ],
  cuadro: [
    "El cuadro de las banderas",
    ({ s }) => (
      <>
        <Mirar vb="0 0 420 150">
          <rect
            x="3"
            y="3"
            width="414"
            height="144"
            fill="#8FD3F4"
            {...K}
            strokeWidth="6"
          />
          <path
            d="M3 118q17-9 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 40 0V147H3Z"
            fill="#2E7DD1"
          />
          {s.ver.banderas.map((b, i) => (
            <g key={i} transform={`translate(${28 + i * 65} 128)`}>
              <Bandera alta={b} color={["#EE4B2B", "#fff", "#2FA36B"][i % 3]} />
            </g>
          ))}
        </Mirar>
        <p>Unas banderas están arriba del todo y otras a media asta.</p>
      </>
    ),
  ],
  baul: ["El baúl", Baul],
  farol: [
    "El farol",
    ({ s }) => (
      <p>
        {s.hecho.farol
          ? "Da una luz cálida y huele a verano."
          : "Tiene aceite. Falta algo con que encenderlo."}
      </p>
    ),
  ],
  tubos: [
    "Las tuberías del gasoil",
    ({ s, act }) => {
      const m = mojados(s.tubos);
      return (
        <>
          <p>
            {s.hecho.tubos
              ? "El gasoil corre hasta el generador."
              : "Toca un tubo para girarlo. Hay que llevar el gasoil hasta la flecha."}
          </p>
          <div className="es-tuberia">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="es-entra">
              <path d="M2 12H20M13 5L20 12 13 19" />
            </svg>
            <div>
              {s.tubos.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={s.hecho.tubos}
                  aria-label={`Tubo, fila ${Math.floor(i / LADO_TUBOS) + 1}, columna ${(i % LADO_TUBOS) + 1}${m.includes(i) ? ", con gasoil" : ""}`}
                  onClick={() => {
                    suena.toque();
                    act({ type: "tubo", i });
                  }}
                >
                  <svg viewBox="-50 -50 100 100" aria-hidden="true">
                    <Tubo t={t} lleno={m.includes(i)} />
                  </svg>
                </button>
              ))}
            </div>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="es-sale">
              <path d="M2 12H20M13 5L20 12 13 19" />
            </svg>
          </div>
        </>
      );
    },
  ],
  valvulas: [
    "Las cuatro válvulas",
    ({ s, act }) => (
      <>
        <p>
          {s.hecho.valvulas
            ? "Todas abiertas. Se oye correr el agua."
            : "Hay un orden. Si te equivocas, se cierran todas."}
        </p>
        <div className="es-valvulas">
          {Object.keys(COLORES).map((c) => {
            const ya = s.hecho.valvulas || s.pulsadas.includes(c);
            return (
              <button
                key={c}
                type="button"
                disabled={ya}
                onClick={() => act({ type: "valvula", color: c })}
              >
                <svg viewBox="-50 -50 100 100" aria-hidden="true">
                  <Rueda color={c} abierta={ya} />
                </svg>
                {c}
              </button>
            );
          })}
        </div>
      </>
    ),
  ],
  palancas: [
    "El cuadro de palancas",
    ({ s, act }) => (
      <>
        <p className="es-nota">Nota: «Como el cuadro, pero en el espejo».</p>
        {!s.hecho.fusible && (
          <p>
            El hueco del fusible está vacío. Así las palancas no hacen nada.
          </p>
        )}
        <div className="es-palancas">
          {s.palancas.map((p, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={!!p}
              aria-label={`Palanca ${i + 1}: ${p ? "arriba" : "abajo"}`}
              disabled={!s.hecho.fusible || s.hecho.palancas}
              onClick={() => {
                suena.ficha();
                act({ type: "palanca", i });
              }}
            >
              <svg viewBox="0 0 40 110" aria-hidden="true">
                <path d="M12 12H28V98H12Z" fill="#17130F" />
                <g
                  style={{
                    transform: `translateY(${p ? 0 : 52}px)`,
                    transition: "transform .2s",
                  }}
                >
                  <rect
                    x="4"
                    y="16"
                    width="32"
                    height="26"
                    rx="7"
                    fill={s.hecho.palancas ? "#7ED08F" : "#EE4B2B"}
                    {...K}
                  />
                </g>
              </svg>
            </button>
          ))}
        </div>
        {s.hecho.palancas && <p>Se enciende un piloto verde. Hay corriente.</p>}
      </>
    ),
  ],
  generador: [
    "El generador",
    ({ s, act }) => (
      <>
        <ul className="es-lista">
          {[
            ["tubos", "Gasoil"],
            ["valvulas", "Agua"],
            ["palancas", "Corriente"],
          ].map(([k, t]) => (
            <li key={k} className={s.hecho[k] ? "es-si" : ""}>
              {t}
            </li>
          ))}
        </ul>
        {s.hecho.generador ? (
          <p>Ruge como un tractor. Arriba ya hay luz.</p>
        ) : (
          <button className="mz-boton" onClick={() => act({ type: "arranca" })}>
            Pulsar el botón rojo
          </button>
        )}
      </>
    ),
  ],
  escalera: [
    "La escalera",
    () => (
      <p>
        Arriba no se ve nada. Hasta que no arranque el generador, por ahí no se
        sube.
      </p>
    ),
  ],
  lente: [
    "La lente",
    ({ s, act }) => (
      <div className="es-lente">
        <svg viewBox="-160 -182 320 342" aria-hidden="true">
          <Anillos anillos={s.anillos} bien={s.hecho.lente} />
        </svg>
        {s.hecho.lente ? (
          <p>Enfocada. No la toques más.</p>
        ) : (
          <div>
            <p>
              Grabado en el marco: «De fuera a dentro, como se lee el cielo».
            </p>
            {["Anillo de fuera", "Anillo del medio", "Anillo de dentro"].map(
              (t, i) => (
                <div key={t} className="es-anillo">
                  <button
                    type="button"
                    aria-label={`${t}: girar atrás`}
                    onClick={() => act({ type: "anillo", i, n: -1 })}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M13 3L6 10 13 17" />
                    </svg>
                  </button>
                  <span>
                    <svg
                      viewBox="-20 -20 40 40"
                      role="img"
                      aria-label={SIMBOLOS[s.anillos[i]]}
                    >
                      <Simbolo id={SIMBOLOS[s.anillos[i]]} />
                    </svg>
                    {t}
                  </span>
                  <button
                    type="button"
                    aria-label={`${t}: girar adelante`}
                    onClick={() => act({ type: "anillo", i, n: 1 })}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M7 3L14 10 7 17" />
                    </svg>
                  </button>
                </div>
              ),
            )}
          </div>
        )}
      </div>
    ),
  ],
  lampara: [
    "La lámpara",
    ({ s }) => (
      <p>
        {s.hecho.bombilla
          ? "La bombilla encaja a la perfección."
          : "El casquillo está vacío. Falta una bombilla, y de las grandes."}
      </p>
    ),
  ],
  cielo: [
    "El cielo por la ventana",
    ({ s }) => (
      <>
        <Mirar vb="0 0 380 110" className="es-noche">
          <rect width="380" height="110" fill="#16304F" />
          {s.ver.cielo.map((c, i) => (
            <g key={c} transform={`translate(${20 + i * 122} 14)`}>
              <Constelacion id={c} />
            </g>
          ))}
        </Mirar>
        <p>Entre las nubes asoman tres constelaciones. ¿Cómo se llamaban?</p>
      </>
    ),
  ],
  placa: [
    "Señales de la costa",
    ({ s }) => (
      <ul className="es-placa">
        {s.ver.placa.map((p) => (
          <li key={p.faro}>
            <b>{p.faro}</b>
            <span
              role="img"
              aria-label={[...p.luz]
                .map((c) => (c === "." ? "corto" : "largo"))
                .join(", ")}
            >
              {[...p.luz].map((c, i) => (
                <i key={i} className={c === "." ? "es-corto" : "es-largo"} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    ),
  ],
  senal: ["El pulsador", Senal],
};
export const titulo = (id) => VISTAS[id]?.[0];
export default function Cerca({ id, s, act }) {
  const Vista = VISTAS[id][1];
  return <Vista s={s} act={act} />;
}
