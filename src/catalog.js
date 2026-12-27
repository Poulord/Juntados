// Un juego por entrada. status: "play" (sala), "rules" (guía), "wheel", "link" (otra web) o "soon".
// `opciones`: ajustes que el anfitrión cambia en la sala de espera; llegan al motor en create().
// `players` manda en la web: de ahí sale cuánta gente falta en la sala de espera.
export const categories = [
  { id: "mesa", name: "De mesa", corto: "De mesa" },
  { id: "rato", name: "Para pasar el rato", corto: "El rato" },
  { id: "cartas", name: "De cartas", corto: "Cartas" },
  { id: "apuestas", name: "De apuestas", corto: "Apuestas" },
  { id: "fiesta", name: "De beber y de fiesta", corto: "Fiesta" },
  { id: "equipo", name: "En equipo", corto: "Equipo" },
  { id: "campamento", name: "De campamento", corto: "Campa" },
  { id: "tele", name: "De la tele", corto: "Tele" },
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
    opciones: [
      {
        id: "goal",
        nombre: "Puntos para ganar",
        defecto: 10,
        valores: [
          [5, "5"],
          [7, "7"],
          [9, "9"],
          [10, "10"],
        ],
      },
    ],
    pasos: [
      "Coloca dos poblados y dos caminos donde más produzca la isla.",
      "En tu turno tiras los dados: cobra todo el que tenga un poblado en ese número.",
      "Cambia materias y construye. Gana quien llegue antes a los puntos acordados.",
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
    id: "stratego",
    name: "Stratego",
    category: "mesa",
    description:
      "Dos ejércitos de espaldas. Ese que avanza tan tranquilo puede ser el mariscal o un farol con patas.",
    players: "2",
    time: "30–60 min",
    status: "play",
    opciones: [
      {
        id: "memoria",
        nombre: "Piezas descubiertas",
        defecto: "si",
        valores: [
          ["si", "Se quedan a la vista"],
          ["no", "De memoria"],
        ],
      },
    ],
    pasos: [
      "Coloca tus 40 piezas en secreto.",
      "Mueve una por turno. Si entras donde hay un enemigo, se descubren los dos y gana el número más alto.",
      "Gana quien capture la bandera.",
    ],
  },
  {
    id: "trenes",
    name: "Aventureros al tren",
    category: "mesa",
    description:
      "La península entera por recorrer y el tramo que necesitas te lo acaba de quitar tu vecina.",
    players: "2–5",
    time: "30–60 min",
    status: "play",
    pasos: [
      "En tu turno: robas cartas, ocupas un recorrido o pides billetes.",
      "Para ocupar un recorrido, paga tantas cartas de su color como vagones tenga.",
      "Suma por recorridos y por billetes cumplidos. Los que no cumplas, restan.",
    ],
  },
  {
    id: "cluedo",
    name: "Cluedo",
    category: "mesa",
    description:
      "Alguien ha muerto en la mansión y todos tenéis cara de culpables. Pregunta, tacha y acusa.",
    players: "3–6",
    time: "30–60 min",
    status: "play",
    pasos: [
      "Tira el dado y entra en una habitación.",
      "Lanza una sospecha: quién y con qué. Si alguien puede desmentirla, te enseña una carta.",
      "Cuando lo tengas claro, acusa. Solo tienes una oportunidad.",
    ],
  },
  {
    id: "intelect",
    name: "Intelect",
    category: "mesa",
    description:
      "Siete letras, cero vocales y ese amigo que jura que «xilú» existe.",
    players: "2–4",
    time: "20–40 min",
    status: "play",
    pasos: [
      "Forma una palabra con tus letras, cruzada con las que ya hay.",
      "La mesa la da por buena o la tumba.",
      "Cada letra suma lo suyo y hay casillas que multiplican.",
    ],
  },
  {
    id: "simon",
    name: "Simon",
    category: "mesa",
    description:
      "Rojo, azul, azul, verde… y te quedas en blanco delante de todos.",
    players: "1–8",
    time: "5–15 min",
    status: "play",
    opciones: [
      {
        id: "ritmo",
        nombre: "Velocidad",
        defecto: "normal",
        valores: [
          ["tranquilo", "Tranquila"],
          ["normal", "Normal"],
          ["loco", "De locos"],
        ],
      },
      {
        id: "intentos",
        nombre: "Intentos por persona",
        defecto: 3,
        valores: [
          [1, "Uno"],
          [3, "Tres"],
        ],
      },
    ],
    pasos: [
      "Mira la secuencia de colores y escucha las notas.",
      "Repítela desde el principio.",
      "Cada vez crece un color más. Gana la secuencia más larga.",
    ],
  },
  {
    id: "partygo",
    name: "Party & Co.",
    category: "mesa",
    description: "Falta por montar.",
    status: "soon",
    precinto:
      "Está en la lista, pero todavía no lo hemos montado. Le tocará más adelante.",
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
    id: "tabu",
    name: "Tabú",
    category: "rato",
    description:
      "Explica «tortilla» sin decir huevo ni patata. Con el otro equipo esperando a que se te escape.",
    players: "4–16",
    time: "15–30 min",
    status: "play",
    opciones: [
      {
        id: "modo",
        nombre: "Dificultad",
        defecto: "normal",
        valores: [
          ["suave", "Suave: 3 prohibidas"],
          ["normal", "Normal: 5 prohibidas"],
        ],
      },
      {
        id: "segundos",
        nombre: "Tiempo por turno",
        defecto: 60,
        valores: [
          [45, "45 s"],
          [60, "60 s"],
          [90, "90 s"],
        ],
      },
      {
        id: "vueltas",
        nombre: "Turnos por persona",
        defecto: 1,
        valores: [
          [1, "Uno"],
          [2, "Dos"],
        ],
      },
    ],
    pasos: [
      "Haced dos equipos.",
      "Una persona explica la palabra sin decir las prohibidas.",
      "Cada acierto es un punto. Si dices una prohibida, el punto es del otro equipo.",
    ],
  },
  {
    id: "quien",
    name: "¿Quién es quién?",
    category: "rato",
    description:
      "¿Lleva gafas? ¿Tiene bigote? ¿Es Wenceslao? Seguro que es Wenceslao.",
    players: "2",
    time: "5–15 min",
    status: "play",
    opciones: [
      {
        id: "serie",
        nombre: "Gana quien llegue a",
        defecto: 2,
        valores: [
          [1, "1 partida"],
          [2, "2 partidas"],
          [3, "3 partidas"],
        ],
      },
    ],
    pasos: [
      "Esconde a uno de los 24 personajes.",
      "Haz preguntas de sí o no y baja a los que no cuadren.",
      "Adivina antes que el otro. Si fallas, pierdes.",
    ],
  },
  {
    id: "flota",
    name: "Hundir la flota",
    category: "rato",
    description:
      "B4, agua. B5, agua. Así toda la tarde hasta que alguien grita «¡tocado!».",
    players: "2",
    time: "10–25 min",
    status: "play",
    opciones: [
      {
        id: "modo",
        nombre: "Disparos",
        defecto: "uno",
        valores: [
          ["uno", "Uno por turno"],
          ["rafaga", "Ráfaga: uno por barco"],
        ],
      },
    ],
    pasos: [
      "Coloca tus cinco barcos arrastrándolos.",
      "Dispara por turnos a una casilla del mar enemigo.",
      "Gana quien hunda toda la flota contraria.",
    ],
  },
  {
    id: "tres",
    name: "Tres en raya",
    category: "rato",
    description:
      "Una pizarra, dos tizas y la excusa perfecta para decidir quién friega.",
    players: "2",
    time: "1–5 min",
    status: "play",
    opciones: [
      {
        id: "serie",
        nombre: "Partidas",
        defecto: 6,
        valores: [
          [1, "Una"],
          [6, "Seis, sumando puntos"],
        ],
      },
    ],
    pasos: [
      "Pon tu marca en una casilla vacía.",
      "Gana quien junte tres en fila, columna o diagonal.",
    ],
  },
  {
    id: "cuatro",
    name: "Cuatro en raya",
    category: "rato",
    description:
      "Suelta la ficha y reza para que no caiga justo donde el otro quería.",
    players: "2",
    time: "3–15 min",
    status: "play",
    opciones: [
      {
        id: "serie",
        nombre: "Gana quien llegue a",
        defecto: 3,
        valores: [
          [1, "1 victoria"],
          [3, "3 victorias"],
        ],
      },
    ],
    pasos: [
      "Elige columna y suelta tu ficha.",
      "Gana quien conecte cuatro seguidas en cualquier dirección.",
    ],
  },
  {
    id: "patata",
    name: "La patata caliente",
    category: "rato",
    description: "Acierta y pásala. Va a explotar, y nadie sabe cuándo.",
    players: "3–12",
    time: "10–20 min",
    status: "play",
    opciones: [
      {
        id: "vidas",
        nombre: "Modo",
        defecto: 3,
        valores: [
          [1, "Una vida"],
          [3, "Tres vidas"],
          [0, "Diez rondas, sin eliminar"],
        ],
      },
    ],
    pasos: [
      "Te llega la patata con una pregunta.",
      "Si aciertas, pasa a la siguiente persona. Si no, sigue siendo tuya.",
      "Cuando explota, quien la tenga pierde una vida.",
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
    id: "escalera",
    name: "La escalera",
    category: "cartas",
    description:
      "Cuatro escaleras, una por palo, y tú guardándote el seis que todos esperan.",
    players: "2–6",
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
    id: "verdad",
    name: "Verdad o reto",
    category: "fiesta",
    description:
      "La botella señala y tú eliges. Del modo para peques al modo HOT, y manda quien prefiera menos.",
    players: "2–12",
    time: "15–45 min",
    status: "play",
    opciones: [
      {
        id: "vueltas",
        nombre: "Vueltas a la mesa",
        defecto: 3,
        valores: [
          [2, "Dos"],
          [3, "Tres"],
          [5, "Cinco"],
          [10, "Diez"],
        ],
      },
    ],
    pasos: [
      "Cada cual marca en secreto hasta dónde llega. Se juega en el nivel más tranquilo.",
      "La botella señala a alguien, que elige verdad o reto.",
      "Se puede cambiar o pasar siempre, sin dar explicaciones.",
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
    description:
      "Un vaso, un corro de cartas y el pulso de un cirujano. Quien tire una, pierde.",
    players: "3–10",
    time: "10–20 min",
    status: "rules",
  },
  {
    id: "escape",
    name: "Escape room: El faro",
    category: "equipo",
    description:
      "El faro se ha apagado, viene un barco y no tenéis la llave. Cuatro salas y mucho objeto sospechoso.",
    players: "1–6",
    time: "30–45 min",
    status: "play",
    opciones: [
      {
        id: "minutos",
        nombre: "Tiempo",
        defecto: 45,
        valores: [
          [30, "30 min"],
          [45, "45 min"],
          [60, "60 min"],
          [0, "Sin límite"],
        ],
      },
    ],
    pasos: [
      "Mirad por todas partes: toca lo que veas. Podéis estar en salas distintas.",
      "Lo que encuentra uno lo tenéis todos: juntad pistas y objetos.",
      "Encended el faro antes de que se acabe el tiempo.",
    ],
  },
  {
    id: "furor",
    name: "Furor",
    category: "campamento",
    description:
      "Dos equipos, una palabra y a cantar. Quien repita canción, fuera.",
    players: "6–30",
    time: "30–60 min",
    status: "rules",
  },
  {
    id: "pasapalabra",
    name: "Pasapalabra",
    category: "tele",
    description: "Falta por montar.",
    status: "soon",
    precinto:
      "Está en la lista, pero todavía no lo hemos montado. Le tocará más adelante.",
  },
  {
    id: "cifras",
    name: "Cifras y letras",
    category: "tele",
    description: "Falta por montar.",
    status: "soon",
    precinto:
      "Está en la lista, pero todavía no lo hemos montado. Le tocará más adelante.",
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
