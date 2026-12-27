import React, { useState } from "react";
import { games, categories, aforo, cuantos } from "../catalog.js";
import Tapa from "./tapas.jsx";
import { Cara, Peon, T, Tinta } from "./dibujos.jsx";

const plano = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const pista = {
  rules: "Guía de reglas",
  link: "Se juega en su web",
  wheel: "Para grupos online",
};
// El color de cada balda, en el orden de `categories`.
const tinta = [
  T.tomate,
  "#8FD3F4",
  "#6CC08B",
  T.rosa,
  "#F58A1F",
  "#5EC8D8",
  "#B9D645",
  "#C9A0E0",
];

const conAdorno = ["apuestas", "equipo", "campamento", "tele"];
// Lo que hay por la balda cuando sobra sitio.
const Adorno = ({ id }) => (
  <li className={"sitio adorno adorno-" + id} aria-hidden="true">
    <svg viewBox="-60 -116 330 136">
      {id === "equipo" && (
        <>
          <Tinta>
            <path d="M-22-60H22L32 14H-32Z" fill={T.papel} />
            <path
              d="M-25-40H25L28-18H-28ZM-31 0H30L32 14H-32Z"
              fill={T.tomate}
            />
            <path d="M-16-84H16V-60H-16Z" fill={T.sol} />
            <path d="M-22-84L0-102 22-84Z" fill={T.tomate} />
          </Tinta>
          <path d="M20-82L150-108V-44L20-64Z" fill={T.sol} />
          <Peon transform="translate(108 -1)" color={T.verde} cara={3} />
          <Peon transform="translate(180 -1)" color={T.rosa} cara={1} />
          <Tinta>
            <g transform="translate(236 -8) rotate(-12)">
              <circle r="13" fill="none" stroke={T.tinta} strokeWidth="13" />
              <circle r="13" fill="none" stroke={T.sol} strokeWidth="6" />
              <path
                d="M13 0H-46"
                transform="translate(60 0)"
                strokeWidth="13"
              />
              <path
                d="M13 0H-46"
                transform="translate(60 0)"
                stroke={T.sol}
                strokeWidth="6"
              />
            </g>
          </Tinta>
        </>
      )}
      {id === "campamento" && (
        <>
          <Tinta>
            <path d="M-50 18L16-88 82 18Z" fill={T.sol} />
            <path d="M16-88L82 18H112L30-88Z" fill="#F58A1F" />
            <path d="M-6 18L16-36 38 18Z" fill={T.tinta} />
            <path d="M152 16L214-2M152-2L214 16" strokeWidth="13" />
            <path
              d="M152 16L214-2M152-2L214 16"
              stroke="#8A4F24"
              strokeWidth="6"
            />
            <path
              d="M183-2Q150-14 164-46Q172-34 176-40Q174-66 190-82Q190-58 204-48Q208-54 206-60Q224-30 206-10Q198-2 183-2Z"
              fill={T.tomate}
            />
            <path
              d="M184-4Q168-14 178-32Q186-22 190-40Q204-18 184-4Z"
              fill={T.sol}
            />
          </Tinta>
          <Peon
            transform="translate(240 -1) scale(.8)"
            color={T.azul}
            cara={1}
          />
        </>
      )}
      {id === "tele" && (
        <>
          <Tinta>
            <path d="M-24-66L-46-104M24-66L40-108" fill="none" />
            <path d="M-34 8L-42 20M54 8L62 20" strokeWidth="8" />
            <rect
              x="-56"
              y="-70"
              width="132"
              height="80"
              rx="13"
              fill="#C98B5A"
            />
            <rect
              x="-44"
              y="-59"
              width="84"
              height="58"
              rx="9"
              fill="#8FD3F4"
            />
            <circle cx="58" cy="-46" r="8" fill={T.sol} />
            <circle cx="58" cy="-22" r="8" fill={T.tomate} />
          </Tinta>
          <g transform="translate(-2 -28) scale(1.3)">
            <Cara tipo={1} />
          </g>
          <Peon transform="translate(136 -1)" color={T.tomate} cara={3} />
          <Peon transform="translate(208 -1)" color={T.sol} cara={1} />
        </>
      )}
      {id === "apuestas" && (
        <>
          <Tinta>
            {[8, -8, -24, -40].map((y, i) => (
              <g key={y} fill={[T.tomate, T.papel, T.azul, T.papel][i]}>
                <path d={`M-36 ${y - 6}V${y + 9}H36V${y - 6}Z`} />
                <path d={`M-14 ${y - 6}V${y + 9}M14 ${y - 6}V${y + 9}`} />
              </g>
            ))}
          </Tinta>
          <Peon
            transform="translate(0 -65) scale(.6)"
            color={T.verde}
            cara={1}
          />
          <Peon transform="translate(92 -1)" color={T.azul} cara={5} />
          <g transform="translate(176 -14) rotate(-10)">
            <Tinta>
              <rect
                x="-27"
                y="-27"
                width="54"
                height="54"
                rx="9"
                fill={T.papel}
              />
            </Tinta>
            <g fill={T.tinta}>
              <circle cx="-13" cy="-13" r="5" />
              <circle cx="13" cy="13" r="5" />
              <circle cx="13" cy="-13" r="5" />
              <circle cx="-13" cy="13" r="5" />
              <circle r="5" />
            </g>
          </g>
        </>
      )}
    </svg>
    <div className="canto" />
  </li>
);

