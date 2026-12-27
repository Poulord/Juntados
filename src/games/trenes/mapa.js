// Mapa propio de la península. Público: cliente y servidor.
export const ANCHO = 1000,
  ALTO = 760;
export const punto = (lon, lat) => [(lon + 9.9) * 70, (44.15 - lat) * 92];
// id: [nombre, longitud, latitud, lado del rótulo]
const LISTA = {
  cor: ["A Coruña", -8.4, 43.25, "s"],
  vig: ["Vigo", -8.6, 42.2, "e"],
  ovi: ["Oviedo", -5.85, 43.3, "n"],
  san: ["Santander", -3.8, 43.35, "n"],
  bil: ["Bilbao", -2.45, 43.15, "n"],
  pam: ["Pamplona", -1.3, 42.75, "n"],
  leo: ["León", -5.95, 42.35, "o"],
  bur: ["Burgos", -3.65, 42.2, "e"],
  val: ["Valladolid", -4.8, 41.5, "o"],
  sor: ["Soria", -2.3, 41.65, "n"],
  zar: ["Zaragoza", -0.85, 41.55, "s"],
  hue: ["Huesca", 0, 42.35, "n"],
  lle: ["Lleida", 0.75, 41.5, "s"],
  gir: ["Girona", 2.75, 42.1, "n"],
  bar: ["Barcelona", 2.15, 41.3, "e"],
  opo: ["Oporto", -8.45, 41.1, "e"],
  sal: ["Salamanca", -6.2, 40.85, "s"],
  mad: ["Madrid", -3.7, 40.4, "e"],
  ter: ["Teruel", -1.1, 40.35, "o"],
  coi: ["Coímbra", -8.4, 40.05, "e"],
  cac: ["Cáceres", -6.3, 39.45, "e"],
  lis: ["Lisboa", -9.05, 38.8, "s"],
  bad: ["Badajoz", -7, 38.75, "s"],
  ciu: ["Ciudad Real", -3.95, 38.95, "o"],
  alb: ["Albacete", -1.95, 38.95, "n"],
  vlc: ["Valencia", -0.45, 39.4, "n"],
  pal: ["Palma", 2.65, 39.6, "s"],
  ali: ["Alicante", -0.6, 38.35, "e"],
  cor2: ["Córdoba", -4.75, 37.85, "n"],
  sev: ["Sevilla", -6, 37.45, "n"],
  far: ["Faro", -7.95, 37.15, "s"],
  cad: ["Cádiz", -6.1, 36.5, "s"],
  gra: ["Granada", -3.55, 37.3, "n"],
  mal: ["Málaga", -4.5, 36.75, "s"],
  alm: ["Almería", -2.4, 36.85, "s"],
  car: ["Cartagena", -1.15, 37.65, "s"],
};
export const CIUDADES = Object.fromEntries(
  Object.entries(LISTA).map(([id, [nombre, lon, lat, lado]]) => {
    const [x, y] = punto(lon, lat);
    return [id, { nombre, x, y, lado }];
  }),
);
export const TINTES = {
  rojo: "#EE4B2B",
  azul: "#2E7DD1",
  verde: "#2FA36B",
  amarillo: "#FFC629",
  naranja: "#F58A1F",
  rosa: "#FF9EC4",
  negro: "#3A332E",
  blanco: "#FFFFFF",
};
export const COLORES = Object.keys(TINTES);
// a, b, vagones, colores (dos si es doble; "gris" admite cualquiera).
const TRAMOS = `
cor vig 2 gris|cor ovi 4 rojo|cor leo 4 amarillo|vig leo 4 azul|vig opo 2 gris gris|ovi leo 2 verde
ovi san 4 blanco|leo bur 4 naranja|leo val 3 negro|san bil 2 gris gris|san bur 2 rosa|bil pam 2 verde gris
bil bur 3 rojo|pam sor 3 naranja|pam zar 3 blanco|pam hue 2 gris|bur val 3 azul|bur sor 3 amarillo
val sal 3 rosa|val mad 3 rojo verde|sor zar 2 gris|sor mad 4 negro|zar hue 2 azul|zar lle 3 amarillo rojo
zar ter 3 verde|zar mad 6 blanco naranja|hue lle 2 gris|lle bar 2 negro blanco|lle gir 4 rosa|gir bar 2 gris gris
lle ter 5 azul|opo sal 4 verde|opo coi 2 gris gris|sal coi 4 blanco|sal mad 5 amarillo|sal cac 3 naranja
coi lis 3 rojo amarillo|coi cac 4 negro|cac lis 5 rosa|cac bad 2 gris|lis bad 4 azul|lis far 4 verde
mad cac 5 rojo|mad ciu 3 azul rosa|mad ter 5 rosa|mad alb 4 negro|ter vlc 2 gris|vlc bar 6 naranja
vlc alb 3 rojo|vlc ali 2 verde gris|vlc pal 5 blanco|bar pal 4 azul|ciu alb 4 amarillo|ciu bad 6 blanco
ciu cor2 2 gris gris|alb ali 2 gris|alb car 3 blanco|alb gra 5 naranja|ali car 2 negro|bad sev 3 naranja
cor2 sev 2 rosa negro|cor2 gra 2 verde|cor2 mal 2 rojo|sev far 4 negro|sev cad 2 gris gris
cad mal 3 amarillo|mal gra 2 gris|gra alm 2 gris|mal alm 4 azul|alm car 3 rosa|far cad 4 blanco`;
export const RUTAS = TRAMOS.split(/[|\n]/)
  .map((t) => t.trim().split(" "))
  .filter((t) => t.length >= 4)
  .flatMap(([a, b, n, ...colores]) =>
    colores.map((color, k) => ({
      id: `${a}-${b}${k ? "-2" : ""}`,
      a,
      b,
      n: +n,
      color,
      par: colores.length > 1 ? `${a}-${b}${k ? "" : "-2"}` : null,
      lado: colores.length > 1 ? (k ? 1 : -1) : 0,
    })),
  );
