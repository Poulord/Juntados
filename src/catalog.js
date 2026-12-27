// Un juego por entrada. status: "play" (sala), "rules" (guía), "wheel", "link" (otra web) o "soon".
// `players` manda en la web: de ahí sale cuánta gente falta en la sala de espera.
export const categories = [
  { id: "mesa", name: "De mesa", corto: "De mesa" },
  { id: "rato", name: "Para pasar el rato", corto: "El rato" },
  { id: "cartas", name: "De cartas", corto: "Cartas" },
  { id: "apuestas", name: "De apuestas", corto: "Apuestas" },
  { id: "fiesta", name: "De beber y de fiesta", corto: "Fiesta" },
];

export const games = [
  {
    id: "catan",
    name: "Catan",
    category: "mesa",
    description:
      "Una isla, cuatro vecinos y nunca suficiente trigo. Construye, comercia y quítale la carretera más larga a quien más te fastidie.",
    players: "3–4",
    time: "60–120 min",
    status: "play",
    pasos: [
      "Coloca dos poblados y dos caminos donde más produzca la isla.",
      "En tu turno tiras los dados: cobra todo el que tenga un poblado en ese número.",
      "Cambia materias y construye. Gana quien llegue antes a 10 puntos.",
    ],
  },
  {
    id: "trivial",
    name: "Trivial",
    category: "mesa",
    description:
      "Seis quesitos, seis temas y ese amigo que se lo sabe todo menos deportes.",
    players: "2–6",
    time: "30–60 min",
    status: "play",
    pasos: [
      "Tira el dado y elige hacia dónde mueves.",
      "Contesta la pregunta del color de la casilla. Si aciertas, sigues tú.",
      "Consigue los seis quesitos y vuelve al centro para la pregunta final.",
    ],
  },
  {
    id: "monopoly",
    name: "Monopoly",
    category: "mesa",
    description:
      "Compra calles, cobra alquileres y mira cómo tu primo hipoteca hasta el perro.",
    players: "2–6",
    time: "60–120 min",
    status: "play",
    pasos: [
      "Tira, mueve y compra la calle donde caigas. Si no la quieres, sale a subasta.",
      "Junta un color entero y levanta casas para cobrar más.",
      "Gana la última persona que no se haya arruinado.",
    ],
  },
  {
    id: "impostor",
    name: "El Impostor",
    category: "rato",
    description:
      "Todos sabéis la palabra menos uno, que tiene que poner cara de saberla.",
    players: "3–10",
    time: "10–20 min",
    status: "play",
    pasos: [
      "Mira tu palabra en secreto. Al impostor le toca inventar.",
      "Por turnos, cada cual da una pista: que se note que la sabes, pero no demasiado.",
      "Votad. Si el impostor se libra, gana él.",
    ],
  },
  {
    id: "cartas",
    name: "Cartas contra la humanidad",
    category: "rato",
    description:
      "Sale una frase con un hueco y cada uno la termina con lo peor que tenga en la mano.",
    players: "3–10",
    time: "20–40 min",
    status: "play",
    pasos: [
      "Una persona hace de juez y descubre la carta negra.",
      "Los demás tapan el hueco con una de sus cartas blancas, sin decir cuál.",
      "El juez elige la que más gracia le haga. Punto y cambia el juez.",
    ],
  },
  {
    id: "ruleta",
    name: "La ruleta",
    category: "rato",
    description:
      "Reparte personajes antes de la partida y, al acabar, votad al peor. Se lleva un castigo.",
    players: "1+",
    time: "5 min",
    status: "wheel",
  },
  {
    id: "pinturillo",
    name: "Pinturillo 2",
    category: "rato",
    description:
      "Alguien dibuja fatal y los demás escriben a toda prisa qué demonios es eso.",
    players: "2+",
    time: "15 min",
    status: "link",
    enlaces: [["Ir a pinturillo2.com", "https://www.pinturillo2.com/"]],
  },
  {
    id: "gartic",
    name: "Gartic Phone",
    category: "rato",
    description:
      "El teléfono escacharrado, pero dibujando. Nadie sale con la frase con la que entró.",
    players: "4+",
    time: "20 min",
    status: "link",
    enlaces: [["Ir a garticphone.com", "https://garticphone.com/"]],
  },
  {
    id: "kahoot",
    name: "Kahoot",
    category: "rato",
    description:
      "Preguntas en la tele, respuestas en el móvil y mucha gente gritando «¡que era la azul!».",
    players: "2+",
    time: "15–30 min",
    status: "link",
    enlaces: [
      ["Preparar uno en kahoot.com", "https://kahoot.com/"],
      ["Tengo un PIN", "https://kahoot.it/"],
    ],
  },
  {
    id: "uno",
    name: "Uno",
    category: "cartas",
    description:
      "Mismo color o mismo número. Y cuando te quede una carta, dilo antes de que te pillen.",
    players: "2–8",
    time: "15–30 min",
    status: "play",
    pasos: [
      "Echa una carta del mismo color, número o símbolo que la de la mesa.",
      "¿No tienes? Roba.",
      "Al quedarte con una, canta «¡Uno!». Gana quien se quede sin cartas.",
    ],
  },
  {
    id: "cinquillo",
    name: "El cinquillo",
    category: "cartas",
    description:
      "Abre el 5 de oros y cada palo crece hacia arriba y hacia abajo. Se gana guardándose lo que otro necesita.",
    players: "3–6",
    time: "10–20 min",
    status: "rules",
  },
  {
    id: "tute",
    name: "Tute",
    category: "cartas",
    description:
      "Por parejas, con triunfo, cantes y la mirada de tu abuelo cuando no montas.",
    players: "4",
    time: "30–60 min",
    status: "rules",
  },
  {
    id: "oros",
    name: "La Puta de Oros",
    category: "cartas",
    description: "Sigue precintada.",
    status: "soon",
  },
  {
    id: "poker",
    name: "Poker",
    category: "apuestas",
    description:
      "Texas Hold'em con fichas de mentira. Los faroles, eso sí, son de verdad.",
    players: "2–8",
    time: "30–90 min",
    status: "play",
    pasos: [
      "Recibes dos cartas que solo ves tú. En la mesa irán saliendo cinco para todos.",
      "En cada ronda: igualas, subes o te retiras.",
      "Gana la mejor jugada de cinco cartas, o quien consiga que se retiren los demás.",
    ],
  },
  {
    id: "mus",
    name: "Mus",
    category: "apuestas",
    description:
      "Grande, chica, pares y juego. Dos parejas, muchas señas y alguien que echa órdago sin nada.",
    players: "4",
    time: "30–60 min",
    status: "play",
    pasos: [
      "Con cuatro cartas, decidís si hay mus (cambiar) o se corta.",
      "Se apuesta a cuatro lances, en este orden: grande, chica, pares y juego.",
      "Un órdago se juega la partida entera a un solo lance.",
    ],
  },
  {
    id: "bingo",
    name: "Bingo",
    category: "apuestas",
    description:
      "Noventa bolas, un cartón y la obligación de gritar. Tachas tú: si te despistas, mala suerte.",
    players: "2–20",
    time: "10–20 min",
    status: "play",
    pasos: [
      "Van saliendo bolas del 1 al 90.",
      "Si la tienes en el cartón, táchala.",
      "Canta línea al completar una fila y bingo al completar el cartón.",
    ],
  },
  {
    id: "caballos",
    name: "Apuesta de caballos",
    category: "fiesta",
    description:
      "Cuatro caballos, uno por palo de la baraja. Apuestas sorbos y te dejas la voz.",
    players: "2–12",
    time: "5–10 min",
    status: "play",
    pasos: [
      "Elige caballo y cuántos sorbos te juegas.",
      "Se van dando cartas: avanza el caballo del palo que salga.",
      "Si gana el tuyo, repartes sorbos. Si no, te los bebes.",
    ],
  },
  {
    id: "el40",
    name: "El 40",
    category: "fiesta",
    description:
      "Contar hasta cuarenta. Ya está. Lo malo son las cinco normas que se van sumando.",
    players: "3+",
    time: "15–30 min",
    status: "rules",
  },
  {
    id: "camavinga",
    name: "Camavinga",
    category: "fiesta",
    description:
      "Contáis hasta veinte y quien llega se inventa una norma. A la cuarta vuelta ya no cuenta nadie.",
    players: "3+",
    time: "15–30 min",
    status: "rules",
  },
  {
    id: "dni",
    name: "Juego de los DNI",
    category: "fiesta",
    description: "Sigue precintado.",
    status: "soon",
  },
  {
    id: "palmera",
    name: "La palmera",
    category: "fiesta",
    description: "Sigue precintada.",
    status: "soon",
  },
];

// "3–4" → [3, 4]; "3+" → [3, Infinity]; "4" → [4, 4]
export function aforo(game) {
  const [min, max] = (game?.players || "").match(/\d+/g) || [];
  if (!min) return null;
  return [+min, max ? +max : /\+/.test(game.players) ? Infinity : +min];
}
export const cuantos = (game) =>
  !game?.players
    ? ""
    : /^\d+\+$/.test(game.players)
      ? ((n) => (n === "1" ? "Los que seáis" : "Desde " + n))(
          game.players.slice(0, -1),
        )
      : game.players.replace("–", " a ") +
        (game.players === "1" ? " persona" : " personas");
