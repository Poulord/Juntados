import React, { useEffect, useRef, useState } from "react";
import "./impostor.css";

/* ---------- Sospechosos ---------- */
// Diez caras fijas: cada persona conserva la suya toda la partida.
const FACES = [
  { skin: "#e8b48c", coat: "#7b3f2b", hair: "flequillo", extra: "gafas" },
  { skin: "#c98d63", coat: "#39566b", hair: "calvo", extra: "bigote" },
  { skin: "#f0c7a4", coat: "#6b7a3a", hair: "melena", extra: "" },
  { skin: "#8d5a3b", coat: "#b98a2e", hair: "rizos", extra: "" },
  { skin: "#e3a77c", coat: "#4b3b57", hair: "gorra", extra: "barba" },
  { skin: "#f2cdb0", coat: "#a34a3a", hair: "mono", extra: "gafas" },
  { skin: "#b67a50", coat: "#2f5d50", hair: "cresta", extra: "" },
  { skin: "#ecbb95", coat: "#56605f", hair: "sombrero", extra: "bigote" },
  { skin: "#d99a6c", coat: "#8b6a4a", hair: "rapado", extra: "barba" },
  { skin: "#a76d47", coat: "#96483f", hair: "coletas", extra: "" },
];
const HAIR = {
  flequillo: <path d="M28 40c-3-26 44-28 44 0l-6-10-12 5-12-5z" />,
  calvo: <path d="M27 46q-1-9 2-13l3 13zM73 46q1-9-2-13l-3 13z" />,
  melena: <path d="M24 74c-6-58 58-60 52 0h-9V41q-17 0-24-9-3 8-10 9v33z" />,
  rizos: (
    <path d="M27 45a9 9 0 01-1-15 10 10 0 0112-11 12 12 0 0124 0 10 10 0 0112 11 9 9 0 01-1 15l-5-10H32z" />
  ),
  gorra: <path d="M27 36c0-24 46-24 46 0h17v6H27z" />,
  mono: (
    <path d="M41 17a9 9 0 1118 0c14 4 16 14 14 26l-7-11H34l-7 11c-2-12 0-22 14-26z" />
  ),
  cresta: <path d="M40 32l2-24 6 9 4-13 5 14 7-8-4 23z" />,
  sombrero: <path d="M16 36h68v6H16zM30 37l4-23q16-7 32 0l4 23z" />,
  rapado: <path d="M28 40c0-25 44-25 44 0l-5-6q-17-6-34 0z" opacity=".55" />,
  coletas: (
    <path d="M28 40c0-25 44-25 44 0l-10-9H38zM26 38q-15 10-9 32 9-8 11-20zM74 38q15 10 9 32-9-8-11-20z" />
  ),
};
const EXTRA = {
  gafas: (
    <g fill="#fff" stroke="#1d1a16" strokeWidth="3">
      <circle cx="41" cy="50" r="8" />
      <circle cx="59" cy="50" r="8" />
      <path d="M49 50h2" />
    </g>
  ),
  bigote: (
    <path d="M50 60c-5-4-14-2-16 4 6 2 13 1 16-2 3 3 10 4 16 2-2-6-11-8-16-4z" />
  ),
  barba: (
    <path
      d="M29 52c0 34 42 34 42 0-4 8-9 9-12 8H41c-3 1-8 0-12-8zM43 66h14v3H43z"
      fillRule="evenodd"
    />
  ),
};
function Face({ index, marked, guilty }) {
  const f = FACES[index % FACES.length];
  return (
    <svg
      viewBox="0 0 100 128"
      preserveAspectRatio="xMidYMax meet"
      className="im-face"
      aria-hidden="true"
    >
      <g stroke="#1d1a16" strokeWidth="3" strokeLinejoin="round">
        <path d="M4 128q0-38 34-42l12 8 12-8q34 4 34 42z" fill={f.coat} />
        <path d="M41 74h18v16l-9 7-9-7z" fill={f.skin} />
        <path d="M28 44c0-30 44-30 44 0v12c0 32-44 32-44 0z" fill={f.skin} />
        <path d="M38 86l12 12 12-12 6 4-14 20h-8L32 90z" fill="#f3ead2" />
      </g>
      <g fill="#1d1a16">
        <circle cx="41" cy="51" r="3" />
        <circle cx="59" cy="51" r="3" />
        <path
          d="M43 68q7 4 14 0"
          fill="none"
          stroke="#1d1a16"
          strokeWidth="3"
        />
        {HAIR[f.hair]}
        {EXTRA[f.extra]}
      </g>
      {f.extra === "gafas" && (
        <g fill="#1d1a16">
          <circle cx="41" cy="51" r="2.500" />
          <circle cx="59" cy="51" r="2.500" />
        </g>
      )}
      {marked && (
        <path
          className="im-ring"
          d="M52 6C18 4 4 28 6 53c2 27 24 43 48 40 26-3 42-23 40-47C92 20 70 4 40 9"
        />
      )}
      {guilty && (
        <g className="im-stamp">
          <rect x="6" y="66" width="88" height="27" />
          <text x="50" y="87" textAnchor="middle">
            Impostor
          </text>
        </g>
      )}
    </svg>
  );
}

