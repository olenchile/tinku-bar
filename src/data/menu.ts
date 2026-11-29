/* ─── Tipos base ────────────────────────────────────────────── */
export interface MenuItem {
  name: string;
  price: number | null;
  description?: string;
}

export interface MenuSection {
  id: MenuSectionId;
  title: string;
  emoji: string;
  group: "food" | "drinks";
  accent: string;
  items: MenuItem[];
}

export type MenuSectionId =
  | "desayunos"
  | "colacion"
  | "platos_fondo"
  | "platos_carta"
  | "vegano_hipocalorico"
  | "compartir"
  | "tablas"
  | "pastas"
  | "sandwich"
  | "sandwich_papas"
  | "tardes_once"
  | "postres"
  | "bajativos"
  | "jugos_bebidas"
  | "cafe"
  | "tragos"
  | "tragos_promo"
  | "vinos";

/* ─── Datos del menú completo ───────────────────────────────── */
export const menuData: Record<MenuSectionId, MenuSection> = {
  desayunos: {
    id: "desayunos",
    title: "Desayunos",
    emoji: "🍳",
    group: "food",
    accent: "#c8882a",
    items: [
      { name: "PAILA HUEVO + CAFÉ O TÉ", price: 4500 },
      { name: "OMELETTE + 1 AGREGADO + CAFÉ O TÉ", price: 5500 },
      { name: "TORTA DEL DÍA + CAFÉ O TÉ", price: 5500 },
      { name: "WAFLES CON FRUTA + CAFÉ O TÉ", price: 6500 },
      { name: "TOSTADAS CON PALTA + CAFÉ O TÉ", price: 5500 },
      { name: "TOSTADAS CON MERMELADA + CAFÉ O TÉ", price: 4500 },
      { name: "PAILA QUESO + CAFÉ O TÉ", description: "(5 láminas de queso)", price: 4500 },
      { name: "SANDWICH QUESO FRESCO", price: 3800 },
      { name: "EMPANADAS", description: "(consultar disponibilidad)", price: 3000 },
    ],
  },

  colacion: {
    id: "colacion",
    title: "Menú del Día",
    emoji: "🥗",
    group: "food",
    accent: "#4a6e3a",
    items: [
      { name: "COLACIÓN", description: "Plato de fondo con opción de consomé, ensalada o postre", price: 6500 },
      { name: "EJECUTIVO", description: "Plato de fondo, consomé, ensalada, bebida y postre", price: 8500 },
      { name: "MENÚ DIRECTOR", description: "Ensalada, consomé, plato de fondo, postres y bebida", price: 12800 },
      { name: "SALMÓN A LA PLANCHA", price: 15800 },
      { name: "REINETA FRITA O PLANCHA", price: 15800 },
      { name: "REINETA A LO MACHO", price: 15800 },
      { name: "RISOTTO DE MARISCO", price: 15800 },
      { name: "FILETE MAR Y TIERRA", price: 15800 },
    ],
  },

  platos_fondo: {
    id: "platos_fondo",
    title: "Platos de Fondo",
    emoji: "🍖",
    group: "food",
    accent: "#8b4513",
    items: [
      { name: "CHULETA PARRILLERA", price: null },
      { name: "LOMO AL VINO CON CHAMPIÑONES", price: null },
      { name: "COSTILLAR ASADO", price: null },
      { name: "CARNE MECHADA", price: null },
      { name: "PALTA REINA DE ATÚN", price: null },
      { name: "CAZUELA DE VACUNO", price: null },
      { name: "AJÍ DE GALLINA", description: "Acompañado con arroz y papa cocida", price: null },
      { name: "POROTOS GRANADOS CON PILCO", price: null },
      { name: "POROTOS CON RIENDA Y LONGANIZA", price: null },
      { name: "EMPANADA (UNIDAD)", description: "Pino carne picada / Champiñón / Mechada", price: 3800 },
      { name: "POLLO A LA PLANCHA (COLACIÓN)", price: 7500 },
      { name: "POLLO A LA PLANCHA (MENÚ)", price: 9200 },
    ],
  },

  platos_carta: {
    id: "platos_carta",
    title: "A la Carta",
    emoji: "🍽️",
    group: "food",
    accent: "#b85c38",
    items: [
      { name: "CEVICHE DE REINETA PERUANO", price: 15800 },
      { name: "CEVICHE CHILENO", price: 15800 },
      { name: "REINETA A LA MANTEQUILLA", price: 13900 },
      { name: "SALMÓN A LA PLANCHA", price: 13900 },
      { name: "CHORILLANA INDIVIDUAL", price: 13800 },
      { name: "LOMO SALTADO", price: 13800 },
      { name: "ARROZ CHAUFA DE LOMO", price: 13800 },
      { name: "TALLARÍN SALTADO CARNE O POLLO", price: 13800 },
      { name: "LOMO VETADO A LO POBRE", price: 14800 },
      { name: "POLLO A LO POBRE", price: 12800 },
      { name: "FETUCCINI HUANCAÍNA C/ LOMO", price: 14800 },
    ],
  },

  vegano_hipocalorico: {
    id: "vegano_hipocalorico",
    title: "Vegano e Hipocalórico",
    emoji: "🌿",
    group: "food",
    accent: "#3d7a72",
    items: [
      { name: "ENSALADA CÉSAR VEGANA", price: null },
      { name: "POROTOS GRANADOS CON PILCO", price: null },
      { name: "HAMBURGUESA DE SOYA", price: null },
      { name: "ENSALADA PASTA PAVO", description: "Mix lechuga, cherry, cebolla morada, palta, choclo", price: null },
      { name: "SALPICÓN DE LOMITO", description: "Base lechuga, papas cubo, palmitos, atún, huevo duro, zanahoria, tomate, salsa", price: null },
      { name: "ENSALADA GRIEGA", description: "Mix lechuga, queso fresco, cherry, aceitunas, tostadas", price: null },
      { name: "ENSALADA CÉSAR CON CAMARONES", price: 8000 },
      { name: "GOHAN CON POLLO", description: "Arroz, palta, queso filadelfia + pollo, salsa teriyaki", price: 7000 },
      { name: "GOHAN CON CAMARONES", description: "Arroz, palta, queso filadelfia + camarón, salsa teriyaki", price: 8000 },
      { name: "ENSALADA PASTA CÉSAR", description: "Mix lechuga, espirales trisabor, crotones, pollo, parmesano + salsa", price: null },
      { name: "ENSALADA CÉSAR TRADICIONAL", price: null },
      { name: "VEGETALES CON LOMITOS / POLLO", price: null },
    ],
  },

  compartir: {
    id: "compartir",
    title: "Para Compartir",
    emoji: "🤝",
    group: "food",
    accent: "#4a6e3a",
    items: [
      { name: "EMPANADAS QUESO (8 UNIDADES)", price: 5800 },
      { name: "CAMARON AL PILPIL", price: 7800 },
      { name: "CHORRILLANA CLÁSICA", price: 14800 },
      { name: "PAPAS SUPRIME", description: "(Queso-orégano individual)", price: 4800 },
      { name: "AROS DE CEBOLLA (10 UNIDADES)", price: 2800 },
      { name: "MINI SOPAIPILLAS", price: 4500 },
      { name: "EMPANADAS", description: "(Mechada queso - champiñón - queso, napolitana queso - pino)", price: 3000 },
      { name: "PAPAS FRITAS CHICA", price: 4800 },
      { name: "PAPAS FRITAS GRANDE", price: 6000 },
    ],
  },

  tablas: {
    id: "tablas",
    title: "Tablas para 2",
    emoji: "🪵",
    group: "food",
    accent: "#5a3a1a",
    items: [
      { name: "TABLA CALIENTE CARNE, POLLO Y PAPAS FRITAS", price: 14800 },
      { name: "TABLA FRIA ACEITUNAS, QUESO, SALAME, TOSTADAS, FRUTOS SECOS", price: 13800 },
      { name: "TABLA LOMO SALTADO + PAPAS FRITAS", price: 16800 },
    ],
  },

  pastas: {
    id: "pastas",
    title: "Pastas",
    emoji: "🍝",
    group: "food",
    accent: "#c8882a",
    items: [
      { name: "TALLARINES A LA BOLOÑESA + HUEVO FRITO", price: 8900 },
      { name: "TALLARINES AL PESTO", price: 8900 },
      { name: "TALLARINES ALFREDO", price: 8900 },
      { name: "TALLARINES CON MECHADA", price: 9500 },
      { name: "TALLARINES EN SALSA DE CAMARONES", price: 10800 },
    ],
  },

  sandwich: {
    id: "sandwich",
    title: "Sandwich",
    emoji: "🥪",
    group: "food",
    accent: "#b85c38",
    items: [
      { name: "MECHADA ITALIANA", price: 6800 },
      { name: "CHURRASCO ITALIANO", price: 6800 },
      { name: "BARROS LUCO", price: 4800 },
      { name: "CHACARERO", price: 6000 },
      { name: "MECHADA TOMATE", price: 6000 },
      { name: "BARROS JARPA", price: 4800 },
      { name: "AVE MAYO", price: 4000 },
      { name: "CHURRASCO", price: 4800 },
      { name: "CHURRASCO PALTA MAYO", price: 5800 },
    ],
  },

  sandwich_papas: {
    id: "sandwich_papas",
    title: "Sandwich + Papas",
    emoji: "🍟",
    group: "food",
    accent: "#c87830",
    items: [
      { name: "MECHADA PALTA", price: 7000 },
      { name: "MECHADA TOMATE", price: 6800 },
      { name: "MECHADA ITALIANA", price: 7500 },
      { name: "CHURRASCO ITALIANO", price: 7500 },
      { name: "BARROS LUCO", price: 5200 },
      { name: "CHACARERO", price: 6800 },
      { name: "BARROS JARPA", price: 4800 },
      { name: "AVE MAYO", price: 4200 },
      { name: "CHURRASCO SOLO", price: 4800 },
      { name: "CHURRASCO PALTA MAYO", price: 6500 },
      { name: "SANDWICH VEGANO", description: "(seitan, hamburguesa soya, vegan burger, crispy)", price: 6800 },
      { name: "COMPLETO ITALIANO + PAPAS FRITAS", price: 3800 },
    ],
  },

  tardes_once: {
    id: "tardes_once",
    title: "Tardes de Once",
    emoji: "🫖",
    group: "food",
    accent: "#b05048",
    items: [
      { name: "PAILA HUEVO + CAFÉ O TÉ", price: 4500 },
      { name: "OMELETTE + 1 AGREGADO + CAFÉ O TÉ", price: 5500 },
      { name: "TORTA DEL DÍA + CAFÉ O TÉ", price: 5500 },
      { name: "WAFLES CON FRUTA + CAFÉ O TÉ", price: 5800 },
      { name: "TOSTADAS CON PALTA + CAFÉ O TÉ", price: 4800 },
      { name: "TOSTADAS CON MERMELADA Y MANTEQUILLA + CAFÉ O TÉ", price: 4500 },
      { name: "PAILA QUESO + CAFÉ O TÉ", price: 4300 },
      { name: "SANDWICH QUESO FRESCO", price: 3500 },
      { name: "ADICIONALES — PALTA/JAMÓN/QUESO/TOCINO/HUEVO", price: 1800 },
    ],
  },

  postres: {
    id: "postres",
    title: "Postres",
    emoji: "🍰",
    group: "food",
    accent: "#b05048",
    items: [
      { name: "TORTA TRES LECHES", description: "Consultar disponibilidad", price: 4000 },
      { name: "TIRAMISÚ", description: "Consultar disponibilidad", price: 4000 },
      { name: "CREMA VOLTEADA", description: "Consultar disponibilidad", price: 4000 },
      { name: "KUCHEN DE MANZANA / NUECES", description: "Consultar disponibilidad", price: 4000 },
      { name: "KUCHEN DE FRAMBUESA", description: "Consultar disponibilidad", price: 4000 },
      { name: "PIE DE MARACUYÁ", description: "Consultar disponibilidad", price: 4000 },
      { name: "FRAPPUCCINO", price: 4800 },
      { name: "FRAPPUCCINO GRANDE", price: 7000 },
      { name: "CAFE HELADO", price: 5800 },
      { name: "VOLCAN", price: 5800 },
      { name: "VOLCAN CON HELADO", price: 6000 },
      { name: "COPA DE HELADO (2 SABORES)", price: 2900 },
      { name: "COPA DE HELADO CON SALSA", description: "(2 sabores, crema de chantilly, salsa de chocolate o frambuesa)", price: 4500 },
      { name: "PANQUEQUE CON HELADO", price: 4500 },
      { name: "WAFLES CON FRUTA DE ESTACIÓN", price: 6800 },
    ],
  },

  bajativos: {
    id: "bajativos",
    title: "Bajativos",
    emoji: "🌿",
    group: "drinks",
    accent: "#4a6e3a",
    items: [
      { name: "MANZANILLA", price: 1800 },
      { name: "MANZANILLA FRAPPE", price: 1800 },
      { name: "MENTA", price: 1800 },
      { name: "MENTA FRAPPE", price: 1800 },
      { name: "BITTER", price: 1800 },
      { name: "ARAUCANO", price: 1800 },
    ],
  },

  jugos_bebidas: {
    id: "jugos_bebidas",
    title: "Jugos y Bebidas",
    emoji: "🧃",
    group: "drinks",
    accent: "#c87830",
    items: [
      { name: "MANGO", price: 4000 },
      { name: "FRAMBUESA", price: 4000 },
      { name: "PIÑA", price: 4000 },
      { name: "KIWI MANZANA", price: 4000 },
      { name: "LIMONADA", price: 4000 },
      { name: "FRUTILLA", price: 4000 },
      { name: "MELÓN", price: 4000 },
      { name: "LÚCUMA", price: 4000 },
      { name: "ARÁNDANOS", price: 4000 },
      { name: "PAPAYA PERUANA", price: 4000 },
      { name: "LIMONADA CREMOSA", price: 5000 },
      { name: "JUGO GUALLARAUCO", price: 4500 },
      { name: "JUGO WATTS", price: 2500 },
      { name: "BEBIDAS 1 1/4 L", price: 4800 },
      { name: "BEBIDA EN LATA", price: 2000 },
      { name: "BEBIDA EXPRESS", price: 1700 },
      { name: "RED BULL", price: 3000 },
      { name: "AGUA MINERAL VIDRIO", price: 2000 },
      { name: "PERRIER", price: 3500 },
    ],
  },

  cafe: {
    id: "cafe",
    title: "Café Kimbo",
    emoji: "☕",
    group: "drinks",
    accent: "#5a3a1a",
    items: [
      { name: "ESPRESSO", price: 1800 },
      { name: "ESPRESSO DOBLE", price: 2800 },
      { name: "AMERICANO", price: 2500 },
      { name: "CAPUCCINO", price: 2800 },
      { name: "CORTADO", price: 2500 },
      { name: "FRAPPUCCINO", price: 4800 },
      { name: "LATTE", price: 3000 },
      { name: "MOCACCINO", price: 3500 },
      { name: "TETERA DE TÉ PARA DOS PERSONAS", description: "(Canela, Ceylan, Frutilla)", price: 4800 },
    ],
  },

  tragos: {
    id: "tragos",
    title: "Tragos y Cervezas",
    emoji: "🍹",
    group: "drinks",
    accent: "#b85c38",
    items: [
      { name: "PISCO SOUR", price: 4800 },
      { name: "MANGO SOUR", price: 4800 },
      { name: "MARACUYÁ SOUR", price: 4800 },
      { name: "CERVEZAS INDIVIDUALES", description: "Royal - Heineken - Corona - Sol - Zero alcohol", price: 3800 },
      { name: "SHOP STELLA", price: 3800 },
      { name: "CERVEZA DE 1 LITRO", price: 4800 },
      { name: "MICHELADA", price: 4800 },
      { name: "MOJITO", price: 6000 },
      { name: "VAINA", price: 5800 },
      { name: "AMARETTO SOUR", price: 4800 },
      { name: "CATEDRAL", price: 7800 },
      { name: "CORTO DE PISCO MISTRAL 40°", description: "(sin bebida)", price: 6000 },
      { name: "CORTO MISTRAL 35°", description: "(sin bebida)", price: 5000 },
      { name: "CORTO RON HAVANA AÑEJO", description: "(sin bebida)", price: 5000 },
      { name: "CORTO VODKA", description: "(sin bebida)", price: 6000 },
      { name: "PISCO SOUR 1 LITRO SOLO DELIVERY", price: 18900 },
      { name: "SANGRIA DE 1 LITRO", price: 15000 },
    ],
  },

  tragos_promo: {
    id: "tragos_promo",
    title: "Promos 2x1",
    emoji: "🎉",
    group: "drinks",
    accent: "#c87830",
    items: [
      { name: "2X CORTO DE PISCO MISTRAL 40°", price: 8000 },
      { name: "2X CORTO MISTRAL 35°", price: 7000 },
      { name: "2X CORTO RON HAVANA AÑEJO", price: 7000 },
      { name: "2X CORTO VODKA", price: 7000 },
      { name: "2X SHOP STELLA", price: 7000 },
      { name: "2X SHOP HEINEKEN", price: 7500 },
    ],
  },

  vinos: {
    id: "vinos",
    title: "Carta de Vinos",
    emoji: "🍷",
    group: "drinks",
    accent: "#5a1a38",
    items: [
      { name: "VINO INDIVIDUAL", price: 3300 },
      { name: "VINO MEDIANO", price: 4800 },
      { name: "VINO CARMENERE 750cc", price: 18000 },
      { name: "CASILLERO DEL DIABLO", price: 18000 },
      { name: "VINO CARMEN GRAN RESERVA", price: 22000 },
      { name: "VINO TERRUÑO CARMENERE", price: 30000 },
      { name: "VINO CARMEN MERLOT", price: 12000 },
      { name: "VINO BLANCO CASTILLO MOLINA 500cc", price: 18500 },
      { name: "VINO BLANCO CONCHA Y TORO 600cc", price: 17000 },
      { name: "TERRUNYO CARMENERE SAUVIGNON 750 ML", price: 30000 },
      { name: "CONCHA Y TORO (THE WINE) CARMENERE", price: 25000 },
      { name: "CONCHA Y TORO (THE WINE) CABERNET SAUVIGNON", price: 25000 },
      { name: "CONCHA Y TORO LATE HARVEST 375ML", price: 17000 },
      { name: "MEDALLA REAL (RESERVA) CARMENERE", price: 22000 },
      { name: "MEDALLA REAL (RESERVA) CABERNET SAUVIGNON", price: 22000 },
      { name: "MISIONES DE RENGO GRAN RESERVA CARMENERE", description: "(MEDIUM SWEET)", price: 18000 },
      { name: "MISION RED BLEND", price: 18000 },
      { name: "MISIONES DE RENGO MERLOT", price: 18000 },
      { name: "CARMEN CARMENERE (FRIDA KAHLO)", price: 15000 },
      { name: "MISION DE RENGO 375 ML", price: 6000 },
      { name: "MISION DE RENGO 187ML", price: 3800 },
      { name: "SANTA EMILIANA CABERNET SAUVIGNON 375 ML", price: 8000 },
    ],
  },
};

/* ─── Helpers ───────────────────────────────────────────────── */
export const FOOD_SECTIONS = Object.values(menuData).filter(
  (s) => s.group === "food"
) as MenuSection[];

export const DRINK_SECTIONS = Object.values(menuData).filter(
  (s) => s.group === "drinks"
) as MenuSection[];

export function formatPrice(price: number | null): string {
  if (price === null) return "Consultar";
  return `$${price.toLocaleString("es-CL")}`;
}
