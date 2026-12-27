import React, { useEffect, useRef, useState } from "react";
import { read, tabStore } from "./storage.js";
import { grupos, castigos } from "./home/ruletas.js";
import { Peon, T, colores } from "./home/dibujos.jsx";

const GIRO = 4200;
const MAXIMO = 60;
let serie = 0;
const nueva = (label = "", peso = 1) => ({
  id: Date.now().toString(36) + serie++,
  label,
  peso: String(peso),
});
const deLista = (l) =>
  l.opciones.map((o) => (Array.isArray(o) ? nueva(...o) : nueva(o)));
const valor = (o) => Number(String(o.peso).replace(",", "."));
const vale = (o) => o.label.trim() && valor(o) > 0 && valor(o) <= 100;
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];

function inicial() {
  const s = read("juntamos-wheel", {});
  const primera = grupos[0].listas[1];
  const base = {
    v: 2,
    lista: primera.id,
    opciones: deLista(primera),
    unicas: true,
    usadas: [],
    normas: primera.normas,
    jugadores: [],
    reparto: {},
    resultado: null,
    angulo: 0,
  };
  if (s.v === 2) return { ...base, ...s };
  // Ruletas guardadas con la versión anterior: una opción por línea, «nombre | peso».
  if (typeof s.text === "string")
    return {
      ...base,
      lista: null,
      opciones: s.text
        .split("\n")
        .map((l) => l.split("|"))
        .filter(([n]) => n.trim())
        .map(([n, p]) => nueva(n.trim(), p ? p.trim() : 1)),
      unicas: !!s.unique,
      normas: s.rules || "",
    };
  return base;
}

const Equis = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 4L16 16M16 4L4 16" />
  </svg>
);

