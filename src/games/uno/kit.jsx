// Piezas de comportamiento, sin aspecto, que comparten Uno, póker y bingo.
import React, { useCallback, useEffect, useRef, useState } from "react";

export const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Avisa de lo ocurrido desde la última vez. Al entrar o recargar no repite lo viejo.
export function useEvents(s, handler) {
  const seen = useRef(null);
  useEffect(() => {
    const last = s.events.length ? s.events[s.events.length - 1].n : 0;
    if (seen.current === null) {
      seen.current = last;
      return;
    }
    // Una revancha vuelve a contar desde cero.
    if (last < seen.current) seen.current = 0;
    const fresh = s.events.filter((e) => e.n > seen.current);
    seen.current = last;
    if (fresh.length) handler(fresh);
  });
}
// Avisos del centro, de uno en uno y en orden.
export function useSay(time = 1500) {
  const [list, setList] = useState([]);
  const key = useRef(0);
  const say = useCallback(
    (text, tone = "") =>
      setList((old) => [...old.slice(-3), { text, tone, key: ++key.current }]),
    [],
  );
  const now = list[0];
  useEffect(() => {
    if (!now) return;
    const t = setTimeout(
      () => setList((old) => old.slice(1)),
      list.length > 2 ? time * 0.6 : time,
    );
    return () => clearTimeout(t);
  }, [now?.key]);
  return [now, say];
}
// Evita que un doble toque mande dos veces la misma jugada.
export function useSend(act, s) {
  const lock = useRef(0);
  useEffect(() => {
    lock.current = 0;
  }, [s]);
  return (action) => {
    if (Date.now() < lock.current) return;
    lock.current = Date.now() + 1200;
    act(action);
  };
}
// Objetos que viajan entre dos puntos marcados con data-spot dentro de `root`.
export function useFlights(root, time = 1100) {
  const [flights, setFlights] = useState([]),
    count = useRef(0);
  function at(name) {
    const node = root.current?.querySelector(`[data-spot="${name}"]`);
    if (!node) return null;
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function fly(items) {
    if (calm()) return;
    const made = [];
    for (const { from, to, delay = 0, ...rest } of items) {
      const a = at(from),
        b = at(to);
      if (!a || !b) continue;
      made.push({
        ...rest,
        key: ++count.current,
        style: {
          left: a.x,
          top: a.y,
          "--dx": b.x - a.x + "px",
          "--dy": b.y - a.y + "px",
          animationDelay: delay + "ms",
        },
      });
    }
    if (!made.length) return;
    setFlights((old) => [...old, ...made]);
    setTimeout(
      () => setFlights((old) => old.filter((f) => !made.includes(f))),
      time,
    );
  }
  return [flights, fly];
}
export function useSize() {
  // El nodo puede aparecer más tarde: por eso se guarda como estado.
  const [node, ref] = useState(null),
    [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!node) return;
    const read = () => setSize({ w: node.clientWidth, h: node.clientHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(node);
    return () => watch.disconnect();
  }, [node]);
  return [ref, size];
}
export function Sheet({ title, close, className, children }) {
  const ref = useRef(null),
    shut = useRef(close);
  shut.current = close;
  useEffect(() => {
    const before = document.activeElement;
    ref.current.focus();
    const key = (e) => {
      if (e.key === "Escape") shut.current();
      if (e.key !== "Tab") return;
      const all = ref.current.querySelectorAll("button:not(:disabled), input"),
        first = all[0],
        last = all[all.length - 1],
        at = document.activeElement;
      if (e.shiftKey ? at === first || at === ref.current : at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, []);
  return (
    <div
      className={className + "-veil"}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className={className}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex="-1"
        ref={ref}
      >
        <header>
          <h2>{title}</h2>
          <button type="button" onClick={close}>
            Cerrar
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
