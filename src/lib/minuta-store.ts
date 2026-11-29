import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MinutaSemanal } from "./minuta-types";

// ─── DATOS POR DEFECTO — MINUTA ACTUALIZADA ──────────────────────────────────

export const DEFAULT_MINUTA: MinutaSemanal = {
  titulo: "MINUTA SEMANAL TINKU",
  periodo: "24 AL 28 DE AGOSTO",
  hipocaloricos: [
    "ENSALADA DE PASTA PAVO (mix de lechuga, cherry, cebolla morada, palta, choclo)",
    "SALPICÓN DE LOMITO AL AGUA O POLLO (base de lechuga, papas en cubo, lomitos de atún, huevo duro, zanahoria, tomate y salsa de la casa)",
    "ENSALADA GRIEGA (Mix de lechuga, queso fresco, tomate cherry, aceitunas y tostada con orégano y oliva)",
    "ENSALADA PASTA CESAR (MIX DE LECHUGA, ESPIRALES TRISABOR, CROTONES, POLLO EN CUBOS, QUESO PARMESANO + SALSA)",
    "ENSALADA CESAR TRADICIONAL (MIX de lechuga crotones, pollo en cubos, queso parmesano y salsa)",
    "VEGETALES CON LOMITOS AL AGUA O POLLO A LA PLANCHA",
    "GOHAN DE POLLO (arroz, sushi, queso crema, palta, trocitos de pollo, y salsa teriyaki)",
  ],
  dias: {
    lunes: {
      platos: [
        "POLLO ASADO AL HORNO + AG",
        "RAVIOLES DE CARNE CON SALSA PESTO",
        "TORTILLA DE VERDURAS + AG",
        "LENTEJAS CON LONGANIZA",
        "HUMITA / TOMATE",
        "EMPANADA NAPOLITANA",
      ],
      veganos: [
        "LENTEJAS CON QUINOA Y ESPINACA",
        "HAMBURGUESA SOYA",
        "CESAR CON GRISPY",
      ],
      agregados: ["ARROZ", "ENSALADA RUSA", "ESPIRALES"],
      ensaladas: ["MIXTA", "BETARRAGA", "HABAS CON CEBOLLA"],
      postres: ["JALEA", "MEDIA LUNA RELLENA CON CREMA PASTELERA"],
    },
    martes: {
      platos: [
        "CARNE AL JUGO / TALLARINES",
        "TORTILLA DE ESPINACA",
        "CAZUELA DE AVE",
        "HUMITA CON ENSALADA DE TOMATES",
        "EMPANADA HOJA QUESO 2 UNI",
        "EMPANADA MECHADA QUESO",
      ],
      veganos: [
        "ESPIRALES A LA BOLOÑESA CON CARNE SOYA",
        "HAMBURGUESA DE SOYA + AG",
        "CESAR CON CRISPY",
      ],
      agregados: ["ARROZ JARDINERA", "PAPAS AL ROMERO", "CORBATITAS"],
      ensaladas: ["MIXTA", "APIO", "CEBOLLA EN ESCABECHE"],
      postres: ["JALEA", "HELADO"],
    },
    miercoles: {
      platos: [
        "GUATITA A LA JARDINERA + AG",
        "LASAÑA DE CARNE",
        "GUISO DE ACELGA + AG",
        "EMPANADA HOJA QUESO 2 UNI",
        "HUMITAS CON TOMATE",
        "EMPANADA CHAMPIÑON QUESO",
      ],
      veganos: [
        "GUISO DE ACELGA",
        "HAMBURGUESA SOYA + AGREG",
        "CESAR CON VEGAN BURGER",
      ],
      agregados: ["ARROZ", "PAPA COCIDA", "ESPIRALES"],
      ensaladas: ["MIXTA", "APIO", "COLIFLOR"],
      postres: ["JALEA", "FLAN DE CHOCOLATE"],
    },
    jueves: {
      platos: [
        "PESCADO FRITO + AG",
        "CHARQUICAN CON HUEVO FRITO",
        "CAZUELA DE AVE",
        "POROTOS CON RIENDA Y LONGANIZA",
        "HUMITAS CON TOMATE",
        "EMPANADA CHAMPIÑON QUESO",
      ],
      veganos: [
        "CHARQUICAN CON CHAPIÑONES",
        "HAMBURGUESA DE SOYA + AG",
      ],
      agregados: ["ARROZ Y PAPA MAYO", "CORBATITAS"],
      ensaladas: ["MIXTA", "APIO", "BRÓCOLI"],
      postres: ["JALEA", "MACEDONIA"],
    },
    viernes: {
      platos: [
        "COSTILLAR ASADA + AG",
        "SANDWICH DE MECHADA ITALIANA + PAPAS FRITAS",
        "POROTOS CON RIENDA Y LONGANIZA",
        "EMPANADA HOJA QUESO",
        "SANDWICH DE BARROS LUCOS + PAPAS FRITAS",
        "AJÍ DE GALLINA",
        "HUMITAS CON TOMATE",
      ],
      veganos: [
        "BISTEC DE SAITAN + AG",
        "HAMBURGUESA DE SOYA + AGRE",
        "CESAR",
      ],
      agregados: ["ARROZ", "ESPIRALES", "PURÉ"],
      ensaladas: ["MIXTA", "APIO", "CHILENA"],
      postres: ["JALEA", "HELADO"],
    },
  },
};

// ─── STORE ZUSTAND CON PERSISTENCIA ──────────────────────────────────────────

interface MinutaStore {
  minuta: MinutaSemanal;
  setMinuta: (minuta: MinutaSemanal) => void;
  resetMinuta: () => void;
}

export const useMinutaStore = create<MinutaStore>()(
  persist(
    (set) => ({
      minuta: DEFAULT_MINUTA,
      setMinuta: (minuta) => set({ minuta }),
      resetMinuta: () => set({ minuta: DEFAULT_MINUTA }),
    }),
    {
      name: "tinku-minuta-storage",
    }
  )
);