function Jugadores({ jugadores, reparto = {}, onChange, bloqueado }) {
  const [nombre, setNombre] = useState("");
  function add(e) {
    e.preventDefault();
    const n = nombre.trim();
    if (!n || jugadores.length >= 12) return;
    if (!jugadores.includes(n)) onChange([...jugadores, n]);
    setNombre("");
  }
  return (
    <div className="r-jugadores">
      {jugadores.length > 0 && (
        <ul>
          {jugadores.map((j, i) => (
            <li key={j}>
              <svg viewBox="-36 -86 72 108" aria-hidden="true">
                <Peon color={colores[i % colores.length]} cara={i} />
              </svg>
              <span>
                <strong>{j}</strong>
                {reparto[j] && <em>{reparto[j]}</em>}
              </span>
              <button
                type="button"
                className="r-quitar"
                aria-label={"Quitar a " + j}
                disabled={bloqueado}
                onClick={() => onChange(jugadores.filter((x) => x !== j))}
              >
                <Equis />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="r-anadir">
        <input
          aria-label="Nombre de quien juega"
          placeholder={jugadores.length ? "Otro nombre" : "Nombre"}
          maxLength={18}
          value={nombre}
          disabled={bloqueado || jugadores.length >= 12}
          onChange={(e) => setNombre(e.target.value)}
        />
        <button
          className="button secondary"
          disabled={!nombre.trim() || bloqueado}
        >
          Añadir
        </button>
      </form>
    </div>
  );
}

// Un nombre largo va en dos líneas si el sector es ancho; si no, se recorta.
function partir(texto, cabenDos) {
  const corta = (t) => (t.length > 17 ? t.slice(0, 16) + "…" : t);
  if (!cabenDos || texto.length < 13) return [corta(texto)];
  const huecos = [...texto.matchAll(/ /g)].map((m) => m.index);
  if (!huecos.length) return [corta(texto)];
  const medio = huecos.reduce((a, b) =>
    Math.abs(b - texto.length / 2) < Math.abs(a - texto.length / 2) ? b : a,
  );
  return [corta(texto.slice(0, medio)), corta(texto.slice(medio + 1))];
}

function Disco({ opciones, angulo, girando }) {
  const total = opciones.reduce((s, o) => s + valor(o), 0),
    tintas = [T.tomate, T.sol, T.azul, T.papel, T.rosa, "#4DA167"],
    n = opciones.length,
    p = (g, r) =>
      `${r * Math.sin((g * Math.PI) / 180)} ${-r * Math.cos((g * Math.PI) / 180)}`;
  let a = 0;
  return (
    <div className="r-disco">
      <svg viewBox="-170 -170 340 340" aria-hidden="true">
        <circle r="164" fill={T.tinta} />
        <g
          className="r-gira"
          style={{
            transform: `rotate(${angulo}deg)`,
            transition: girando
              ? `transform ${GIRO}ms cubic-bezier(.12,.72,.1,1)`
              : "none",
          }}
        >
          <circle r="156" fill="#fff" />
          {opciones.map((o, i) => {
            const ancho = (valor(o) / total) * 360,
              ini = a,
              medio = ini + ancho / 2;
            a += ancho;
            // El último no puede repetir el color del primero, que es su vecino.
            const color =
                tintas[
                  i === n - 1 && n > 1 && i % tintas.length === 0
                    ? 2
                    : i % tintas.length
                ],
              lineas = partir(o.label.trim(), ancho > 24),
              largo = Math.max(...lineas.map((l) => l.length)),
              size = Math.min(
                17,
                (lineas.length > 1 ? 0.45 : 1.7) * ancho,
                175 / Math.max(8, largo),
              );
            return (
              <g key={o.id} stroke={T.tinta} strokeWidth={n > 30 ? 1.5 : 3}>
                {n === 1 ? (
                  <circle r="154" fill={color} />
                ) : (
                  <path
                    d={`M0 0L${p(ini, 154)}A154 154 0 ${ancho > 180 ? 1 : 0} 1 ${p(ini + ancho, 154)}Z`}
                    fill={color}
                  />
                )}
                {size > 4 &&
                  lineas.map((l, j) => (
                    <text
                      key={j}
                      transform={`rotate(${medio - 90}) translate(134 0)`}
                      y={size * (0.35 + (j - (lineas.length - 1) / 2) * 1.05)}
                      textAnchor="end"
                      fontSize={size}
                      className="rotulo-texto"
                      stroke="none"
                      fill={T.tinta}
                    >
                      {l}
                    </text>
                  ))}
              </g>
            );
          })}
        </g>
        <circle r="24" fill={T.papel} stroke={T.tinta} strokeWidth="5" />
        <circle r="6" fill={T.tinta} />
        <path
          d="M-15-169H15L0-133Z"
          fill={T.papel}
          stroke={T.tinta}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function Peor({ jugadores, onJugadores }) {
  const [votos, setVotos] = useState([]),
    [visto, setVisto] = useState(false),
    [elegido, setElegido] = useState(null),
    [castigo, setCastigo] = useState("");
  const titulo = useRef(null),
    monta = useRef(false);
  const turno = jugadores[votos.length];
  const reiniciar = () => {
    setVotos([]);
    setVisto(false);
    setElegido(null);
    setCastigo("");
  };
  useEffect(() => {
    if (monta.current) titulo.current?.focus({ preventScroll: true });
    monta.current = true;
  }, [votos.length, visto, elegido]);
  if (jugadores.length < 3 || (!votos.length && !visto))
    return (
      <div className="r-peor">
        <h3>¿Quién ha estado en la partida?</h3>
        <Jugadores jugadores={jugadores} onChange={onJugadores} />
        <p>
          El móvil va pasando y cada cual vota en secreto a quien peor lo ha
          hecho. A uno mismo no se puede.
        </p>
        <button
          type="button"
          className="button primary grande"
          disabled={jugadores.length < 3}
          onClick={() => setVisto(true)}
        >
          Empezar a votar
        </button>
        {jugadores.length < 3 && <p>Para votar hacen falta tres nombres.</p>}
      </div>
    );
  if (turno)
    return (
      <div className="r-peor">
        <p>
          Voto {votos.length + 1} de {jugadores.length}
        </p>
        <h3 ref={titulo} tabIndex={-1}>
          Pásale el móvil a {turno}
        </h3>
        <p>¿Quién ha sido el peor?</p>
        <div className="r-votos">
          {jugadores.map(
            (j, i) =>
              j !== turno && (
                <button
                  type="button"
                  key={j}
                  onClick={() => setVotos([...votos, j])}
                >
                  <svg viewBox="-36 -86 72 108" aria-hidden="true">
                    <Peon color={colores[i % colores.length]} cara={i} />
                  </svg>
                  {j}
                </button>
              ),
          )}
        </div>
        <button type="button" className="button ghost" onClick={reiniciar}>
          Cancelar la votación
        </button>
      </div>
    );
  const cuenta = jugadores
      .map((j) => [j, votos.filter((v) => v === j).length])
      .sort((a, b) => b[1] - a[1]),
    empate = cuenta.filter(([, v]) => v === cuenta[0][1]).map(([j]) => j),
    peor = elegido || (empate.length === 1 ? empate[0] : null);
  return (
    <div className="r-peor">
      <h3 ref={titulo} tabIndex={-1}>
        {peor
          ? `El peor ha sido ${peor}`
          : `Empate entre ${empate.slice(0, -1).join(", ")} y ${empate[empate.length - 1]}`}
      </h3>
      {peor && (
        <svg
          className="r-culpable"
          viewBox="-60 -100 120 125"
          aria-hidden="true"
        >
          <Peon
            color={colores[jugadores.indexOf(peor) % colores.length]}
            cara={5}
          />
        </svg>
      )}
      <ul className="r-cuenta">
        {cuenta.map(([j, v]) => (
          <li key={j}>
            <strong>{j}</strong>
            <span>
              {v} {v === 1 ? "voto" : "votos"}
            </span>
          </li>
        ))}
      </ul>
      {peor ? (
        <div className="r-castigo">
          <label className="field">
            Su castigo, a decidir por el resto
            <textarea
              rows={2}
              value={castigo}
              maxLength={120}
              placeholder="Algo que duela lo justo"
              onChange={(e) => setCastigo(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              setCastigo(azar(castigos.filter((c) => c !== castigo)))
            }
          >
            Danos una idea
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="button primary grande"
          onClick={() => setElegido(azar(empate))}
        >
          Desempatar a suertes
        </button>
      )}
      <button type="button" className="button ghost" onClick={reiniciar}>
        Votar otra vez
      </button>
    </div>
  );
}

export default function Wheel() {
  const [d, setD] = useState(inicial),
    [girando, setGirando] = useState(false),
    [vista, setVista] = useState("girar"),
    [editando, setEditando] = useState(false);
  const reloj = useRef(0),
    ultima = useRef(null);
  const pon = (cambio) => setD((s) => ({ ...s, ...cambio }));
  useEffect(() => {
    tabStore.setItem("juntamos-wheel", JSON.stringify(d));
  }, [d]);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const validas = d.opciones.filter(vale),
    quedan = validas.filter((o) => !d.unicas || !d.usadas.includes(o.id)),
    // El sector ganador sigue a la vista hasta el siguiente giro.
    enDisco = validas.filter(
      (o) => quedan.includes(o) || o.id === d.resultado?.id,
    ),
    pesoMal = d.opciones.some((o) => o.label.trim() && !vale(o)),
    turno = d.jugadores.find((j) => !d.reparto[j]),
    completo = d.jugadores.length > 0 && !turno,
    total = validas.reduce((s, o) => s + valor(o), 0),
    listaActual = grupos
      .flatMap((g) => g.listas.map((l) => ({ ...l, grupo: g.nombre })))
      .find((l) => l.id === d.lista);

  // Tocar las opciones invalida lo que hubiera salido.
  const cambia = (opciones, extra = {}) =>
    pon({ opciones, resultado: null, usadas: [], reparto: {}, ...extra });

  function girar() {
    const candidatas = quedan;
    if (girando || !candidatas.length || pesoMal) return;
    const suma = candidatas.reduce((s, o) => s + valor(o), 0);
    let n = Math.random() * suma,
      antes = 0,
      sale = candidatas[candidatas.length - 1];
    for (const o of candidatas) {
      if (n < valor(o)) {
        sale = o;
        break;
      }
      n -= valor(o);
    }
    for (const o of candidatas) {
      if (o === sale) break;
      antes += valor(o);
    }
    // Se para en un punto cualquiera del sector, sin rozar las rayas.
    const punto =
      ((antes + valor(sale) * (0.12 + Math.random() * 0.76)) / suma) * 360;
    const quieto = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const destino = 360 - punto;
    const actual = ((d.angulo % 360) + 360) % 360;
    const quien = turno;
    pon({
      resultado: null,
      angulo: d.angulo - actual + 360 * (quieto ? 1 : 6) + destino,
    });
    setGirando(!quieto);
    const fin = () => {
      setGirando(false);
      setD((s) => ({
        ...s,
        angulo: s.angulo % 360,
        resultado: { id: sale.id, label: sale.label.trim(), quien },
        usadas: [...s.usadas, sale.id],
        reparto: quien
          ? { ...s.reparto, [quien]: sale.label.trim() }
          : s.reparto,
      }));
    };
    if (quieto) fin();
    else reloj.current = setTimeout(fin, GIRO + 80);
  }

  return (
    <div className="ruleta">
      <div className="r-vistas" role="group" aria-label="Qué queréis hacer">
        <button
          type="button"
          aria-pressed={vista === "girar"}
          onClick={() => setVista("girar")}
        >
          Antes: girar
        </button>
        <button
          type="button"
          aria-pressed={vista === "peor"}
          disabled={girando}
          onClick={() => setVista("peor")}
        >
          Después: votar al peor
        </button>
      </div>
      {vista === "peor" ? (
        <Peor
          jugadores={d.jugadores}
          onJugadores={(jugadores) => pon({ jugadores })}
        />
      ) : (
        <div className="r-mesa">
          <div className="r-izq">
            {enDisco.length ? (
              <Disco opciones={enDisco} angulo={d.angulo} girando={girando} />
            ) : (
              <p className="r-vacia">
                {validas.length
                  ? "Ya ha salido todo."
                  : "Escribe alguna opción y aparecerá aquí la ruleta."}
              </p>
            )}
            <p className="r-resultado" role="status">
              {girando ? (
                "Rodando…"
              ) : d.resultado ? (
                <>
                  {d.resultado.quien && (
                    <span>{d.resultado.quien} va con </span>
                  )}
                  <strong>{d.resultado.label}</strong>
                </>
              ) : (
                enDisco.length > 0 && "¿Qué os tocará?"
              )}
            </p>
            {completo && !girando ? (
              <button
                type="button"
                className="button primary grande"
                onClick={() =>
                  pon({ reparto: {}, usadas: [], resultado: null })
                }
              >
                Ya están todos. Otra ronda
              </button>
            ) : (
              <button
                type="button"
                className="button primary grande"
                disabled={girando || !quedan.length || pesoMal}
                onClick={girar}
              >
                {turno ? `Girar para ${turno}` : "Girar"}
              </button>
            )}
            {pesoMal && (
              <p role="alert">
                Hay un peso raro. Tiene que ser mayor que 0 y no pasar de 100.
              </p>
            )}
            {d.unicas && d.usadas.length > 0 && !girando && (
              <button
                type="button"
                className="button ghost"
                onClick={() => pon({ usadas: [], resultado: null })}
              >
                Volver a meter lo que ya ha salido
              </button>
            )}
          </div>
          <fieldset className="r-der" disabled={girando}>
            <legend className="oculto">Preparar la ruleta</legend>
            <section>
              <h3>Quién gira</h3>
              <p>
                Con nombres, la ruleta reparte por turnos. Si no, gira y ya.
              </p>
              <Jugadores
                jugadores={d.jugadores}
                reparto={d.reparto}
                bloqueado={girando}
                onChange={(jugadores) => pon({ jugadores })}
              />
            </section>
            <section>
              <h3>Qué se sortea</h3>
              {grupos.map((g) => (
                <div className="r-grupo" key={g.nombre}>
                  <span id={"g-" + g.nombre}>{g.nombre}</span>
                  <div role="group" aria-labelledby={"g-" + g.nombre}>
                    {g.listas.map((l) => (
                      <button
                        type="button"
                        key={l.id}
                        aria-pressed={d.lista === l.id}
                        onClick={() =>
                          cambia(deLista(l), {
                            lista: l.id,
                            unicas: !!l.unicas,
                            normas: l.normas,
                          })
                        }
                      >
                        {l.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="r-opciones-cabecera">
                <h4>
                  {listaActual
                    ? `${listaActual.grupo}: ${listaActual.nombre.toLowerCase()}`
                    : "Vuestra ruleta"}{" "}
                  ({validas.length})
                </h4>
                <button
                  type="button"
                  className="button secondary"
                  aria-expanded={editando}
                  onClick={() => setEditando(!editando)}
                >
                  {editando ? "Listo" : "Cambiar opciones"}
                </button>
              </div>
              {editando && (
                <>
                  <p>
                    El peso es el trozo de ruleta: con un 2 sale el doble que
                    con un 1.
                  </p>
                  <ul className="r-opciones">
                    {d.opciones.map((o, i) => (
                      <li key={o.id}>
                        <input
                          ref={i === d.opciones.length - 1 ? ultima : null}
                          aria-label={"Opción " + (i + 1)}
                          value={o.label}
                          maxLength={40}
                          placeholder="Opción"
                          onChange={(e) =>
                            cambia(
                              d.opciones.map((x) =>
                                x === o ? { ...x, label: e.target.value } : x,
                              ),
                              { lista: null },
                            )
                          }
                        />
                        <input
                          className="r-peso"
                          aria-label={
                            "Peso de " + (o.label || "la opción " + (i + 1))
                          }
                          inputMode="decimal"
                          value={o.peso}
                          maxLength={5}
                          aria-invalid={!!o.label.trim() && !vale(o)}
                          onChange={(e) =>
                            cambia(
                              d.opciones.map((x) =>
                                x === o ? { ...x, peso: e.target.value } : x,
                              ),
                              { lista: null },
                            )
                          }
                        />
                        <span>
                          {vale(o)
                            ? `${((valor(o) / total) * 100).toFixed(valor(o) / total < 0.1 ? 1 : 0).replace(".", ",")} %`
                            : ""}
                        </span>
                        <button
                          type="button"
                          className="r-quitar"
                          aria-label={
                            "Quitar " + (o.label || "la opción " + (i + 1))
                          }
                          onClick={() =>
                            cambia(
                              d.opciones.filter((x) => x !== o),
                              { lista: null },
                            )
                          }
                        >
                          <Equis />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="r-fila">
                    <button
                      type="button"
                      className="button secondary"
                      disabled={d.opciones.length >= MAXIMO}
                      onClick={() => {
                        cambia([...d.opciones, nueva()], { lista: null });
                        setTimeout(() => ultima.current?.focus());
                      }}
                    >
                      Añadir opción
                    </button>
                    <button
                      type="button"
                      className="button ghost"
                      onClick={() =>
                        cambia([nueva(), nueva()], { lista: null })
                      }
                    >
                      Vaciar
                    </button>
                  </div>
                </>
              )}
              <label className="r-check">
                <input
                  type="checkbox"
                  checked={d.unicas}
                  onChange={(e) =>
                    pon({
                      unicas: e.target.checked,
                      usadas: [],
                      resultado: null,
                    })
                  }
                />
                Lo que sale no se repite
              </label>
            </section>
            <section>
              <label className="field">
                Normas
                <textarea
                  value={d.normas}
                  maxLength={1000}
                  rows={5}
                  onChange={(e) => pon({ normas: e.target.value })}
                />
              </label>
              <p>Todo se guarda en esta pestaña. Si la cierras, se pierde.</p>
            </section>
          </fieldset>
        </div>
      )}
    </div>
  );
}
