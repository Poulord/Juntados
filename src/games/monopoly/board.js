// Datos públicos del tablero de «El Casero» y cuentas que comparten motor y vista.
// La ciudad, los precios y los textos son propios.
export const GROUPS = {
  albacete: { name: "Albacete", color: "#c98a2b", house: 50 },
  gijon: { name: "Gijón", color: "#1fa39a", house: 50 },
  zaragoza: { name: "Zaragoza", color: "#8e4a9e", house: 100 },
  cadiz: { name: "Cádiz", color: "#f5c21b", house: 100 },
  valencia: { name: "Valencia", color: "#f0782a", house: 150 },
  sevilla: { name: "Sevilla", color: "#d6322d", house: 150 },
  bilbao: { name: "Bilbao", color: "#2f8f4e", house: 200 },
  donosti: { name: "San Sebastián", color: "#2456b8", house: 200 },
};
const street = (name, group, price, rent) => ({
  kind: "street",
  name,
  group,
  price,
  rent,
});
const station = (name) => ({
  kind: "station",
  name,
  group: "station",
  price: 200,
});
const utility = (name, icon) => ({
  kind: "utility",
  name,
  icon,
  group: "utility",
  price: 150,
});
const luck = { kind: "card", deck: "suerte", name: "Golpe de suerte" };
const chest = { kind: "card", deck: "junta", name: "Junta de vecinos" };
export const SQUARES = [
  { kind: "go", name: "Salida" },
  street("Los Tejares", "albacete", 70, [3, 15, 45, 120, 200, 300]),
  luck,
  street("Calle Ancha", "albacete", 80, [5, 25, 70, 190, 330, 470]),
  station("Atocha"),
  { kind: "tax", name: "Hacienda", amount: 200 },
  street("Cimavilla", "gijon", 100, [7, 35, 95, 270, 400, 540]),
  chest,
  street("Calle Corrida", "gijon", 110, [8, 40, 110, 290, 430, 570]),
  street("El Muro", "gijon", 130, [9, 45, 125, 330, 480, 630]),
  { kind: "jail", name: "Cárcel" },
  street("El Tubo", "zaragoza", 150, [11, 55, 160, 450, 620, 750]),
  street("Calle Alfonso", "zaragoza", 150, [11, 55, 160, 450, 620, 750]),
  utility("La Luz", "luz"),
  station("Santa Justa"),
  street("El Coso", "zaragoza", 170, [13, 65, 190, 500, 690, 880]),
  street("La Viña", "cadiz", 190, [15, 75, 210, 560, 760, 960]),
  luck,
  street("Calle Columela", "cadiz", 190, [15, 75, 210, 560, 760, 960]),
  street("Las Flores", "cadiz", 210, [17, 85, 230, 610, 810, 1010]),
  { kind: "parking", name: "Parking" },
  street("El Carmen", "valencia", 230, [19, 95, 260, 690, 870, 1060]),
  chest,
  street("Calle Colón", "valencia", 230, [19, 95, 260, 690, 870, 1060]),
  station("Abando"),
  street("La Paz", "valencia", 250, [21, 105, 310, 740, 920, 1110]),
  street("La Alameda", "sevilla", 270, [23, 115, 340, 790, 970, 1160]),
  utility("El Agua", "agua"),
  street("Calle Sierpes", "sevilla", 270, [23, 115, 340, 790, 970, 1160]),
  street("Calle Betis", "sevilla", 290, [25, 125, 370, 840, 1030, 1220]),
  { kind: "police", name: "¡A la cárcel!" },
  street("Siete Calles", "bilbao", 310, [27, 135, 400, 900, 1090, 1280]),
  street("Calle Ledesma", "bilbao", 320, [28, 140, 420, 940, 1130, 1320]),
  chest,
  station("Canfranc"),
  street("Gran Vía", "bilbao", 330, [29, 150, 450, 980, 1180, 1380]),
  luck,
  street("Calle Mayor", "donosti", 360, [36, 180, 520, 1100, 1300, 1520]),
  { kind: "tax", name: "Derrama", amount: 100 },
  street("La Concha", "donosti", 420, [50, 210, 620, 1420, 1720, 2020]),
].map((q, id) => ({ ...q, id }));
export const JAIL = 10;
export const FINE = 50;
export const SALARY = 200;
export const HOUSES = 32;
export const HOTELS = 12;
export const ROUNDS = [10, 20, 30];
export const DEEDS = SQUARES.filter((q) => q.price).map((q) => q.id);
export const groupOf = (pos) =>
  DEEDS.filter((id) => SQUARES[id].group === SQUARES[pos].group);

