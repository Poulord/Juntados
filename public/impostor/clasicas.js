// Each group provides a clue shared by several recognizable entries.
const group = (hint, words) => words.split('|').map(word => ({word, hint}));
const category = (id, name, icon, groups) => ({
  id, name, icon, entries:groups.flatMap(([hint, words]) => group(hint, words))
});

export const classicCategories = [
  category('animales','Animales','🐾',[
    ['Doméstico o de granja','Perro|Gato|Conejo|Hámster|Caballo|Burro|Vaca|Cerdo|Oveja|Cabra|Gallina|Pato|Pavo|Ganso'],
    ['Mamífero salvaje','León|Tigre|Leopardo|Guepardo|Jaguar|Elefante|Jirafa|Cebra|Rinoceronte|Hipopótamo|Gorila|Chimpancé|Orangután|Oso polar|Oso panda|Lobo|Zorro|Ciervo|Jabalí|Ardilla|Erizo|Topo|Murciélago|Canguro|Koala|Perezoso|Mapache|Nutria|Camello|Llama'],
    ['Vive en el agua','Tiburón|Delfín|Ballena|Orca|Foca|Morsa|Pulpo|Calamar|Medusa|Cangrejo|Estrella de mar|Caballito de mar|Pez payaso|Sardina|Atún|Pez espada'],
    ['Ave','Águila|Halcón|Búho|Lechuza|Loro|Cuervo|Paloma|Gaviota|Flamenco|Pingüino|Avestruz|Pavo real|Cisne|Colibrí|Pelícano|Cigüeña'],
    ['Reptil o anfibio','Cocodrilo|Iguana|Camaleón|Tortuga|Serpiente|Cobra|Lagartija|Rana|Sapo|Salamandra'],
    ['Animal pequeño','Mariposa|Abeja|Avispa|Hormiga|Mosquito|Mosca|Libélula|Saltamontes|Grillo|Mariquita|Escarabajo|Cucaracha|Araña|Escorpión|Caracol|Babosa|Lombriz']
  ]),
  category('comidas','Comidas','🍕',[
    ['Para compartir o picar','Pizza|Nachos|Croquetas|Tortilla de patatas|Patatas bravas|Calamares fritos|Aceitunas|Jamón serrano|Pan con tomate|Guacamole|Hummus|Empanada|Quesadilla|Rollitos de primavera|Palomitas'],
    ['Plato principal','Paella|Lasaña|Espaguetis a la boloñesa|Canelones|Macarrones con queso|Ramen|Sushi|Arroz frito|Cocido madrileño|Fabada|Gazpacho|Salmorejo|Lentejas|Curry de pollo|Pollo asado|Tacos|Burrito|Fajitas|Kebab|Hamburguesa|Perrito caliente|Sándwich mixto|Pescado con patatas fritas|Ensalada César|Pisto|Milanesa|Tortilla francesa|Albóndigas'],
    ['Algo dulce','Churros|Tarta de queso|Tarta de manzana|Tiramisú|Flan|Natillas|Arroz con leche|Helado|Brownie|Magdalena|Dónut|Crepe|Gofre|Croissant|Galletas de chocolate|Bizcocho|Turrón|Rosca de Reyes|Profiteroles|Gelatina'],
    ['Fruta o verdura','Manzana|Plátano|Pera|Naranja|Fresa|Sandía|Melón|Piña|Mango|Kiwi|Uva|Cereza|Melocotón|Coco|Mandarina|Tomate|Zanahoria|Patata|Aguacate|Calabaza|Pepino|Brócoli|Espinacas|Coliflor|Berenjena']
  ]),
  category('ciudades','Ciudades','🌍',[
    ['España','Madrid|Barcelona|Valencia|Sevilla|Málaga|Granada|Bilbao|San Sebastián|Zaragoza|Toledo|Córdoba|Alicante|Salamanca|Santander|Vigo|Santiago de Compostela|Pamplona|Murcia|Cádiz|Palma de Mallorca|Las Palmas de Gran Canaria|Valladolid|Segovia|Marbella'],
    ['Europa','París|Londres|Roma|Berlín|Lisboa|Oporto|Ámsterdam|Bruselas|Viena|Praga|Budapest|Atenas|Dublín|Edimburgo|Estocolmo|Oslo|Copenhague|Helsinki|Varsovia|Venecia|Florencia|Milán|Nápoles|Múnich|Ginebra|Zúrich|Moscú'],
    ['América','Nueva York|Los Ángeles|Las Vegas|Miami|Chicago|San Francisco|Washington D. C.|Boston|Seattle|Orlando|Toronto|Vancouver|Ciudad de México|Guadalajara|Cancún|La Habana|Buenos Aires|Río de Janeiro|São Paulo|Lima|Santiago de Chile|Bogotá|Medellín|Cartagena de Indias|Caracas|Quito|Montevideo'],
    ['Asia, África u Oceanía','Tokio|Kioto|Osaka|Pekín|Shanghái|Hong Kong|Seúl|Bangkok|Singapur|Manila|Dubái|Abu Dabi|Doha|Nueva Delhi|Bombay|Estambul|Jerusalén|El Cairo|Marrakech|Casablanca|Ciudad del Cabo|Sídney|Melbourne|Auckland']
  ]),
  category('chiles','Chiles y guindillas','🌶️',[
    ['Popular en la cocina mexicana','Jalapeño|Serrano|Poblano|Habanero|Chile de árbol|Chipotle|Chile ancho|Guajillo|Pasilla|Chile piquín'],
    ['Conocido por su picor','Cayena|Tabasco|Ojo de pájaro|Carolina Reaper|Ají limo|Rocoto|Piri piri|Guindilla'],
    ['Se cocina, se rellena o se usa en salsas','Ají amarillo|Pimiento de Padrón|Piparra|Ñora|Pimiento choricero|Peperoncino']
  ]),
  category('nombres','Nombres de pila','👤',[
    ['Nombre habitual en español','Pablo|Jorge|David|Alejandro|Daniel|Hugo|Álvaro|Adrián|Mario|Marcos|Diego|Martín|Lucas|Mateo|Leo|Álex|Víctor|Rubén|Sergio|Javier|Joaquín|Miguel|Ángel|Gabriel|Rafael|Antonio|Manuel|José|Juan|Pedro|Carlos|Luis|Andrés|Francisco|Fernando|Raúl|Alberto|Eduardo|Óscar|Roberto|Ricardo|Enrique|Julián|Nicolás|Samuel|Guillermo|Rodrigo|Héctor|Iván|Bruno'],
    ['Nombre habitual en español','María|Lucía|Sofía|Martina|Paula|Julia|Valeria|Alba|Sara|Laura|Marta|Ana|Carmen|Elena|Eva|Claudia|Andrea|Alicia|Carla|Nuria|Cristina|Isabel|Teresa|Rosa|Patricia|Natalia|Irene|Beatriz|Lola|Dolores|Pilar|Inés|Silvia|Raquel|Sandra|Lorena|Mónica|Aitana|Noa|Vega|Violeta|Luna|Daniela|Emma|Olivia|Adriana|Victoria|Gabriela|Elisa|Marina']
  ]),
  category('peliculas','Películas','🎬',[
    ['Animación','El rey león|Toy Story|Shrek|Buscando a Nemo|Monstruos, S. A.|Frozen|Coco|Encanto|Up|Ratatouille|WALL·E|Cars|Kung Fu Panda|Madagascar|Ice Age|Los increíbles|Gru, mi villano favorito|Minions|Del revés|Cómo entrenar a tu dragón|Aladdín|La sirenita|La bella y la bestia|Mulán|Hércules|Tarzán|Blancanieves|La Cenicienta|Pinocho|Dumbo|Lilo y Stitch|El viaje de Chihiro'],
    ['Aventura, acción o fantasía','Jurassic Park|Regreso al futuro|Matrix|Avatar|Titanic|Gladiator|Rocky|Terminator 2|El mundo perdido: Jurassic Park|Solo en casa|Jumanji|Indiana Jones y la última cruzada|Harry Potter y la piedra filosofal|El señor de los anillos: La comunidad del anillo|Piratas del Caribe: La maldición de la Perla Negra|Star Wars: Una nueva esperanza|E.T., el extraterrestre|Spider-Man|El caballero oscuro|Los Vengadores|Iron Man|Black Panther|Misión imposible|Top Gun|Men in Black|Los cazafantasmas|King Kong|Godzilla|La momia|Karate Kid|El planeta de los simios|Dune'],
    ['Comedia, drama o suspense','Forrest Gump|El padrino|El sexto sentido|Psicosis|Tiburón|El silencio de los corderos|La vida es bella|La lista de Schindler|Pretty Woman|Grease|Dirty Dancing|Mamma Mia!|La La Land|El diario de Bridget Jones|El diablo viste de Prada|Notting Hill|Barbie|Oppenheimer|El show de Truman|Náufrago|Intocable|Billy Elliot|Los otros|Ocho apellidos vascos|Volver|Todo sobre mi madre|Superbad|Resacón en Las Vegas']
  ]),
  category('marcas','Marcas','🏷️',[
    ['Tecnología o plataformas','Apple|Samsung|Sony|Microsoft|Google|YouTube|Netflix|Spotify|Amazon|Instagram|TikTok|WhatsApp|Facebook|Twitch|Nintendo|PlayStation|Xbox|Xiaomi|Huawei|LG|HP|Lenovo|Dell|Logitech|Philips'],
    ['Ropa, deporte o accesorios','Nike|Adidas|Puma|Reebok|New Balance|Converse|Vans|Asics|Under Armour|Decathlon|Zara|Mango|H&M|Primark|Bershka|Pull&Bear|Stradivarius|Uniqlo|Levi’s|Lacoste|Ray-Ban|Gucci|Prada|Chanel|Louis Vuitton|Rolex'],
    ['Comida, bebida o restauración','Coca-Cola|Pepsi|Fanta|Sprite|Red Bull|Monster|Nestea|Nesquik|ColaCao|Nespresso|Starbucks|McDonald’s|Burger King|KFC|Subway|Pizza Hut|Domino’s|Telepizza|Dunkin’|Oreo|Nutella|Kinder|KitKat|Pringles|Lay’s|Danone|Haribo|Chupa Chups|Toblerone|Milka|Valor'],
    ['Motor, comercio o juguetes','Toyota|Volkswagen|Mercedes-Benz|BMW|Audi|Renault|Peugeot|Citroën|SEAT|Ford|Fiat|Tesla|Ferrari|Lamborghini|Porsche|Hyundai|Kia|Honda|Nissan|Volvo|Jeep|Yamaha|IKEA|Leroy Merlin|Carrefour|Lidl|Aldi|Mercadona|El Corte Inglés|LEGO|Playmobil|Barbie|Hot Wheels|Fisher-Price']
  ]),
  category('autores','Autores','📚',[
    ['Literatura en español','Miguel de Cervantes|Federico García Lorca|Lope de Vega|Gustavo Adolfo Bécquer|Benito Pérez Galdós|Miguel de Unamuno|Antonio Machado|Rosalía de Castro|Juan Ramón Jiménez|Camilo José Cela|Miguel Delibes|Gloria Fuertes|Almudena Grandes|Arturo Pérez-Reverte|Carlos Ruiz Zafón|Gabriel García Márquez|Pablo Neruda|Jorge Luis Borges|Julio Cortázar|Isabel Allende|Mario Vargas Llosa'],
    ['Clásicos internacionales','William Shakespeare|Jane Austen|Charles Dickens|Mark Twain|Oscar Wilde|Edgar Allan Poe|H. G. Wells|Julio Verne|Alejandro Dumas|Victor Hugo|Mary Shelley|Bram Stoker|Fiódor Dostoyevski|León Tolstói|Franz Kafka|George Orwell|Ernest Hemingway|Antoine de Saint-Exupéry|Homero|Dante Alighieri|Hans Christian Andersen|Hermanos Grimm|Lewis Carroll|Virginia Woolf|Agatha Christie|Arthur Conan Doyle'],
    ['Fantasía, literatura juvenil o superventas','J. K. Rowling|J. R. R. Tolkien|C. S. Lewis|Roald Dahl|Stephen King|Dan Brown|Suzanne Collins|Rick Riordan|Stephenie Meyer|John Green|Nicholas Sparks|R. L. Stine|Laura Gallego|Elísabet Benavent|Blue Jeans|Freida McFadden'],
    ['Cómic o manga','Francisco Ibáñez|Quino|Hergé|René Goscinny|Albert Uderzo|Stan Lee|Akira Toriyama|Eiichiro Oda']
  ]),
  category('dibujos','Dibujos animados','📺',[
    ['Series clásicas','Tom y Jerry|Looney Tunes|Los Picapiedra|Los Supersónicos|Scooby-Doo|Popeye|La Pantera Rosa|Heidi|Marco|La abeja Maya|David el Gnomo|Érase una vez… el cuerpo humano|La vuelta al mundo de Willy Fog|Dartacán|Inspector Gadget|Los Pitufos|Las Tortugas Ninja|Garfield|Patoaventuras|Chip y Chop|Las Supernenas|Ed, Edd y Eddy|Johnny Bravo|Coraje, el perro cobarde|El laboratorio de Dexter'],
    ['Infantil o familiar','Bob Esponja|Dora la Exploradora|Peppa Pig|Bluey|La Patrulla Canina|Pocoyó|Caillou|Rugrats|Los padrinos mágicos|Jimmy Neutrón|Phineas y Ferb|Kim Possible|Gravity Falls|Hora de aventuras|El asombroso mundo de Gumball|Historias corrientes|Steven Universe|Ben 10|Totally Spies!|Winx Club|Miraculous: Las aventuras de Ladybug|Las tres mellizas|Vaca y Pollo|Recreo|Las aventuras de Jackie Chan|Avatar: La leyenda de Aang'],
    ['Anime','Dragon Ball|Pokémon|Digimon|Doraemon|Shin Chan|Naruto|One Piece|Sailor Moon|Los Caballeros del Zodiaco|Oliver y Benji|Yu-Gi-Oh!|Inazuma Eleven|Beyblade|Detective Conan|Ranma ½|Inuyasha'],
    ['Comedia animada','Los Simpson|Futurama|Padre de familia|South Park|Rick y Morty|BoJack Horseman|Bob’s Burgers']
  ])
];
