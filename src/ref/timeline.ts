// Guion visual, frase a frase. Cada frase del guion (data/sentences.json,
// cronometrada sobre la voz real) tiene su lista de planos; el tiempo de la
// frase se reparte entre ellos. Así lo que se ve es lo que se está diciendo
// y ningún plano dura más de ~5,5 s (la competencia corta cada 2-6 s).
import type { ShipSpec } from "./ocean";

export type Spec = { k: string; [key: string]: any };

const LUS: ShipSpec = { kind: "liner", funnels: 4, funnelColor: "#c8532a", flag: "#c8302a" };
const BRIT: ShipSpec = { kind: "liner", funnels: 4, funnelColor: "#d9a441" };
const HOSP: ShipSpec = { kind: "hospital", funnels: 4, funnelColor: "#d9a441" };
const THIS: ShipSpec = { kind: "cargo", funnelColor: "#2b2f36", flag: "#c8302a" };
const JOOLA: ShipSpec = { kind: "ferry", funnelColor: "#2f8a4a", funnelTop: "#e7c25a" };
const GOYA: ShipSpec = { kind: "cargo", hull: "#5a6470", funnelColor: "#3a3f46" };
const PAZ: ShipSpec = { kind: "ferry", funnelColor: "#2f6dd9" };
const VECTOR: ShipSpec = { kind: "cargo", hull: "#6b2a24", funnelColor: "#2b2f36" };
const WAR: ShipSpec = { kind: "warship", flag: "#2f6dd9" };
const UTAH: ShipSpec = { kind: "warship" };
const LEE: ShipSpec = { kind: "liner", funnels: 1, funnelColor: "#2b2f36" };
const TIT: ShipSpec = { kind: "liner", funnels: 4, funnelColor: "#d9a441", flag: "#c8302a" };
const DORIA: ShipSpec = { kind: "liner", funnels: 1, hull: "#22262d", funnelColor: "#f4ecd8", funnelTop: "#c8302a" };
const STOCK: ShipSpec = { kind: "liner", funnels: 1, hull: "#eeeae0", funnelColor: "#e7c25a" };
const KIEL: ShipSpec = { kind: "cargo", hull: "#3a3f46", funnelColor: "#c8302a" };
const RESEARCH: ShipSpec = { kind: "research" };

const FR = ["#2f4f9e", "#f4ecd8", "#c8302a"];
const US = ["#2f4f9e", "#c8302a", "#f4ecd8"];
const UK = ["#2f4f9e", "#f4ecd8", "#c8302a", "#2f4f9e"];
const CA = ["#c8302a", "#f4ecd8", "#c8302a"];
const DE = ["#1b1d22", "#c8302a", "#e7c25a"];
const PH = ["#2f4f9e", "#c8302a"];