/* ---------- Ficha secreta ---------- */
function Dossier({ s, big, onSeen }) {
  const [held, setHeld] = useState(false);
  const since = useRef(0);
  const down = () => {
    since.current = Date.now();
    setHeld(true);
  };
  const up = () => {
    if (!held) return;
    setHeld(false);
    if (Date.now() - since.current > 350) onSeen?.();
  };
  // Al cambiar de pestaña o de aplicación la ficha se cierra sola.
  useEffect(() => {
    const hide = () => setHeld(false);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  const bad = s.role === "impostor";
  return (
    <button
      type="button"
      className={`im-dossier ${big ? "is-big" : ""} ${held ? "is-held" : ""}`}
      aria-label={
        held
          ? undefined
          : "Tu ficha secreta. Mantén pulsado, o la barra espaciadora, para verla"
      }
      onPointerDown={(e) => {
        if (e.button > 0) return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}
        down();
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) down();
        }
      }}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && up()}
      onBlur={() => setHeld(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {held ? (
        <span className={`im-inside ${bad ? "is-bad" : ""}`}>
          {bad ? (
            <>
              <strong>Eres el impostor</strong>
              <span>
                {s.category
                  ? `Categoría: ${s.category}${s.related ? `. ${s.related}` : ""}`
                  : "No sabes ni de qué va"}
                {s.impostorCount > 1 ? ". Hay otro más." : ""}
              </span>
            </>
          ) : (
            <>
              <span>{s.category}</span>
              <strong>{s.secret}</strong>
            </>
          )}
        </span>
      ) : (
        <span className="im-cover">
          <strong>Tu ficha</strong>
          <span>Mantén pulsado</span>
        </span>
      )}
    </button>
  );
}

/* ---------- Ayuda ---------- */
function Help({ onClose }) {
  const box = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    box.current.focus();
    const key = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, []);
  return (
    <div className="im-veil" onClick={onClose}>
      <section
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Reglas de El Impostor"
        className="im-help"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Instrucciones del turno de guardia</h2>
        <ol>
          <li>
            <b>Mira tu ficha.</b> Todo el grupo tiene la misma palabra. El
            impostor no la tiene, y nadie sabe quién es.
          </li>
          <li>
            <b>Da una pista</b> cuando te toque. Ni tan clara que se la regales
            al impostor, ni tan rara que sospechen de ti.
          </li>
          <li>
            <b>Señala</b> a quien te huela mal. Si hay empate, se vota otra vez
            solo entre los empatados.
          </li>
          <li>
            <b>Última oportunidad.</b> Si le pilláis, el impostor intenta
            reconocer la palabra entre ocho. Si acierta, se lleva los puntos.
          </li>
        </ol>
        <div className="im-sample">
          <p>
            La palabra es <b>Paella</b>.
          </p>
          <p>
            «Domingo» está bien. «Arroz con cosas» es un regalo. «Me gusta»
            huele a impostor.
          </p>
        </div>
        <table>
          <tbody>
            <tr>
              <td>Pilláis al impostor</td>
              <td>2 para cada inocente</td>
            </tr>
            <tr>
              <td>Le pilláis, pero adivina la palabra</td>
              <td>2 para el impostor</td>
            </tr>
            <tr>
              <td>Se escapa</td>
              <td>3 para el impostor, 1 para quien le señaló</td>
            </tr>
          </tbody>
        </table>
        <p>
          Con dos impostores hay que cazar a los dos, y cada voto señala a dos
          personas. Entre ellos no se conocen.
        </p>
        <p>
          ¿Solo tenéis un móvil?{" "}
          <a
            href={`${import.meta.env.BASE_URL}impostor/index.html`}
            target="_blank"
            rel="noreferrer"
          >
            Abrid la versión para pasárselo de mano en mano
          </a>
          .
        </p>
        <button type="button" className="im-go" onClick={onClose}>
          Entendido
        </button>
      </section>
    </div>
  );
}

