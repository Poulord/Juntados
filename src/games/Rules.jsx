import React from "react";
import {
  Bocadillo,
  Carta,
  Jarra,
  Palo,
  Peon,
  T,
  Tinta,
} from "../home/dibujos.jsx";
import { Caballito } from "../home/tapas.jsx";
import "./rules.css";

const corro = ["Ana", "Beto", "Cris", "Dani", "Eva"];
const tintas = [T.tomate, T.azul, T.rosa, T.verde, T.sol];

/* El corro visto desde arriba. Cada persona tiene a la siguiente a su derecha,
   así que en pantalla «a la derecha» avanza en contra de las agujas del reloj. */
function Corro({ dice = {}, beben = [], senala, sentido = "derecha", pie }) {
  const sitio = (i) => {
    const a = (2 * Math.PI * i) / corro.length;
    return [200 + 124 * Math.sin(a), 176 + 96 * Math.cos(a)];
  };
  const flecha = () => {
    const [a, b] = senala.map(sitio),
      // Quien está arriba lleva el nombre debajo: la flecha se queda antes.
      fin = [2, 3].includes(senala[1]) ? 68 : 42,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return `M${a[0] + u[0] * 34} ${a[1] + u[1] * 34}L${b[0] - u[0] * fin} ${b[1] - u[1] * fin}`;
  };
  return (
    <figure className="g-corro">
      <svg viewBox="0 0 400 326" role="img" aria-label={pie}>
        <defs>
          <marker
            id="punta"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" fill={T.tomate} />
          </marker>
          <marker
            id="punta-tinta"
            viewBox="0 0 10 10"
            refX="4"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" fill={T.tinta} />
          </marker>
        </defs>
        <ellipse cx="200" cy="186" rx="124" ry="96" fill="#FFE7A3" />
        <g
          transform={`translate(200 156) scale(${sentido === "derecha" ? 1 : -1} 1)`}
        >
          <path
            d="M-24 12A27 27 0 1 0 14-23"
            fill="none"
            stroke={T.tinta}
            strokeWidth="6"
            markerEnd="url(#punta-tinta)"
          />
        </g>
        {senala && (
          <path
            d={flecha()}
            stroke={T.tomate}
            strokeWidth="6"
            strokeDasharray="10 7"
            fill="none"
            markerEnd="url(#punta)"
          />
        )}
        {[2, 3, 1, 4, 0].map((i) => {
          const [x, y] = sitio(i),
            t = dice[i],
            w = t ? Math.max(34, t.length * 9.4 + 18) : 0,
            // El rótulo sale hacia fuera para no pisar los nombres de al lado.
            bx = x + [-74, 20, 0, 0, -20][i],
            by = i === 0 ? y + 8 : y - 43;
          return (
            <g key={i}>
              <Peon
                transform={`translate(${x} ${y + 20}) scale(.6)`}
                color={t || beben.includes(i) ? tintas[i] : T.papel}
                cara={beben.includes(i) ? 1 : i}
              />
              {beben.includes(i) && (
                <Jarra transform={`translate(${x + 32} ${y + 4}) scale(.42)`} />
              )}
              <text
                x={x}
                y={y + 47}
                textAnchor="middle"
                className="rotulo-texto g-nombre"
                fontSize="15"
              >
                {corro[i]}
              </text>
              {t && (
                <>
                  <Tinta w="3">
                    <rect
                      x={bx - w / 2}
                      y={by - 20}
                      width={w}
                      height="28"
                      rx="9"
                      fill={T.papel}
                    />
                  </Tinta>
                  <text
                    x={bx}
                    y={by}
                    textAnchor="middle"
                    className="rotulo-texto"
                    fontSize="16"
                    fill={T.tinta}
                  >
                    {t}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption>{pie}</figcaption>
    </figure>
  );
}

function Ronda({ n, titulo, children, dibujo }) {
  return (
    <section className="g-ronda">
      <div>
        <h3>
          <span className="g-numero">{n}</span> {titulo}
        </h3>
        {children}
      </div>
      {dibujo}
    </section>
  );
}

const que = (n) =>
  n === 40
    ? ["¡Beben todos!", "todos"]
    : n % 5 === 0
      ? ["señala", "senala"]
      : n % 10 === 7
        ? ["aplaude", "aplaude"]
        : n % 10 === 9
          ? ["quieto", "quieto"]
          : n % 2 === 0
            ? ["bebe", "bebe"]
            : ["lo dice", ""];

function El40() {
  return (
    <>
      <p className="g-entrada">
        Os ponéis en corro y contáis hasta 40, una persona cada número. Son
        cinco rondas. Cada ronda añade una norma y las anteriores no se van
        nunca.
      </p>
      <Corro
        dice={{ 0: "1", 1: "2", 2: "3" }}
        pie="Empieza Ana. Sigue quien tenga a su derecha, Beto, y luego Cris."
      />
      <h3>Antes de empezar</h3>
      <ul className="g-lista">
        <li>
          <b>Fallas, bebes.</b> Un trago, y la ronda empieza otra vez desde el
          uno. Empieza quien ha fallado.
        </li>
        <li>
          <b>Nadie ayuda a nadie.</b> Si pillas a alguien soplando, dilo: es
          como si hubiera fallado esa persona. Bebe y se vuelve al uno.
        </li>
        <li>
          <b>Quince segundos por turno.</b> Pasado ese tiempo, fallo. Podéis
          acordar otro límite.
        </li>
        <li>
          <b>Se pasa de ronda</b> al llegar a 40 sin fallos.
        </li>
      </ul>

      <Ronda n="1" titulo="El 40 no se dice">
        <p>
          Quien llegue al 40 dice exactamente <b>«¡Beben todos!»</b>. Y beben
          todos un sorbo.
        </p>
        <p className="g-ejemplo">
          «¡Todos beben!» es fallo. «¡Que beban todos!», también. La frase es la
          que es.
        </p>
      </Ronda>

      <Ronda
        n="2"
        titulo="Los múltiplos de 5 se señalan"
        dibujo={
          <Corro
            dice={{ 4: "señala", 2: "6" }}
            beben={[1]}
            senala={[4, 1]}
            pie="Le toca el 5 a Eva y señala a Beto. Beto bebe. A su derecha está Cris, que dice «6»."
          />
        }
      >
        <p>
          En el 5, 10, 15, 20, 25, 30 y 35 no se habla: señalas a alguien. Esa
          persona bebe y sigue contando <b>quien tenga a su derecha</b>.
        </p>
        <p>
          Señalar siempre devuelve la cuenta hacia la derecha, vinierais por
          donde vinierais. El 40 no entra: ya tiene su norma.
        </p>
      </Ronda>

      <Ronda
        n="3"
        titulo="Los acabados en 7 se aplauden"
        dibujo={
          <Corro
            dice={{ 3: "aplaude", 2: "8", 1: "9" }}
            beben={[2]}
            sentido="izquierda"
            pie="Dani aplaude en el 7. Cris, a su izquierda, bebe y dice «8». El 9 es para Beto."
          />
        }
      >
        <p>
          En el 7, 17, 27 y 37 das una palmada. Bebe quien tengas{" "}
          <b>a tu izquierda</b> y la cuenta cambia de sentido: ahora va hacia la
          izquierda, empezando por esa persona.
        </p>
        <p className="g-ejemplo">
          Dura poco: del 7 al 10 vais hacia la izquierda y en el 10 alguien
          señala, así que volvéis a la derecha.
        </p>
      </Ronda>

      <Ronda
        n="4"
        titulo="Los acabados en 9, estatua"
        dibujo={
          <Corro
            dice={{ 1: "quieto", 0: "señala", 4: "11" }}
            beben={[3]}
            senala={[0, 3]}
            pie="Beto se congela en el 9. Ana tiene el 10 y señala a Dani. Entonces Beto ya puede moverse. El 11 lo dice Eva, a la derecha de Dani."
          />
        }
      >
        <p>
          En el 9, 19, 29 y 39 te quedas quieto y sin hablar. No puedes moverte
          hasta que la siguiente persona haga su turno.
        </p>
        <p>
          En el 9, 19 y 29 lo siguiente siempre es señalar. Y en el 39, el
          «¡Beben todos!» del 40.
        </p>
      </Ronda>

      <Ronda n="5" titulo="Los pares se beben">
        <p>
          En los números pares no dices nada: das un trago. Pero si ese par ya
          tenía norma, <b>manda la antigua</b>. En el 10, el 20 y el 30 se
          señala, y en el 40 se grita.
        </p>
        <p className="g-ejemplo">
          Ojo al 8, al 18, al 28 y al 38. Te cae el trago por el aplauso de
          antes y otro porque es par.
        </p>
      </Ronda>

      <h3>La quinta ronda, número a número</h3>
      <ol className="g-chuleta">
        {Array.from({ length: 40 }, (_, i) => {
          const [texto, tipo] = que(i + 1);
          return (
            <li key={i} className={tipo}>
              <b>{i + 1}</b> <span>{texto}</span>
            </li>
          );
        })}
      </ol>
      <p>Si completáis esta sin fallar, habéis ganado al 40.</p>
    </>
  );
}

function Camavinga() {
  return (
    <>
      <p className="g-entrada">
        Es primo del 40, pero aquí solo se cuenta hasta 20 y las normas no
        vienen escritas: se las inventa quien llega al final.
      </p>
      <h3>Cómo va</h3>
      <ol className="g-pasos">
        <li>
          En corro, contad del 1 al 20, una persona cada número. La primera
          vuelta va sin normas.
        </li>
        <li>
          Quien dice el 20 <b>elige un número y le pone una norma</b>. La que
          quiera.
        </li>
        <li>
          Volvéis al 1. Cuando salga ese número, se hace lo que diga su norma.
        </li>
        <li>
          Al llegar otra vez al 20, norma nueva para otro número. Las de antes
          siguen valiendo todas.
        </li>
      </ol>
      <h3>Qué se puede inventar</h3>
      <div className="g-ideas">
        <div>
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <Bocadillo x={60} y={36} w={112} h={42} fill={T.sol} />
            <text
              x="60"
              y="43"
              textAnchor="middle"
              fontSize="16"
              className="rotulo-texto"
            >
              ¡Camavinga!
            </text>
          </svg>
          <h4>Una palabra</h4>
          <p>En vez de «cuatro» se dice «¡Camavinga!».</p>
        </div>
        <div>
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <Jarra transform="translate(58 52) scale(.9)" />
          </svg>
          <h4>Que alguien beba</h4>
          <p>En el siete bebe quien esté sentado enfrente.</p>
        </div>
        <div>
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <Peon transform="translate(26 70) scale(.62)" color={T.azul} />
            <Peon
              transform="translate(96 70) scale(.62)"
              color={T.rosa}
              cara={3}
            />
            <Tinta w="5">
              <path d="M44 48H70M62 40L71 48L62 56" fill="none" />
            </Tinta>
          </svg>
          <h4>Señalar</h4>
          <p>En el doce señalas a alguien: bebe y la cuenta sigue por ahí.</p>
        </div>
        <div>
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <Peon
              transform="translate(60 74) scale(.72)"
              color={T.tomate}
              cara={3}
            />
            <Tinta w="5">
              <path d="M36 48L20 26M84 48L100 26" fill="none" />
            </Tinta>
          </svg>
          <h4>Un gesto</h4>
          <p>En el quince, manos arriba y nadie dice nada.</p>
        </div>
      </div>
      <h3>Una partida cualquiera</h3>
      <div className="g-vueltas">
        <div>
          <h4>Primera vuelta</h4>
          <p>
            Del 1 al 20 sin problema. El 20 lo dice Clara, que manda cambiar el
            4 por «¡Camavinga!».
          </p>
        </div>
        <div>
          <h4>Segunda</h4>
          <p className="g-cuenta">
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span className="norma">¡Camavinga!</span>
            <span>5</span>
            <span>6</span>
          </p>
          <p>Llega Marcos al 20: en el 6, dos palmadas en vez de hablar.</p>
        </div>
        <div>
          <h4>Tercera</h4>
          <p className="g-cuenta">
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span className="norma">¡Camavinga!</span>
            <span>5</span>
            <span className="norma">plas, plas</span>
          </p>
          <p>Y así hasta que no quede ni un número normal.</p>
        </div>
      </div>
      <h3>Para que no acabe en discusión</h3>
      <ul className="g-lista">
        <li>
          Al poner una norma, dejad claras dos cosas: si el número se dice o no,
          y quién sigue contando.
        </li>
        <li>
          Decidid antes qué pasa al fallar. Lo normal: un trago y vuelta al uno,
          con todas las normas puestas.
        </li>
        <li>
          Un número con norma ya está cogido. Si queréis poder cambiarla,
          habladlo antes.
        </li>
        <li>
          Fijad un final. Cinco normas seguidas sin fallar ya es para salir a
          hombros.
        </li>
      </ul>
    </>
  );
}

const palos = ["oros", "copas", "espadas", "bastos"];
function MesaCinquillo() {
  // Filas de arriba abajo. «x» marca los huecos que se pueden ocupar ahora.
  const mesa = [
    ["x", null, null, null],
    ["7", "x", null, null],
    ["6", "6", "x", null],
    ["5", "5", "5", "x"],
    ["4", "x", "x", null],
    ["x", null, null, null],
  ];
  return (
    <figure className="g-figura">
      <svg
        viewBox="0 0 340 352"
        role="img"
        aria-label="Oros: del 4 al 7. Copas: 5 y 6. Espadas: el 5. Bastos: nada. Los huecos marcados son las cartas que se pueden echar."
      >
        <rect
          x="4"
          y="4"
          width="332"
          height="344"
          rx="10"
          fill={T.verde}
          stroke={T.tinta}
          strokeWidth="4"
        />
        {mesa.map((fila, y) =>
          fila.map((c, x) => {
            const t = `translate(${52 + x * 79} ${38 + y * 55})`;
            if (!c) return null;
            if (c === "x") {
              const v = x === 3 ? "5" : ["S", "7", "6", "5", "4", "3"][y];
              return (
                <g key={x + "-" + y} transform={t}>
                  <rect
                    x="-29"
                    y="-23"
                    width="58"
                    height="46"
                    rx="6"
                    fill="none"
                    stroke={T.sol}
                    strokeWidth="3"
                    strokeDasharray="6 5"
                  />
                  <text
                    y="7"
                    textAnchor="middle"
                    fontSize="20"
                    fill={T.sol}
                    className="rotulo-texto"
                  >
                    {v}
                  </text>
                </g>
              );
            }
            return (
              <g key={x + "-" + y} transform={t}>
                <Carta w={60} h={50} />
                <text
                  x="-14"
                  y="7"
                  textAnchor="middle"
                  fontSize="20"
                  className="rotulo-texto"
                  fill={T.tinta}
                >
                  {c}
                </text>
                <Palo palo={palos[x]} transform="translate(12 0) scale(.72)" />
              </g>
            );
          }),
        )}
      </svg>
      <figcaption>
        Con esta mesa valen: la sota o el 3 de oros, el 7 o el 4 de copas, el 6
        o el 4 de espadas y el 5 de bastos.
      </figcaption>
    </figure>
  );
}

function Cinquillo() {
  return (
    <>
      <p className="g-entrada">
        Una baraja española de 40 cartas y entre todos vais montando cuatro
        escaleras, una por palo. Gana quien se quede sin cartas.
      </p>
      <h3>Preparar</h3>
      <ul className="g-lista">
        <li>De 3 a 6 personas. Se reparten todas las cartas.</li>
        <li>
          Si no salen justas, a alguien le toca una más. Id cambiando de
          repartidor y queda repartido también el marrón.
        </li>
        <li>
          El orden es 1, 2, 3, 4, 5, 6, 7, sota, caballo y rey. Aquí no hay
          ochos ni nueves: <b>después del 7 va la sota</b>.
        </li>
      </ul>
      <h3>Jugar</h3>
      <ol className="g-pasos">
        <li>
          Empieza quien tenga el <b>5 de oros</b>, y tiene que echarlo.
        </li>
        <li>
          Sigue quien esté a su derecha. En tu turno echas <b>una carta</b>: un
          5 de otro palo, o la que continúe una escalera por arriba o por abajo.
        </li>
        <li>
          <b>Si puedes echar, echas.</b> Aunque te venga fatal.
        </li>
        <li>Si no puedes, dices «paso» y le toca al siguiente.</li>
        <li>Quien suelte su última carta gana la mano.</li>
      </ol>
      <MesaCinquillo />
      <h3>Un turno de verdad</h3>
      <p className="g-ejemplo">
        Mesa como la del dibujo. Te quedan el 7 de copas, el 2 de espadas y el
        rey de copas. Solo entra el 7 de copas, así que lo echas aunque abra
        camino a la sota. El 2 de espadas espera a que salgan el 4 y el 3.
      </p>
      <h3>Dónde está la gracia</h3>
      <ul className="g-lista">
        <li>
          Si puedes elegir, echa la carta que abra camino a tus otras cartas y
          no a las de los demás.
        </li>
        <li>
          Guárdate los cincos y los cuatros mientras puedas echar otra cosa. Hay
          gente esperándolos.
        </li>
        <li>
          Ases y reyes salen los últimos. Con muchos, ve abriendo sus palos
          cuanto antes.
        </li>
      </ul>
      <h3>Puntos</h3>
      <p>
        Quien gana la mano se lleva 5 puntos, más 1 por cada carta que les quede
        a los demás. Ejemplo: Ana termina, a Beto le quedan 3 cartas y a Cris 2.
        Ana suma 5 + 3 + 2 = <b>10 puntos</b>. Jugad las manos que queráis y
        gana quien más tenga.
      </p>
      <aside>
        <h3>Qué variante es esta</h3>
        <p>
          La clásica: abre el 5 de oros y no se puede pasar teniendo carta. En
          algunas casas sí dejan pasar pagando una ficha, y en otras cuentan
          solo las manos ganadas. Aclaradlo antes de repartir.
        </p>
      </aside>
    </>
  );
}

function BazaTute() {
  const cartas = [
    ["Ana", "R", "copas", 170, 264, "sale"],
    ["Beto", "1", "copas", 272, 146, "monta"],
    ["Cris", "4", "oros", 170, 66, "falla y gana"],
    ["Dani", "7", "copas", 68, 146, "asiste"],
  ];
  return (
    <figure className="g-figura">
      <svg
        viewBox="0 0 340 330"
        role="img"
        aria-label="Baza con triunfo de oros: Ana sale con el rey de copas, Beto echa el as de copas, Cris el 4 de oros y Dani el 7 de copas."
      >
        <rect
          x="4"
          y="4"
          width="332"
          height="322"
          rx="10"
          fill={T.verde}
          stroke={T.tinta}
          strokeWidth="4"
        />
        {cartas.map(([quien, n, palo, x, y, hace]) => (
          <g key={quien} transform={`translate(${x} ${y})`}>
            {quien === "Cris" && (
              <rect
                x="-40"
                y="-51"
                width="80"
                height="102"
                rx="10"
                fill={T.sol}
              />
            )}
            <Carta w={62} h={84} n={n} palo={palo} />
            <text
              x={quien === "Ana" || quien === "Cris" ? 48 : 0}
              y={quien === "Ana" ? 12 : quien === "Cris" ? -4 : 62}
              textAnchor={
                quien === "Ana" || quien === "Cris" ? "start" : "middle"
              }
              fontSize="17"
              fill={T.papel}
              className="rotulo-texto"
            >
              {quien}
            </text>
            <text
              x={quien === "Ana" || quien === "Cris" ? 48 : 0}
              y={quien === "Ana" ? 32 : quien === "Cris" ? 16 : 81}
              textAnchor={
                quien === "Ana" || quien === "Cris" ? "start" : "middle"
              }
              fontSize="15"
              fill={T.sol}
              className="rotulo-texto"
            >
              {hace}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        Triunfo: oros. La baza vale 15: 11 del as y 4 del rey.
      </figcaption>
    </figure>
  );
}

function Tute() {
  return (
    <>
      <p className="g-entrada">
        Dos parejas, 40 cartas y un palo que manda sobre los demás. Gana la
        pareja que junte más tantos en sus bazas y con sus cantes.
      </p>
      <h3>Lo que vale cada carta</h3>
      <table className="g-valores">
        <caption>De la más fuerte a la más floja</caption>
        <tbody>
          <tr>
            {["As", "3", "Rey", "Caballo", "Sota", "7, 6, 5, 4, 2"].map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
          <tr>
            {[11, 10, 4, 3, 2, 0].map((c) => (
              <td key={c}>{c}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p>
        El 3 es la segunda carta más fuerte: gana al rey. Es donde más se
        equivoca la gente al empezar.
      </p>
      <h3>Preparar</h3>
      <ul className="g-lista">
        <li>Cada cual se sienta enfrente de su pareja.</li>
        <li>
          Se reparten 10 cartas a cada persona. La última, que es de quien
          reparte, se enseña: <b>su palo es el triunfo</b>. Luego va a su mano.
        </li>
        <li>
          Empieza quien esté a la derecha de quien reparte, y se juega siempre
          hacia la derecha.
        </li>
      </ul>
      <h3>Cada baza</h3>
      <p>
        Una persona sale con la carta que quiera y las demás echan una por
        orden. No vale cualquiera:
      </p>
      <ol className="g-pasos">
        <li>
          <b>Asistir.</b> Si tienes del palo de salida, tienes que echar de ese
          palo.
        </li>
        <li>
          <b>Montar.</b> Y si puedes superar la más alta de ese palo, la
          superas.
        </li>
        <li>
          <b>Fallar.</b> Si no tienes del palo de salida, echas triunfo.
        </li>
        <li>
          <b>Pisar.</b> Si ya ha fallado alguien antes, tu triunfo tiene que ser
          más alto. ¿No llegas? Echa la carta que quieras.
        </li>
      </ol>
      <p>
        Se lleva la baza el triunfo más alto. Si no hay triunfos, la carta más
        alta del palo de salida. Quien gana sale en la siguiente.
      </p>
      <BazaTute />
      <p className="g-ejemplo">
        Ana sale con el rey de copas. Beto tiene el as y el 4 de copas: puede
        montar, así que debe echar el as. A Cris no le quedan copas y falla con
        el 4 de oros. Dani tiene copas, asiste con el 7. Gana Cris, y los 15
        tantos son para su pareja con Ana.
      </p>
      <h3>Los cantes</h3>
      <div className="g-cantes">
        <svg viewBox="0 0 170 130" aria-hidden="true">
          <Carta
            w={74}
            h={104}
            n="R"
            palo="copas"
            transform="translate(52 66) rotate(-6)"
          />
          <g transform="translate(122 68) rotate(7)">
            <Carta w={74} h={104} n="C" />
            <Caballito color={T.sol} transform="translate(-4 2) scale(.46)" />
          </g>
        </svg>
        <div>
          <p>
            Si tienes en la mano el rey y el caballo de un mismo palo, puedes
            cantar justo después de que tu pareja o tú ganéis una baza.
          </p>
          <ul className="g-lista">
            <li>
              <b>Las cuarenta:</b> si son del triunfo, 40 tantos.
            </li>
            <li>
              <b>Las veinte:</b> si son de otro palo, 20 tantos.
            </li>
            <li>
              <b>Tute:</b> los cuatro reyes o los cuatro caballos. Se canta y la
              partida es vuestra, sin contar nada.
            </li>
          </ul>
        </div>
      </div>
      <p>
        Un cante por persona en cada baza. Si tienes las cuarenta y unas veinte,
        primero las cuarenta.
      </p>
      <h3>Contar</h3>
      <p>
        La última baza da 10 tantos más, las <b>diez de últimas</b>. Las cartas
        suman 120, así que en cada mano se reparten 130, más los cantes.
      </p>
      <p className="g-ejemplo">
        Ana y Cris hacen 58 en cartas, cantan las veinte y se llevan las diez de
        últimas: 58 + 20 + 10 = 88. Beto y Dani tienen los otros 62 y cantaron
        las cuarenta: 102. Ganan Beto y Dani. Los cantes dan la vuelta a
        partidas enteras.
      </p>
      <aside>
        <h3>Qué variante es esta</h3>
        <p>
          Tute por parejas, con toda la baraja repartida. Se monta y se falla
          siempre, también cuando la baza la va ganando tu pareja. Muchas mesas
          eso lo perdonan, y en otras se juega a llegar a 101 en vez de al mayor
          número de tantos. Acordadlo antes.
        </p>
      </aside>
    </>
  );
}

/* Viñetas de los juegos que viven en otra web. */
const Vineta = ({ children, pie }) => (
  <li>
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <Tinta w="5">
        <rect x="3" y="3" width="194" height="144" fill={T.papel} />
      </Tinta>
      {children}
    </svg>
    <p>{pie}</p>
  </li>
);
const Letra = ({ x = 100, y, children, size = 19 }) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontSize={size}
    className="rotulo-texto"
    fill={T.tinta}
  >
    {children}
  </text>
);
const coche = (
  <path d="M34 116Q34 96 56 94L74 74H124L144 94Q168 96 168 116ZM64 116a11 11 0 1 0 .1 0M136 116a11 11 0 1 0 .1 0M80 92L88 80H112L120 92Z" />
);

const enlaces = {
  pinturillo: {
    vinetas: [
      [
        "pel",
        <>
          <Tinta w="5" stroke={T.azul}>
            <circle cx="100" cy="86" r="36" fill="none" />
          </Tinta>
          <Letra y="30">¿Pelota?</Letra>
        </>,
        "Quien dibuja empieza por algo. El resto ya está escribiendo.",
      ],
      [
        "gat",
        <>
          <Tinta w="5" stroke={T.azul}>
            <circle cx="100" cy="98" r="32" fill="none" />
            <path
              d="M82 72Q70 30 84 32Q96 36 94 66M106 66Q104 36 116 32Q130 30 118 72"
              fill="none"
            />
          </Tinta>
          <Letra x="40" y="60" size="15">
            ¿Gato?
          </Letra>
          <Letra x="158" y="60" size="15">
            ¿Antena?
          </Letra>
        </>,
        "Dos orejas y media sala va por mal camino.",
      ],
      [
        "con",
        <>
          <Tinta w="5" stroke={T.azul}>
            <circle cx="70" cy="98" r="30" fill="none" />
            <path
              d="M54 74Q42 34 56 36Q68 40 66 68M76 68Q74 40 86 36Q98 34 88 74M66 104h8M70 104v8M60 94v1M80 94v1M50 106l-18-3M90 106l18-3"
              fill="none"
            />
          </Tinta>
          <g transform="translate(140 112) rotate(35)">
            <Tinta>
              <path d="M-10-26H10L0 24Z" fill={T.tomate} />
              <path
                d="M-6-28l-6-14M0-28v-16M6-28l6-14"
                fill="none"
                stroke={T.verde}
                strokeWidth="6"
              />
            </Tinta>
          </g>
          <Letra x="142" y="34">
            ¡Conejo!
          </Letra>
        </>,
        "Quien acierta antes se lleva más puntos.",
      ],
    ],
    pasos: [
      "Entrad en la web y elegid un apodo.",
      "Una persona crea una sala privada para que no se cuelen desconocidos, y pasa los datos al resto.",
      "Por turnos, a cada cual le toca una palabra secreta y la dibuja contra el reloj.",
      "Los demás escriben en el chat lo que creen que es. Puntúa acertar, y más si aciertas pronto.",
      "Cuando todos han dibujado, gana quien más puntos tenga.",
    ],
    trucos: [
      "Escribir letras en el dibujo es trampa. Si alguien lo hace, le toca traer algo de la nevera.",
      "Con ratón se dibuja peor que con el dedo, que es justo lo que queremos.",
      "Empieza por lo que hace única a la palabra. En un conejo, las orejas; el cuerpo da igual.",
    ],
  },
  gartic: {
    vinetas: [
      [
        "a",
        <>
          <Letra y="66">«Un pulpo</Letra>
          <Letra y="92">aparcando»</Letra>
        </>,
        "Ana escribe una frase.",
      ],
      [
        "b",
        <Tinta w="4" key="b">
          <g fill={T.sol}>{coche}</g>
          <path
            d="M72 64Q70 26 100 26T128 64L140 78M118 66l6 14M104 68v14M88 68l-4 14M78 64L62 80"
            fill={T.rosa}
          />
          <path d="M92 46v2M108 46v2M94 56q6 5 12 0" fill="none" />
        </Tinta>,
        "Beto la dibuja como puede.",
      ],
      [
        "c",
        <>
          <Letra y="58">«Una araña</Letra>
          <Letra y="84">coge un taxi»</Letra>
        </>,
        "Cris solo ve el dibujo y escribe lo que cree que es.",
      ],
      [
        "d",
        <Tinta w="4" key="d">
          <g fill={T.papel}>{coche}</g>
          <path
            d="M100 30Q74 2 60 44M100 30Q84 8 74 56M100 30Q126 2 140 44M100 30Q116 8 126 56"
            fill="none"
          />
          <circle cx="100" cy="44" r="22" fill={T.tinta} />
          <path d="M82 28H118L112 12H88Z" fill={T.tomate} />
          <path d="M93 42v1M107 42v1" stroke={T.papel} strokeWidth="7" />
        </Tinta>,
        "Dani dibuja eso. Ya no queda ni rastro del pulpo.",
      ],
    ],
    pasos: [
      "Una persona abre la web, crea la sala y copia el enlace de invitación.",
      "Los demás entran por ese enlace. Con cuatro ya funciona; con seis o más es otra cosa.",
      "Todo el mundo escribe una frase a la vez, y cada frase pasa a la persona siguiente.",
      "Toca dibujar la que te llegue, luego describir el dibujo que te llegue, y así hasta dar la vuelta.",
      "Al final se repasa cada historia, paso a paso. Para esto se juega.",
    ],
    trucos: [
      "Cuanto más concreta la frase, mejor. «Un perro» no tiene gracia; «un perro que odia los lunes», sí.",
      "Haced el repaso en voz alta, por videollamada o en la tele.",
      "No hay ganador. Es más bien un álbum de vergüenzas.",
    ],
  },
  kahoot: {
    vinetas: [
      [
        "tele",
        <Tinta w="4" key="t">
          <rect x="22" y="22" width="156" height="98" rx="6" fill={T.azul} />
          <rect x="34" y="34" width="132" height="28" fill={T.papel} />
          <path d="M34 72H96V88H34Z" fill={T.tomate} />
          <path d="M104 72H166V88H104Z" fill={T.sol} />
          <path d="M34 94H96V110H34Z" fill={T.rosa} />
          <path d="M104 94H166V110H104Z" fill={T.papel} />
          <path d="M70 136H130M100 120V136" fill="none" />
          <g transform="translate(100 47)">
            <text
              y="6"
              textAnchor="middle"
              fontSize="14"
              className="rotulo-texto"
              stroke="none"
              fill={T.tinta}
            >
              ¿Quién roncaba?
            </text>
          </g>
        </Tinta>,
        "La pregunta sale en la pantalla grande.",
      ],
      [
        "movil",
        <Tinta w="4" key="m">
          <rect x="62" y="14" width="76" height="124" rx="10" fill={T.tinta} />
          <path d="M70 26H98V74H70Z" fill={T.tomate} />
          <path d="M102 26H130V74H102Z" fill={T.sol} />
          <path d="M70 78H98V126H70Z" fill={T.rosa} />
          <path d="M102 78H130V126H102Z" fill={T.papel} />
        </Tinta>,
        "En el móvil tocas el color de tu respuesta.",
      ],
      [
        "podio",
        <g key="p">
          <Tinta w="4">
            <path d="M24 104H74V140H24Z" fill={T.rosa} />
            <path d="M74 82H126V140H74Z" fill={T.sol} />
            <path d="M126 116H176V140H126Z" fill={T.azul} />
          </Tinta>
          <Peon
            transform="translate(100 74) scale(.56)"
            color={T.tomate}
            cara={1}
          />
          <Peon
            transform="translate(49 96) scale(.5)"
            color={T.azul}
            cara={2}
          />
          <Peon
            transform="translate(151 108) scale(.5)"
            color={T.verde}
            cara={5}
          />
        </g>,
        "Acertar da puntos, y acertar rápido da más.",
      ],
    ],
    pasos: [
      "Quien organiza entra en kahoot.com con su cuenta y prepara las preguntas, o busca un kahoot ya hecho.",
      "Lo lanza en directo en una pantalla que vea todo el mundo: la tele, un portátil o la videollamada.",
      "En esa pantalla sale un PIN. Los demás entran en kahoot.it desde el móvil, lo escriben y ponen un apodo.",
      "Pregunta a pregunta, cada cual responde en su móvil antes de que se acabe el tiempo.",
      "Al final, podio y reproches.",
    ],
    trucos: [
      "Los mejores van sobre vosotros: «¿Quién perdió las llaves en Benidorm?».",
      "Con diez o doce preguntas va bien. A partir de veinte, la gente se va a por hielo.",
      "Antes de invitar a mucha gente, mira cuántos jugadores permite tu cuenta.",
    ],
  },
};

function Enlace({ id }) {
  const e = enlaces[id];
  return (
    <>
      <ul className={`g-vinetas g-vinetas-${e.vinetas.length}`}>
        {e.vinetas.map(([k, dibujo, pie]) => (
          <Vineta key={k} pie={pie}>
            {dibujo}
          </Vineta>
        ))}
      </ul>
      <h3>Montar la partida</h3>
      <ol className="g-pasos">
        {e.pasos.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
      <h3>Cosas que ayudan</h3>
      <ul className="g-lista">
        {e.trucos.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </>
  );
}

const nombres = { 10: "Sota", 11: "Caballo", 12: "Rey" };
function MesaEscalera() {
  // Cada palo, con lo que hay puesto y lo que entraría ahora por cada punta.
  const filas = [
    ["oros", [3, 4, 5, 6, 7], [2, 10]],
    ["copas", [4, 5, 6], [3, 7]],
    ["espadas", [5], [4, 6]],
    ["bastos", [], [5]],
  ];
  const orden = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  return (
    <figure className="g-corro">
      <svg
        viewBox="0 0 560 330"
        role="img"
        aria-label="Cuatro escaleras, una por palo"
      >
        <rect width="560" height="330" rx="16" fill={T.verde} />
        {filas.map(([palo, puestas, entran], f) =>
          orden.map((n, i) => {
            const esta = puestas.includes(n),
              cabe = entran.includes(n);
            if (!esta && !cabe) return null;
            return (
              <g key={palo + n} opacity={esta ? 1 : 0.45}>
                <Carta
                  palo={palo}
                  n={String(n)}
                  transform={`translate(${34 + i * 54.5} ${46 + f * 79}) scale(.62)`}
                />
              </g>
            );
          }),
        )}
      </svg>
      <figcaption>
        Las cartas apagadas son las que se pueden poner ahora. Detrás del 7 de
        oros va la sota: en esta baraja no hay ochos ni nueves.
      </figcaption>
    </figure>
  );
}
function Escalera() {
  return (
    <>
      <p className="g-entrada">
        Una escalera por palo, en el centro de la mesa. Gana quien se quede
        antes sin cartas.
      </p>
      <MesaEscalera />
      <h3>Preparar</h3>
      <ol className="g-pasos">
        <li>Baraja española de 40 cartas, de 2 a 6 personas.</li>
        <li>
          Se reparte entera. A alguien le puede tocar una carta más; mala
          suerte.
        </li>
        <li>
          Empieza quien tenga el <b>5 de oros</b>, y lo pone en el centro.
        </li>
      </ol>
      <h3>En tu turno</h3>
      <p>Pones una carta, solo una. Vale una de estas dos cosas:</p>
      <ul className="g-lista">
        <li>
          <b>Un cinco</b>, que abre la escalera de su palo.
        </li>
        <li>
          <b>La siguiente por arriba o por abajo</b> de una escalera abierta,
          del mismo palo y sin dejar huecos.
        </li>
      </ul>
      <p>
        El orden es as, 2, 3, 4, 5, 6, 7, {nombres[10].toLowerCase()},{" "}
        {nombres[11].toLowerCase()} y {nombres[12].toLowerCase()}. Si puedes
        poner, tienes que poner. Si no puedes, pasas.
      </p>
      <p className="g-ejemplo">
        En copas están el 4, el 5 y el 6. Entran el 3 y el 7. El 2 todavía no:
        falta el 3.
      </p>
      <h3>Con mala leche</h3>
      <p>
        Si tienes dos cartas que valen, elige la que menos abra camino a los
        demás. Ese 6 de espadas que solo tienes tú puede esperar.
      </p>
      <h3>Final</h3>
      <p>
        Quien pone su última carta gana la mano. Para una tarde entera, jugad
        cinco manos y apuntad las cartas que le quedan a cada cual. Gana quien
        menos sume.
      </p>
      <p>Para aprender, jugad la primera con las cartas boca arriba.</p>
    </>
  );
}

function VasoPalmera({ mal }) {
  // [giro, cuánto asoma, palo, número]
  const cartas = mal
    ? [
        [4, 0, "oros", "4"],
        [-3, 0, "copas", "6"],
      ]
    : [
        [168, 30, "oros", "4"],
        [12, 32, "copas", "6"],
        [84, 24, "espadas", "3"],
      ];
  return (
    <svg viewBox="0 0 260 210" role="img" aria-hidden="true">
      <rect width="260" height="210" rx="14" fill={T.sol} />
      <Tinta>
        <ellipse cx="130" cy="184" rx="112" ry="18" fill={T.verde} />
        <path d="M96 184L108 96H152L164 184Z" fill="#CDEBF7" />
      </Tinta>
      {cartas.map(([r, asoma, palo, n]) => (
        <Carta
          key={palo}
          palo={palo}
          n={n}
          transform={`translate(130 86) scale(1 .66) rotate(${r}) translate(${asoma} 0) rotate(90) scale(1.1)`}
        />
      ))}
      {mal && (
        <path
          d="M206 24l34 34M240 24l-34 34"
          stroke={T.tomate}
          strokeWidth="11"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
function Palmera() {
  return (
    <>
      <p className="g-entrada">
        Un vaso boca abajo, un corro de cartas y pulso de cirujano. Entre todos
        montáis una palmera de cartas encima del vaso. Quien la tire, pierde.
      </p>
      <h3>Montar la mesa</h3>
      <ol className="g-pasos">
        <li>Poned un vaso boca abajo en el centro.</li>
        <li>
          Repartid las cartas españolas boca abajo, en círculo, alrededor del
          vaso.
        </li>
      </ol>
      <h3>En tu turno</h3>
      <ol className="g-pasos">
        <li>Coges la carta del corro que quieras y la enseñas.</li>
        <li>La dejas sobre la base del vaso. Los reyes, boca arriba.</li>
        <li>
          Al menos <b>dos esquinas</b> de tu carta tienen que quedar al aire,
          sin apoyarse en otras cartas.
        </li>
        <li>Hacéis lo que diga la carta. Y sigue la siguiente persona.</li>
      </ol>
      <ul className="g-vinetas g-vinetas-2">
        <li>
          <VasoPalmera />
          <p>Bien. Cada carta asoma por su lado, como las hojas.</p>
        </li>
        <li>
          <VasoPalmera mal />
          <p>Mal. Si tapa a la otra y no asoma, no vale.</p>
        </li>
      </ul>
      <h3>Qué hace cada carta</h3>
      <div className="g-cartas">
        {[
          [
            "copas",
            "4",
            "Copas u oros",
            "Bebes tú tantos como marque. El 4, cuatro.",
          ],
          [
            "bastos",
            "6",
            "Bastos o espadas",
            "Mandas tantos como marque. Los repartes como quieras.",
          ],
          ["oros", "10", "Sota", "Inventas una norma para todos."],
          [
            "espadas",
            "11",
            "Caballo",
            "Haces una pregunta. Quien falle, bebe uno.",
          ],
          [
            "copas",
            "12",
            "Rey",
            "No pasa nada… salvo que sea el cuarto. Quien saque el cuarto rey, pierde.",
          ],
        ].map(([palo, n, titulo, texto]) => (
          <div key={titulo}>
            <svg viewBox="-34 -48 68 96" aria-hidden="true">
              <Carta palo={palo} n={n} />
            </svg>
            <p>
              <b>{titulo}.</b> {texto}
            </p>
          </div>
        ))}
      </div>
      <p className="g-ejemplo">
        Con el caballo hay otra versión: en vez de quien falla, beben todos.
        Decididlo antes de empezar.
      </p>
      <h3>Cómo se pierde</h3>
      <ul className="g-lista">
        <li>Tiras una carta de la palmera, la tuya u otra.</li>
        <li>Sacas el cuarto rey.</li>
      </ul>
      <p>
        Quien pierde llena el vaso y se lo bebe. De agua también cuenta, y
        cantar una canción entera, más.
      </p>
      <h3>Para ponerse de acuerdo antes</h3>
      <ul className="g-lista">
        <li>Cuánto vale un as: lo normal es uno.</li>
        <li>
          Hasta cuándo dura la norma de la sota: por ejemplo, hasta la siguiente
          sota.
        </li>
        <li>Si vale tirar una carta del corro. Aquí solo cuenta la palmera.</li>
      </ul>
    </>
  );
}

const pruebas = [
  [
    "Palabra clave",
    "Se anuncia una palabra. Los equipos dicen por turnos títulos de canciones que la lleven.",
    "El último que siga sin repetir.",
    ["amor", "noche", "corazón", "calle", "luna", "bailar"],
  ],
  [
    "Colores",
    "Igual, pero el título tiene que llevar un color.",
    "El último en pie.",
    ["rojo", "azul", "negro", "blanco", "verde", "cualquiera"],
  ],
  [
    "Tema musical",
    "Canciones de una película, una época o un tema.",
    "El último en pie. En las dudosas decide quien arbitra.",
    ["los 80", "verano", "Disney", "desamor", "anuncios", "bodas"],
  ],
  [
    "Sigue la canción",
    "Suena una canción, se corta y el equipo la continúa.",
    "Quien clave el trozo que habíais acordado.",
    null,
  ],
  [
    "Tarareo",
    "Una persona tararea 30 segundos, sin letra. Su equipo adivina el título.",
    "Quien lo adivine.",
    null,
  ],
  [
    "Karaoke",
    "Actuación corta de cada equipo.",
    "Hasta un punto por ir a la vez, otro por participar todos y otro por cumplir la consigna.",
    null,
  ],
];
function Furor() {
  return (
    <>
      <p className="g-entrada">
        Equipos, canciones y poca vergüenza. Hacen falta de 6 a 30 personas y
        alguien que presente y ponga paz.
      </p>
      <h3>Antes de empezar</h3>
      <ol className="g-pasos">
        <li>Haced de dos a cuatro equipos.</li>
        <li>Elegid a quien presenta: también arbitra y apunta los puntos.</li>
        <li>Preparad ocho rondas, mezclando las pruebas de abajo.</li>
        <li>
          Decid antes de cada prueba qué respuestas valen y cuánto tiempo hay.
        </li>
      </ol>
      {pruebas.map(([titulo, como, gana, ideas], i) => (
        <Ronda key={titulo} n={i + 1} titulo={titulo}>
          <p>{como}</p>
          <p>
            <b>Gana:</b> {gana}
          </p>
          {ideas && (
            <p className="g-ejemplo">Para arrancar: {ideas.join(", ")}.</p>
          )}
        </Ronda>
      ))}
      <h3>Para todas las pruebas</h3>
      <ul className="g-lista">
        <li>
          En las de títulos, diez segundos por respuesta. Pasado el tiempo,
          fallo.
        </li>
        <li>Lo que ya se ha dicho en esa ronda no se repite.</li>
        <li>Cada ronda ganada, un punto. Gana quien más tenga al acabar.</li>
        <li>Nadie está obligado a salir solo: se puede cantar en grupo.</li>
      </ul>
      <p>
        La música la ponéis vosotros. Las tres primeras pruebas se juegan solo
        de viva voz, así que valen para un autobús.
      </p>
    </>
  );
}

const guias = {
  escalera: Escalera,
  palmera: Palmera,
  furor: Furor,
  el40: El40,
  camavinga: Camavinga,
  cinquillo: Cinquillo,
  tute: Tute,
};
export default function LocalRules({ game }) {
  const Guia = guias[game];
  return (
    <article className="guide">
      {Guia ? <Guia /> : enlaces[game] ? <Enlace id={game} /> : null}
      {["el40", "camavinga", "palmera"].includes(game) && (
        <p className="g-aviso">
          Un sorbo puede ser de agua, un punto en contra o una flexión. Si
          bebéis, sin prisa y sin coger el coche.
        </p>
      )}
    </article>
  );
}