// do: go = avanzar a una casilla · near = a la más próxima de su clase
// money = banco · each = cada rival te paga (o le pagas si es negativo)
export const CARDS = {
  suerte: [
    { text: "Encuentras un atajo. Avanza hasta la Salida.", do: "go", to: 0 },
    {
      text: "Te invitan a ver el mar. Avanza hasta La Concha.",
      do: "go",
      to: 39,
    },
    {
      text: "Has quedado a tapear. Avanza hasta La Alameda.",
      do: "go",
      to: 26,
    },
    { text: "Ronda de champiñones. Avanza hasta El Tubo.", do: "go", to: 11 },
    {
      text: "Olvidaste la maleta en el andén. Avanza hasta Atocha.",
      do: "go",
      to: 4,
    },
    {
      text: "Tren a punto de salir. Corre a la estación más próxima; si es de alguien, paga el doble.",
      do: "near",
      kind: "station",
    },
    {
      text: "Te has dormido y toca transbordo. Ve a la estación más próxima; si es de alguien, paga el doble.",
      do: "near",
      kind: "station",
    },
    {
      text: "Factura sin abrir. Ve al servicio más próximo; si es de alguien, paga diez veces los dados.",
      do: "near",
      kind: "utility",
    },
    {
      text: "Te has dejado el horno encendido. Retrocede tres casillas.",
      do: "back",
      steps: 3,
    },
    {
      text: "Karaoke a las cuatro de la mañana. Directo a la cárcel, sin cobrar en la Salida.",
      do: "jail",
    },
    {
      text: "Tu prima es abogada. Guárdate esta carta: te saca de la cárcel.",
      do: "free",
    },
    {
      text: "Goteras en todos tus edificios. Paga 25 € por casa y 100 € por hotel.",
      do: "repairs",
      house: 25,
      hotel: 100,
    },
    {
      text: "La camiseta que ibas a tirar vale una fortuna. Cobra 150 €.",
      do: "money",
      amount: 150,
    },
    {
      text: "Aparece un billete en el abrigo de invierno. Cobra 50 €.",
      do: "money",
      amount: 50,
    },
    { text: "Patinete mal aparcado. Paga 20 €.", do: "money", amount: -20 },
    {
      text: "Dijiste «a esta invito yo». Paga 50 € a cada rival.",
      do: "each",
      amount: -50,
    },
  ],
  junta: [
    { text: "Reunión cancelada. Avanza hasta la Salida.", do: "go", to: 0 },
    {
      text: "La comunidad contó mal los recibos. Cobra 200 €.",
      do: "money",
      amount: 200,
    },
    {
      text: "Alquilan la azotea para un rodaje. Cobra 100 €.",
      do: "money",
      amount: 100,
    },
    {
      text: "Vendes el trastero lleno de trastos. Cobra 100 €.",
      do: "money",
      amount: 100,
    },
    {
      text: "Ganas el concurso de tortillas del portal. Cobra 100 €.",
      do: "money",
      amount: 100,
    },
    { text: "Te devuelven la fianza. Cobra 50 €.", do: "money", amount: 50 },
    {
      text: "Reciclas todos los cascos del cuarto de basuras. Cobra 20 €.",
      do: "money",
      amount: 20,
    },
    {
      text: "Había monedas detrás del sofá del portal. Cobra 10 €.",
      do: "money",
      amount: 10,
    },
    {
      text: "Riegas las plantas de todo el bloque. Cobra 25 €.",
      do: "money",
      amount: 25,
    },
    {
      text: "Es tu cumpleaños y hay bote. Cada rival te da 10 €.",
      do: "each",
      amount: 10,
    },
    { text: "Se rompe el ascensor. Paga 100 €.", do: "money", amount: -100 },
    { text: "Dentista. Paga 50 €.", do: "money", amount: -50 },
    {
      text: "Cristal roto de un balonazo. Paga 50 €.",
      do: "money",
      amount: -50,
    },
    {
      text: "Toca pintar fachadas. Paga 40 € por casa y 115 € por hotel.",
      do: "repairs",
      house: 40,
      hotel: 115,
    },
    {
      text: "Quinta queja por ruido. Directo a la cárcel, sin cobrar en la Salida.",
      do: "jail",
    },
    {
      text: "El presidente te debe un favor. Guárdate esta carta: te saca de la cárcel.",
      do: "free",
    },
  ],
};