/* ---------- Ajustes ---------- */
function Choice({ label, value, options, onPick, disabled }) {
  return (
    <div className="im-choice" role="group" aria-label={label}>
      <b>{label}</b>
      <div>
        {options.map(([key, text, off]) => (
          <button
            type="button"
            key={key}
            disabled={disabled || off}
            aria-pressed={value === key}
            className={value === key ? "is-on" : ""}
            onClick={() => onPick(key)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
function Setup({ s, host, act, names, ask }) {
  const o = s.options,
    set = (options) => act({ type: "options", options });
  return (
    <section className="im-form">
      <header>
        <h2>{s.round ? "Siguiente rueda" : "Rueda de reconocimiento"}</h2>
        <p>
          {host
            ? "Rellena el parte y que pasen."
            : `${names[s.host]} está rellenando el parte.`}
        </p>
        {ask}
      </header>
      <Choice
        label="Impostores"
        value={o.impostors}
        disabled={!host}
        options={[
          [1, "Uno"],
          [
            2,
            s.maxImpostors < 2 ? "Dos (desde 5 personas)" : "Dos",
            s.maxImpostors < 2,
          ],
        ]}
        onPick={(impostors) => set({ impostors })}
      />
      <Choice
        label="Pistas por cabeza"
        value={o.laps}
        disabled={!host}
        options={[
          [1, "Una"],
          [2, "Dos"],
          [3, "Tres"],
        ]}
        onPick={(laps) => set({ laps })}
      />
      <Choice
        label="El impostor sabe"
        value={o.hint}
        disabled={!host}
        options={[
          ["nada", "Nada"],
          ["categoria", "Categoría"],
          ["relacionada", "Y una pista"],
        ]}
        onPick={(hint) => set({ hint })}
      />
      <div className="im-files" role="group" aria-label="Categorías">
        {s.files.map((f) => {
          const on = o.files.includes(f.id);
          return (
            <button
              type="button"
              key={f.id}
              disabled={!host}
              aria-pressed={on}
              className={on ? "is-on" : ""}
              onClick={() =>
                set({
                  files: on
                    ? o.files.filter((x) => x !== f.id)
                    : [...o.files, f.id],
                })
              }
            >
              {f.name}
            </button>
          );
        })}
      </div>
      {host && (
        <div className="im-buttons">
          {s.round > 0 && (
            <button
              type="button"
              className="im-alt"
              onClick={() => act({ type: "finish" })}
            >
              Terminar
            </button>
          )}
          <button
            type="button"
            className="im-go"
            onClick={() => act({ type: "begin" })}
          >
            Que pasen
          </button>
        </div>
      )}
    </section>
  );
}
function Final({ s, names, me }) {
  const rank = [...s.all].sort((a, b) => s.scores[b] - s.scores[a]);
  const champs = s.winners.map((id) => (id === me ? "tú" : names[id]));
  return (
    <section className="im-form im-final">
      <header>
        <h2>Caso cerrado</h2>
        <p>
          {champs.length > 1
            ? `Empatan ${champs.join(" y ")}.`
            : s.winners[0] === me
              ? "Te llevas la placa."
              : `La placa es para ${champs[0]}.`}
        </p>
      </header>
      <ol>
        {rank.map((id) => (
          <li key={id} className={s.winners.includes(id) ? "is-top" : ""}>
            <Face index={s.all.indexOf(id)} />
            <b>{names[id]}</b>
            <span>{s.scores[id]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Impostor({ room, act }) {
  const s = room.state,
    me = room.me;
  const [help, setHelp] = useState(false);
  if (!s) return null;
  if (s.stale)
    return (
      <div className="im im-old">
        <p>Esta partida se guardó con una versión anterior del juego.</p>
        {room.host === me && (
          <button
            type="button"
            className="im-go"
            onClick={() => act({ type: "restart" })}
          >
            Empezar otra
          </button>
        )}
      </div>
    );
  const names = Object.fromEntries(room.players.map((p) => [p.id, p.name]));
  const ask = (
    <button
      type="button"
      className="im-ask"
      aria-label="Reglas"
      onClick={() => setHelp(true)}
    >
      ?
    </button>
  );
  return (
    <div className={`im im-${s.phase}`}>
      {s.phase === "setup" ? (
        <>
          <Setup s={s} host={s.host === me} act={act} names={names} ask={ask} />
        </>
      ) : s.phase === "finished" ? (
        <Final s={s} names={names} me={me} />
      ) : (
        <Round
          key={s.round}
          s={s}
          room={room}
          act={act}
          names={names}
          ask={ask}
        />
      )}
      {help && <Help onClose={() => setHelp(false)} />}
    </div>
  );
}

const list = (items) =>
  items.length > 1
    ? `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`
    : (items[0] ?? "");

function Round({ s, room, act, names, ask }) {
  const me = room.me,
    host = s.host === me,
    inside = s.order.includes(me);
  const seenKey = `juntamos-ficha-${room.code}-${s.round}`;
  const [seen, setSeen] = useState(() => {
    try {
      return sessionStorage.getItem(seenKey) === "1";
    } catch {
      return false;
    }
  });
  const [text, setText] = useState("");
  const [marks, setMarks] = useState([]);
  const [look, setLook] = useState(null);
  const [word, setWord] = useState(null);
  const mine = s.phase === "clues" && s.turn === me,
    voting = s.phase === "vote",
    voted = s.voted.includes(me),
    canVote = voting && inside && !voted;
  useEffect(() => {
    if (!mine) setText("");
  }, [mine]);
  useEffect(() => {
    setMarks([]);
    setLook(null);
  }, [s.phase, s.ballot]);
  // Aviso breve al cambiar de fase.
  const [flash, setFlash] = useState("");
  const stage = `${s.phase}${s.ballot}`,
    before = useRef(stage);
  useEffect(() => {
    if (before.current === stage) return;
    before.current = stage;
    setFlash(
      voting
        ? s.ballot === 2
          ? "¡Empate!"
          : "¿Quién es?"
        : s.phase === "guess"
          ? "¡Pillado!"
          : "",
    );
    const t = setTimeout(() => setFlash(""), 1500);
    return () => clearTimeout(t);
  }, [stage]);

  const off = (id) =>
    room.players.find((p) => p.id === id)?.online === false &&
    !s.away.includes(id) &&
    id !== me;
  const blocked =
    s.phase === "clues"
      ? off(s.turn) && s.turn
      : voting
        ? s.order.find((id) => !s.voted.includes(id) && off(id))
        : s.phase === "guess"
          ? s.impostors.every((id) => off(id) || s.away.includes(id)) &&
            s.impostors.find(off)
          : null;
  const open = s.phase === "reveal";
  const tap = (id) => {
    setLook(id);
    if (!canVote || id === me || !s.suspects.includes(id)) return;
    setMarks(
      marks.includes(id)
        ? marks.filter((x) => x !== id)
        : [...marks, id].slice(-s.mustPick),
    );
  };
  const said = (id) => s.clues.filter((c) => c.player === id);
  const votersOf = (id) =>
    Object.keys(s.votes ?? {}).filter((v) => s.votes[v].includes(id));
  const guessing = s.phase === "guess" && s.role === "impostor";
  const headline = {
    pillado: "¡Al calabozo!",
    robo: "¡Se la sabía!",
    fuga: s.impostors?.length > 1 ? "¡Se han fugado!" : "¡Se ha fugado!",
  }[s.outcome];
  const story =
    open &&
    {
      pillado: `${list(s.impostors.map((id) => names[id]))} no ${s.impostors.length > 1 ? "han" : "ha"} reconocido la palabra${s.guess ? `. Era «${s.guess}», según ${s.impostors.length > 1 ? "ellos" : "su versión"}` : ""}.`,
      robo: `${s.impostors.length > 1 ? "Pillados, pero" : "Pillado, pero"} ${list(s.impostors.map((id) => names[id]))} ${s.impostors.length > 1 ? "han" : "ha"} reconocido la palabra.`,
      fuga: `${s.impostors.length > 1 ? "Los impostores eran" : "El impostor era"} ${list(s.impostors.map((id) => names[id]))}.`,
    }[s.outcome];
  const waiting = s.order.filter(
    (id) => !s.voted.includes(id) && !s.away.includes(id),
  );
  const line =
    s.phase === "clues"
      ? mine
        ? "Te toca. Suelta tu pista."
        : `Habla ${names[s.turn]}.`
      : voting
        ? canVote
          ? s.mustPick > 1
            ? `Señala a ${s.mustPick}: toca a quien sospeches.`
            : s.ballot === 2
              ? "Empate. Vota entre los señalados."
              : "Toca a quien te huela mal."
          : waiting.length > 3
            ? `Faltan ${waiting.length} por votar.`
            : `${waiting.length > 1 ? "Faltan" : "Falta"} por votar ${list(waiting.map((id) => names[id]))}.`
        : s.phase === "guess"
          ? guessing
            ? "Te han pillado. ¿Cuál era la palabra?"
            : `${list(s.impostors.map((id) => names[id]))} ${s.impostors.length > 1 ? "buscan" : "busca"} la palabra. Cara de póker.`
          : story;
  const lookClues = look ? said(look) : [],
    lookVotes = look && open ? votersOf(look) : [],
    detail = lookClues.length > 0 || lookVotes.length > 0;
  return (
    <>
      <div className="im-sign">
        <span>
          Ronda {s.round}
          {s.phase === "clues" && s.options.laps > 1
            ? `, vuelta ${s.lap} de ${s.options.laps}`
            : ""}
        </span>
        <span>{s.impostorCount > 1 ? "2 impostores" : "1 impostor"}</span>
      </div>
      <ol
        className={`im-lineup n${s.order.length}`}
        aria-label="Sospechosos, por orden de palabra"
      >
        {s.order.map((id) => {
          const clues = said(id),
            out = voting && !s.suspects.includes(id),
            guilty = (open || s.phase === "guess") && s.impostors.includes(id);
          return (
            <li
              key={id}
              className={`${s.turn === id && s.phase === "clues" ? "is-turn" : ""} ${out ? "is-out" : ""} ${marks.includes(id) ? "is-marked" : ""} ${guilty ? "is-guilty" : ""} ${look === id ? "is-look" : ""} ${off(id) || s.away.includes(id) ? "is-off" : ""}`}
            >
              <button
                type="button"
                onClick={() => tap(id)}
                aria-pressed={canVote ? marks.includes(id) : undefined}
                aria-label={`${names[id]}${guilty ? ", impostor" : ""}. ${clues.map((c) => (c.aloud ? "Pista en voz alta" : c.text)).join(", ")}`}
              >
                <span className="im-notes">
                  {clues.length
                    ? clues.map((c) => (
                        <span key={c.lap}>
                          {c.aloud ? "(en voz alta)" : c.text}
                        </span>
                      ))
                    : s.turn === id && <span className="is-dots">...</span>}
                </span>
                <span className="im-person">
                  <Face
                    index={s.all.indexOf(id)}
                    marked={marks.includes(id)}
                    guilty={guilty}
                  />
                  {voting && s.voted.includes(id) && (
                    <span className="im-voted">votó</span>
                  )}
                </span>
                <span className="im-plate">
                  <b>{id === me ? "Tú" : names[id]}</b>
                  <i>
                    {s.away.includes(id)
                      ? "fuera"
                      : off(id)
                        ? "sin red"
                        : open
                          ? `${s.scores[id]} (+${s.gains[id]})`
                          : s.scores[id]}
                  </i>
                </span>
              </button>
              {open && (
                <span className="im-votes">
                  {votersOf(id).length > 0 && (
                    <>
                      <span className="is-full">
                        Le señala{votersOf(id).length > 1 ? "n" : ""}{" "}
                        {list(votersOf(id).map((v) => names[v]))}
                      </span>
                      <span className="is-few">
                        {votersOf(id).length}{" "}
                        {votersOf(id).length > 1 ? "votos" : "voto"}
                      </span>
                    </>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <section className="im-desk">
        {open && (
          <div className="im-result">
            <h2>{headline}</h2>
            <p className="im-word">
              La palabra: <b>{s.word}</b>
            </p>
          </div>
        )}
        {/* Al tocar a alguien, su declaración ocupa el sitio de la frase: nada se mueve. */}
        {detail ? (
          <p className="im-said" aria-live="polite">
            <b>{names[look]}:</b>{" "}
            {lookClues
              .map((c) => (c.aloud ? "lo dijo en voz alta" : `«${c.text}»`))
              .join(", ")}
            {lookVotes.length > 0 &&
              `${lookClues.length ? ". " : ""}Le señala${lookVotes.length > 1 ? "n" : ""} ${list(lookVotes.map((v) => names[v]))}.`}
          </p>
        ) : (
          <p className="im-line" aria-live="polite">
            {line}
          </p>
        )}
        {s.phase === "guess" && (
          <div className="im-words">
            {s.lineup.map((w) => (
              <button
                type="button"
                key={w}
                disabled={!guessing}
                aria-pressed={word === w}
                className={word === w ? "is-on" : ""}
                onClick={() => setWord(w)}
              >
                {w}
              </button>
            ))}
          </div>
        )}
        {mine && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) act({ type: "clue", text });
            }}
          >
            <input
              aria-label="Tu pista"
              value={text}
              maxLength={40}
              autoComplete="off"
              enterKeyHint="send"
              placeholder="Una palabra o dos"
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="im-go" disabled={!text.trim()}>
              Declarar
            </button>
          </form>
        )}
        <div className="im-row">
          {inside && !open && <Dossier s={s} />}
          <div className="im-buttons">
            {mine && (
              <button
                type="button"
                className="im-alt"
                onClick={() => act({ type: "clue", aloud: true })}
              >
                Ya la he dicho en voz alta
              </button>
            )}
            {canVote && (
              <button
                type="button"
                className="im-go"
                disabled={marks.length !== s.mustPick}
                onClick={() => act({ type: "vote", targets: marks })}
              >
                {marks.length === s.mustPick
                  ? `Señalar a ${list(marks.map((id) => names[id]))}`
                  : "Señalar"}
              </button>
            )}
            {guessing && (
              <button
                type="button"
                className="im-go"
                disabled={!word}
                onClick={() => act({ type: "guess", word })}
              >
                {word ? `Era «${word}»` : "Elige una"}
              </button>
            )}
            {open && host && (
              <>
                <button
                  type="button"
                  className="im-alt"
                  onClick={() => act({ type: "finish" })}
                >
                  Terminar
                </button>
                <button
                  type="button"
                  className="im-alt"
                  onClick={() => act({ type: "settings" })}
                >
                  Ajustes
                </button>
                <button
                  type="button"
                  className="im-go"
                  onClick={() => act({ type: "begin" })}
                >
                  Otra ronda
                </button>
              </>
            )}
            {open && !host && <span>Sigue {names[s.host]}.</span>}
            {blocked && host && (
              <button
                type="button"
                className="im-alt"
                onClick={() => act({ type: "skip-player", player: blocked })}
              >
                {names[blocked]} no está: saltar
              </button>
            )}
            {s.away.includes(me) && (
              <button
                type="button"
                className="im-alt"
                onClick={() => act({ type: "back" })}
              >
                Volver a la partida
              </button>
            )}
            {!inside && !s.away.includes(me) && (
              <span>Entras en la próxima ronda.</span>
            )}
          </div>
          {ask}
        </div>
      </section>
      {!seen && inside && s.phase === "clues" && (
        <div className="im-veil im-first">
          <p>Que no mire nadie más.</p>
          <Dossier
            s={s}
            big
            onSeen={() => {
              setSeen(true);
              try {
                sessionStorage.setItem(seenKey, "1");
              } catch {}
            }}
          />
        </div>
      )}
      {flash && <div className="im-flash">{flash}</div>}
    </>
  );
}
