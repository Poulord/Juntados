import { useEffect, useRef, useState } from "react";

// Arrastre con puntero para ratón, dedo y lápiz. Las zonas se marcan con data-drop.
export function useDrag({ onDrop, onHover }) {
  const [ghost, setGhost] = useState(null);
  const moved = useRef(false),
    stop = useRef(null),
    call = useRef({});
  call.current = { onDrop, onHover };
  useEffect(() => () => stop.current?.(), []);
  function start(e, item) {
    if (!e.isPrimary || e.button !== 0) return;
    stop.current?.();
    moved.current = false;
    const { clientX: sx, clientY: sy, pointerId: id, currentTarget } = e,
      // Con el dedo, la pieza va por encima para que se vea dónde cae. Sube poco a poco:
      // si no, un temblor al tocar ya la soltaría en la casilla de arriba.
      lift = ({ clientX, clientY }) =>
        e.pointerType === "touch"
          ? Math.min(
              48,
              Math.max(0, (Math.hypot(clientX - sx, clientY - sy) - 16) * 2),
            )
          : 0;
    let over = null;
    if (currentTarget.hasPointerCapture?.(id))
      currentTarget.releasePointerCapture(id);
    const point = (ev) => ({ x: ev.clientX, y: ev.clientY - lift(ev) });
    const zoneAt = ({ x, y }) =>
      document.elementFromPoint(x, y)?.closest("[data-drop]") || null;
    const mark = (zone) => {
      if (zone === over) return;
      over?.classList.remove("ct-over");
      zone?.classList.add("ct-over");
      over = zone;
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", end);
      mark(null);
      setGhost(null);
      call.current.onHover?.(null);
      stop.current = null;
    };
    const move = (ev) => {
      if (ev.pointerId !== id) return;
      if (!moved.current && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7)
        return;
      moved.current = true;
      const p = point(ev);
      mark(zoneAt(p));
      setGhost({ item, ...p });
      call.current.onHover?.(item, p);
    };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      const p = point(ev),
        zone = zoneAt(p);
      end();
      if (moved.current) call.current.onDrop(item, zone?.dataset.drop, p);
    };
    stop.current = end;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", end);
  }
  // El navegador lanza un clic tras soltar: no debe contar como toque.
  const tap = (fn) => (e) => {
    if (moved.current && e.detail !== 0) {
      moved.current = false;
      return;
    }
    fn();
  };
  return { ghost, start, tap };
}