export const ruta = (id) => RUTAS.find((r) => r.id === id);
export const PUNTOS = [0, 1, 2, 4, 7, 10, 15];
export function minimo(a, b) {
  const d = { [a]: 0 },
    hechas = new Set();
  for (;;) {
    const u = Object.keys(d)
      .filter((k) => !hechas.has(k))
      .sort((x, y) => d[x] - d[y])[0];
    if (!u) return Infinity;
    if (u === b) return d[b];
    hechas.add(u);
    for (const r of RUTAS) {
      const v = r.a === u ? r.b : r.b === u ? r.a : null;
      if (v && d[u] + r.n < (d[v] ?? Infinity)) d[v] = d[u] + r.n;
    }
  }
}
export const BILLETES =
  `cor bar|cor mal|vig vlc|vig zar|ovi sev|ovi mad|san alb|san lis|bil cad|bil vlc|pam gra|pam sal|leo zar
leo cor2|bur ali|bur cac|val pal|val far|sor sev|sor cor|zar bad|zar mal|hue mad|hue alm|gir mad|gir ter
bar lis|bar cor2|opo vlc|opo mad|sal ali|sal gir|coi sev|coi bil|cac car|cac pam|lis gra|lis pal|bad vlc
bad alm|ciu lle|ciu vig|ter far|ter cad|pal mad|car val|alm mad|cad vlc|gra san|mal bar`
    .split(/[|\n]/)
    .map((t) => t.trim().split(" "))
    .map(([a, b]) => ({ id: `${a}>${b}`, a, b, puntos: minimo(a, b) }));
export const billete = (id) => BILLETES.find((b) => b.id === id);
// ¿Une a y b la red de esas rutas?
export function une(rutas, a, b) {
  const v = [a];
  for (const u of v)
    for (const id of rutas) {
      const r = ruta(id),
        w = r.a === u ? r.b : r.b === u ? r.a : null;
      if (w && !v.includes(w)) v.push(w);
    }
  return v.includes(b);
}
// Línea seguida más larga: puede repetir ciudad, no tramo.
export function larga(rutas) {
  const lista = rutas.map(ruta),
    usada = new Set();
  let max = 0;
  const anda = (u, n) => {
    if (n > max) max = n;
    for (const r of lista) {
      if (usada.has(r.id) || (r.a !== u && r.b !== u)) continue;
      usada.add(r.id);
      anda(r.a === u ? r.b : r.a, n + r.n);
      usada.delete(r.id);
    }
  };
  for (const c of new Set(lista.flatMap((r) => [r.a, r.b]))) anda(c, 0);
  return max;
}
// Formas de pagar un tramo con una mano: [{ color, normales, locos }].
export function pagos(r, mano) {
  const locos = mano.loco || 0,
    salida = [];
  for (const color of r.color === "gris" ? COLORES : [r.color]) {
    const normales = Math.min(mano[color] || 0, r.n);
    if (normales && normales + locos >= r.n)
      salida.push({ color, normales, locos: r.n - normales });
  }
  if (locos >= r.n) salida.push({ color: "loco", normales: 0, locos: r.n });
  return salida;
}
