// Abre en Wikipedia el artículo de cada pregunta nueva y mira si contiene la
// prueba («a&b» exige las dos; «a|b», una). Uso: node scripts/comprobar-preguntas.mjs
import { ELEGIR, ESCRIBIR, VERDAD } from "../src/games/trivial-nuevas.js";

const API = "https://es.wikipedia.org/w/api.php?";
const plain = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .toLowerCase();
const rows = [...ESCRIBIR, ...VERDAD, ...ELEGIR].map((r) => ({
  text: r[2],
  title: r.at(-2),
  proof: r.at(-1),
}));
const titles = [...new Set(rows.map((r) => r.title))],
  pages = {};
for (let i = 0; i < titles.length; i += 20) {
  const batch = titles.slice(i, i + 20),
    query = new URLSearchParams({
      action: "query",
      prop: "revisions",
      rvprop: "content",
      rvslots: "main",
      redirects: "1",
      format: "json",
      formatversion: "2",
      titles: batch.join("|"),
    });
  let data;
  for (let k = 0; k < 5 && !data; k++) {
    const res = await fetch(API + query, {
      headers: { "User-Agent": "quiz-check/1.0" },
    });
    if (res.ok) data = (await res.json()).query;
    else await new Promise((r) => setTimeout(r, 3000));
  }
  if (!data) throw Error("Wikipedia no responde.");
  const moves = Object.fromEntries(
    [...(data.normalized ?? []), ...(data.redirects ?? [])].map((m) => [
      m.from,
      m.to,
    ]),
  );
  for (const title of batch) {
    let end = title;
    while (moves[end]) end = moves[end];
    const page = data.pages.find((p) => p.title === end);
    pages[title] = page?.revisions?.[0].slots.main.content;
  }
  await new Promise((r) => setTimeout(r, 700));
}
let bad = 0;
for (const { text, title, proof } of rows) {
  const page = pages[title],
    body = page && plain(page);
  const missing =
    !page || /\{\{\s*desambiguaci/i.test(page)
      ? "no hay artículo"
      : proof
          .split("&")
          .filter((p) => !p.split("|").some((x) => body.includes(plain(x))))
          .join(", ");
  if (missing) {
    bad++;
    console.log(`${text}\n   ${title}: falta ${missing}`);
  }
}
console.log(`${rows.length - bad} de ${rows.length} comprobadas.`);
process.exitCode = bad ? 1 : 0;