// [segmento][frase] -> planos
export const TIMELINE: Spec[][][] = [
  // 0 · GANCHO (USS Utah sin nombre)
  [
    [
      { k: "hullUp", mood: "day", boat: false, o: { text: "PEARL HARBOR" } },
      { k: "number", value: "+80 AÑOS", label: "y su casco sigue fuera del agua", mood: "dusk" },
    ],
    [{ k: "hullUp", mood: "dusk", boat: true, hand: true, o: { text: "PODRÍAS TOCARLO", textTop: 110 } }],
    [{ k: "hullUp", mood: "day", boat: true, sign: "PROHIBIDO" }],
    [{ k: "question", mood: "night", o: { text: "GUARDA ESTA IMAGEN", textTop: 90 } }],
  ],
  // 1 · EL JUEGO
  [
    [{ k: "doc", title: "Permiso", lines: ["Inmersión en pecio", "Firma y sello"], stamp: "NIVEL 1", stampColor: "#2f8a4a" }],
    [{ k: "wreath", mood: "dusk", o: { text: "UNA TUMBA", pill: "NIVEL 2", pillColor: "dark" } }],
    [{ k: "person", look: "navy", name: "Centinela", role: "Vigilando turno tras turno", place: "deck", mood: "night", o: { pill: "NIVEL 3" } }],
    [{ k: "wreck", kind: "sub", deep: 0.85, o: { text: "NADIE SABE DÓNDE ESTÁ", pill: "NIVEL 4", pillColor: "dark" } }],
    [{ k: "doc", title: "Tratado", lines: ["Varios países", "a la vez"], stamp: "NIVEL 5", stampColor: "#2f6dd9", flags: [US, UK, FR] }],
    [{ k: "blast", o: { pill: "NIVEL 6 · PELIGRO", pillColor: "red" } }],
    [{ k: "wreck", kind: "liner", divers: 2, o: { text: "LAS NORMAS", sub: "NO ESTÁN PARA FASTIDIARTE EL BUCEO" } }],
    [
      { k: "wreck", kind: "warship", deep: 0.5, o: { text: "SIGUEN DENTRO", pill: "LA GENTE QUE IBA A BORDO", pillColor: "dark" } },
      { k: "wreath", mood: "night", o: { text: "CIENTOS DE TUMBAS" } },
      { k: "number", value: "DÉCADAS", label: "y todavía pueden hacerte daño", under: true },
    ],
    [
      { k: "levels", upTo: 0, o: { text: "6 NIVELES", textTop: 80 } },
      { k: "depth", meters: 3800, wreck: "liner", label: "Cada vez más difícil de alcanzar" },
    ],
    [
      { k: "subscribe", mood: "dusk", ship: { kind: "warship" } },
      { k: "levels", highlight: 4, upTo: 0, o: { text: "NIVEL 4", sub: "NI EL GOBIERNO TE DICE DÓNDE ESTÁ", textTop: 480 } },
    ],
    [
      { k: "sail", mood: "night", ship: TIT, o: { text: "DOS DE LOS MÁS VIGILADOS" } },
      { k: "timeline", marks: [{ year: "HUNDIDOS", label: "dos pecios" }, { year: "DÉCADAS DESPUÉS", label: "explorados" }] },
      { k: "wreck", kind: "liner", broken: true, divers: 1, o: { text: "LA MISMA PERSONA" } },
    ],
    [{ k: "sail", mood: "day", ship: WAR, o: { text: "NO ERA MARINO", pill: "NI SIRVIÓ EN NINGUNA ARMADA", pillColor: "red" } }],
    [{ k: "question", mood: "dusk", o: { text: "¿QUIÉN FUE?", sub: "LO SABRÁS AL FINAL", textTop: 80 } }],
  ],
  // 2 · NIVEL 1 — Lusitania (0-8), Britannic (9-14), Thistlegorm (15-16)
  [
    [{ k: "map", wreck: "RMS Lusitania", index: 1, label: "Old Head of Kinsale, Irlanda", o: { pill: "18 MILLAS DE LA COSTA", pillY: 110 } }],
    [
      { k: "depth", meters: 90, wreck: "liner", label: "RMS Lusitania" },
      { k: "sail", mood: "day", ship: LUS, o: { text: "RMS LUSITANIA", pill: "NAVIERA CUNARD" } },
    ],
    [
      { k: "attack", mood: "day", ship: LUS, kind: "torpedo", sub: true, o: { pill: "MAYO 1915", pill2: "SUBMARINO U-20" } },
      { k: "sinking", mood: "day", ship: LUS, o: { text: "18 MINUTOS" } },
      { k: "dots", count: "~1.200", caption: "muertos", sub: "más de 100 estadounidenses", filled: 1 },
      { k: "photo", src: "photos/rms_lusitania.jpg", caption: "RMS Lusitania", mood: "dusk" },
      { k: "timeline", marks: [{ year: "1915", label: "hundimiento" }, { year: "1917", label: "EE. UU. entra en la guerra" }] },
    ],
    [
      { k: "person", look: "pilot", name: "Gregg Bemis", role: "Inversor, piloto y abogado", place: "office", prop: "papers", o: { pill: "1968" } },
      { k: "doc", title: "Derechos del pecio", lines: ["RMS Lusitania", "Comprador: G. Bemis", "Cifra simbólica"], stamp: "VENDIDO", stampColor: "#2f6dd9" },
      { k: "number", value: "1", label: "único dueño legal", under: true },
    ],
    [{ k: "wreck", kind: "liner", tilt: -4, o: { text: "ERES SU DUEÑO", textTop: 100 } }],
    [
      { k: "doc", title: "Patrimonio nacional", seal: "IRLANDA 1995", lines: ["RMS Lusitania", "Protección total"], stamp: "PROTEGIDO", stampColor: "#2f8a4a" },
      { k: "wreck", kind: "liner", divers: 1, o: { pill: "PERMISO PARA BUCEARLO", pill2: "PERMISO PARA FILMARLO", pill2Color: "blue" } },
      { k: "person", look: "diver", name: "El propio dueño", role: "Necesita permiso para sacar nada", place: "underwater", prop: "camera" },
    ],
    [
      { k: "doc", title: "Tribunales irlandeses", lines: ["Bemis contra el Estado"], stamp: "RECURSO", gavel: true },
      { k: "wreck", kind: "cargo", cargo: true, deep: 0.4, tags: [{ text: "¿Munición?", x: 900, y: 300, tx: 790, ty: 470 }], o: { text: "CONTRABANDO OCULTO", textTop: 90 } },
      { k: "sail", mood: "night", ship: LUS, dir: -1, o: { text: "EL GOBIERNO LO NEGÓ", pill: "DURANTE AÑOS", pillColor: "dark" } },
    ],
    [
      { k: "timeline", marks: [{ year: "1968", label: "compra el pecio" }, { year: "1995", label: "protegido" }, { year: "2020", label: "muere a los 92" }] },
      { k: "wreath", mood: "dusk", ship: LUS, o: { text: "EL PERMISO LE SOBREVIVIÓ" } },
    ],
    [{ k: "levels", highlight: 1, upTo: 1, o: { text: "NI SIENDO EL DUEÑO", textTop: 80 } }],
    [{ k: "map", wreck: "HMHS Britannic", index: 2, label: "Isla de Kea, Grecia" }],
    [
      { k: "sail", mood: "day", ship: BRIT, o: { text: "HMHS BRITANNIC", pill: "BOTADO EN 1914" } },
      { k: "doc", title: "Planos", lines: ["Hermano del Titanic", "Más grande todavía", "Mamparos reforzados"], stamp: "TRAS EL TITANIC", stampColor: "#2f6dd9" },
    ],
    [
      { k: "sail", mood: "dusk", ship: HOSP, dir: -1, o: { text: "BUQUE HOSPITAL" } },
      { k: "number", value: "0", label: "pasajeros civiles", mood: "day", ship: HOSP },
      { k: "timeline", marks: [{ year: "1914", label: "botado" }, { year: "1915", label: "buque hospital" }, { year: "1916", label: "hundido" }] },
    ],
    [
      { k: "attack", mood: "day", ship: HOSP, kind: "mine", o: { pill: "21 NOV 1916", pill2: "UNA SOLA MINA" } },
      { k: "sinking", mood: "dusk", ship: HOSP, o: { text: "MENOS DE 55 MINUTOS" } },
      { k: "wreck", kind: "liner", deep: 0.3, tags: [{ text: "Puertas abiertas", x: 330, y: 260, tx: 470, ty: 470 }], o: { pill: "PARA VENTILAR LAS SALAS", pillColor: "dark", pillY: 600 } },
    ],
    [{ k: "person", look: "cap", name: "Jacques Cousteau", role: "Lo localiza en 1975", place: "deck", mood: "day", prop: "camera" }],
    [
      { k: "depth", meters: 120, wreck: "liner", label: "Britannic, tumbado de lado" },
      { k: "doc", title: "Permiso de inmersión", seal: "GRECIA", lines: ["Inmersión técnica", "Expediciones serias"], stamp: "APROBADO", stampColor: "#2f8a4a" },
      { k: "person", look: "diver", name: "Carl Spencer", role: "Muere en 2009 filmando el Britannic", place: "underwater" },
      { k: "wreck", kind: "liner", tilt: -6, divers: 1, deep: 0.5, o: { text: "DESCOMPRESIÓN", pill: "CON TODOS LOS PERMISOS", pillColor: "red" } },
    ],
    [
      { k: "map", wreck: "SS Thistlegorm", index: 3, label: "Ras Mohammed, Egipto" },
      { k: "attack", mood: "night", ship: THIS, kind: "bomb", o: { pill: "1941", pill2: "BOMBARDEROS ALEMANES" } },
      { k: "photo", src: "photos/ss_thistlegorm.jpg", caption: "SS Thistlegorm", mood: "day" },
      { k: "wreck", kind: "cargo", cargo: true, divers: 2, o: { text: "MOTOS, CAMIONES Y RIFLES", textTop: 90 } },
      { k: "sail", mood: "day", ship: { kind: "tug" }, second: { kind: "research" }, o: { text: "DE LOS MÁS VISITADOS", sub: "DEL PLANETA" } },
    ],
    [
      { k: "doc", title: "Reserva marina", seal: "RAS MOHAMMED", lines: ["Permiso obligatorio"], stamp: "PERMISO", stampColor: "#2f6dd9" },
      { k: "wreck", kind: "cargo", divers: 4, o: { text: "MILES DE ALETAS" } },
      { k: "number", value: "AÑO TRAS AÑO", label: "el casco se desgasta", under: true },
    ],
  ],
  // 3 · NIVEL 2 — Le Joola (2-6), Goya (7-9), Doña Paz (10-11)
  [
    [{ k: "levels", highlight: 2, upTo: 2 }],
    [{ k: "doc", title: "Ley", lines: ["Naufragio protegido"], stamp: "NO SE TOCA", gavel: true }],
    [{ k: "map", wreck: "MV Le Joola", index: 4, label: "Costa de Gambia", o: { pill: "26 SEPT 2002", pillY: 110 } }],
    [
      { k: "sail", mood: "night", ship: JOOLA, crowd: true, heavy: true, o: { text: "MV LE JOOLA", pill: "DISEÑADO PARA 580" } },
      { k: "attack", ship: JOOLA, kind: "storm", o: { pill: "+2.000 A BORDO", pillColor: "red" } },
      { k: "sinking", mood: "night", ship: JOOLA, capsize: true, o: { text: "VUELCA EN MINUTOS" } },
    ],
    [
      { k: "dots", count: "~1.863", caption: "muertos", sub: "muchos, estudiantes", filled: 1 },
      { k: "number", value: "2.º", label: "más mortal en tiempos de paz", mood: "dusk", ship: JOOLA },
    ],
    [
      { k: "wreck", kind: "ferry", upsideDown: true, deep: 0.3, o: { text: "NUNCA FUE LEVANTADO" } },
      { k: "doc", title: "Senegal", seal: "LEY", lines: ["Zona del MV Le Joola"], stamp: "TUMBA OFICIAL" },
      { k: "person", look: "navy", name: "Guardacostas", role: "Bucear sin autorización es delito", place: "deck", mood: "day" },
    ],
    [{ k: "timeline", marks: [{ year: "2002", label: "Le Joola" }, { year: "DESPUÉS", label: "nuevas normas en África Occidental" }] }],
    [
      { k: "map", wreck: "MV Goya", index: 5, label: "Mar Báltico", o: { pill: "ENERO 1945", pillY: 110 } },
      { k: "sail", mood: "night", ship: GOYA, crowd: true, heavy: true, o: { text: "OPERACIÓN HANNIBAL" } },
      { k: "photo", src: "photos/mv_goya.jpg", caption: "MV Goya", mood: "night" },
    ],
    [
      { k: "attack", mood: "night", ship: GOYA, kind: "torpedo", sub: true, o: { pill: "SUBMARINO SOVIÉTICO L-3", pillColor: "red" } },
      { k: "sinking", mood: "night", ship: GOYA, split: true, o: { text: "PARTIDO EN DOS" } },
      { k: "number", value: "7 MIN", label: "en hundirse", mood: "night" },
      { k: "dots", count: "6.000-7.000", caption: "muertos", sub: "solo 183 supervivientes", filled: 0.97 },
      { k: "number", value: "N.º 1", label: "posiblemente el más mortal de la historia", under: true },
    ],
    [
      { k: "depth", meters: 75, wreck: "cargo", label: "MV Goya" },
      { k: "wreath", mood: "night", o: { text: "TUMBA DE GUERRA" } },
    ],
    [
      { k: "map", wreck: "MV Doña Paz", index: 6, label: "Mar de Sibuyan, Filipinas", o: { pill: "20 DIC 1987", pillY: 110 } },
      { k: "sail", mood: "night", ship: PAZ, crowd: true, heavy: true, o: { text: "MV DOÑA PAZ", pill: "SOBRECARGADO", pillColor: "red" } },
      { k: "attack", mood: "night", ship: PAZ, kind: "collision", other: VECTOR, o: { pill: "PETROLERO MT VECTOR" } },
      { k: "sinking", mood: "night", ship: PAZ, o: { text: "FUEGO Y PÁNICO" } },
      { k: "dots", count: "+4.000", caption: "muertos", sub: "el mayor desastre en tiempos de paz", filled: 1 },
    ],
    [
      { k: "wreck", kind: "ferry", deep: 0.6, o: { text: "CEMENTERIO MARINO" } },
      { k: "doc", title: "Autoridades filipinas", lines: ["Zona del MV Doña Paz"], stamp: "NO ES UNA ATRACCIÓN", flags: [PH] },
      { k: "wreath", mood: "dusk", o: { text: "UN LUGAR SAGRADO" } },
    ],
  ],
  // 4 · NIVEL 3 — Bretagne (2-5), USS Utah (6-12)
  [
    [{ k: "levels", highlight: 3, upTo: 3 }],
    [{ k: "person", look: "navy", name: "Centinela", role: "Personas de verdad vigilando", place: "deck", mood: "dusk" }],
    [{ k: "map", wreck: "Bretagne", index: 7, label: "Mers-el-Kébir, Argelia" }],
    [
      { k: "photo", src: "photos/bretagne.jpg", caption: "Acorazado Bretagne", mood: "day" },
      { k: "doc", title: "Armisticio", lines: ["Francia · Alemania", "Junio 1940"], stamp: "FIRMADO", stampColor: "#1b2233", flags: [FR, DE] },
      { k: "person", look: "suit", name: "Winston Churchill", role: "Da la orden", place: "office", o: { pill: "JULIO 1940" } },
      { k: "attack", mood: "day", ship: WAR, kind: "shells", o: { pill: "OPERACIÓN CATAPULT", pillColor: "red" } },
    ],
    [
      { k: "attack", mood: "dusk", ship: UTAH, kind: "explosion", o: { text: "SANTABÁRBARA" } },
      { k: "dots", count: "~977", caption: "hombres dentro", filled: 1 },
      { k: "number", value: "1.297", label: "marineros franceses muertos", mood: "dusk", ship: WAR },
    ],
    [
      { k: "doc", title: "Tumba de guerra", seal: "FRANCIA", lines: ["Acorazado Bretagne"], stamp: "PROTEGIDA", stampColor: "#2f8a4a" },
      { k: "wreath", mood: "dusk", ship: WAR, flag: FR, o: { text: "CADA ANIVERSARIO" } },
      { k: "sail", mood: "day", ship: WAR, second: WAR, o: { text: "UN ANTIGUO ALIADO" } },
    ],
    [{ k: "hullUp", mood: "dusk", boat: false, o: { text: "VOLVEMOS AL PRINCIPIO" } }],
    [
      { k: "map", wreck: "USS Utah", index: 8, label: "Pearl Harbor, Hawái" },
      { k: "sail", mood: "day", ship: UTAH, o: { text: "USS UTAH", pill: "BUQUE DIANA" } },
    ],
    [
      { k: "attack", mood: "day", ship: UTAH, kind: "torpedo", o: { pill: "7 DIC 1941", pill2: "DOS TORPEDOS" } },
      { k: "sinking", mood: "day", ship: UTAH, capsize: true, o: { text: "VUELCA EN MINUTOS" } },
      { k: "number", value: "58", label: "muertos", mood: "night" },
      { k: "wreck", kind: "warship", upsideDown: true, deep: 0.3, o: { text: "NUNCA SALIERON" } },
      { k: "person", look: "navy", name: "Peter Tomich", role: "Medalla de Honor, después de muerto", place: "office", prop: "medal" },
    ],
    [
      { k: "hullUp", mood: "day", boat: true, o: { text: "EL BARCO REAL", pill: "TODAVÍA AHÍ" } },
      { k: "timeline", marks: [{ year: "1941", label: "hundido" }, { year: "HOY", label: "+80 años después" }] },
    ],
    [
      { k: "base", o: { pill: "BASE MILITAR ACTIVA", pillColor: "red" } },
      { k: "map", wreck: "USS Utah", index: 8, label: "Ford Island", view: "zoom" },
      { k: "doc", title: "Identificación militar", lines: ["Acceso a Ford Island"], stamp: "OBLIGATORIA", stampColor: "#2f6dd9" },
    ],
    [{ k: "number", value: "0", label: "candados", mood: "night" }],
    [{ k: "hullUp", mood: "night", boat: false, sign: "ZONA MILITAR" }],
  ],
  // 5 · NIVEL 4 — U-166 (0-3), K-129 (4-9)
  [
    [
      { k: "map", wreck: "U-166", index: 9, label: "Golfo de México", o: { pill: "1942-1943", pillY: 110 } },
      { k: "attack", mood: "night", ship: THIS, kind: "torpedo", sub: true, o: { pill: "SUBMARINOS ALEMANES", pillColor: "red" } },
      { k: "number", value: "+56", label: "barcos aliados hundidos", mood: "night", ship: KIEL },
    ],
    [
      { k: "attack", mood: "day", ship: LEE, kind: "torpedo", sub: true, o: { text: "ROBERT E. LEE" } },
      { k: "wreck", kind: "sub", deep: 0.4, o: { text: "U-166", pill: "HUNDIDO POR UN GUARDACOSTAS", pillColor: "dark" } },
    ],
    [
      { k: "depth", meters: 1500, wreck: "sub", label: "U-166" },
      { k: "wreck", kind: "sub", deep: 0.75, divers: 0, o: { text: "ROBOTS SUBMARINOS", pill: "2001" } },
      { k: "map", wreck: "U-166", index: 9, label: "Delta del Misisipi", view: "zoom" },
    ],
    [
      { k: "doc", title: "Coordenadas", lines: ["LAT: ██°██'", "LON: ██°██'"], stamp: "NO PUBLICADAS" },
      { k: "wreck", kind: "sub", broken: true, deep: 0.6, o: { text: "MARINEROS ALEMANES" } },
      { k: "wreath", mood: "night", flag: DE, o: { text: "TUMBA DE GUERRA", sub: "SIN IMPORTAR LA BANDERA" } },
    ],
    [
      { k: "map", wreck: "K-129", index: 10, label: "Océano Pacífico", secret: true, o: { pill: "1968", pillY: 110 } },
      { k: "photo", src: "photos/k129.jpg", caption: "Submarino K-129", mood: "night" },
      { k: "number", value: "98", label: "tripulantes", under: true },
    ],
    [
      { k: "timeline", marks: [{ year: "1968", label: "se hunde" }, { year: "1974", label: "proyecto Azorian" }] },
      { k: "claw", o: { pill: "PROYECTO AZORIAN", pillColor: "dark" } },
      { k: "person", look: "pilot", name: "Howard Hughes", role: "Su dinero, la tapadera", place: "office" },
      { k: "doc", title: "Minería submarina", lines: ["Barco gigante", "Operación civil"], stamp: "FALSO" },
      { k: "sail", mood: "night", ship: RESEARCH, o: { text: "SIN QUE MOSCÚ SE ENTERARA" } },
    ],
    [
      { k: "wreck", kind: "sub", broken: true, deep: 0.5, o: { text: "SOLO UNA PARTE" } },
      { k: "wreath", mood: "night", o: { text: "SEPULTURA MILITAR EN EL MAR" } },
      { k: "person", look: "navy", name: "Grabado en vídeo", role: "Entregado a Rusia décadas después", place: "deck", mood: "dusk", prop: "camera" },
    ],
    [
      { k: "map", wreck: "K-129", index: 10, label: "Ubicación: clasificada", view: "zoom", secret: true },
      { k: "doc", title: "CIA", lines: ["Expediente K-129"], stamp: "CLASIFICADO" },
      { k: "number", value: "+50", label: "años en secreto", mood: "night" },
    ],
    [{ k: "levels", highlight: 4, upTo: 4, o: { text: "NI PERMISO NI TRATADO", textTop: 80 } }],
    [
      { k: "question", mood: "night", o: { text: "UN MAPA QUE NO EXISTE", textTop: 90 } },
      { k: "wreck", kind: "sub", deep: 0.9, o: { text: "Y QUIZÁ NUNCA EXISTA" } },
    ],
  ],
  // 6 · ADVERTENCIA — Prince of Wales y Repulse
  [
    [
      { k: "wreck", kind: "warship", deep: 0.4, o: { text: "¿DEMASIADO?", sub: "PARA CHATARRA OXIDADA" } },
      { k: "doc", title: "Permisos · Tratados", lines: ["Coordenadas secretas"], stamp: "¿EXAGERADO?", stampColor: "#1b2233" },
    ],
    [{ k: "sail", mood: "storm", ship: WAR, o: { text: "MIRA LO QUE PASA", pill: "SIN VIGILANCIA", pillColor: "red" } }],
    [
      { k: "map", wreck: "HMS Prince of Wales", index: 0, label: "Costa de Malasia", o: { pill: "DICIEMBRE 1941", pillY: 110 } },
      { k: "attack", mood: "day", ship: WAR, kind: "planes", o: { pill: "AVIONES JAPONESES", pillColor: "red" } },
      { k: "photo", src: "photos/prince_of_wales.jpg", caption: "HMS Prince of Wales", mood: "day" },
      { k: "photo", src: "photos/repulse.jpg", caption: "HMS Repulse", mood: "dusk" },
      { k: "dots", count: "+840", caption: "marineros muertos", filled: 1 },
    ],
    [{ k: "doc", title: "Ley británica", seal: "UK", lines: ["Prince of Wales", "Repulse"], stamp: "TUMBA DE GUERRA", stampColor: "#2f8a4a" }],
    [
      { k: "timeline", marks: [{ year: "1941", label: "hundidos" }, { year: "2014", label: "saqueados" }] },
      { k: "wreck", kind: "warship", broken: true, deep: 0.3, o: { text: "AGUJEREADOS", pill: "DESMANTELADOS", pillColor: "red" } },
      { k: "loot", o: { pill: "SAQUEO ILEGAL", pillColor: "red", pill2: "VENDIDO COMO CHATARRA", pill2Color: "dark" } },
      { k: "number", value: "CIENTOS", label: "de hombres, sin descanso", under: true },
    ],
    [{ k: "wreath", mood: "night", o: { text: "PROTEGIDOS", sub: "SEGÚN LA LEY" } }],
    [{ k: "number", value: "NADIE", label: "para hacerla cumplir", mood: "storm" }],
    [{ k: "levels", upTo: 4, o: { text: "CADA NORMA", sub: "TIENE UNA RAZÓN", textTop: 70 } }],
    [{ k: "subscribe", mood: "night", ship: { kind: "cargo" } }],
  ],
  // 7 · NIVEL 5 — Titanic
  [
    [{ k: "question", mood: "night", o: { text: "LA RESPUESTA", textTop: 90 } }],
    [
      { k: "map", wreck: "RMS Titanic", index: 11, label: "Atlántico Norte", o: { pill: "15 ABRIL 1912", pillY: 110 } },
      { k: "attack", mood: "night", ship: TIT, kind: "iceberg", o: { pill: "VIAJE INAUGURAL" } },
      { k: "dots", count: "+1.500", caption: "muertos", filled: 1 },
    ],
    [
      { k: "person", look: "scientist", name: "Robert Ballard", role: "Oceanógrafo · lo encuentra en 1985", place: "deck", mood: "day" },
      { k: "wreck", kind: "liner", broken: true, deep: 0.6, o: { text: "PARTIDO EN DOS", pill: "600 M ENTRE SECCIONES", pillColor: "dark" } },
      { k: "depth", meters: 3800, wreck: "liner", label: "RMS Titanic" },
    ],
    [
      { k: "question", mood: "dusk", reveal: true, o: { text: "EL MISMO HOMBRE", textTop: 80 } },
      { k: "timeline", marks: [{ year: "1985", label: "Titanic" }, { year: "1993", label: "Lusitania" }] },
      { k: "person", look: "scientist", name: "Robert Ballard", role: "Publica sus hallazgos en un libro", place: "office", prop: "book" },
    ],
    [{ k: "wreck", kind: "warship", upsideDown: true, deep: 0.5, o: { text: "BISMARCK", pill: "1989" } }],
    [
      { k: "sail", mood: "day", ship: RESEARCH, o: { text: "UN CIENTÍFICO", sub: "NI MARINO NI MILITAR" } },
      { k: "photo", src: "photos/rms_titanic.jpg", caption: "RMS Titanic", mood: "night" },
      { k: "number", value: "2", label: "pecios de esta misma lista", under: true },
    ],
    [
      { k: "doc", title: "Convenio UNESCO", seal: "UNESCO", lines: ["Patrimonio cultural", "subacuático"], stamp: "2001", stampColor: "#2f6dd9" },
      { k: "timeline", marks: [{ year: "1912", label: "hundimiento" }, { year: "2001", label: "convenio firmado" }, { year: "2012", label: "aplicado" }] },
      { k: "wreck", kind: "liner", broken: true, deep: 0.5, tilt: 3, o: { text: "100 AÑOS DESPUÉS" } },
    ],
    [
      { k: "doc", title: "Acuerdo internacional", lines: ["EE. UU. · Reino Unido", "Francia · Canadá"], stamp: "FIRMADO", stampColor: "#2f6dd9", flags: [US, UK, FR, CA] },
      { k: "levels", highlight: 5, upTo: 5 },
    ],
    [
      { k: "doc", title: "Permiso de inmersión", lines: ["Expedición privada"], stamp: "APROBADO", stampColor: "#2f8a4a" },
      { k: "wreck", kind: "liner", broken: true, divers: 1, deep: 0.4, tags: [{ text: "Casco: no tocar", x: 300, y: 240, tx: 420, ty: 480 }, { text: "Objetos: no sacar", x: 980, y: 250, tx: 860, ty: 480 }] },
      { k: "doc", title: "Autorización científica", lines: ["Aparte del permiso"], stamp: "DENEGADA" },
      { k: "number", value: "2", label: "puertas que cruzar", mood: "night", ship: RESEARCH },
    ],
    [{ k: "sinking", mood: "night", ship: TIT, o: { text: "LA ÚLTIMA PUERTA" } }],
  ],
  // 8 · NIVEL 6 — Andrea Doria (1-3), Kielce (4-9)
  [
    [
      { k: "levels", highlight: 6, upTo: 6 },
      { k: "sail", mood: "storm", ship: KIEL, o: { text: "NI GOBIERNO · NI TRATADO · NI DUEÑO", textSize: 36 } },
    ],
    [
      { k: "map", wreck: "SS Andrea Doria", index: 12, label: "Frente a Nantucket", o: { pill: "25 JULIO 1956", pillY: 110 } },
      { k: "attack", mood: "night", ship: DORIA, kind: "collision", other: STOCK, o: { pill: "MS STOCKHOLM" } },
      { k: "number", value: "46", label: "muertos", mood: "night", ship: DORIA },
    ],
    [
      { k: "depth", meters: 70, wreck: "liner", label: "Andrea Doria, de lado" },
      { k: "wreck", kind: "liner", tilt: -8, divers: 1, deep: 0.6, tags: [{ text: "Corrientes extremas", x: 300, y: 220, tx: 430, ty: 380 }, { text: "Visibilidad casi nula", x: 960, y: 230, tx: 860, ty: 400 }] },
      { k: "person", look: "diver", name: "Buceadores experimentados", role: "Más de una decena han muerto", place: "underwater" },
      { k: "wreck", kind: "liner", broken: true, deep: 0.7, o: { text: "COLAPSÁNDOSE" } },
      { k: "number", value: "+10", label: "buceadores muertos", under: true },
    ],
    [{ k: "wreck", kind: "liner", tilt: -8, deep: 0.2, o: { text: "EL EVEREST DEL BUCEO", textTop: 100 } }],
    [
      { k: "map", wreck: "SS Kielce", index: 13, label: "Folkestone, Inglaterra" },
      { k: "sail", mood: "day", ship: KIEL, heavy: true, o: { text: "SS KIELCE", pill: "1946" } },
      { k: "wreck", kind: "cargo", cargo: true, deep: 0.4, o: { text: "TONELADAS DE MUNICIÓN" } },
    ],
    [
      { k: "person", look: "navy", name: "Marina Real", role: "Evaluando el riesgo, 1967", place: "deck", mood: "day" },
      { k: "blast", o: { pill: "EXPLOSIÓN ACCIDENTAL", pillColor: "red" } },
      { k: "blast", town: true, o: { text: "COMO UN TERREMOTO", textTop: 80 } },
      { k: "number", value: "CRÁTER", label: "en el lecho marino", under: true },
    ],
    [
      { k: "map", wreck: "SS Kielce", index: 13, label: "Zona vigilada", view: "zoom", secret: true },
      { k: "sail", mood: "day", ship: RESEARCH, o: { text: "SEÑALIZADA SIEMPRE" } },
      { k: "number", value: "CIENTOS DE M", label: "de agua y metralla", mood: "day" },
    ],
    [{ k: "wreck", kind: "cargo", deep: 0.8, o: { text: "NADIE TE LO PROHÍBE" } }],
    [{ k: "person", look: "diver", name: "Tu cuerpo", role: "El único permiso que importa", place: "underwater" }],
    [
      { k: "sail", mood: "night", ship: KIEL, o: { text: "PIÉNSALO" } },
      { k: "wreck", kind: "warship", broken: true, deep: 0.5, tags: [{ text: "Sin detonar", x: 900, y: 250, tx: 760, ty: 470 }] },
      { k: "number", value: "SIN DETONAR", label: "en mares de todo el planeta", under: true },
      { k: "sail", mood: "dusk", ship: { kind: "tug" }, o: { text: "UNA DRAGA", pill: "UNA RED DE PESCA" } },
      { k: "blast", o: { pill: "Y VUELVE A LA LUZ", pillColor: "red" } },
    ],
  ],
  // 9 · CIERRE
  [
    [
      { k: "levels", upTo: 6, o: { text: "6 NIVELES · 13 PECIOS", textTop: 80 } },
      { k: "wreck", kind: "liner", broken: true, divers: 2, o: { text: "¿ABRIRLOS?" } },
      { k: "wreath", mood: "night", o: { text: "¿O DEJARLOS EN PAZ?" } },
    ],
    [{ k: "comments", items: ["¿Abrirlos al público?", "¿Dejarlos en paz?"], o: { text: "DÓNDE TRAZAS LA LÍNEA", textTop: 60 } }],
    [{ k: "sail", mood: "dusk", ship: TIT, o: { text: "¿CUÁL VERÍAS TÚ?" } }],
    [{ k: "subscribe" }],
  ],
];

