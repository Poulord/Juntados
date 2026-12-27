// Tarjetas de Verdad o reto. Solo servidor.
// Marca al final: c = contacto físico, x = ex y ligues, m = móvil y redes. Son los temas que se pueden vetar.
const lista = (t) =>
  t
    .trim()
    .split("\n")
    .map((l) => {
      const [, texto, marcas = ""] = l.match(/^(.*?)(?: \[([cxm]+)\])?$/);
      return { texto, marcas: [...marcas] };
    });
export const TARJETAS = {
  suave: {
    verdad: lista(`
¿Cuál es tu animal favorito y por qué?
¿Qué comida te comerías todos los días?
¿Qué superpoder elegirías para ir al cole o al trabajo?
¿Cuál es el sitio más bonito en el que has estado?
¿Qué te hace reír siempre?
Si fueras un color, ¿cuál serías?
¿Qué querías ser de mayor con cinco años?
¿Cuál es tu dibujo animado favorito?
¿A qué huele tu casa los domingos?
¿Qué juguete no has olvidado nunca?
¿Qué te da un miedo tonto?
Si pudieras hablar con un animal, ¿qué le preguntarías?
¿Cuál es tu olor favorito?
¿Qué canción te sabes entera?
¿Qué harías con un día sin normas?
¿Cuál es el mejor regalo que has hecho?
¿Prefieres volar o respirar bajo el agua?
¿Qué nombre le pondrías a un dragón?
`),
    reto: lista(`
Representa un animal hasta que alguien lo adivine.
Di cinco cosas rojas en diez segundos.
Camina como un pingüino hasta la puerta y vuelve.
Haz la risa más rara que te salga.
Quédate como una estatua hasta tu próximo turno. Vale respirar.
Imita el ruido de una moto arrancando.
Dibuja en el aire una casa y que la adivinen.
Di tu nombre al revés.
Salta a la pata coja contando hasta diez.
Presenta el tiempo como en la tele: hoy llueven caramelos.
Pon cara de haber chupado un limón.
Inventa un saludo secreto con quien tengas al lado. [c]
Habla cantando hasta tu próximo turno.
Haz de robot que se queda sin batería.
Di un trabalenguas tres veces seguidas.
Cuenta una historia de tres frases con un pulpo y un paraguas.
Busca algo azul y tráelo antes de que cuenten hasta diez.
Haz el aplauso más silencioso del mundo.
`),
  },
  normal: {
    verdad: lista(`
¿Qué habilidad te gustaría aprender este año?
¿Cuál es la mentira más tonta que has contado?
¿Qué plan cancelarías siempre si pudieras?
¿Cuál es tu manía más rara?
¿Qué película finges que has visto?
¿Cuándo fue la última vez que lloraste de risa?
¿Qué es lo más caro que has roto?
¿A quién de aquí llamarías a las cuatro de la mañana con un problema?
¿Qué compra te da vergüenza reconocer?
¿Cuál es el peor regalo que te han hecho?
¿Qué tres cosas te llevarías de casa si hubiera un incendio?
¿Qué costumbre de tu familia creías que era normal y no lo era?
¿En qué eres mejor que todos los de esta mesa?
¿Cuál ha sido tu peor corte de pelo?
¿Qué consejo te dieron y no seguiste, y ojalá?
¿De qué has cambiado de opinión hace poco?
¿Cuál fue la última búsqueda que hiciste en internet? [m]
¿Qué aplicación borrarías si tuvieras fuerza de voluntad? [m]
`),
    reto: lista(`
Imita a alguien de la mesa hasta que adivinen quién es.
Cuenta un chiste malo y defiéndelo como si fuera bueno.
Habla con acento de otro sitio hasta tu próximo turno.
Vende el objeto que tengas más cerca en treinta segundos.
Haz tres cumplidos sinceros a tres personas distintas.
Canta el estribillo de la primera canción que te venga a la cabeza.
Enseña la quinta foto de tu galería, si te parece bien. [m]
Aguanta un minuto sin sonreír mientras los demás lo intentan.
Haz diez sentadillas narrándolas como un partido.
Explica tu trabajo o tus estudios como si fueras un pirata.
Construye la torre más alta que puedas con lo que hay en la mesa.
Recita la lista de la compra como un poema triste.
Pon el tono de llamada más ridículo que tengas durante una ronda. [m]
Dibuja a quien tengas enfrente sin mirar el papel.
Haz de guía turístico de esta habitación.
Di el abecedario al revés hasta donde llegues.
Inventa un anuncio de colonia para el calcetín que llevas puesto.
Intercambia el sitio con quien tengas más lejos.
`),
  },
  fiesta: {
    verdad: lista(`
¿Cuál es la peor excusa que has puesto para irte de una fiesta?
¿Quién de aquí acabaría en un calabozo por una tontería?
¿Qué es lo más ridículo que has hecho por llamar la atención?
¿Cuál es tu baile prohibido?
¿Qué canción negarías en público pero te sabes entera?
¿Quién de la mesa miente peor?
¿Cuál es el mote que esperas que nadie recuerde?
¿Qué es lo más raro que has comido a las cinco de la mañana?
¿En qué momento de tu vida pensaste «de esta no salgo»?
¿Qué mensaje has mandado a la persona equivocada? [m]
¿Qué harías si te tocara la lotería y no quisieras que lo supiéramos?
¿Quién de aquí organizaría la peor boda?
¿De qué te has reído cuando no debías?
¿Cuál es la peor foto tuya que existe y quién la tiene? [m]
¿Qué has hecho por no reconocer que no lo sabías?
¿Qué anécdota tuya cuentan siempre los demás?
¿A quién has fingido no ver por la calle?
Si hubiera un documental sobre ti, ¿cómo se titularía?
`),
    reto: lista(`
Presenta un objeto cotidiano como si fuera un invento revolucionario durante veinte segundos.
Haz tu entrada triunfal: sal y vuelve a entrar como una estrella.
Baila sin música durante treinta segundos.
Haz de comentarista deportivo de lo que pasa en la mesa.
Brinda por alguien de aquí con un discurso de boda.
Camina por una pasarela imaginaria con la prenda más fea que encuentres.
Haz de estatua de museo mientras otro te explica a las visitas.
Imita a tu madre o a tu padre cogiendo el teléfono.
Rapea sobre la última cosa que has comido.
Habla de ti en tercera persona hasta tu próximo turno.
Interpreta la muerte más larga de la historia del cine.
Elige pareja y representad una discusión de telenovela sobre un yogur.
Di todo gritando en susurros hasta tu próximo turno.
Haz una coreografía de tres pasos y que la mesa la repita.
Pídele perdón a una silla, con sentimiento.
Haz una foto de grupo en la que nadie salga normal. [m]
Deja que la mesa te ponga un nombre artístico y úsalo toda la partida.
Choca las manos con todos en menos de diez segundos. [c]
`),
  },
  picante: {
    verdad: lista(`
¿Qué es lo primero en lo que te fijas cuando alguien te gusta?
¿Cómo fue tu peor primera cita? [x]
¿Cuál es la frase para ligar más vergonzosa que has usado?
¿Con qué personaje de ficción tendrías una cita?
¿Has tonteado alguna vez por puro aburrimiento?
¿Qué detalle te conquista sin remedio?
¿Y cuál te quita las ganas al momento?
¿Cómo fue tu primer beso? [x]
¿Te has inventado un plan para coincidir con alguien?
¿Cuánto has llegado a mirar hacia atrás en el perfil de alguien? [m]
¿Qué prefieres: que te miren o que te escriban?
¿Has vuelto alguna vez con alguien jurando que no? [x]
¿Cuál sería tu cita perfecta con veinte euros?
¿Qué cualidad de tu última historia echas de menos? [x]
¿Alguna vez te ha gustado alguien que no debía? Sin nombres.
¿Qué canción pondrías para crear ambiente?
¿Qué es lo más atrevido que has hecho por amor?
¿Eres más de dar el primer paso o de esperarlo?
`),
    reto: lista(`
Dile un piropo original a quien quieras de la mesa.
Mantén la mirada con quien tengas enfrente durante veinte segundos.
Lee en voz alta el último emoticono que mandaste, con tono seductor. [m]
Pide la cuenta como si estuvieras ligando con el camarero.
Baila una lenta con una persona que quiera. [c]
Improvisa tu perfil para una aplicación de citas en tres frases.
Susurra algo al oído de alguien que acepte. Que ponga cara de sorpresa. [c]
Haz tu mejor mirada de telenovela a cámara lenta.
Di «pásame la sal» de la forma más sugerente posible.
Dedica una canción a alguien de la mesa. Cántale un verso inventado.
Deja que la mesa elija tu frase para ligar y úsala con una planta.
Coge de la mano a quien tengas al lado hasta tu próximo turno, si quiere. [c]
Declárate a un cojín como si fuera la última noche de verano.
Describe a alguien de la mesa como si fuera un vino caro.
Escribe una carta de amor de dos líneas y léela en voz alta.
Da un masaje de manos de un minuto a quien lo acepte. [c]
Cuenta tu mejor técnica para acercarte a alguien en una fiesta.
Guiña un ojo a cada persona de la mesa sin reírte.
`),
  },
  hot: {
    verdad: lista(`
¿Qué es lo que más te gusta de cómo te mira tu pareja o quien te gusta?
¿Qué fantasía contarías solo a medias?
¿Luz apagada, tenue o encendida?
¿Qué gesto te acelera el pulso?
¿Qué te gustaría que te propusieran más a menudo?
¿Cuál es tu zona más sensible a un beso? [c]
¿Mañana, siesta o madrugada?
¿Qué prenda le queda mejor a la persona que te gusta?
¿Has mandado alguna vez un mensaje subido de tono a quien no era? [m]
¿Qué sitio poco habitual te da morbo?
¿Prefieres llevar las riendas o que te sorprendan?
¿Qué olor asocias con alguien que te gustó mucho? [x]
¿Qué límite tienes claro y te gusta que respeten?
¿Qué canción pondrías con la puerta cerrada?
¿Qué te apetece probar y todavía no has dicho?
¿Qué te desconcentra por completo en mitad de una cena?
¿Cuál ha sido tu noche más memorable? Hasta donde quieras contar. [x]
¿Qué palabra al oído funciona siempre contigo?
`),
    reto: lista(`
Describe un beso perfecto en tres frases.
Dile al oído a tu pareja, o a quien acepte, algo que te guste de su cuerpo. [c]
Da un beso en el cuello a quien quiera recibirlo. [c]
Baila pegado a alguien que acepte durante media canción. [c]
Di tres cosas que te atraen de alguien de la mesa.
Quítate un accesorio como si fuera una escena de película.
Da un masaje en los hombros de un minuto a quien lo acepte. [c]
Lee la etiqueta de una botella con tu voz más sugerente.
Acércate a un palmo de alguien que acepte y aguantad diez segundos sin tocaros.
Manda a tu pareja un mensaje que le saque los colores, si tienes y quieres. [m]
Propón un plan para dos sin decir para qué es.
Da un beso donde elija quien lo reciba. Puede elegir la mano. [c]
Cuenta una escena de película que te subiera la temperatura.
Recorre con un dedo el brazo de quien acepte, muy despacio. [c]
Haz una pregunta atrevida a quien quieras. Puede no contestar.
Escribe tres deseos en un papel y dáselo a quien tú quieras.
Elegid pareja y miraos veinte segundos. Quien se ría, dice un piropo.
Pon nombre a tu perfume si lo vendieran solo de noche.
`),
  },
};
