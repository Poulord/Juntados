import React, { Suspense, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { games, cuantos } from "./catalog.js";
import { views } from "./games/registry-client.js";
import LocalRules from "./games/Rules.jsx";
import Wheel from "./Wheel.jsx";
import Portada from "./home/Portada.jsx";
import Sala from "./home/Sala.jsx";
import Tapa from "./home/tapas.jsx";
import Atasco from "./home/Atasco.jsx";
import "./table.css";
import { read, tabStore, preferences } from "./storage.js";
import { servidor, sinSalas } from "./servidor.js";
const socket = io(servidor, {
  autoConnect: false,
  tryAllTransports: true,
  timeout: 8000,
});
const invited = (new URLSearchParams(location.search).get("sala") || "")
  .replace(/\D/g, "")
  .slice(0, 6);
export default function App() {
  const ventana = useRef(null),
    origen = useRef(null);
  const [modal, setModal] = useState(invited ? { type: "join" } : null),
    [room, setRoom] = useState(null),
    [lan, setLan] = useState(""),
    [toast, setToast] = useState(""),
    [connected, setConnected] = useState(false),
    [name, setName] = useState(
      () => preferences.getItem("juntamos-name") || "",
    ),
    [code, setCode] = useState(invited),
    [busy, setBusy] = useState(false),
    [original, setOriginal] = useState(false);
  const notify = (t) => setToast(t);
  useEffect(() => {
    if (sinSalas) return;
    if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))
      fetch("/api/lan")
        .then((r) => r.json())
        .then((data) => setLan(data.host || ""))
        .catch(() => {});
    socket.on("connect", () => {
      setConnected(true);
      const saved = read("juntamos-session", null);
      if (saved)
        socket.timeout(8000).emit("resume", saved, (err, res) => {
          if (err) {
            if (socket.connected) socket.disconnect().connect();
            return;
          }
          if (res.ok) {
            setRoom(res.room);
            setModal(null);
          } else {
            setRoom(null);
            setModal(null);
            tabStore.removeItem("juntamos-session");

            notify(res.error);
          }
        });
    });
    function wake() {
      if (!socket.connected) socket.connect();
    }
    window.addEventListener("pageshow", wake);
    socket.connect();
    socket.on("disconnect", () => setConnected(false));
    socket.on("room", setRoom);
    socket.on("closed", (message) => {
      setRoom(null);

      tabStore.removeItem("juntamos-session");
      notify(message);
    });
    return () => {
      window.removeEventListener("pageshow", wake);
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 6500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!modal) {
      setOriginal(false);
      return;
    }
    // Safari no enfoca los botones al pulsarlos: por eso se guarda la caja abierta.
    const previous = origen.current || document.activeElement,
      overflow = document.body.style.overflow,
      // En el móvil no se enfoca el apodo: abriría el teclado encima de todo.
      primero =
        window.matchMedia("(pointer: fine)").matches &&
        [...(ventana.current?.querySelectorAll(".entrada input") || [])].find(
          (i) => !i.value,
        );
    document.body.style.overflow = "hidden";
    (primero || ventana.current)?.focus({ preventScroll: true });
    const f = (e) => {
      if (e.key === "Escape") setModal(null);
      if (e.key === "Tab") {
        const nodes = [
          ...document.querySelectorAll(
            '.modal button:not(:disabled), .modal input:not(:disabled), .modal select:not(:disabled), .modal textarea:not(:disabled), .modal a[href], .modal iframe, .modal [tabindex="0"]',
          ),
        ].filter((n) => n.getClientRects().length);
        if (!nodes.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (
          e.shiftKey &&
          [first, ventana.current].includes(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", f);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", f);
      previous?.focus({ preventScroll: true });
      origen.current = null;
    };
  }, [modal]);
  function send(event, payload = {}) {
    if (!socket.connected) {
      notify(
        "No llegamos al servidor de salas. Mientras vuelve, tienes las guías y la ruleta.",
      );
      return;
    }
    setBusy(true);
    socket.timeout(8000).emit(event, payload, (err, res) => {
      setBusy(false);
      if (err) return notify("El servidor no responde. Vuelve a intentarlo.");
      if (!res.ok) return notify(res.error);
      if (res.session) {
        if (!tabStore.setItem("juntamos-session", JSON.stringify(res.session)))
          notify(
            "Este navegador bloquea el guardado. Mantén abierta la pestaña sin recargar.",
          );

        setRoom(res.room);
        if (location.search) history.replaceState(null, "", location.pathname);
        preferences.setItem("juntamos-name", name);
        setModal(null);
      }
      if (event === "leave") {
        setRoom(null);

        tabStore.removeItem("juntamos-session");
      }
    });
  }
  const act = (a) => send("action", a),
    selected = games.find((g) => g.id === modal?.game);
  function openGame(g) {
    if (room && g.status === "play") {
      notify("Ya tienes una sala abierta. Ciérrala antes de crear otra.");
      return;
    }
    origen.current = document.querySelector(`[data-game="${g.id}"]`);
    setModal({ type: g.status, game: g.id });
  }
  const table = room?.started,
    GameView = table ? views[room.game] : null,
    current = games.find((g) => g.id === room?.game),
    isHost = room?.host === room?.me,
    finished = table && room.state?.phase === "finished";
  useEffect(() => {
    if (room?.code) window.scrollTo(0, 0);
    document.title = room
      ? `Sala ${room.code} · ${current?.name || "Juntamos"}`
      : "Juntamos · ¿A qué jugamos?";
  }, [room?.code, room?.started]);
  return (
    <div
      className={
        table ? `app-shell table-shell table-${room.game}` : "app-shell"
      }
    >
      <main className="main-content" inert={!!modal}>
        {!table && (
          <header className="topbar">
            <a
              href="./"
              className="brand"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo(0, 0);
              }}
            >
              Juntamos
            </a>
            {!connected && (
              <p className="sin-linea" role="status">
                {sinSalas
                  ? "Aquí solo hay guías y ruleta: las salas aún no están en línea."
                  : servidor
                    ? "Despertando las salas: tarda hasta un minuto."
                    : "Buscando el servidor de salas…"}
              </p>
            )}
          </header>
        )}
        {!room && (
          <Portada
            onOpen={openGame}
            onJoin={(value) => {
              setCode(value);
              setModal({ type: "join" });
            }}
          />
        )}
        {room && (
          <section className="room-shell">
            {!table ? (
              <Sala
                room={room}
                game={current}
                origin={lan}
                connected={connected}
                busy={busy}
                notify={notify}
                onStart={() => send("start")}
                onOption={(id, value) => send("option", { id, value })}
                onLeave={() => send("leave")}
                onClose={() => setModal({ type: "close" })}
              />
            ) : (
              <>
                <div className={`room-header ${finished ? "terminada" : ""}`}>
                  <div>
                    {finished ? (
                      isHost ? (
                        <button
                          type="button"
                          className="revancha"
                          disabled={busy || !connected}
                          onClick={() => send("start")}
                        >
                          Otra partida
                        </button>
                      ) : (
                        <span className="revancha" role="status">
                          Esperando a que{" "}
                          {room.players.find((p) => p.id === room.host)?.name ||
                            "el anfitrión"}{" "}
                          monte otra
                        </span>
                      )
                    ) : (
                      <span className="eyebrow" role="status">
                        {connected ? current?.name : "Reconectando…"}
                      </span>
                    )}
                    <h1>
                      Sala <span className="room-code">{room.code}</span>
                    </h1>
                  </div>
                  {isHost && (
                    <button
                      className="button ghost"
                      onClick={() => setModal({ type: "close" })}
                    >
                      Cerrar la sala
                    </button>
                  )}
                </div>
                <Atasco>
                  <Suspense
                    fallback={
                      <p className="abriendo" role="status">
                        Sacando el juego de la caja…
                      </p>
                    }
                  >
                    <GameView room={room} act={(a) => busy || act(a)} />
                  </Suspense>
                </Atasco>
              </>
            )}
          </section>
        )}
        {!room && (
          <footer className="footer">
            <p>
              Las salas se borran al cerrarlas o tras un día sin moverse. Y
              donde pone «bebe», vale agua, un punto o hacer el ridículo.
            </p>
          </footer>
        )}
      </main>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            ref={ventana}
            tabIndex={-1}
            className={`modal modal-${modal.type}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Cerrar ventana"
              onClick={() => setModal(null)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4L16 16M16 4L4 16" />
              </svg>
            </button>
            {selected && (
              <div className="modal-cabecera">
                <div className="modal-tapa">
                  <Tapa id={selected.id} />
                </div>
                <div>
                  <h2 id="modal-titulo">{selected.name}</h2>
                  {selected.status !== "soon" && (
                    <>
                      <p>{selected.description}</p>
                      <p className="modal-datos">
                        {cuantos(selected)}, {selected.time}
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
            {modal.type === "join" && <h2 id="modal-titulo">¿Quién eres?</h2>}
            {selected?.pasos && !original && (
              <ol className="pasos">
                {selected.pasos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            )}
            {sinSalas && ["play", "join"].includes(modal.type) && !original && (
              <p className="precinto">
                Este juego necesita el servidor de salas, que aún no está en
                línea.
              </p>
            )}
            {!sinSalas &&
              ["play", "join"].includes(modal.type) &&
              !original && (
                <form
                  className="entrada"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(modal.type === "join" ? "join" : "create", {
                      name,
                      code,
                      game: selected?.id,
                    });
                  }}
                >
                  {modal.type === "join" && (
                    <label className="field campo-codigo">
                      Código de la sala
                      <input
                        required
                        inputMode="numeric"
                        autoComplete="off"
                        pattern="[0-9]{6}"
                        title="Son seis cifras"
                        value={code}
                        onChange={(e) =>
                          setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="123456"
                      />
                    </label>
                  )}
                  <label className="field">
                    Tu apodo
                    <input
                      required
                      maxLength={24}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="El que verán los demás"
                      autoComplete="nickname"
                    />
                  </label>
                  <button
                    disabled={busy || !connected}
                    className="button primary grande"
                    type="submit"
                  >
                    {busy || !connected
                      ? "Conectando…"
                      : modal.type === "join"
                        ? "Entrar en la sala"
                        : "Crear la sala"}
                  </button>
                  {!connected && (
                    <p className="entrada-aviso" role="status">
                      {servidor
                        ? "Las salas se duermen cuando nadie juega. Dales un minuto: esto se conecta solo."
                        : "No llegamos al servidor de salas."}
                      {!servidor &&
                        modal.type === "join" &&
                        " Comprueba que estás en la misma Wi-Fi que quien ha creado la sala."}{" "}
                      <button
                        className="button ghost"
                        type="button"
                        onClick={() => socket.disconnect().connect()}
                      >
                        Reintentar
                      </button>
                    </p>
                  )}
                </form>
              )}
            {selected?.id === "impostor" && modal.type === "play" && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setOriginal(!original)}
              >
                {original
                  ? "Jugar cada uno con su móvil"
                  : "Solo tenemos un móvil: ir pasándolo"}
              </button>
            )}
            {original && (
              <iframe
                className="impostor-frame"
                title="El Impostor con un solo móvil"
                src={`${import.meta.env.BASE_URL}impostor/index.html`}
              />
            )}
            {["rules", "link"].includes(modal.type) && (
              <LocalRules game={selected.id} />
            )}
            {modal.type === "wheel" && <Wheel />}
            {modal.type === "link" && (
              <div className="enlaces">
                {selected.enlaces.map(([label, url], i) => (
                  <a
                    key={url}
                    className={`button ${i ? "secondary" : "primary"} grande`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {label}
                  </a>
                ))}
                <p>Se abre en otra pestaña. Es una web ajena a Juntamos.</p>
              </div>
            )}
            {modal.type === "soon" && (
              <p className="precinto">
                {selected.precinto ||
                  "Esta caja sigue precintada: falta que el grupo escriba las reglas de la casa. Cuando estén, se abre."}
              </p>
            )}
            {modal.type === "close" && (
              <>
                <h2 id="modal-titulo">¿Cerramos la sala?</h2>
                <p>
                  Se va todo el mundo y la partida se borra. No hay vuelta
                  atrás.
                </p>
                <div className="modal-botones">
                  <button
                    className="button primary"
                    onClick={() => {
                      send("close");
                      setModal(null);
                    }}
                  >
                    Cerrar y borrar
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => setModal(null)}
                  >
                    Seguir aquí
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
          <button onClick={() => setToast("")} aria-label="Cerrar aviso">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4L16 16M16 4L4 16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
