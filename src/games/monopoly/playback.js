// Reproduce los sucesos del motor uno a uno: dados, pasos, carta, pagos.
// Mientras dura, la mesa enseña el estado anterior con las fichas en movimiento.
import { useEffect, useRef, useState } from "react";
import { center } from "./Board.jsx";
import { JAIL } from "./board.js";

const calm = () =>
  window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
export function usePlayback(state) {
  const [shown, setShown] = useState(state),
    [positions, setPositions] = useState({}),
    [dice, setDice] = useState({ v: state.dice, n: 0, rolling: false }),
    [card, setCard] = useState(null),
    [note, setNote] = useState(null),
    [follow, setFollow] = useState(null),
    [busy, setBusy] = useState(false);
  const r = useRef({
    queue: [],
    last: state.seq,
    running: false,
    on: true,
    wake: null,
  });
  useEffect(() => {
    r.current.on = true;
    return () => {
      r.current.on = false;
      r.current.wake?.();
    };
  }, []);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 2800);
    return () => clearTimeout(t);
  }, [note]);
  useEffect(() => {
    const me = r.current;
    if (state === shown || me.queue.includes(state)) return;
    me.queue.push(state);
    if (me.running) return;
    const wait = (ms) => {
      if (document.hidden) return Promise.resolve();
      const quick = me.queue.length > 3 ? 0.2 : calm() ? 0.5 : 1;
      return new Promise((ok) => {
        const t = setTimeout(ok, ms * quick);
        me.wake = () => {
          clearTimeout(t);
          ok();
        };
      });
    };
    const play = async (e) => {
      if (e.k === "dice") {
        setCard(null);
        setDice({ v: e.dice, n: e.n, rolling: true });
        await wait(800);
        setDice({ v: e.dice, n: e.n, rolling: false });
        await wait(550);
      } else if (e.k === "walk") {
        const step = e.back ? -1 : 1,
          total = (step * (e.to - e.from) + 40) % 40,
          ms = total > 12 ? 90 : 170;
        const put = (at) => {
          setPositions((x) => ({ ...x, [e.p]: at }));
          setFollow(center(at));
        };
        if (calm() || document.hidden) put(e.to);
        else
          for (let i = 1; i <= total && me.on; i++) {
            put((e.from + step * i + 40) % 40);
            await wait(ms);
          }
        await wait(450);
        setFollow(null);
      } else if (e.k === "card") {
        setCard(e);
        await wait(3000);
        setCard(null);
      } else if (e.k === "jail") {
        setNote(e);
        setPositions((x) => ({ ...x, [e.p]: JAIL }));
        await wait(1100);
      } else {
        setNote(e);
        await wait(
          {
            begin: 2100,
            pay: 900,
            gain: 800,
            buy: 900,
            sold: 1000,
            deal: 900,
            out: 1500,
            unsold: 700,
            free: 600,
            auction: 500,
            build: 350,
          }[e.k] || 0,
        );
      }
    };
    (async () => {
      me.running = true;
      setBusy(true);
      while (me.queue.length && me.on) {
        const next = me.queue.shift();
        if (next.seq >= me.last)
          for (const e of next.events) {
            if (e.n <= me.last || !me.on) continue;
            me.last = e.n;
            await play(e);
          }
        me.last = next.seq;
        if (!me.on) break;
        setShown(next);
        setPositions({});
      }
      me.running = false;
      if (me.on) setBusy(false);
    })();
  }, [state]);
  return {
    shown,
    positions,
    dice,
    card,
    note,
    follow,
    busy,
    skip: () => r.current.wake?.(),
  };
}
