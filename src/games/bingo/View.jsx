import React, { useEffect, useRef, useState } from "react";
import { preferences } from "../../storage.js";
import { PRICE } from "./engine.js";
import { Bola, Bombo, Fichas, MARKS, MOTES, Marca } from "./Salon.jsx";
import { Sheet, useEvents, useSay, useSend } from "../uno/kit.jsx";
import "./style.css";

const PACE = { 0: "A mano", 8: "8 s", 5: "5 s", 3: "3 s" };
const PAPERS = ["#ffd84d", "#ffab9b", "#a9dcf5"];
const names = (list) =>
  list.length < 2
    ? list[0]
    : list.slice(0, -1).join(", ") + " y " + list[list.length - 1];

function Carton({
  rows,
  marks = [],
  mark,
  paper = 0,
  onMark,
  shake,
  balls,
  serial,
}) {
  return (
    <div
      className="bg-card"
      style={{ background: PAPERS[paper % 3], "--paper": PAPERS[paper % 3] }}
      data-mini={!onMark}
    >
      {serial && <p>Cartón {serial}</p>}
      <div className="bg-grid">
        {rows.flatMap((row, r) =>
          row.map((n, c) =>
            !n ? (
              <i key={r + "-" + c} />
            ) : onMark ? (
              <button
                type="button"
                key={n}
                data-n={n}
                aria-pressed={marks.includes(n)}
                aria-label={n + (marks.includes(n) ? ", tachado" : "")}
                data-shake={shake === n}
                onClick={() => onMark(n, !marks.includes(n))}
              >
                {n}
                {marks.includes(n) && <Marca kind={mark} seed={n} />}
              </button>
            ) : (
              <span key={n} data-hit={balls?.includes(n)}>
                {n}
              </span>
            ),
          ),
        )}
      </div>
    </div>
  );
}
function Panel({ balls }) {
  const last = balls[balls.length - 1];
  return (
    <ol className="bg-panel" aria-label="Números que han salido">
      {Array.from({ length: 90 }, (_, i) => i + 1).map((n) => (
        <li key={n} data-on={balls.includes(n)} data-last={n === last}>
          {n}
          {balls.includes(n) && <span className="bg-sr"> ha salido</span>}
        </li>
      ))}
    </ol>
  );
}
function Ayuda({ close }) {
  return (
    <Sheet title="Cómo se juega" close={close} className="bg-sheet">
      <p>
        El anfitrión saca bolas del 1 al 90. Si el número está en tu cartón,
        tócalo para taparlo. Nadie te avisa: si se te escapa, mira el panel.
      </p>
      <div className="bg-example">
        <Carton
          rows={[
            [4, 0, 21, 0, 45, 0, 63, 0, 88],
            [0, 12, 0, 37, 0, 50, 0, 71, 82],
            [9, 0, 28, 0, 0, 56, 60, 79, 0],
          ]}
          balls={[4, 21, 45, 63, 88]}
        />
      </div>
      <h3>¡Línea!</h3>
      <p>
        Los cinco números de una misma fila, como la de arriba. Solo se premia
        la primera y se lleva el 30&nbsp;% del bote.
      </p>
      <h3>¡Bingo!</h3>
      <p>
        Los quince números de un cartón. Se lleva lo que queda en el bote. Si
        nadie cantó línea, se lleva también esa parte.
      </p>
      <h3>Canta tú</h3>
      <p>
        Pulsa el botón antes de que salga la bola siguiente. Si otra persona
        completa lo suyo con la misma bola y también canta, se reparte. Si
        cantas en falso, se entera toda la sala y te toca esperar a otra bola.
      </p>
      <h3>Fichas</h3>
      <p>
        Son de mentira. Cada cartón cuesta {PRICE}. Si te quedas sin nada, la
        casa te invita a uno.
      </p>
    </Sheet>
  );
}
// Compra de cartones, antes de la primera partida y entre una y otra.
function Taquilla({ s, me, host, send, mark, setMark }) {
  const waiting = s.players.filter((p) => !p.ready && p.id !== me.id).length;
  return (
    <div className="bg-booth">
      <h3>¿Cuántos cartones quieres?</h3>
      <div className="bg-buy" role="group" aria-label="Número de cartones">
        {[1, 2, 3].map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={me.ready && me.want === n}
            disabled={n > 1 && n * PRICE > me.chips}
            onClick={() => send({ type: "want", count: n })}
          >
            <span className="bg-papers" aria-hidden="true">
              {Array.from({ length: n }, (_, i) => (
                <i key={i} style={{ background: PAPERS[i] }} />
              ))}
            </span>
            <b>{n}</b>
            <Fichas n={Math.min(me.chips, n * PRICE)} />
          </button>
        ))}
      </div>
      {s.phase === "setup" && (
        <>
          <h3>¿Con qué los tapas?</h3>
          <div className="bg-buy bg-marks" role="group" aria-label="Marcador">
            {Object.entries(MARKS).map(([kind, name]) => (
              <button
                type="button"
                key={kind}
                aria-pressed={mark === kind}
                onClick={() => setMark(kind)}
              >
                <Marca kind={kind} />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {host ? (
        <div className="bg-row">
          <button
            type="button"
            className="bg-go"
            onClick={() => send({ type: "start" })}
          >
            Empezar partida
          </button>
          {s.round > 0 && (
            <button
              type="button"
              className="bg-alt"
              onClick={() => send({ type: "end" })}
            >
              Cerrar el salón
            </button>
          )}
          <p>
            {waiting
              ? `${waiting === 1 ? "Falta 1 persona" : `Faltan ${waiting} personas`} por elegir. Si empiezas ya, juegan con lo que ponga ahora.`
              : "Todo el mundo tiene sus cartones."}
          </p>
        </div>
      ) : (
        <p className="bg-wait">
          {me.ready ? "Apuntado. " : ""}
          Empieza cuando {s.players.find((p) => p.id === s.host).name} diga.
        </p>
      )}
    </div>
  );
}
function Gente({ s, room }) {
  return (
    <ul className="bg-people">
      {s.players.map((p) => {
        const online = room.players.find((x) => x.id === p.id)?.online,
          sung = s.bingo?.ids.includes(p.id)
            ? "¡Bingo!"
            : s.line?.ids.includes(p.id)
              ? "¡Línea!"
              : "";
        return (
          <li key={p.id} data-off={!online} data-me={p.id === room.me}>
            <b>{p.name}</b>
            {sung && <em>{sung}</em>}
            {!online && <small>sin conexión</small>}
            <span>
              {["setup", "round-end"].includes(s.phase)
                ? p.ready
                  ? p.want + (p.want > 1 ? " cartones" : " cartón")
                  : "eligiendo"
                : p.count + (p.count > 1 ? " cartones" : " cartón")}
            </span>
            <Fichas n={p.chips} />
          </li>
        );
      })}
    </ul>
  );
}
function Premio({ s, who, kind }) {
  const prize = s[kind];
  if (!prize) return null;
  return (
    <div className="bg-prize">
      <h3>
        {kind === "line" ? "Línea" : "Bingo"} de {names(prize.ids.map(who))}
      </h3>
      {prize.paid && (
        <p>
          {prize.paid.map((p) => (
            <span key={p.id}>
              {prize.paid.length > 1 && who(p.id)} <Fichas n={"+" + p.amount} />
            </span>
          ))}
        </p>
      )}
      <Carton
        rows={prize.cards[0].rows}
        balls={s.balls.slice(0, prize.ball)}
        paper={kind === "line" ? 2 : 0}
      />
    </div>
  );
}

export default function Bingo({ room, act }) {
  const s = room.state,
    send = useSend(act, s),
    me = s.players.find((p) => p.id === room.me) || s.players[0],
    host = s.host === room.me,
    playing = ["play", "bingo"].includes(s.phase),
    ball = s.balls[s.balls.length - 1];
  const [notice, say] = useSay(1900),
    [sheet, setSheet] = useState(""),
    [auto, setAuto] = useState(0),
    [voice, setVoice] = useState(false),
    [shake, setShake] = useState(null),
    [mark, keepMark] = useState(() => {
      const saved = preferences.getItem("juntamos-bingo-marca");
      return MARKS[saved] ? saved : "garbanzo";
    });
  const setMark = (kind) => {
    keepMark(kind);
    preferences.setItem("juntamos-bingo-marca", kind);
  };
  const who = (id) => s.players.find((p) => p.id === id)?.name,
    canSpeak =
      "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const speak = (text) => {
    if (!voice || !canSpeak) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "es-ES";
    speechSynthesis.cancel();
    speechSynthesis.speak(line);
  };
  useEffect(() => () => canSpeak && speechSynthesis.cancel(), []);
  useEvents(s, (events) => {
    for (const e of events) {
      const self = e.by === room.me;
      if (e.kind === "start") say("¡Suerte a todo el mundo!");
      if (e.kind === "ball")
        speak(e.ball + (MOTES[e.ball] ? ", " + MOTES[e.ball] : ""));
      if (e.kind === "line" || e.kind === "bingo") {
        const word = e.kind === "line" ? "¡LÍNEA!" : "¡BINGO!";
        say(
          self ? word : `${word} ${who(e.by)}${e.tie ? " también" : ""}`,
          "win",
        );
        speak((e.kind === "line" ? "¡Línea! " : "¡Bingo! ") + who(e.by));
      }
      if (e.kind === "false")
        say(
          self
            ? `No, todavía no tienes ${e.what === "line" ? "línea" : "bingo"}`
            : `Falsa alarma de ${who(e.by)}`,
          "bad",
        );
      if (e.kind === "paid" && e.what === "line") {
        const mine = e.parts.find((p) => p.id === room.me);
        if (mine) say(`Cobras ${mine.amount} fichas por la línea`, "win");
      }
    }
  });
  // El ritmo automático lo lleva el dispositivo del anfitrión.
  const count = s.balls.length,
    claimed = s.line && s.line.ball === count;
  useEffect(() => {
    if (!host || !auto || s.phase !== "play" || count >= 90) return;
    const t = setTimeout(
      () => act({ type: "draw", after: count }),
      // Tras una línea se deja tiempo por si hay empate.
      Math.max(auto, claimed ? 7 : 0) * 1000,
    );
    return () => clearTimeout(t);
  }, [host, auto, s.phase, count, claimed]);
  useEffect(() => {
    if (!playing) setAuto(0);
  }, [playing]);

  const draw = () => send({ type: "draw", after: count });
  function onMark(card, n, on) {
    if (on && !s.balls.includes(n)) {
      setShake(card + "-" + n);
      setTimeout(() => setShake(null), 400);
      return say(`El ${n} no ha salido`);
    }
    act({ type: "mark", card, number: n, on });
  }
  const recent = s.balls.slice(-6, -1).reverse();
  const lineGone = s.line && s.line.ball !== count,
    sang = (kind) => s[kind]?.ids.includes(room.me);

  if (s.phase === "finished") {
    const champ = s.ranking[0];
    return (
      <section className="bg">
        <div className="bg-poster">
          <Bombo left={90} turn={0} />
          <h2>
            {champ.id === room.me
              ? "Sales con los bolsillos llenos"
              : `${who(champ.id)} sale con los bolsillos llenos`}
          </h2>
          <ol>
            {s.ranking.map((r, i) => (
              <li key={r.id} data-me={r.id === room.me}>
                <i>{i + 1}</i>
                <b>{who(r.id)}</b>
                <Fichas n={r.chips} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }
  if (!playing)
    return (
      <section className="bg">
        <div className="bg-poster">
          <button
            type="button"
            className="bg-alt bg-poster-help"
            onClick={() => setSheet("help")}
          >
            Ayuda
          </button>
          {s.phase === "setup" ? (
            <>
              <Bombo left={90} turn={0} />
              <h2>Bingo del barrio</h2>
              <p>
                Tienes <Fichas n={me.chips} /> y las bolas están calientes.
              </p>
            </>
          ) : (
            <div className="bg-prizes">
              {s.bingo ? (
                <Premio {...{ s, who }} kind="bingo" />
              ) : (
                <h3>Nadie cantó bingo. El bote pasa a la siguiente.</h3>
              )}
              <Premio {...{ s, who }} kind="line" />
            </div>
          )}
          <Taquilla {...{ s, me, host, send, mark, setMark }} />
          <Gente {...{ s, room }} />
        </div>
        {sheet && <Ayuda close={() => setSheet("")} />}
      </section>
    );
  return (
    <section className="bg">
      <div className="bg-hall">
        <div className="bg-stage">
          <button
            type="button"
            className="bg-bombo"
            disabled={!host || s.phase !== "play"}
            aria-label="Sacar bola"
            onClick={draw}
          >
            <Bombo left={90 - count} turn={count} />
            {host && s.phase === "play" && (
              <span className="bg-pull">Saca bola</span>
            )}
          </button>
          <div className="bg-now" aria-live="polite">
            {ball ? (
              <Bola key={ball} n={ball} />
            ) : (
              <span>Aún no hay bolas</span>
            )}
          </div>
          <div className="bg-side">
            <strong>
              {ball
                ? MOTES[ball] ||
                  (count === 1 ? "Primera bola" : `Bola ${count} de 90`)
                : host
                  ? "Toca el bombo"
                  : "Atención al bombo"}
            </strong>
            <div className="bg-recent" aria-label="Bolas anteriores">
              {recent.map((n) => (
                <Bola key={n} n={n} />
              ))}
            </div>
          </div>
        </div>
        {host && (
          <div className="bg-host">
            <button
              type="button"
              className="bg-go"
              disabled={s.phase !== "play" || count >= 90}
              onClick={draw}
            >
              Sacar bola
            </button>
            <div role="group" aria-label="Ritmo automático">
              {Object.keys(PACE)
                .sort((a, b) => (+a || 99) - (+b || 99))
                .reverse()
                .map((v) => (
                  <button
                    type="button"
                    key={v}
                    aria-pressed={auto === +v}
                    onClick={() => setAuto(+v)}
                  >
                    {PACE[v]}
                  </button>
                ))}
            </div>
          </div>
        )}
        <div className="bg-board">
          <Panel balls={s.balls} />
        </div>
        <div className="bg-gente">
          <Gente {...{ s, room }} />
        </div>
        <div className="bg-tools">
          <button
            type="button"
            className="bg-only-small"
            onClick={() => setSheet("panel")}
          >
            Panel
          </button>
          <button
            type="button"
            className="bg-only-small"
            onClick={() => setSheet("gente")}
          >
            Sala
          </button>
          {canSpeak && (
            <button
              type="button"
              aria-pressed={voice}
              onClick={() => setVoice(!voice)}
            >
              {voice ? "Voz sí" : "Voz no"}
            </button>
          )}
          <button type="button" onClick={() => setSheet("help")}>
            Ayuda
          </button>
        </div>
      </div>
      <div className="bg-table">
        <div className="bg-cards" data-n={me.cards.length}>
          {me.cards.map((card, i) => (
            <Carton
              key={i}
              rows={card.rows}
              marks={card.marks}
              mark={mark}
              paper={i}
              serial={me.cards.length > 1 ? i + 1 : null}
              shake={shake?.startsWith(i + "-") ? +shake.slice(2) : null}
              onMark={(n, on) => onMark(i, n, on)}
            />
          ))}
        </div>
        {s.phase === "bingo" ? (
          <div className="bg-last">
            <p>
              <b>Bingo de {names(s.bingo.ids.map(who))}.</b>{" "}
              {sang("bingo")
                ? "Comprobado."
                : "¿Lo tienes tú también? Cántalo ya."}
            </p>
            {!sang("bingo") && (
              <button
                type="button"
                className="bg-shout"
                onClick={() => send({ type: "bingo" })}
              >
                ¡Bingo!
              </button>
            )}
            {host && (
              <button
                type="button"
                className="bg-go"
                onClick={() => send({ type: "settle" })}
              >
                Repartir premios
              </button>
            )}
          </div>
        ) : count >= 90 && host ? (
          <div className="bg-last">
            <p>Ya no quedan bolas. ¿Nadie canta?</p>
            <button
              type="button"
              className="bg-shout"
              onClick={() => send({ type: "bingo" })}
            >
              ¡Bingo!
            </button>
            <button
              type="button"
              className="bg-go"
              onClick={() => send({ type: "settle" })}
            >
              Cerrar partida
            </button>
          </div>
        ) : (
          <div className="bg-calls">
            <button
              type="button"
              className="bg-shout bg-line"
              disabled={!count || lineGone || sang("line")}
              onClick={() => send({ type: "line" })}
            >
              {s.line ? (
                <small>Línea de {names(s.line.ids.map(who))}</small>
              ) : (
                "¡Línea!"
              )}
              {!s.line && <Fichas n={s.prizes.line} />}
              {s.line && !lineGone && !sang("line") && "¡Yo también!"}
            </button>
            <button
              type="button"
              className="bg-shout"
              disabled={!count}
              onClick={() => send({ type: "bingo" })}
            >
              ¡Bingo!
              <Fichas n={s.line ? s.prizes.bingo : s.pot} />
            </button>
          </div>
        )}
        {notice && (
          <div
            key={notice.key}
            className="bg-notice"
            data-tone={notice.tone}
            role="status"
          >
            {notice.text}
          </div>
        )}
      </div>
      {sheet === "help" && <Ayuda close={() => setSheet("")} />}
      {sheet === "panel" && (
        <Sheet
          title={count ? `Han salido ${count}` : "Aún no ha salido ninguna"}
          close={() => setSheet("")}
          className="bg-sheet"
        >
          <Panel balls={s.balls} />
        </Sheet>
      )}
      {sheet === "gente" && (
        <Sheet
          title="En la sala"
          close={() => setSheet("")}
          className="bg-sheet"
        >
          <Gente {...{ s, room }} />
        </Sheet>
      )}
    </section>
  );
}
