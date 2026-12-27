// Plantillas de la ruleta. Una opción es "nombre" o ["nombre", peso].
// Personajes de Overwatch y Valorant revisados en diciembre de 2026.
const online =
  "Antes de cada partida gira todo el mundo y se juega con lo que salga, aunque duela.\nAl acabar, votáis entre todos quién ha sido el peor.\nEl castigo lo decide el resto.";

const tanques = [
  "D.Mon",
  "D.Va",
  "Domina",
  "Doomfist",
  "Hazard",
  "Junker Queen",
  "Mauga",
  "Orisa",
  "Ramattra",
  "Reinhardt",
  "Roadhog",
  "Sigma",
  "Winston",
  "Wrecking Ball",
  "Zarya",
];
const danio = [
  "Anran",
  "Ashe",
  "Bastion",
  "Cassidy",
  "Echo",
  "Emre",
  "Freja",
  "Genji",
  "Hanzo",
  "Junkrat",
  "Mei",
  "Pharah",
  "Reaper",
  "Shion",
  "Sierra",
  "Sojourn",
  "Soldado: 76",
  "Symmetra",
  "Torbjörn",
  "Tracer",
  "Vendetta",
  "Venture",
  "Widowmaker",
];
const apoyos = [
  "Ana",
  "Baptiste",
  "Brigitte",
  "Doctrine",
  "Illari",
  "Jetpack Cat",
  "Juno",
  "Kiriko",
  "Lifeweaver",
  "Lúcio",
  "Mercy",
  "Mizuki",
  "Moira",
  "Sombra",
  "Wuyang",
  "Zenyatta",
];
const duelistas = [
  "Hush",
  "Iso",
  "Jett",
  "Neon",
  "Phoenix",
  "Raze",
  "Reyna",
  "Waylay",
  "Yoru",
];
const iniciadores = [
  "Breach",
  "Fade",
  "Gekko",
  "KAY/O",
  "Skye",
  "Sova",
  "Tejo",
];
const controladores = [
  "Astra",
  "Brimstone",
  "Clove",
  "Harbor",
  "Miks",
  "Omen",
  "Viper",
];
const centinelas = [
  "Chamber",
  "Cypher",
  "Deadlock",
  "Killjoy",
  "Sage",
  "Veto",
  "Vyse",
];

export const grupos = [
  {
    nombre: "Overwatch",
    listas: [
      {
        id: "ow-rol",
        nombre: "Rol",
        opciones: [
          ["Tanque", 1],
          ["Daño", 2],
          ["Apoyo", 2],
        ],
        normas:
          "Aquí sale solo el rol y el héroe lo elige cada uno. Daño y apoyo pesan el doble porque hay dos huecos de cada.\n" +
          online,
      },
      {
        id: "ow-t",
        nombre: "Tanque",
        opciones: tanques,
        unicas: true,
        normas: online,
      },
      {
        id: "ow-d",
        nombre: "Daño",
        opciones: danio,
        unicas: true,
        normas: online,
      },
      {
        id: "ow-a",
        nombre: "Apoyo",
        opciones: apoyos,
        unicas: true,
        normas: online,
      },
    ],
  },
  {
    nombre: "Valorant",
    listas: [
      {
        id: "va",
        nombre: "Todos",
        opciones: [
          ...duelistas,
          ...iniciadores,
          ...controladores,
          ...centinelas,
        ].sort((a, b) => a.localeCompare(b)),
        unicas: true,
        normas:
          "En un equipo no se repite agente: el que sale, sale.\n" + online,
      },
      {
        id: "va-d",
        nombre: "Duelista",
        opciones: duelistas,
        unicas: true,
        normas: online,
      },
      {
        id: "va-i",
        nombre: "Iniciador",
        opciones: iniciadores,
        unicas: true,
        normas: online,
      },
      {
        id: "va-c",
        nombre: "Controlador",
        opciones: controladores,
        unicas: true,
        normas: online,
      },
      {
        id: "va-s",
        nombre: "Centinela",
        opciones: centinelas,
        unicas: true,
        normas: online,
      },
    ],
  },
  {
    nombre: "CS2",
    listas: [
      {
        id: "cs",
        nombre: "Con qué juegas",
        opciones: [
          ["Rifle normal", 3],
          ["Solo Desert Eagle", 2],
          ["Solo escopeta", 2],
          ["Solo subfusil", 2],
          ["AWP o nada", 1],
          ["Negev", 1],
          ["Zeus y cuchillo", 1],
          ["Lo que recojas del suelo", 1],
        ],
        normas:
          "Se gira al empezar cada mitad y vale hasta el cambio de lado.\nSi no te llega el dinero, pistola y a callar.\nAl acabar, votáis al peor y el resto decide el castigo.",
      },
    ],
  },
  {
    nombre: "Fortnite",
    listas: [
      {
        id: "fn",
        nombre: "Reto de partida",
        opciones: [
          ["Caéis donde diga el más pequeño", 2],
          ["Solo escopetas", 2],
          ["Prohibido curarse", 1],
          ["Sin construir ni editar", 2],
          ["Solo armas grises y verdes", 2],
          ["Un arma cada uno", 1],
          ["Baile obligatorio tras cada baja", 2],
          ["Nadie habla hasta el primer círculo", 1],
        ],
        normas:
          "Un giro por partida y vale para toda la escuadra.\nQuien se salte el reto cuenta como el peor, sin votación.",
      },
    ],
  },
  {
    nombre: "En persona",
    listas: [
      {
        id: "retos",
        nombre: "Retos",
        opciones: [
          ["Imita a alguien del grupo", 2],
          ["Cuenta tu peor cita", 2],
          ["Habla cantando dos rondas", 2],
          ["Enseña la última foto del carrete", 1],
          ["Sin móvil hasta la próxima ronda", 2],
          ["Trae algo de la cocina", 2],
          ["Elige tú el reto de otro", 1],
          ["Te libras", 1],
        ],
        normas:
          "Giráis por turnos.\nQuien no quiera hacer un reto puede pasar, pero friega un vaso.",
      },
      {
        id: "cena",
        nombre: "Qué cenamos",
        opciones: [
          ["Pizza", 3],
          ["Tortilla", 2],
          ["Kebab", 2],
          ["Sushi", 1],
          ["Hamburguesa", 2],
          ["Pasta con lo que haya", 2],
          ["Chino", 2],
          ["Cocina quien pregunta", 1],
        ],
        normas:
          "Un giro y punto. Si alguien protesta, propone, paga y va a buscarlo.",
      },
    ],
  },
];

export const castigos = [
  "Pone música el resto toda la noche",
  "Diez sentadillas en directo",
  "Juega la próxima con la mano cambiada",
  "Cambia su foto de perfil por la que elija el grupo",
  "Habla de usted a todos hasta la próxima partida",
  "Narra la próxima partida como un locutor",
  "Paga la próxima ronda",
  "Lee en voz alta su última búsqueda",
  "Juega la próxima sin sonido",
  "Pide perdón al equipo cantando",
];
