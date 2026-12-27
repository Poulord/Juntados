// Sonidos sintetizados: ni un archivo de audio. El navegador solo los permite tras un toque.
import { preferences } from "../../storage.js";
let ctx,
  mudo = preferences.getItem("juntamos-mudo") === "1";
export const callado = () => mudo;
export function callar(v) {
  mudo = v;
  preferences.setItem("juntamos-mudo", v ? "1" : "0");
}
export function tono(hz, ms = 140, tipo = "triangle", vol = 0.16, tras = 0) {
  if (mudo) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + tras / 1000,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + ms / 1000 + 0.03);
  } catch {}
}
const serie = (notas, paso = 90, ms = 130, tipo, vol) =>
  notas.forEach((n, i) => tono(n, ms, tipo, vol, i * paso));
export const suena = {
  toque: () => tono(520, 60, "triangle", 0.1),
  ficha: () => tono(190, 90, "sine", 0.3),
  turno: () => serie([587, 880], 110),
  bien: () => serie([523, 659, 784], 80),
  mal: () => serie([220, 165], 140, 200, "sawtooth", 0.08),
  gana: () => serie([523, 659, 784, 1047, 784, 1047], 120, 200),
  boom: () => {
    for (let i = 0; i < 9; i++)
      tono(150 - i * 13 + (i % 2) * 40, 260, "sawtooth", 0.16, i * 45);
  },
  agua: () => serie([420, 300, 230], 60, 120, "sine", 0.18),
};