// Cuentas. `s.deeds[pos]` = { owner, level (0–4 casas, 5 hotel), mortgaged }.
export const mortgageOf = (pos) => SQUARES[pos].price / 2;
export const interestOf = (pos) => Math.ceil(mortgageOf(pos) / 10);
export const houseCost = (pos) => GROUPS[SQUARES[pos].group]?.house || 0;
export const ownsGroup = (s, id, pos) =>
  !!id && groupOf(pos).every((p) => s.deeds[p].owner === id);
export const groupBuilt = (s, pos) =>
  groupOf(pos).some((p) => s.deeds[p].level > 0);
export function rentOf(s, pos, dice = 0, special = false) {
  const q = SQUARES[pos],
    d = s.deeds[pos];
  if (!d?.owner || d.mortgaged) return 0;
  const owned = groupOf(pos).filter((p) => s.deeds[p].owner === d.owner).length;
  if (q.kind === "station") return 25 * 2 ** (owned - 1) * (special ? 2 : 1);
  if (q.kind === "utility") return dice * (special || owned === 2 ? 10 : 4);
  if (d.level) return q.rent[d.level];
  return q.rent[0] * (ownsGroup(s, d.owner, pos) ? 2 : 1);
}
export function stock(s) {
  let houses = HOUSES,
    hotels = HOTELS;
  for (const p of DEEDS) {
    const n = s.deeds[p].level;
    if (n === 5) hotels--;
    else houses -= n;
  }
  return { houses, hotels };
}
const mine = (s, id) => DEEDS.filter((p) => s.deeds[p].owner === id);
export const deedsOf = mine;
// Lo máximo que puede juntar vendiendo e hipotecando.
export const raisable = (s, p) =>
  mine(s, p.id).reduce(
    (n, pos) =>
      n +
      (s.deeds[pos].level * houseCost(pos)) / 2 +
      (s.deeds[pos].mortgaged ? 0 : mortgageOf(pos)),
    p.cash,
  );
export const worth = (s, p) =>
  mine(s, p.id).reduce(
    (n, pos) =>
      n +
      s.deeds[pos].level * houseCost(pos) +
      (s.deeds[pos].mortgaged ? mortgageOf(pos) : SQUARES[pos].price),
    p.cash,
  );
// Motivo por el que no se puede, o "" si se puede.
export function whyNot(s, id, what, pos) {
  const q = SQUARES[pos],
    d = s.deeds[pos],
    p = s.players.find((x) => x.id === id);
  if (!d || !p || d.owner !== id) return "Ese título no es tuyo.";
  const group = groupOf(pos).map((x) => s.deeds[x]),
    left = stock(s);
  if (what === "build") {
    if (q.kind !== "street") return "Aquí no se edifica.";
    if (!ownsGroup(s, id, pos))
      return `Te faltan calles de ${GROUPS[q.group].name}.`;
    if (group.some((x) => x.mortgaged))
      return "Hay una calle del grupo hipotecada.";
    if (d.level === 5) return "Ya tiene hotel.";
    if (group.some((x) => x.level < d.level))
      return "Construye primero en la calle del grupo con menos casas.";
    if (d.level === 4 ? !left.hotels : !left.houses)
      return d.level === 4
        ? "No quedan hoteles en el banco."
        : "No quedan casas en el banco.";
    if (p.cash < houseCost(pos)) return "No te llega el dinero.";
  } else if (what === "sell") {
    if (!d.level) return "No hay nada que vender.";
    if (group.some((x) => x.level > d.level))
      return "Vende primero en la calle del grupo con más casas.";
    if (d.level === 5 && left.houses < 4)
      return "No hay 4 casas en el banco para cambiar el hotel. Vende todo el grupo.";
  } else if (what === "mortgage") {
    if (d.mortgaged) return "Ya está hipotecada.";
    if (groupBuilt(s, pos)) return "Vende antes los edificios del grupo.";
  } else if (what === "unmortgage") {
    if (!d.mortgaged) return "No está hipotecada.";
    if (p.cash < mortgageOf(pos) + interestOf(pos))
      return "No te llega el dinero.";
  }
  return "";
}
// A quién espera la mesa.
export function waitingFor(s) {
  if (s.phase === "settings") return [s.host];
  if (s.phase === "auction")
    return s.auction.active.filter((id) => id !== s.auction.leader);
  if (s.phase === "debt") return [s.debts[0].from];
  if (s.phase === "finished") return [];
  return [s.players[s.turn].id];
}
