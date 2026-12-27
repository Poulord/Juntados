import React, { useEffect, useRef, useState } from "react";
import Mesa, {
  Encaja,
  Muneco,
  Reloj,
  colorDe,
  nombreDe,
} from "../mesa/Mesa.jsx";
import "./style.css";

const NIVEL = {
  suave: {
    nombre: "Muy suave",
    texto: "Animales, colores y payasadas. Vale para peques.",
    color: "#8FD3F4",
    llamas: 0,
  },
  normal: {
    nombre: "Normal",
    texto: "Gustos, recuerdos y retos sencillos.",
    color: "#7ED08F",
    llamas: 1,
  },
  fiesta: {
    nombre: "Fiesta",
    texto: "Imitaciones, anécdotas y hacer el ridículo.",
    color: "#FFC629",
    llamas: 2,
  },
  picante: {
    nombre: "Picante",
    texto: "Coqueteo y citas. Solo mayores de 18.",
    color: "#F58A1F",
    llamas: 3,
  },
  hot: {
    nombre: "HOT",
    texto:
      "Preguntas íntimas y propuestas entre quienes quieran. Solo mayores de 18.",
    color: "#EE4B2B",
    llamas: 4,
  },
};
const TEMAS = {
  c: "Contacto físico",
  x: "Ex y ligues pasados",
  m: "Móvil y fotos",
};
const Llama = ({ on }) => (
  <svg
    viewBox="0 0 30 38"
    className={"ve-llama" + (on ? "" : " ve-apagada")}
    aria-hidden="true"
  >
    <path d="M15 2Q17 11 24 16Q30 26 23 33Q15 40 7 33Q0 25 7 16Q10 20 12 18Q11 9 15 2Z" />
    <path
      d="M15 20Q21 27 18 33Q14 36 11 32Q9 27 15 20Z"
      className="ve-dentro"
    />
  </svg>
);
const Llamas = ({ n }) => (
  <span className="ve-llamas" aria-hidden="true">
    {[1, 2, 3, 4].map((i) => (
      <Llama key={i} on={i <= n} />
    ))}
  </span>
);
function Limites({ s, id, act }) {
  const [nivel, setNivel] = useState(null),
    [vetos, setVetos] = useState([]),
    [adulto, setAdulto] = useState(false),
    mayor = ["picante", "hot"].includes(nivel);
  if (s.mio)
    return (
      <div className="ve-espera">
        <h2>Guardado</h2>
        <p>
          Nadie verá lo que has marcado. Se jugará en el nivel más tranquilo de
          todos.
        </p>
        <div className="mz-fila">
          {s.orden.map((p) => (
            <span key={p} className={s.listos.includes(p) ? "" : "ve-falta"}>
              <Muneco s={s} id={p} />
              {nombreDe(s, p, id)}
            </span>
          ))}
        </div>
      </div>
    );
  return (
    <div className="ve-limites">
      <h2>¿Hasta dónde llegas?</h2>
      <p>Lo marcas en secreto. Manda siempre el límite más bajo.</p>
      <ul className="ve-niveles">
        {Object.entries(NIVEL).map(([k, n]) => (
          <li key={k}>
            <button
              aria-pressed={nivel === k}
              style={{ "--nv": n.color }}
              onClick={() => setNivel(k)}
            >
              <Llamas n={n.llamas} />
              <b>{n.nombre}</b>
              <small>{n.texto}</small>
            </button>
          </li>
        ))}
      </ul>
      <h3>¿Quitamos algún tema?</h3>
      <div className="mz-fila">
        {Object.entries(TEMAS).map(([k, t]) => (
          <button
            key={k}
            className="ve-tema"
            aria-pressed={vetos.includes(k)}
            onClick={() =>
              setVetos(
                vetos.includes(k)
                  ? vetos.filter((v) => v !== k)
                  : [...vetos, k],
              )
            }
          >
            {t}
          </button>
        ))}
      </div>
      {mayor && (
        <button
          className="ve-tema ve-edad"
          aria-pressed={adulto}
          onClick={() => setAdulto(!adulto)}
        >
          Tengo 18 años o más
        </button>
      )}
      <button
        className="mz-boton"
        disabled={!nivel || (mayor && !adulto)}
        onClick={() => act({ type: "limite", nivel, vetos, adulto })}
      >
        {!nivel
          ? "Elige un nivel"
          : mayor && !adulto
            ? "Confirma tu edad"
            : "Hasta aquí llego"}
      </button>
    </div>
  );
}
const Botella = () => (
  <svg viewBox="-30 -110 60 220" aria-hidden="true">
    <g stroke="#17130F" strokeWidth="6" strokeLinejoin="round">
      <path
        d="M-9-100H9V-62Q9-48 22-34Q26-28 26-18V88Q26 102 12 102H-12Q-26 102-26 88V-18Q-26-28-22-34Q-9-48-9-62Z"
        fill="#2FA36B"
      />
      <path d="M-26 6H26V60H-26Z" fill="#fff" />
      <path d="M-11-106H11V-88H-11Z" fill="#FFC629" />
    </g>
    <path
      d="M-15-14V-4M-15 70V84"
      stroke="#fff"
      strokeWidth="6"
      strokeLinecap="round"
      opacity=".6"
    />
    <path d="M0 46C-20 32-9 17 0 27C9 17 20 32 0 46Z" fill="#EE4B2B" />
  </svg>
);
export default function Verdad({ room, act }) {
  const s = room.state,
    id = room.me,
    mio = ["elige", "carta"].includes(s.phase) && s.turn === id,
    fin = s.phase === "finished",
    n = s.orden.length,
    nivel = s.nivel && NIVEL[s.nivel],
    giro = useRef(0),
    [listo, setListo] = useState(true),
    [ms, setMs] = useState(null);
  const angulo = (p) =>
    (360 * (s.orden.indexOf(p) - s.orden.indexOf(id))) / n + 180;
  // La botella da vueltas de verdad: siempre hacia delante y para en quien toca.
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    if (!s.turn) return;
    const meta = ((angulo(s.turn) % 360) + 360) % 360,
      ahora = giro.current;
    giro.current = ahora + 720 + ((meta - (ahora % 360) + 360) % 360);
    setVuelta(giro.current);
    setListo(false);
    const t = setTimeout(() => setListo(true), 1700);
    return () => clearTimeout(t);
  }, [s.turno, s.turn]);
  useEffect(() => {
    if (s.phase !== "carta") return setMs(null);
    const fin = performance.now() + 60000;
    setMs(60000);
    const t = setInterval(
      () => setMs(Math.max(0, fin - performance.now())),
      250,
    );
    return () => clearInterval(t);
  }, [s.carta?.texto]);
  return (
    <Mesa
      room={room}
      act={act}
      juego="verdad"
      miTurno={mio || (s.phase === "limites" && !s.mio)}
      tiempo={ms != null && !fin && <Reloj ms={ms} total={60000} />}
      pista={
        s.phase === "limites"
          ? s.mio
            ? "Esperando a los demás"
            : "Marca tu límite. Es secreto"
          : fin
            ? "Fin. Lo dicho aquí se queda aquí"
            : s.phase === "elige"
              ? mio
                ? "¿Verdad o reto?"
                : `Elige ${nombreDe(s, s.turn)}`
              : mio
                ? "Tu tarjeta"
                : `${s.carta.tipo === "verdad" ? "Verdad" : "Reto"} para ${nombreDe(s, s.turn)}`
      }
      esperando={
        s.phase === "limites"
          ? s.orden.filter((p) => !s.listos.includes(p))
          : s.turn
            ? [s.turn]
            : []
      }
      avisar={(x) => {
        const e = x.last;
        if (e?.type === "nivel")
          return {
            texto: `Nivel: ${NIVEL[x.nivel].nombre}`,
            tono: "fiesta",
            sonido: "bien",
          };
        if (e?.type === "baja")
          return `Alguien prefiere bajar: ${NIVEL[x.nivel].nombre}`;
        if (e?.type === "hecho")
          return {
            texto: e.tipo === "verdad" ? "¡Dicho queda!" : "¡Reto cumplido!",
            tono: "bien",
            sonido: "bien",
          };
        if (e?.type === "elige") return { sonido: "toque" };
        return null;
      }}
      final={
        fin && {
          titulo: "¡Menuda ronda!",
          texto: "Aquí no gana nadie. Esto es lo que ha hecho cada cual.",
          ganadores: [],
          orden: s.orden.map((p) => ({
            id: p,
            texto: `${s.hechas[p].verdad} verdades, ${s.hechas[p].reto} retos`,
          })),
        }
      }
      ayuda={
        <>
          <p>
            La botella señala a alguien. Esa persona elige: contestar una
            pregunta o hacer un reto.
          </p>
          <ol>
            <li>
              Al empezar, cada cual marca en secreto su nivel y los temas que no
              quiere.
            </li>
            <li>Se juega en el nivel más tranquilo de todos los marcados.</li>
            <li>
              Con tu tarjeta delante, la haces, la cambias por otra o pasas.
            </li>
          </ol>
          <ul>
            <li>Cambiar o pasar no cuesta nada y no hay que explicarlo.</li>
            <li>Nadie tiene que demostrar que su respuesta es cierta.</li>
            <li>Cualquier contacto necesita el sí de la otra persona.</li>
            <li>
              «Bajar el nivel» funciona en cualquier momento y no dice quién ha
              sido.
            </li>
          </ul>
        </>
      }
      pie={
        ["elige", "carta"].includes(s.phase) && (
          <div className="ve-pie">
            <span>
              Vuelta {Math.floor(s.turno / n) + 1} de {s.vueltas}
              <Llamas n={nivel.llamas} />
              <b>{nivel.nombre}</b>
            </span>
            <span>
              {s.nivel !== "suave" && (
                <button onClick={() => act({ type: "baja" })}>
                  Bajar el nivel
                </button>
              )}
              {room.host === id && (
                <button onClick={() => act({ type: "basta" })}>Terminar</button>
              )}
            </span>
          </div>
        )
      }
    >
      {s.phase === "limites" ? (
        <Limites s={s} id={id} act={act} />
      ) : (
        <Encaja ratio={1} max={720}>
          <div className="ve-corro">
            <div className="ve-alfombra" />
            <div
              className="ve-botella"
              style={{ transform: `rotate(${vuelta}deg)` }}
            >
              <Botella />
            </div>
            {s.orden.map((p) => {
              const a = (angulo(p) * Math.PI) / 180;
              return (
                <div
                  key={p}
                  className={
                    "ve-sitio" +
                    (p === s.turn && listo && !fin ? " ve-toca" : "")
                  }
                  style={{
                    left: 50 + 42 * Math.sin(a) + "%",
                    top: 48 - 40 * Math.cos(a) + "%",
                    "--su": colorDe(s, p),
                  }}
                >
                  <Muneco s={s} id={p} />
                  <b>{nombreDe(s, p, id)}</b>
                </div>
              );
            })}
            {s.phase === "elige" && listo && (
              <div className="ve-opciones">
                {mio ? (
                  <>
                    {["verdad", "reto"].map((t) => (
                      <button
                        key={t}
                        className={"ve-naipe ve-" + t}
                        onClick={() => act({ type: "elige", tipo: t })}
                      >
                        {t === "verdad" ? "Verdad" : "Reto"}
                      </button>
                    ))}
                  </>
                ) : null}
              </div>
            )}
            {s.phase === "carta" && (
              <div
                className={"ve-tarjeta ve-" + s.carta.tipo}
                key={s.carta.texto}
              >
                <h2>{s.carta.tipo === "verdad" ? "Verdad" : "Reto"}</h2>
                <p>{s.carta.texto}</p>
                {mio && (
                  <div className="mz-fila">
                    <button
                      className="mz-boton"
                      onClick={() => act({ type: "hecho" })}
                    >
                      {s.carta.tipo === "verdad" ? "Contestada" : "¡Hecho!"}
                    </button>
                    <button
                      className="mz-boton mz-claro"
                      onClick={() => act({ type: "cambia" })}
                    >
                      Otra
                    </button>
                    <button
                      className="mz-boton mz-claro"
                      onClick={() => act({ type: "paso" })}
                    >
                      Paso
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </Encaja>
      )}
    </Mesa>
  );
}
