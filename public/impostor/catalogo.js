import { classicCategories } from './clasicas.js';

const terms = (value) => value.split('|');
const mix = (items, variants, join) =>
  items.flatMap(item => variants.map(variant => join(item, variant)));

const roles = terms('Detective|Espía|Periodista|Fotógrafo|Explorador|Guardia|Guía turístico|Cartero|Repartidor|Pintor|Músico|Ilusionista|Electricista|Fontanero|Carpintero|Limpiador|Arquitecto|Científico|Inspector|Técnico de sonido|Enfermero|Vigilante|Traductor|Entrenador|Ingeniero|Cómico|Actor|Bailarín|Veterinario|Piloto|Mecánico|Comerciante|Cocinero|Camarero|Abogado|Estudiante|Profesor|Recepcionista|Ciclista|Corredor|Locutor|Bombero|Policía|Astrónomo|Anticuario|Historiador');
const venues = terms('en un museo|en una estación|en un mercado|en un castillo|en un aeropuerto|en un cine|en un teatro|en una biblioteca|en un estadio|en un parque|en un barco|en un hotel|en un camping|en un circo|en un colegio|en un puerto|en un hospital|en una feria|en una fábrica|en un palacio|en una universidad|en un zoológico|en un monasterio');
const objects = terms('Guitarra|Batería|Flauta|Piano|Trompeta|Violín|Micrófono|Auriculares|Cámara|Reloj|Móvil|Ordenador|Radio|Linterna|Altavoz|Teclado|Patinete|Bicicleta|Mochila|Maleta|Guantes|Bufanda|Sombrero|Casco|Gafas|Botas|Chaqueta|Chaleco|Cinturón|Paraguas|Botella|Cuaderno|Lápiz|Pincel|Brocha|Martillo|Tijeras|Regla|Taladro|Sierra|Cubo|Esponja|Peine|Espejo|Cepillo|Vaso|Plato|Cuchara|Taza|Jarrón|Manta|Cojín|Silla|Mesa|Estantería|Sofá|Alfombra|Cortina|Lámpara|Maceta|Toalla|Bandeja|Cesta|Monedero|Cartera|Abrigo|Pañuelo|Ventilador|Tostadora|Batidora|Nevera|Horno|Termómetro|Impresora|Calculadora|Sacapuntas|Grapadora|Sacacorchos|Regadera|Pala|Rastrillo|Patines|Raqueta|Pelota|Patucos|Corbata|Delantal|Sartén|Olla|Cafetera|Colador|Percha|Felpudo|Persiana');
const colors = terms('rojo|azul|verde|amarillo|blanco|negro|gris|morado|rosa|naranja|turquesa|beis');

export const categories = [
  ...classicCategories,
  { id:'personajes', name:'Personajes y escenarios', icon:'🎭', entries:mix(roles, venues,
    (role, venue) => ({ word:role+' '+venue, hint:venue.slice(3) })) },
  { id:'objetos', name:'Objetos y colores', icon:'🎒', entries:mix(objects, colors,
    (item, color) => ({ word:item+' (color '+color+')', hint:'Color '+color })) }
];