function Caja({ game, onOpen }) {
  const tipo =
    game.status === "rules"
      ? "libreto"
      : game.status === "soon"
        ? "paquete"
        : "caja";
  return (
    <li className={`sitio sitio-${game.id}`}>
      <button
        type="button"
        className={`tapa-boton ${tipo}`}
        data-game={game.id}
        onClick={() => onOpen(game)}
        aria-label={
          game.status === "soon"
            ? `${game.name}. Todavía no se puede jugar`
            : `${game.name}, ${cuantos(game)}, ${game.time}${pista[game.status] ? ". " + pista[game.status] : ""}`
        }
      >
        <span className="tapa-marco">
          <Tapa id={game.id} />
        </span>
      </button>
      <div className="canto" aria-hidden="true">
        <span className="etiqueta">
          {game.status === "soon" ? (
            <>
              <b>Sin abrir</b>
              <span>
                {game.precinto ? "Más adelante" : "Faltan las reglas"}
              </span>
            </>
          ) : (
            <>
              <b>{cuantos(game)}</b>
              <span>{pista[game.status] || game.time}</span>
            </>
          )}
        </span>
      </div>
    </li>
  );
}

export default function Portada({ onOpen, onJoin }) {
  const [busca, setBusca] = useState(""),
    [gente, setGente] = useState(0),
    [codigo, setCodigo] = useState("");
  const visibles = games.filter((g) => {
    const cabe = aforo(g);
    return (
      plano(g.name).includes(plano(busca.trim())) &&
      (!gente || (cabe && gente >= cabe[0] && gente <= cabe[1]))
    );
  });
  const sorteables = visibles.filter((g) =>
    ["play", "rules", "link"].includes(g.status),
  );
  return (
    <>
      <nav className="banderines" aria-label="Baldas">
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 1Q50 14 100 1" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg
          className="cuerda-2"
          viewBox="0 0 100 10"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 1Q50 14 100 1" vectorEffect="non-scaling-stroke" />
        </svg>
        {categories.map((c) => (
          <a
            key={c.id}
            className={"banderin b-" + c.id}
            href={"#balda-" + c.id}
            onClick={(e) => {
              e.preventDefault();
              setBusca("");
              setGente(0);
              // Espera a que vuelva la balda si estaba filtrada.
              setTimeout(() => {
                const t = document.getElementById("balda-" + c.id);
                t?.scrollIntoView();
                t?.focus({ preventScroll: true });
              });
            }}
          >
            {c.corto}
          </a>
        ))}
      </nav>
      <section className="cartel">
        <div className="cartel-texto">
          <h1>
            ¿A qué <span>jugamos?</span>
          </h1>
          <p>
            Abre una caja, pasa el código y que cada cual juegue desde su móvil.
            No hay que registrarse.
          </p>
        </div>
        <form
          className="papeleta"
          onSubmit={(e) => {
            e.preventDefault();
            onJoin(codigo);
          }}
        >
          <label htmlFor="codigo-portada">¿Te han pasado un código?</label>
          <div className="papeleta-fila">
            <input
              id="codigo-portada"
              inputMode="numeric"
              autoComplete="off"
              placeholder="123456"
              value={codigo}
              onChange={(e) =>
                setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />
            <button className="button primary" type="submit">
              Entrar
            </button>
          </div>
        </form>
        <svg className="mirones" viewBox="-40 -106 470 128" aria-hidden="true">
          {[0, 78, 156, 234, 312, 390].map((x, i) => (
            <Peon
              key={x}
              transform={`translate(${x} 0) rotate(${[-3, 2, 0, -2, 4, 0][i]})`}
              color={[T.tomate, T.azul, T.papel, T.rosa, T.verde, T.azul][i]}
              cara={[1, 2, 4, 0, 3, 5][i]}
              corona={i === 3}
            />
          ))}
        </svg>
      </section>
      <div className="mostrador">
        <div className="somos" role="group" aria-label="¿Cuántos sois?">
          <button
            type="button"
            onClick={() => setGente(Math.max(0, gente - 1))}
            disabled={!gente}
            aria-label="Uno menos"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 10H17" />
            </svg>
          </button>
          <output aria-live="polite">
            {gente ? `Somos ${gente}` : "¿Cuántos sois?"}
          </output>
          <button
            type="button"
            onClick={() => setGente(Math.min(20, gente + 1))}
            disabled={gente >= 20}
            aria-label="Uno más"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 10H17M10 3V17" />
            </svg>
          </button>
        </div>
        <input
          type="search"
          className="buscador"
          aria-label="Buscar un juego"
          placeholder="Busca un juego"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button
          type="button"
          className="button secondary"
          disabled={!sorteables.length}
          onClick={() =>
            onOpen(sorteables[Math.floor(Math.random() * sorteables.length)])
          }
        >
          Elige tú por nosotros
        </button>
      </div>
      <div className="armario">
        {categories.map((c, i) => {
          const suyos = visibles.filter((g) => g.category === c.id);
          return (
            suyos.length > 0 && (
              <section
                key={c.id}
                id={"balda-" + c.id}
                tabIndex={-1}
                className={"balda balda-" + c.id}
                style={{ "--balda": tinta[i] }}
                aria-labelledby={"titulo-" + c.id}
              >
                <h2 id={"titulo-" + c.id}>{c.name}</h2>
                <ul>
                  {suyos.map((g) => (
                    <Caja key={g.id} game={g} onOpen={onOpen} />
                  ))}
                  {!gente && !busca && conAdorno.includes(c.id) && (
                    <Adorno id={c.id} />
                  )}
                </ul>
              </section>
            )
          );
        })}
        {!visibles.length && (
          <div className="vacio" role="status">
            <svg viewBox="-40 -90 80 115" aria-hidden="true">
              <Peon color={T.azul} cara={5} />
            </svg>
            <p>
              {gente && !busca
                ? `Para ${gente} no tenemos ninguno.`
                : "Ese no está en el armario."}
            </p>
            <button
              className="button secondary"
              onClick={() => {
                setBusca("");
                setGente(0);
              }}
            >
              Ver todos
            </button>
          </div>
        )}
      </div>
    </>
  );
}