// Qué pecio muestra el HUD a partir de qué frase.
export const HUD: Record<number, { from: number; name: string; index: number; year: string; level: number }[]> = {
  2: [
    { from: 0, name: "RMS Lusitania", index: 1, year: "1915", level: 1 },
    { from: 9, name: "HMHS Britannic", index: 2, year: "1916", level: 1 },
    { from: 15, name: "SS Thistlegorm", index: 3, year: "1941", level: 1 },
  ],
  3: [
    { from: 0, name: "MV Le Joola", index: 4, year: "2002", level: 2 },
    { from: 7, name: "MV Goya", index: 5, year: "1945", level: 2 },
    { from: 10, name: "MV Doña Paz", index: 6, year: "1987", level: 2 },
  ],
  4: [
    { from: 0, name: "Bretagne", index: 7, year: "1940", level: 3 },
    { from: 6, name: "USS Utah", index: 8, year: "1941", level: 3 },
  ],
  5: [
    { from: 0, name: "U-166", index: 9, year: "1942", level: 4 },
    { from: 4, name: "K-129", index: 10, year: "1968", level: 4 },
  ],
  7: [{ from: 0, name: "RMS Titanic", index: 11, year: "1912", level: 5 }],
  8: [
    { from: 0, name: "SS Andrea Doria", index: 12, year: "1956", level: 6 },
    { from: 4, name: "SS Kielce", index: 13, year: "1946", level: 6 },
  ],
};
