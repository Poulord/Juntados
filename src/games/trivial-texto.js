// Compara lo que se escribe con las respuestas válidas, sin ser quisquilloso
// con tildes, mayúsculas, artículos ni una letra bailada.
export function plain(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/(\d)[.\s](?=\d{3})/g, "$1")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(el|la|los|las|un|una|the|en|a|de) (?=.)/, "")
    .replace(/^(el|la|los|las) (?=.)/, "");
}
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length];
}
export function matches(text, accepted) {
  const said = plain(text);
  return (
    !!said &&
    accepted.some((option) => {
      const good = plain(option);
      if (said === good) return true;
      // En cifras y palabras cortas una letra lo cambia todo.
      if (/\d/.test(good) || good.length < 6) return false;
      return distance(said, good) <= (good.length >= 10 ? 2 : 1);
    })
  );
}
// «Marie Curie» → «M____ C____». Las cifras solo enseñan la primera.
export function shapeOf(answer) {
  return answer
    .split(" ")
    .map((word) => word[0] + word.slice(1).replace(/[\p{L}\d]/gu, "_"))
    .join(" ");
}
