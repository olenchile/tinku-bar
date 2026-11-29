"use client";

import React, { useState, useEffect, useCallback, useRef, useReducer } from "react";
import { m, AnimatePresence } from "framer-motion";
import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";
import { es } from "date-fns/locale";
import {
  menuApi,
  pedidosApi,
  todayChile,
  type MenuDia,
  type Pedido,
} from "@/lib/api-client";
import { DEFAULT_MINUTA } from "@/lib/minuta-store";
import type { MinutaSemanal, DiaSemana } from "@/lib/minuta-types";
import { DIAS_ORDER, DIAS_LABELS } from "@/lib/minuta-types";
import MinutaPreview from "@/components/minuta-preview";
import {
  Lock,
  Save,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  LogOut,
  Users,
  UtensilsCrossed,
  RefreshCw,
  Loader2,
  BarChart3,
  ClipboardList,
  X,
  FileDown,
  CalendarDays,
  Clock,
  Sparkles,
} from "lucide-react";
import { TinkuLogo } from "@/components/tinku-logo";

// ─── PIN ──────────────────────────────────────────────────────────────────────
const ADMIN_PIN = "1234";

// ─── EDITOR DE LISTA ──────────────────────────────────────────────────────────

function ListEditor({
  label,
  items,
  onChange,
  colorClass = "border-stone-200",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  colorClass?: string;
}) {
  return (
    <div className={`border-2 ${colorClass} rounded-2xl p-4 mb-3`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-stone-700 uppercase tracking-wider">
          {label}
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="flex items-center gap-1 text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-lg font-bold transition-colors"
        >
          <Plus size={14} /> Agregar
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              placeholder={`${label} ${idx + 1}`}
              className="flex-1 bg-white border border-stone-200 focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-stone-800 outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-stone-400 italic text-center py-2">
            Sin items — toca &quot;Agregar&quot;
          </p>
        )}
      </div>
    </div>
  );
}

// ─── EDITOR MENÚ COMPLETO ─────────────────────────────────────────────────────

function EditorMenu({
  minuta,
  onMinutaChange,
}: {
  minuta: MinutaSemanal;
  onMinutaChange: (m: MinutaSemanal) => void;
}) {
  const [activeDia, setActiveDia] = useState<DiaSemana>("lunes");
  const [open, setOpen] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const diaData = minuta.dias[activeDia];

  // Auto-save con debounce de 1s al cambiar la minuta
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setAutoSaveStatus("saving");
    saveTimerRef.current = setTimeout(async () => {
      try {
        const payload: MenuDia = {
          fecha: todayChile(),
          platos: minuta.dias[activeDia].platos,
          veganos: minuta.dias[activeDia].veganos,
          hipocaloricos: minuta.hipocaloricos,
          agregados: minuta.dias[activeDia].agregados,
          ensaladas: minuta.dias[activeDia].ensaladas,
          postres: minuta.dias[activeDia].postres,
        };
        await menuApi.save(payload);
        setAutoSaveStatus("saved");
        setTimeout(() => setAutoSaveStatus("idle"), 2000);
      } catch {
        setAutoSaveStatus("idle");
      }
    }, 1000);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minuta]);

  // Actualiza un campo del día activo
  const updateDia = (field: keyof typeof diaData, value: string[]) => {
    onMinutaChange({
      ...minuta,
      dias: {
        ...minuta.dias,
        [activeDia]: { ...diaData, [field]: value },
      },
    });
  };

  return (
    <div className="bg-white border-2 border-stone-200 rounded-2xl overflow-hidden mb-5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-stone-50 hover:bg-stone-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <UtensilsCrossed size={20} className="text-amber-600" />
          <span className="font-bold text-stone-800">Modificar Minuta</span>
        </div>
        <div className="flex items-center gap-2">
          {autoSaveStatus === "saving" && (
            <span className="text-xs text-stone-400 flex items-center gap-1">
              <Loader2 size={12} className="animate-spin" /> Guardando…
            </span>
          )}
          {autoSaveStatus === "saved" && (
            <span className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle2 size={12} /> Guardado
            </span>
          )}
          {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4">
              {/* ── Selector de día ── */}
              <div className="flex gap-1 mb-4 bg-stone-100 rounded-xl p-1">
                {DIAS_ORDER.map((dia) => (
                  <button
                    key={dia}
                    type="button"
                    onClick={() => setActiveDia(dia)}
                    className={`flex-1 text-xs font-bold py-2 rounded-lg transition-all ${
                      activeDia === dia
                        ? "bg-amber-600 text-white shadow-sm"
                        : "text-stone-500 hover:text-stone-700"
                    }`}
                  >
                    {DIAS_LABELS[dia].slice(0, 3)}
                  </button>
                ))}
              </div>

              {/* ── Listas del día activo ── */}
              <AnimatePresence mode="wait">
                <m.div
                  key={activeDia}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <ListEditor
                    label="Platos del Día"
                    items={diaData.platos ?? []}
                    onChange={(v) => updateDia("platos", v)}
                    colorClass="border-amber-200"
                  />
                  <ListEditor
                    label="Opciones Veganas"
                    items={diaData.veganos ?? []}
                    onChange={(v) => updateDia("veganos", v)}
                    colorClass="border-green-200"
                  />
                  <ListEditor
                    label="Agregados"
                    items={diaData.agregados ?? []}
                    onChange={(v) => updateDia("agregados", v)}
                    colorClass="border-red-200"
                  />
                  <ListEditor
                    label="Ensaladas"
                    items={diaData.ensaladas ?? []}
                    onChange={(v) => updateDia("ensaladas", v)}
                    colorClass="border-stone-200"
                  />
                  <ListEditor
                    label="Postres"
                    items={diaData.postres ?? []}
                    onChange={(v) => updateDia("postres", v)}
                    colorClass="border-pink-200"
                  />
                  <ListEditor
                    label="Hipocalóricos (todos los días)"
                    items={minuta.hipocaloricos}
                    onChange={(v) => onMinutaChange({ ...minuta, hipocaloricos: v })}
                    colorClass="border-teal-200"
                  />
                </m.div>
              </AnimatePresence>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── DASHBOARD PEDIDOS ────────────────────────────────────────────────────────

function DashboardPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const cargar = useCallback(async () => {
    try {
      const data = await pedidosApi.getByFecha(todayChile());
      setPedidos(data);
      setLastUpdate(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const interval = setInterval(cargar, 30000);
    return () => clearInterval(interval);
  }, [cargar]);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este pedido?")) return;
    try {
      await pedidosApi.delete(id);
      setPedidos((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert("Error al eliminar");
      console.error(e);
    }
  };

  const stats = pedidos.reduce<Record<string, number>>((acc, p) => {
    acc[p.plato] = (acc[p.plato] || 0) + 1;
    return acc;
  }, {});
  const sortedStats = Object.entries(stats).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
          <p className="text-3xl font-black text-amber-700">{pedidos.length}</p>
          <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mt-1">Pedidos hoy</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
          <p className="text-3xl font-black text-green-700">
            {pedidos.filter((p) => p.vegano).length}
          </p>
          <p className="text-xs font-bold text-green-600 uppercase tracking-wider mt-1">Veganos</p>
        </div>
      </div>

      {sortedStats.length > 0 && (
        <div className="bg-white border-2 border-stone-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={18} className="text-amber-600" />
            <h3 className="font-bold text-stone-800">Resumen por plato</h3>
          </div>
          <div className="space-y-2">
            {sortedStats.map(([plato, count]) => (
              <div key={plato} className="flex items-center gap-3">
                <div
                  className="h-2 bg-amber-400 rounded-full"
                  style={{ width: `${(count / pedidos.length) * 100}%`, minWidth: "8px" }}
                />
                <span className="text-sm text-stone-700 flex-1 leading-tight">{plato}</span>
                <span className="text-sm font-black text-amber-700 shrink-0">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border-2 border-stone-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-stone-50 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <ClipboardList size={18} className="text-stone-600" />
            <h3 className="font-bold text-stone-800">Pedidos del día</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-400">
              {lastUpdate.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <button
              onClick={cargar}
              className="p-1.5 hover:bg-stone-200 rounded-lg transition-colors"
            >
              <RefreshCw size={16} className={`text-stone-500 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {loading && pedidos.length === 0 ? (
          <div className="flex justify-center py-8">
            <Loader2 size={28} className="animate-spin text-amber-500" />
          </div>
        ) : pedidos.length === 0 ? (
          <div className="text-center py-10 text-stone-400">
            <Users size={40} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">Sin pedidos aún hoy</p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {pedidos.map((pedido) => (
              <li key={pedido.id} className="px-4 py-3 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-stone-900 text-sm truncate">
                      {pedido.trabajadorNombre}
                    </span>
                    {pedido.vegano && (
                      <span className="text-xs bg-green-100 text-green-700 font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        🌱
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 leading-snug">{pedido.plato}</p>
                  {(pedido.agregado || pedido.ensalada || pedido.postre) && (
                    <p className="text-xs text-stone-400 mt-0.5">
                      {[pedido.agregado, pedido.ensalada, pedido.postre].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => pedido.id && handleDelete(pedido.id)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      onLogin();
    } else {
      setError(true);
      setPin("");
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center px-6">
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#FDFBF7] rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center"
      >
        <div className="bg-amber-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Lock size={32} className="text-amber-600" />
        </div>
        <h1 className="text-2xl font-black text-stone-900 mb-1 font-serif">Panel Admin</h1>
        <p className="text-stone-500 text-sm mb-7">Restobar Tinku</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="PIN de acceso"
            maxLength={8}
            autoFocus
            className={`w-full border-2 ${
              error
                ? "border-red-400 bg-red-50"
                : "border-stone-200 focus:border-amber-500"
            } rounded-2xl px-5 py-4 text-xl font-bold text-center text-stone-800 outline-none transition-colors tracking-widest`}
          />
          {error && <p className="text-red-500 text-sm font-medium">PIN incorrecto</p>}
          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 rounded-2xl text-lg transition-colors active:scale-95"
          >
            Ingresar
          </button>
        </form>
      </m.div>
    </div>
  );
}

// ─── EDITOR CARTA (4 secciones: Desayuno / Menú Día / Carta Tarde / Once) ────

type CartaSeccion = "desayuno" | "menu-dia" | "carta-tarde" | "once" | "carta-sabado";

interface CartaItem { nombre: string; precio: string; precioColacion?: string; precioEjecutivo?: string; descripcion: string; }
interface CartaSectionData { items: CartaItem[]; }
type CartaState = Record<CartaSeccion, CartaSectionData>;

const CARTA_SECCIONES: { id: CartaSeccion; label: string; emoji: string; color: string }[] = [
  { id: "desayuno",      label: "Desayuno",     emoji: "🍳", color: "border-amber-200" },
  { id: "menu-dia",      label: "Menú Día",     emoji: "🥗", color: "border-green-200" },
  { id: "carta-tarde",   label: "Carta Tarde",  emoji: "🍽️", color: "border-stone-200" },
  { id: "once",          label: "Once",         emoji: "🫖", color: "border-pink-200" },
  { id: "carta-sabado",  label: "Carta Sábado", emoji: "🌟", color: "border-yellow-200" },
];

// Datos base de cada sección (se usan como default cuando DynamoDB está vacío)
const CARTA_BASE: Record<CartaSeccion, CartaItem[]> = {
  "desayuno": [
    // Carta Desayuno
    { nombre: "Paila Huevo + Café o Té", precio: "$4.500", descripcion: "" },
    { nombre: "Omelette + 1 Agregado + Café o Té", precio: "$5.500", descripcion: "" },
    { nombre: "Torta del Día + Café o Té", precio: "$5.500", descripcion: "" },
    { nombre: "Wafles con Fruta + Café o Té", precio: "$6.500", descripcion: "" },
    { nombre: "Tostadas con Palta + Café o Té", precio: "$5.500", descripcion: "" },
    { nombre: "Tostadas con Mermelada + Café o Té", precio: "$4.500", descripcion: "" },
    { nombre: "Paila Queso + Café o Té", precio: "$4.500", descripcion: "5 láminas de queso" },
    { nombre: "Sandwich Queso Fresco", precio: "$3.800", descripcion: "" },
    { nombre: "Empanadas", precio: "$3.000", descripcion: "Consultar disponibilidad" },
    { nombre: "Palta / Jamón / Queso / Tocino / Huevo", precio: "$1.800", descripcion: "Adicionales" },
    // Sandwich
    { nombre: "Mechada Italiana", precio: "$6.800", descripcion: "Sandwich" },
    { nombre: "Churrasco Italiano", precio: "$6.800", descripcion: "Sandwich" },
    { nombre: "Barros Luco", precio: "$4.800", descripcion: "Sandwich" },
    { nombre: "Chacarero", precio: "$6.000", descripcion: "Sandwich" },
    { nombre: "Mechada Tomate", precio: "$6.000", descripcion: "Sandwich" },
    { nombre: "Barros Jarpa", precio: "$4.800", descripcion: "Sandwich" },
    { nombre: "Ave Mayo", precio: "$4.000", descripcion: "Sandwich" },
    { nombre: "Churrasco", precio: "$4.800", descripcion: "Sandwich" },
    { nombre: "Churrasco Palta Mayo", precio: "$5.800", descripcion: "Sandwich" },
    // Jugos y Bebidas
    { nombre: "Jugos Naturales", precio: "$4.000", descripcion: "Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana" },
    { nombre: "Limonada Cremosa", precio: "$5.000", descripcion: "" },
    { nombre: "Jugo Guallarauco", precio: "$4.800", descripcion: "" },
    { nombre: "Jugo Watts", precio: "$2.500", descripcion: "" },
    { nombre: "Jugo con Leche", precio: "$5.800", descripcion: "Sabor a elección" },
    { nombre: "Bebidas 1/4", precio: "$4.800", descripcion: "" },
    { nombre: "Bebidas en Lata", precio: "$2.000", descripcion: "" },
    { nombre: "Bebidas Express", precio: "$1.700", descripcion: "" },
    { nombre: "Red Bull", precio: "$3.000", descripcion: "" },
    { nombre: "Agua Mineral", precio: "$1.700", descripcion: "" },
    { nombre: "Agua Mineral Vidrio", precio: "$2.000", descripcion: "" },
    { nombre: "Agua Mineral Por Venir", precio: "$2.500", descripcion: "" },
    { nombre: "Agua Perrier", precio: "$3.500", descripcion: "" },
    // Café Kimbo
    { nombre: "Espresso", precio: "$2.200", descripcion: "Café Kimbo" },
    { nombre: "Espresso Doble", precio: "$3.200", descripcion: "Café Kimbo" },
    { nombre: "Americano", precio: "$2.900", descripcion: "Café Kimbo" },
    { nombre: "Capuccino", precio: "$3.200", descripcion: "Café Kimbo" },
    { nombre: "Cortado", precio: "$2.900", descripcion: "Café Kimbo" },
    { nombre: "Cortado Doble", precio: "$3.500", descripcion: "Café Kimbo" },
    { nombre: "Café con Leche", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Latte", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Mocaccino", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Frappuccino", precio: "$5.800", descripcion: "Café Kimbo" },
    { nombre: "Tetera de Té para Dos", precio: "$4.800", descripcion: "Ceylan / Canela / Frutilla" },
    // Postres Adicionales
    { nombre: "Torta Tres Leches", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Tiramisú", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Crema Volteada", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Kuchen de Manzana", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Kuchen de Frambuesa", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Kuchen de Nueces", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Ricotta", precio: "$4.000", descripcion: "Postre adicional" },
    { nombre: "Croissant de Crema de Chocolate y Avellanas", precio: "$1.990", descripcion: "Postre adicional" },
    { nombre: "Croissant Curvo 2x", precio: "$2.500", descripcion: "Postre adicional" },
    { nombre: "Porción de Queque", precio: "$1.500", descripcion: "Postre adicional" },
    { nombre: "Porción de Budín de Pan", precio: "$1.500", descripcion: "Postre adicional" },
    { nombre: "Volcán con Helado", precio: "$6.000", descripcion: "Postre adicional" },
  ],
  "menu-dia": [
    // Platos de Fondo
    { nombre: "Chuleta Parrillera", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Palta Reina de Atún", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Cazuela de Vacuno", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Ají de Gallina", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Con arroz y papa cocida" },
    { nombre: "Porotos Granados con Pilco", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Porotos con Rienda y Longaniza", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Empanada (Unidad)", precio: "$3.800", descripcion: "Pino / Champiñón / Mechada" },
    { nombre: "Pollo a la Plancha (Colación)", precio: "$7.500", descripcion: "" },
    { nombre: "Pollo a la Plancha (Menú)", precio: "$9.200", descripcion: "" },
    // Menú Vegano
    { nombre: "Ensalada César Vegana", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Vegano" },
    { nombre: "Porotos Granados con Pilco (Vegano)", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Vegano" },
    { nombre: "Hamburguesa de Soya", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Vegano" },
    // Ensaladas Hipocalóricas
    { nombre: "Ensalada Pasta Pavo", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Mix lechuga, cherry, cebolla morada, palta, choclo." },
    { nombre: "Salpicón de Lomito", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Base lechuga, papas cubo, palmitos, atún, huevo duro, zanahoria, tomate, salsa." },
    { nombre: "Ensalada Griega", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Mix lechuga, queso fresco, cherry, aceitunas, tostadas." },
    { nombre: "Ensalada Pasta César", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "Mix lechuga, espirales trisabor, crotones, pollo, parmesano + salsa." },
    { nombre: "Ensalada César Tradicional", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Vegetales con Lomitos / Pollo", precio: "", precioColacion: "$6.500", precioEjecutivo: "$8.500", descripcion: "" },
    { nombre: "Ensalada César con Camarones", precio: "$8.000", descripcion: "A la carta" },
    { nombre: "Gohan con Pollo", precio: "$7.000", descripcion: "Arroz, palta, queso filadelfia + pollo, salsa teriyaki." },
    { nombre: "Gohan con Camarones", precio: "$8.000", descripcion: "Arroz, palta, queso filadelfia + camarón, salsa teriyaki." },
    // Menú Director
    { nombre: "Lomo al Vino con Champiñones", precio: "$12.800", descripcion: "Menú Director" },
    { nombre: "Costillar Asado", precio: "$12.800", descripcion: "Menú Director" },
    { nombre: "Carne Mechada", precio: "$12.800", descripcion: "Menú Director" },
    { nombre: "Salmón a la Plancha", precio: "$15.800", descripcion: "Menú Director" },
    { nombre: "Reineta Frita o Plancha", precio: "$15.800", descripcion: "Menú Director" },
    { nombre: "Reineta a lo Macho", precio: "$15.800", descripcion: "Menú Director" },
    { nombre: "Risotto de Marisco", precio: "$15.800", descripcion: "Menú Director" },
    { nombre: "Filete Mar y Tierra", precio: "$15.800", descripcion: "Menú Director" },
    // Pastas
    { nombre: "Tallarines a la Boloñesa + Huevo Frito", precio: "$8.900", descripcion: "" },
    { nombre: "Tallarines al Pesto", precio: "$8.900", descripcion: "" },
    { nombre: "Tallarines Alfredo", precio: "$8.900", descripcion: "" },
    { nombre: "Tallarines con Mechada", precio: "$9.500", descripcion: "" },
    { nombre: "Tallarines en Salsa de Camarones", precio: "$10.800", descripcion: "" },
    // Sandwich
    { nombre: "Mechada Italiana", precio: "$7.500", descripcion: "Sandwich + Papas" },
    { nombre: "Churrasco Italiano", precio: "$7.500", descripcion: "Sandwich + Papas" },
    { nombre: "Barros Luco", precio: "$5.200", descripcion: "Sandwich + Papas" },
    { nombre: "Chacarero", precio: "$6.800", descripcion: "Sandwich + Papas" },
    { nombre: "Mechada Palta", precio: "$7.000", descripcion: "Sandwich + Papas" },
    { nombre: "Barros Jarpa", precio: "$4.800", descripcion: "Sandwich + Papas" },
    { nombre: "Ave Mayo", precio: "$4.200", descripcion: "Sandwich + Papas" },
    { nombre: "Churrasco Palta Mayo", precio: "$6.500", descripcion: "Sandwich + Papas" },
    { nombre: "Sandwich Vegano", precio: "$6.800", descripcion: "Seitan / hamburguesa soya / vegan burger / crispy" },
    // Platos a la Carta
    { nombre: "Ceviche de Reineta Peruano", precio: "$15.800", descripcion: "A la Carta" },
    { nombre: "Ceviche Chileno", precio: "$15.800", descripcion: "A la Carta" },
    { nombre: "Reineta a la Mantequilla", precio: "$13.900", descripcion: "A la Carta" },
    { nombre: "Salmón a la Plancha", precio: "$13.900", descripcion: "A la Carta" },
    { nombre: "Chorillana Individual", precio: "$13.800", descripcion: "A la Carta" },
    { nombre: "Lomo Saltado", precio: "$13.800", descripcion: "A la Carta" },
    { nombre: "Arroz Chaufa de Lomo", precio: "$13.800", descripcion: "A la Carta" },
    { nombre: "Tallarín Saltado Carne o Pollo", precio: "$13.800", descripcion: "A la Carta" },
    { nombre: "Lomo Vetado a lo Pobre", precio: "$14.800", descripcion: "A la Carta" },
    { nombre: "Pollo a lo Pobre", precio: "$12.800", descripcion: "A la Carta" },
    { nombre: "Fetuccini Huancaína c/ Lomo", precio: "$14.800", descripcion: "A la Carta" },
    // Postres
    { nombre: "Torta Ricotta", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Volcán", precio: "$5.800", descripcion: "Postre" },
    { nombre: "Copa de Helado (2 sabores)", precio: "$2.900", descripcion: "Postre" },
    { nombre: "Copa de Helado con Salsa", precio: "$4.500", descripcion: "2 sabores, crema chantilly, salsa de chocolate o frambuesa" },
    { nombre: "Torta Tres Leches", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Tiramisú", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Crema Volteada", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Manzana", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Frambuesa", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Nueces", precio: "$4.000", descripcion: "Postre" },
    // Jugos y Bebidas
    { nombre: "Jugos Naturales", precio: "$4.000", descripcion: "Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana" },
    { nombre: "Limonada Cremosa", precio: "$5.000", descripcion: "" },
    { nombre: "Jugo Guallarauco", precio: "$4.800", descripcion: "" },
    { nombre: "Jugo Watts", precio: "$2.500", descripcion: "" },
    { nombre: "Jugo con Leche", precio: "$5.800", descripcion: "Sabor a elección" },
    { nombre: "Bebidas 1/4", precio: "$4.800", descripcion: "" },
    { nombre: "Bebidas en Lata", precio: "$2.000", descripcion: "" },
    { nombre: "Red Bull", precio: "$3.000", descripcion: "" },
    { nombre: "Agua Mineral", precio: "$1.700", descripcion: "" },
    { nombre: "Agua Mineral Vidrio", precio: "$2.000", descripcion: "" },
    { nombre: "Agua Perrier", precio: "$3.500", descripcion: "" },
    // Café
    { nombre: "Espresso", precio: "$1.800", descripcion: "Café Kimbo" },
    { nombre: "Espresso Doble", precio: "$2.800", descripcion: "Café Kimbo" },
    { nombre: "Americano", precio: "$2.500", descripcion: "Café Kimbo" },
    { nombre: "Capuccino", precio: "$2.800", descripcion: "Café Kimbo" },
    { nombre: "Cortado", precio: "$2.500", descripcion: "Café Kimbo" },
    { nombre: "Frappuccino", precio: "$4.800", descripcion: "Café Kimbo" },
    { nombre: "Latte", precio: "$3.000", descripcion: "Café Kimbo" },
    { nombre: "Mocaccino", precio: "$3.500", descripcion: "Café Kimbo" },
    // Tablas
    { nombre: "Tabla Caliente Carne, Pollo y Papas Fritas", precio: "$14.800", descripcion: "Tabla para 2" },
    { nombre: "Tabla Fría Aceitunas, Queso, Salame, Tostadas, Frutos Secos", precio: "$13.800", descripcion: "Tabla para 2" },
    { nombre: "Tabla Lomo Saltado con Papas Fritas", precio: "$16.800", descripcion: "Tabla para 2" },
    // Vinos
    { nombre: "Carmenere Sauvignon 750 ML (Terruño)", precio: "$30.000", descripcion: "Vino" },
    { nombre: "Carmenere (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Cabernet Sauvignon (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Merlot (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Late Harvest 375ml", precio: "$17.000", descripcion: "Vino" },
    { nombre: "Castillo de Molina 500ml", precio: "$16.000", descripcion: "Vino" },
    { nombre: "Carmenere (Medalla Real Reserva)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Cabernet Sauvignon (Medalla Real)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Merlot (Medalla Real)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Carmenere (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Cabernet (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Merlot (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Carmenere Misiones de Rengo", precio: "$18.000", descripcion: "Medium sweet" },
    { nombre: "Mision Red Blend", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Cabernet Misiones de Rengo", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Merlot Misiones de Rengo", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Gran 120", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Carmen Carmenere (Frida Kahlo)", precio: "$15.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo 375 ML", precio: "$6.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo 187ML", precio: "$3.800", descripcion: "Vino" },
    { nombre: "Santa Emiliana Cabernet Sauvignon 375 ML", precio: "$8.000", descripcion: "Vino" },
    // Tragos
    { nombre: "Pisco Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Mango Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Maracuyá Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Catedral", precio: "$7.800", descripcion: "Trago" },
    { nombre: "Mojito", precio: "$6.000", descripcion: "Trago" },
    { nombre: "Vaina", precio: "$5.800", descripcion: "Trago" },
    { nombre: "Amaretto Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Corto de Pisco Mistral 40°", precio: "$6.000", descripcion: "Sin bebida" },
    { nombre: "Corto de Mistral 35°", precio: "$5.000", descripcion: "Sin bebida" },
    { nombre: "Corto Ron Havana Añejo", precio: "$5.000", descripcion: "Sin bebida" },
    { nombre: "Corto Vodka", precio: "$6.000", descripcion: "Sin bebida" },
    { nombre: "Pisco Sour 1 Litro (solo delivery)", precio: "$18.900", descripcion: "Trago" },
    { nombre: "Sangría de 1 Litro", precio: "$15.000", descripcion: "Trago" },
    // Cervezas
    { nombre: "Cervezas Individuales", precio: "$3.800", descripcion: "Royal / Heineken / Corona / Sol / Zero alcohol" },
    { nombre: "Kunstmann Torobayo", precio: "$5.000", descripcion: "Cerveza artesanal" },
    { nombre: "Austral Calafate", precio: "$5.200", descripcion: "Cerveza artesanal" },
    { nombre: "Shop Stella", precio: "$4.000", descripcion: "Cerveza" },
    { nombre: "Shop Heineken", precio: "$4.200", descripcion: "Cerveza" },
    { nombre: "Shop Kalafate", precio: "$5.200", descripcion: "Cerveza" },
    { nombre: "Cerveza de 1 Litro", precio: "$4.800", descripcion: "" },
    { nombre: "Michelada", precio: "$4.800", descripcion: "" },
    // Vinos
    { nombre: "Botella Vino Individual", precio: "$3.300", descripcion: "Vino" },
    { nombre: "Botella Vino Mediano", precio: "$4.800", descripcion: "Vino" },
    { nombre: "Botella Vino Carmenere", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Late Harvest", precio: "$17.000", descripcion: "Vino" },
    { nombre: "Vino Carmen Gran Reserva", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Vino Terruño Carmenere", precio: "$30.000", descripcion: "Vino" },
    { nombre: "Vino Blanco Castillo Molina 500cc", precio: "$18.500", descripcion: "Vino" },
    { nombre: "Vino Blanco Concha y Toro 600cc", precio: "$17.000", descripcion: "Vino" },
    // Promos 2x1
    { nombre: "2x Corto de Pisco Mistral 40°", precio: "$8.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Mistral 35°", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Ron Havana Añejo", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Vodka", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Shop Stella", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Shop Heineken", precio: "$7.500", descripcion: "Promo 2x1" },
  ],
  "carta-tarde": [
    // Platos a la Carta
    { nombre: "Ceviche a lo Peruano", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Ceviche Chileno", precio: "$14.300", descripcion: "Platos a la Carta" },
    { nombre: "Reineta a la Mantequilla", precio: "$12.000", descripcion: "Platos a la Carta" },
    { nombre: "Lomo + Agregado", precio: "$12.800", descripcion: "Platos a la Carta" },
    { nombre: "Salmón en Salsa de Alcaparra", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Costillar + Agregado", precio: "$10.800", descripcion: "Platos a la Carta" },
    { nombre: "Chorillana Individual", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Carne Mechada + Agregado", precio: "$9.800", descripcion: "Platos a la Carta" },
    { nombre: "Lomo al Vino con Salsa de Champiñón", precio: "$12.000", descripcion: "Platos a la Carta" },
    { nombre: "Chuleta Parrillera + Agregado", precio: "$8.800", descripcion: "Platos a la Carta" },
    { nombre: "Chorillana para 2 Personas", precio: "$21.000", descripcion: "Platos a la Carta" },
    { nombre: "Lomo Saltado", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Reineta a lo Macho", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Arroz Chaufa de Lomo", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Tallarín Saltado Carne o Pollo", precio: "$13.500", descripcion: "Platos a la Carta" },
    { nombre: "Lomo Vetado a lo Pobre", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Pollo a lo Pobre", precio: "$12.800", descripcion: "Platos a la Carta" },
    { nombre: "Pollo a la Plancha + Agregado", precio: "$10.000", descripcion: "Platos a la Carta" },
    { nombre: "Risotto de Marisco", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Filete Mar y Tierra", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Salsa Alcaparra Adicional", precio: "$2.000", descripcion: "Platos a la Carta" },
    // Clásicos para Compartir
    { nombre: "Empanadas Queso (8 unidades)", precio: "$5.800", descripcion: "Compartir" },
    { nombre: "Camarón al Pilpil", precio: "$7.800", descripcion: "Compartir" },
    { nombre: "Chorrillana Clásica", precio: "$14.800", descripcion: "Compartir" },
    { nombre: "Papas Suprime (Queso-Orégano individual)", precio: "$4.800", descripcion: "Compartir" },
    { nombre: "Aros de Cebolla (10 unidades)", precio: "$2.800", descripcion: "Compartir" },
    { nombre: "Mini Sopaipillas", precio: "$4.500", descripcion: "Compartir" },
    { nombre: "Empanadas", precio: "$3.000", descripcion: "Mechada queso / Champiñón queso / Queso / Napolitana / Pino" },
    { nombre: "Papas Fritas Chica", precio: "$4.800", descripcion: "Compartir" },
    { nombre: "Papas Fritas Grande", precio: "$6.000", descripcion: "Compartir" },
    // Tablas para 2
    { nombre: "Tabla Fría Aceitunas, Queso, Salame, Tostadas, Frutos Secos", precio: "$13.800", descripcion: "Tabla para 2" },
    { nombre: "Tabla Lomo Saltado con Papas Fritas", precio: "$16.800", descripcion: "Tabla para 2" },
    { nombre: "Tabla Caliente Carne, Pollo y Papas Fritas", precio: "$14.800", descripcion: "Tabla para 2" },
    // Pastas
    { nombre: "Tallarines a la Boloñesa + Huevo Frito", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines al Pesto", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines Alfredo", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines con Mechada", precio: "$9.500", descripcion: "Pasta" },
    { nombre: "Tallarines en Salsa de Camarones", precio: "$10.800", descripcion: "Pasta" },
    { nombre: "Pasta en Salsa de Champiñones", precio: "$8.900", descripcion: "Pasta" },
    // Tragos
    { nombre: "Pisco Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Mango Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Maracuyá Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Catedral", precio: "$7.800", descripcion: "Trago" },
    { nombre: "Mojito", precio: "$6.000", descripcion: "Trago" },
    { nombre: "Vaina", precio: "$5.800", descripcion: "Trago" },
    { nombre: "Amaretto Sour", precio: "$4.800", descripcion: "Trago" },
    { nombre: "Corto de Pisco Mistral 40°", precio: "$6.000", descripcion: "Sin bebida" },
    { nombre: "Corto de Mistral 35°", precio: "$5.000", descripcion: "Sin bebida" },
    { nombre: "Corto Ron Havana Añejo", precio: "$5.000", descripcion: "Sin bebida" },
    { nombre: "Corto Vodka", precio: "$6.000", descripcion: "Sin bebida" },
    { nombre: "Cervezas Individuales", precio: "$3.800", descripcion: "Royal / Heineken / Corona / Sol / Zero alcohol" },
    { nombre: "Kunstmann Torobayo", precio: "$5.000", descripcion: "Cerveza artesanal" },
    { nombre: "Austral Calafate", precio: "$5.200", descripcion: "Cerveza artesanal" },
    { nombre: "Shop Stella", precio: "$4.000", descripcion: "Cerveza" },
    { nombre: "Shop Heineken", precio: "$4.200", descripcion: "Cerveza" },
    { nombre: "Shop Kalafate", precio: "$5.200", descripcion: "Cerveza" },
    { nombre: "Cerveza de 1 Litro", precio: "$4.800", descripcion: "" },
    { nombre: "Michelada", precio: "$4.800", descripcion: "" },
    { nombre: "Pisco Sour 1 Litro (solo delivery)", precio: "$18.900", descripcion: "" },
    { nombre: "Sangría de 1 Litro", precio: "$15.000", descripcion: "" },
    { nombre: "Vino Individual", precio: "$3.500", descripcion: "Vino" },
    { nombre: "Vino Mediano", precio: "$5.800", descripcion: "Vino" },
    { nombre: "Vino Carmenere", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Late Harvest", precio: "$17.000", descripcion: "Vino" },
    { nombre: "Vino Carmen Gran Reserva", precio: "$21.000", descripcion: "Vino" },
    { nombre: "Vino Terruño Carmenere", precio: "$30.000", descripcion: "Vino" },
    // Promos 2x1
    { nombre: "2x Corto de Pisco Mistral 40°", precio: "$8.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Mistral 35°", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Ron Havana Añejo", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Corto Vodka", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Shop Stella", precio: "$7.000", descripcion: "Promo 2x1" },
    { nombre: "2x Shop Heineken", precio: "$7.500", descripcion: "Promo 2x1" },
    // Carta de Vinos
    { nombre: "Carmenere Sauvignon 750 ML (Terruño)", precio: "$30.000", descripcion: "Vino" },
    { nombre: "Carmenere (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Cabernet Sauvignon (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Merlot (Concha y Toro The Wine)", precio: "$25.000", descripcion: "Vino" },
    { nombre: "Late Harvest 375ml", precio: "$17.000", descripcion: "Vino" },
    { nombre: "Castillo de Molina 500ml", precio: "$16.000", descripcion: "Vino" },
    { nombre: "Carmenere (Medalla Real Reserva)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Cabernet Sauvignon (Medalla Real)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Merlot (Medalla Real)", precio: "$22.000", descripcion: "Vino" },
    { nombre: "Carmenere (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Cabernet (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Merlot (Casillero del Diablo)", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Carmenere Misiones de Rengo", precio: "$18.000", descripcion: "Medium sweet" },
    { nombre: "Mision Red Blend", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Cabernet Misiones de Rengo", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Merlot Misiones de Rengo", precio: "$18.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Gran 120", precio: "$12.000", descripcion: "Vino" },
    { nombre: "Carmen Carmenere (Frida Kahlo)", precio: "$15.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo 375 ML", precio: "$6.000", descripcion: "Vino" },
    { nombre: "Mision de Rengo 187ML", precio: "$3.800", descripcion: "Vino" },
    { nombre: "Santa Emiliana Cabernet Sauvignon 375 ML", precio: "$8.000", descripcion: "Vino" },
  ],
  "once": [
    // Once
    { nombre: "Paila Huevo + Café o Té", precio: "$4.500", descripcion: "Once" },
    { nombre: "Omelette + 1 Agregado + Café o Té", precio: "$5.500", descripcion: "Once" },
    { nombre: "Torta del Día + Café o Té", precio: "$5.500", descripcion: "Once" },
    { nombre: "Wafles con Fruta + Café o Té", precio: "$5.800", descripcion: "Once" },
    { nombre: "Tostadas con Palta + Café o Té", precio: "$4.800", descripcion: "Once" },
    { nombre: "Tostadas con Mermelada y Mantequilla + Café o Té", precio: "$4.500", descripcion: "Once" },
    { nombre: "Paila Queso + Café o Té", precio: "$4.300", descripcion: "Once" },
    { nombre: "Sandwich Queso Fresco", precio: "$3.500", descripcion: "Once" },
    { nombre: "Palta / Jamón / Queso / Tocino / Huevo", precio: "$1.800", descripcion: "Adicionales" },
    // Sandwich + Papas Fritas
    { nombre: "Mechada Palta", precio: "$7.000", descripcion: "Sandwich + Papas" },
    { nombre: "Mechada Tomate", precio: "$6.800", descripcion: "Sandwich + Papas" },
    { nombre: "Mechada Italiana", precio: "$7.500", descripcion: "Sandwich + Papas" },
    { nombre: "Churrasco Italiano", precio: "$7.500", descripcion: "Sandwich + Papas" },
    { nombre: "Barros Luco", precio: "$5.200", descripcion: "Sandwich + Papas" },
    { nombre: "Chacarero", precio: "$6.800", descripcion: "Sandwich + Papas" },
    { nombre: "Barros Jarpa", precio: "$4.800", descripcion: "Sandwich + Papas" },
    { nombre: "Ave Mayo", precio: "$4.200", descripcion: "Sandwich + Papas" },
    { nombre: "Churrasco Solo", precio: "$4.800", descripcion: "Sandwich + Papas" },
    { nombre: "Churrasco Palta Mayo", precio: "$6.500", descripcion: "Sandwich + Papas" },
    { nombre: "Sandwich Vegano", precio: "$6.800", descripcion: "Sandwich + Papas" },
    { nombre: "Completo Italiano + Papas Fritas", precio: "$3.800", descripcion: "Sandwich + Papas" },
    // Postres
    { nombre: "Torta Tres Leches", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Tiramisú", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Crema Volteada", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Manzana", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Frambuesa", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Kuchen de Nueces", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Ricotta", precio: "$4.000", descripcion: "Postre" },
    { nombre: "Frappuccino", precio: "$5.800", descripcion: "Postre" },
    { nombre: "Café con Helado", precio: "$5.800", descripcion: "Postre" },
    { nombre: "Volcán", precio: "$5.800", descripcion: "Postre" },
    { nombre: "Copa de Helado (2 sabores)", precio: "$2.900", descripcion: "Postre" },
    { nombre: "Copa de Helado con Salsa", precio: "$4.500", descripcion: "2 sabores, crema chantilly, salsa de chocolate o frambuesa" },
    // Jugos y Bebidas
    { nombre: "Jugos Naturales", precio: "$4.000", descripcion: "Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana" },
    { nombre: "Limonada Cremosa", precio: "$5.000", descripcion: "" },
    { nombre: "Jugo Guallarauco", precio: "$4.800", descripcion: "" },
    { nombre: "Jugo Watts", precio: "$2.500", descripcion: "" },
    { nombre: "Jugo con Leche", precio: "$5.800", descripcion: "Sabor a elección" },
    { nombre: "Bebidas 1/4", precio: "$4.800", descripcion: "" },
    { nombre: "Bebidas en Lata", precio: "$2.000", descripcion: "" },
    { nombre: "Bebidas Express", precio: "$1.700", descripcion: "" },
    { nombre: "Red Bull", precio: "$3.000", descripcion: "" },
    { nombre: "Agua Mineral", precio: "$1.700", descripcion: "" },
    { nombre: "Agua Mineral Vidrio", precio: "$2.000", descripcion: "" },
    { nombre: "Agua Mineral Por Venir", precio: "$2.500", descripcion: "" },
    { nombre: "Agua Perrier", precio: "$3.500", descripcion: "" },
    // Café Kimbo
    { nombre: "Espresso", precio: "$2.200", descripcion: "Café Kimbo" },
    { nombre: "Espresso Doble", precio: "$3.200", descripcion: "Café Kimbo" },
    { nombre: "Americano", precio: "$2.900", descripcion: "Café Kimbo" },
    { nombre: "Capuccino", precio: "$3.200", descripcion: "Café Kimbo" },
    { nombre: "Cortado", precio: "$2.900", descripcion: "Café Kimbo" },
    { nombre: "Cortado Doble", precio: "$3.500", descripcion: "Café Kimbo" },
    { nombre: "Café con Leche", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Latte", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Mocaccino", precio: "$3.800", descripcion: "Café Kimbo" },
    { nombre: "Tetera de Té para Dos", precio: "$4.800", descripcion: "Ceylan / Canela / Frutilla" },
    // Bajativos
    { nombre: "Manzanilla", precio: "$1.800", descripcion: "Bajativo" },
    { nombre: "Manzanilla Frappe", precio: "$1.800", descripcion: "Bajativo" },
    { nombre: "Menta", precio: "$1.800", descripcion: "Bajativo" },
    { nombre: "Menta Frappe", precio: "$1.800", descripcion: "Bajativo" },
    { nombre: "Bitter", precio: "$1.800", descripcion: "Bajativo" },
    { nombre: "Araucano", precio: "$1.800", descripcion: "Bajativo" },
  ],
  "carta-sabado": [
    // Platos de Fondo
    { nombre: "Cazuela de Vacuno", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Cazuela de Pollo", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Ají de Gallina", precio: "$6.500", descripcion: "Con arroz y papa cocida" },
    { nombre: "Porotos Granados con Pilco", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Porotos con Rienda y Longaniza", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Chuleta Parrillera", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Reineta Frita o Sudada", precio: "$6.500", descripcion: "Platos de Fondo" },
    { nombre: "Empanada (Unidad)", precio: "$3.800", descripcion: "Pino / Champiñón / Mechada" },
    { nombre: "Colación", precio: "$6.500", descripcion: "" },
    { nombre: "Ejecutivo", precio: "$8.500", descripcion: "" },
    // Hipocalóricos
    { nombre: "Ensalada Pasta Pavo", precio: "$6.500", descripcion: "Mix lechuga, cherry, cebolla morada, palta, choclo" },
    { nombre: "Gohan con Pollo", precio: "$7.000", descripcion: "Arroz, palta, queso filadelfia, pollo, salsa teriyaki" },
    { nombre: "Gohan con Camarones", precio: "$8.000", descripcion: "Arroz, palta, queso filadelfia, camarón, salsa teriyaki" },
    { nombre: "Ensalada César con Camarones", precio: "$8.000", descripcion: "" },
    { nombre: "Ensalada César con Pollo", precio: "$7.000", descripcion: "" },
    // Platos a la Carta
    { nombre: "Ceviche de Reineta Peruano", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Ceviche Chileno", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Reineta a la Mantequilla", precio: "$13.900", descripcion: "Platos a la Carta" },
    { nombre: "Reineta a lo Macho", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Salmón a la Plancha", precio: "$13.900", descripcion: "Platos a la Carta" },
    { nombre: "Salmón a lo Macho", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Risotto de Mariscos", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Lomo Saltado", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Chorillana Individual", precio: "$13.800", descripcion: "Platos a la Carta" },
    { nombre: "Lomo Vetado a lo Pobre", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Lomo Vetado a la Pimienta", precio: "$14.800", descripcion: "Platos a la Carta" },
    { nombre: "Pollo a lo Pobre", precio: "$12.800", descripcion: "Platos a la Carta" },
    { nombre: "Milanesa de Vacuno", precio: "$12.800", descripcion: "Con papas fritas y ensalada" },
    { nombre: "Filete Mar y Tierra", precio: "$15.800", descripcion: "Platos a la Carta" },
    { nombre: "Fetuccini Huancaína c/ Lomo", precio: "$14.800", descripcion: "Platos a la Carta" },
    // Pastas
    { nombre: "Tallarines a la Boloñesa + Huevo Frito", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines al Pesto", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines Alfredo", precio: "$8.900", descripcion: "Pasta" },
    { nombre: "Tallarines con Mechada", precio: "$9.500", descripcion: "Pasta" },
    { nombre: "Tallarines en Salsa de Camarones", precio: "$10.800", descripcion: "Pasta" },
    { nombre: "Fetuccini Huancaína c/ Pollo", precio: "$12.800", descripcion: "Pasta" },
    // Bebidas
    { nombre: "Agua Mineral / Sin Gas", precio: "$1.500", descripcion: "Bebida" },
    { nombre: "Jugo Néctar", precio: "$1.800", descripcion: "Bebida" },
    { nombre: "Bebida en Lata", precio: "$2.000", descripcion: "Bebida" },
    { nombre: "Bebida Vidrio", precio: "$2.500", descripcion: "Bebida" },
    { nombre: "Jugo Natural del Día", precio: "$2.500", descripcion: "Bebida" },
    { nombre: "Jugo Natural Grande", precio: "$4.500", descripcion: "Bebida" },
  ],
};

function CartaItemRow({
  item, idx, onChange, onDelete, dualPrice = false,
}: {
  item: CartaItem; idx: number;
  onChange: (idx: number, field: keyof CartaItem, val: string) => void;
  onDelete: (idx: number) => void;
  dualPrice?: boolean;
}) {
  return (
    <div className="mb-2 bg-white border border-stone-100 rounded-2xl px-4 py-3 active:bg-stone-50 transition-colors">
      {/* Cabecera de columnas */}
      <div className="flex gap-2 items-center mb-1">
        <div className="flex-1" />
        {dualPrice ? (
          <>
            <span className="w-[78px] text-[10px] font-bold text-stone-400 uppercase tracking-wider text-right shrink-0">Colación</span>
            <span className="w-[78px] text-[10px] font-bold text-stone-400 uppercase tracking-wider text-right shrink-0">Ejecutivo</span>
          </>
        ) : (
          <span className="w-[88px] text-[10px] font-bold text-stone-400 uppercase tracking-wider text-right shrink-0">Precio</span>
        )}
        <div className="w-9" />
      </div>
      {/* Fila principal */}
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={item.nombre}
          onChange={(e) => onChange(idx, "nombre", e.target.value)}
          placeholder="Nombre de la opción"
          className="flex-1 bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[15px] text-stone-800 outline-none min-w-0"
        />
        {dualPrice ? (
          <>
            <input
              type="text"
              value={item.precioColacion ?? ""}
              onChange={(e) => onChange(idx, "precioColacion", e.target.value)}
              placeholder="$6.500"
              className="w-[78px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[14px] font-bold text-amber-700 outline-none text-right shrink-0"
            />
            <input
              type="text"
              value={item.precioEjecutivo ?? ""}
              onChange={(e) => onChange(idx, "precioEjecutivo", e.target.value)}
              placeholder="$8.500"
              className="w-[78px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[14px] font-bold text-green-700 outline-none text-right shrink-0"
            />
          </>
        ) : (
          <input
            type="text"
            value={item.precio}
            onChange={(e) => onChange(idx, "precio", e.target.value)}
            placeholder="$0.000"
            className="w-[88px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[14px] font-bold text-amber-700 outline-none text-right shrink-0"
          />
        )}
        <button
          type="button"
          onClick={() => onDelete(idx)}
          className="w-9 h-9 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0"
        >
          <Trash2 size={16} />
        </button>
      </div>
      {/* Descripción */}
      <input
        type="text"
        value={item.descripcion}
        onChange={(e) => onChange(idx, "descripcion", e.target.value)}
        placeholder="Descripción (opcional)"
        className="w-full bg-transparent border-none py-1 text-xs text-stone-400 outline-none mt-0.5"
      />
    </div>
  );
}

function CartaSeccionEditor({
  seccion, data, onChange,
}: {
  seccion: typeof CARTA_SECCIONES[number];
  data: CartaSectionData;
  onChange: (d: CartaSectionData) => void;
}) {
  // dualPrice por ítem: solo cuando tiene precioEjecutivo
  const isDualPrice = (item: CartaItem) => seccion.id === "menu-dia" && !!item.precioEjecutivo;
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateItem = (idx: number, field: keyof CartaItem, val: string) => {
    const next = [...data.items];
    next[idx] = { ...next[idx], [field]: val };
    onChange({ items: next });
  };

  const deleteItem = (idx: number) => {
    onChange({ items: data.items.filter((_, i) => i !== idx) });
  };

  const addItem = () => {
    onChange({ items: [...data.items, { nombre: "", precio: "", descripcion: "" }] });
  };

  const isFirstRender = useRef(true);

  // Auto-save a DynamoDB con debounce (no en carga inicial)
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving(true);
    saveTimer.current = setTimeout(async () => {
      try {
        await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fecha: `carta-${seccion.id}`, items: data.items }),
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch { /* silencioso */ }
      finally { setSaving(false); }
    }, 1200);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <div className="bg-white border-2 border-stone-200 rounded-2xl overflow-hidden mb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-stone-50 hover:bg-stone-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{seccion.emoji}</span>
          <span className="font-bold text-stone-800 text-sm uppercase tracking-wide">{seccion.label}</span>
          <span className="text-xs text-stone-400 font-medium">({data.items.length} opciones)</span>
        </div>
        <div className="flex items-center gap-2">
          {saving && <span className="text-xs text-stone-400 flex items-center gap-1"><Loader2 size={11} className="animate-spin" /> Guardando…</span>}
          {saved && <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={11} /> Guardado</span>}
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4">
              {data.items.map((item, idx) => (
                <CartaItemRow key={idx} item={item} idx={idx} onChange={updateItem} onDelete={deleteItem} dualPrice={isDualPrice(item)} />
              ))}
              {data.items.length === 0 && (
                <p className="text-xs text-stone-400 italic text-center py-3">Sin opciones — agrega uno</p>
              )}
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-2 rounded-xl font-bold transition-colors mt-2"
              >
                <Plus size={13} /> Agregar opción
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── CONSTANTES DE DISEÑO CARTA PREVIEW ──────────────────────────────────────
const CP = {
  bg: "#f5edd8",
  gold: "#c8a96e",
  dark: "#2a2015",
  headerBg: "#c4622d",
  headerText: "#fff",
  sectionColors: {
    desayuno:       { bg: "#fff9f0", border: "#e8d5b0", label: "#c4622d" },
    "menu-dia":     { bg: "#e8f5e9", border: "#a5d6a7", label: "#2e7d32" },
    "carta-tarde":  { bg: "#fff3e0", border: "#ffcc80", label: "#e65100" },
    once:           { bg: "#fce4ec", border: "#f48fb1", label: "#880e4f" },
    "carta-sabado": { bg: "#fffbeb", border: "#fcd34d", label: "#b45309" },
  } as Record<string, { bg: string; border: string; label: string }>,
  serif: "'Playfair Display', Georgia, serif",
  serif2: "'Cormorant Garamond', Georgia, serif",
};
const PATTERN_CARTA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%23c8a96e' fill-opacity='0.08'%3E%3Cpath d='M0 0h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 4h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 8h4v4H0zm16 0h4v4h-4zm16 0h4v4h-4zM4 12h4v4H4zm8 0h4v4h-4zm16 0h4v4h-4zM0 16h4v4H0zm8 8h4v4H8zm16-8h4v4h-4zM4 20h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 24h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 28h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 32h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 36h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z'/%3E%3C%2Fg%3E%3C%2Fsvg%3E")`;

// ─── CARTA HOJA — A4 landscape exacto, todo el contenido en 1 página ──────────
// A4 landscape: 297mm × 210mm. Con padding 6mm: contenido = 285mm × 198mm
// Header ≈ 18mm, Footer ≈ 10mm → área ítems ≈ 170mm
const ITEM_AREA_HEIGHT = "162mm";

function CartaHoja({
  secA, secB, titulo, carta, id,
}: {
  secA: CartaSeccion; secB: CartaSeccion | null; titulo: string; carta: CartaState; id: string;
}) {
  // Calcula número óptimo de columnas para que todo quepa
  const getColCount = (secId: CartaSeccion) => {
    const n = (carta[secId]?.items ?? CARTA_BASE[secId]).length;
    if (n > 55) return 4;
    if (n > 35) return 3;
    if (n > 18) return 2;
    return 1;
  };

  const SeccionBloque = ({ secId }: { secId: CartaSeccion }) => {
    const s = CARTA_SECCIONES.find((x) => x.id === secId)!;
    const c = CP.sectionColors[secId];
    const items = carta[secId]?.items ?? CARTA_BASE[secId];
    const cols = getColCount(secId);
    // Altura del área de ítems: total - título sección (~16px) - 2px border
    return (
      <div style={{ flex: 1, minWidth: 0, backgroundColor: c.bg, border: `1px solid ${c.border}`, borderRadius: 4, padding: "4px 7px", height: ITEM_AREA_HEIGHT, overflow: "hidden", boxSizing: "border-box" as const }}>
        <div style={{ fontFamily: CP.serif, fontWeight: 700, fontSize: 10, color: c.label, letterSpacing: "0.07em", textTransform: "uppercase" as const, marginBottom: 3, paddingBottom: 2, borderBottom: `1px solid ${c.border}` }}>
          {s.emoji} {s.label}
        </div>
        <div style={{
          columnCount: cols,
          columnGap: 6,
          columnRule: `1px solid ${c.border}`,
          columnFill: "auto" as const,
          height: "calc(100% - 20px)",
          overflow: "hidden",
        }}>
          {items.map((item, i) => (
            <div key={i} style={{ breakInside: "avoid", marginBottom: 1.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2 }}>
                <span style={{ fontFamily: CP.serif2, fontSize: 8.5, color: CP.dark, lineHeight: 1.25, flex: 1 }}>{item.nombre}</span>
                <span style={{ fontFamily: CP.serif, fontWeight: 700, fontSize: 7.5, color: "#9a7d3a", whiteSpace: "nowrap" as const, flexShrink: 0 }}>
                  {item.precioColacion || item.precio}{item.precioEjecutivo ? `/${item.precioEjecutivo}` : ""}
                </span>
              </div>
              {item.descripcion && (
                <div style={{ fontFamily: CP.serif2, fontSize: 7, color: "#7a6a4a", fontStyle: "italic", lineHeight: 1.15 }}>{item.descripcion}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      id={id}
      data-carta-page="true"
      style={{
        width: "285mm",
        height: "198mm",
        position: "relative",
        backgroundColor: CP.bg,
        backgroundImage: PATTERN_CARTA,
        padding: "6mm 8mm 5mm",
        boxSizing: "border-box" as const,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 4, border: `1px solid ${CP.gold}`, borderRadius: 5, pointerEvents: "none" as const, zIndex: 1 }} />
      <div style={{ position: "absolute", inset: 7, border: `0.5px solid #dfc090`, borderRadius: 3, pointerEvents: "none" as const, zIndex: 1 }} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, paddingBottom: 3, borderBottom: `0.5px solid ${CP.gold}`, position: "relative", zIndex: 2 }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", border: `1.5px solid ${CP.gold}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 2, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.2)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: CP.serif, fontSize: 12, fontWeight: 700, color: CP.dark, letterSpacing: "0.18em", lineHeight: 1 }}>TINKU</div>
          <div style={{ fontFamily: CP.serif2, fontSize: 7.5, color: "#8a7a5a", fontStyle: "italic" }}>Restobar</div>
        </div>
        <div style={{ textAlign: "center", flex: 1 }}>
          <div style={{ fontFamily: CP.serif, fontSize: 11, fontWeight: 700, color: CP.headerBg, letterSpacing: "0.1em", textTransform: "uppercase" as const }}>{titulo}</div>
          <div style={{ fontFamily: CP.serif2, fontSize: 7.5, color: "#8a7a5a", fontStyle: "italic", marginTop: 1 }}>
            {CARTA_SECCIONES.find(x => x.id === secA)?.label} · {CARTA_SECCIONES.find(x => x.id === secB)?.label}
          </div>
        </div>
        <div style={{ width: 28, height: 28, borderRadius: "50%", border: `1.5px solid ${CP.gold}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 2, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.2)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
        </div>
      </div>

      {/* 1 o 2 secciones en fila — altura fija */}
      <div style={{ display: "flex", gap: 7, position: "relative", zIndex: 2, alignItems: "stretch" }}>
        <SeccionBloque secId={secA} />
        {secB !== null && <SeccionBloque secId={secB} />}
      </div>

      {/* Footer */}
      <div style={{ position: "absolute", bottom: 8, left: 16, right: 16, display: "flex", alignItems: "center", gap: 6, zIndex: 2 }}>
        <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to right, transparent, ${CP.gold})` }} />
        <div style={{ fontFamily: CP.serif2, fontSize: 7, color: "#8a7a5a", fontStyle: "italic" }}>
          +56 9 8905 8820 · Nueva Extremadura #4402, Quinta Normal · tinkubar.cl
        </div>
        <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to left, transparent, ${CP.gold})` }} />
      </div>
    </div>
  );
}

// ─── TIPOS MENÚ DÍA Y MENÚ SÁBADO ────────────────────────────────────────────

type MenuDiaSeccion = "platos-fondo" | "menu-vegano" | "menu-director";
interface MenuDiaItem { nombre: string; precioColacion: string; precioEjecutivo: string; precio: string; }
interface MenuDiaData { items: MenuDiaItem[] }
type MenuDiaState = Record<MenuDiaSeccion, MenuDiaData>;

const MENU_DIA_SECCIONES: { id: MenuDiaSeccion; label: string; color: string; desc?: string; dual: boolean }[] = [
  { id: "platos-fondo",   label: "Platos de Fondo",  color: "border-amber-200",  dual: true },
  { id: "menu-vegano",    label: "Menú Vegano",       color: "border-green-200",  dual: true },
  { id: "menu-director",  label: "Menú Director",     color: "border-stone-200",  dual: false, desc: "Incluye: ensalada, consomé, plato de fondo, postres y bebida." },
];

const mkDual = (nombre: string): MenuDiaItem => ({ nombre, precioColacion: "$6.500", precioEjecutivo: "$8.500", precio: "" });
const mkUnico = (nombre: string, precio: string): MenuDiaItem => ({ nombre, precio, precioColacion: "", precioEjecutivo: "" });

const MENU_DIA_DEFAULT: MenuDiaState = {
  "platos-fondo": { items: [
    mkDual("Chuleta Parrillera"),
    mkDual("Palta Reina de Atún"),
    mkDual("Cazuela de Vacuno"),
    mkDual("Ají de Gallina"),
    mkDual("Porotos Granados con Pilco"),
    mkDual("Porotos con Rienda y Longaniza"),
    mkUnico("Empanada (Unidad)", "$3.800"),
    mkUnico("Pollo a la Plancha (Colación)", "$7.500"),
    mkUnico("Pollo a la Plancha (Menú)", "$9.200"),
  ]},
  "menu-vegano": { items: [
    mkDual("Ensalada César Vegana"),
    mkDual("Porotos Granados con Pilco"),
    mkDual("Hamburguesa de Soya"),
  ]},
  "menu-director": { items: [
    mkUnico("Lomo al Vino con Champiñones", "$12.800"),
    mkUnico("Costillar Asado", "$12.800"),
    mkUnico("Carne Mechada", "$12.800"),
    mkUnico("Salmón a la Plancha", "$15.800"),
    mkUnico("Reineta Frita o Plancha", "$15.800"),
    mkUnico("Reineta a lo Macho", "$15.800"),
    mkUnico("Risotto de Marisco", "$15.800"),
    mkUnico("Filete Mar y Tierra", "$15.800"),
  ]},
};

function EditorMenuDia({ data, setData }: { data: MenuDiaState; setData: React.Dispatch<React.SetStateAction<MenuDiaState>> }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirst = useRef(true);

  // Cargar desde DynamoDB al montar
  useEffect(() => {
    fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=menu-dia-editable")
      .then((r) => r.json())
      .then((d: unknown) => {
        const rec = d as Record<string, unknown>;
        if (rec && Array.isArray(rec["platos-fondo"]) && (rec["platos-fondo"] as MenuDiaItem[]).length > 0) {
          setData({
            "platos-fondo":  { items: (rec["platos-fondo"]  as MenuDiaItem[]) },
            "menu-vegano":   { items: (rec["menu-vegano"]   as MenuDiaItem[]) ?? [] },
            "menu-director": { items: (rec["menu-director"] as MenuDiaItem[]) ?? [] },
          });
        } else {
          setData(MENU_DIA_DEFAULT);
        }
        setLoading(false);
      })
      .catch(() => { setData(MENU_DIA_DEFAULT); setLoading(false); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save con debounce
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving(true);
    saveTimer.current = setTimeout(async () => {
      try {
        await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fecha: "menu-dia-editable",
            "platos-fondo":  data["platos-fondo"].items,
            "menu-vegano":   data["menu-vegano"].items,
            "menu-director": data["menu-director"].items,
          }),
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch { /* silencioso */ }
      finally { setSaving(false); }
    }, 1000);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const updateItem = (sec: MenuDiaSeccion, idx: number, field: keyof MenuDiaItem, val: string) =>
    setData((prev) => {
      const next = [...prev[sec].items];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, [sec]: { items: next } };
    });

  const addItem = (sec: MenuDiaSeccion) =>
    setData((prev) => ({ ...prev, [sec]: { items: [...prev[sec].items, mkDual("")] } }));

  const removeItem = (sec: MenuDiaSeccion, idx: number) =>
    setData((prev) => ({ ...prev, [sec]: { items: prev[sec].items.filter((_, i) => i !== idx) } }));

  if (loading) return <div className="flex justify-center py-6"><Loader2 size={24} className="animate-spin text-amber-500" /></div>;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">Editar Menú Día</span>
          <div className="flex-1 h-px bg-stone-200 w-16" />
        </div>
        <div className="flex items-center gap-2">
          {saving && <span className="text-xs text-stone-400 flex items-center gap-1"><Loader2 size={11} className="animate-spin" /> Guardando…</span>}
          {saved  && <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={11} /> Guardado</span>}
        </div>
      </div>

      {MENU_DIA_SECCIONES.map((sec) => (
        <div key={sec.id} className={`bg-white border-2 ${sec.color} rounded-2xl p-4 mb-3`}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm font-bold text-stone-700 uppercase tracking-wider">{sec.label}</span>
              {sec.desc && <p className="text-xs text-stone-400 italic mt-0.5">{sec.desc}</p>}
            </div>
            <button type="button" onClick={() => addItem(sec.id)}
              className="flex items-center gap-1 text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-lg font-bold transition-colors">
              <Plus size={13} /> Agregar
            </button>
          </div>
          <div className="space-y-2">
            {data[sec.id].items.map((item, idx) => (
              <div key={idx} className="mb-2 bg-stone-50 border border-stone-100 rounded-2xl px-4 py-3">
                <div className="flex gap-2 items-center mb-1">
                  <div className="flex-1" />
                  {sec.dual && !item.precio ? (
                    <>
                      <span className="w-[72px] text-[10px] font-bold text-stone-400 uppercase text-right shrink-0">Colación</span>
                      <span className="w-[72px] text-[10px] font-bold text-stone-400 uppercase text-right shrink-0">Ejecutivo</span>
                    </>
                  ) : (
                    <span className="w-[88px] text-[10px] font-bold text-stone-400 uppercase text-right shrink-0">Precio</span>
                  )}
                  <div className="w-9" />
                </div>
                {/* Columnas adaptativas por ítem: dual si tiene precioColacion, único si tiene precio */}
                <div className="flex gap-2 items-center">
                      <input type="text" value={item.nombre}
                        onChange={(e) => updateItem(sec.id, idx, "nombre", e.target.value)}
                        placeholder="Nombre del plato"
                        className="flex-1 bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-sm text-stone-800 outline-none min-w-0" />
                      {sec.dual && !item.precio ? (
                        <>
                          <input type="text" value={item.precioColacion}
                            onChange={(e) => updateItem(sec.id, idx, "precioColacion", e.target.value)}
                            placeholder="$6.500"
                            className="w-[72px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-sm font-bold text-amber-700 outline-none text-right shrink-0" />
                          <input type="text" value={item.precioEjecutivo}
                            onChange={(e) => updateItem(sec.id, idx, "precioEjecutivo", e.target.value)}
                            placeholder="$8.500"
                            className="w-[72px] bg-transparent border-b-2 border-stone-100 focus:border-green-400 py-1.5 text-sm font-bold text-green-700 outline-none text-right shrink-0" />
                        </>
                      ) : (
                        <input type="text" value={item.precio}
                          onChange={(e) => updateItem(sec.id, idx, "precio", e.target.value)}
                          placeholder="$0.000"
                          className="w-[88px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-sm font-bold text-amber-700 outline-none text-right shrink-0" />
                      )}
                  <button type="button" onClick={() => removeItem(sec.id, idx)}
                    className="w-9 h-9 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
            {data[sec.id].items.length === 0 && (
              <p className="text-xs text-stone-400 italic text-center py-2">Sin platos — toca &quot;Agregar&quot;</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── EDITOR MENÚ SÁBADO ───────────────────────────────────────────────────────
type MenuSabadoSeccion = "platos-fondo" | "hipocaloricos" | "carta" | "pastas";
interface MenuSabadoItem { nombre: string; precio: string; descripcion: string; }
interface MenuSabadoData { items: MenuSabadoItem[] }
type MenuSabadoState = Record<MenuSabadoSeccion, MenuSabadoData>;

const MENU_SABADO_SECCIONES: { id: MenuSabadoSeccion; label: string; color: string }[] = [
  { id: "platos-fondo",  label: "Platos de Fondo",         color: "border-amber-200" },
  { id: "hipocaloricos", label: "Ensaladas Hipocalóricas",  color: "border-green-200" },
  { id: "carta",         label: "Platos a la Carta",        color: "border-orange-200" },
  { id: "pastas",        label: "Pastas",                   color: "border-pink-200" },
];

const MENU_SABADO_DEFAULT: MenuSabadoState = {
  "platos-fondo": { items: [
    { nombre: "Cazuela de Vacuno",              precio: "$6.500", descripcion: "" },
    { nombre: "Cazuela de Pollo",               precio: "$6.500", descripcion: "" },
    { nombre: "Ají de Gallina",                 precio: "$6.500", descripcion: "Con arroz y papa cocida" },
    { nombre: "Porotos Granados con Pilco",     precio: "$6.500", descripcion: "" },
    { nombre: "Porotos con Rienda y Longaniza", precio: "$6.500", descripcion: "" },
    { nombre: "Chuleta Parrillera",             precio: "$6.500", descripcion: "" },
    { nombre: "Reineta Frita o Sudada",         precio: "$6.500", descripcion: "" },
    { nombre: "Empanada (Unidad)",              precio: "$3.800", descripcion: "Pino / Champiñón / Mechada" },
    { nombre: "Colación",                       precio: "$6.500", descripcion: "" },
    { nombre: "Ejecutivo",                      precio: "$8.500", descripcion: "" },
  ]},
  "hipocaloricos": { items: [
    { nombre: "Ensalada Pasta Pavo",          precio: "$6.500", descripcion: "Mix lechuga, cherry, cebolla morada, palta, choclo" },
    { nombre: "Gohan con Pollo",              precio: "$7.000", descripcion: "Arroz, palta, queso filadelfia, pollo, teriyaki" },
    { nombre: "Gohan con Camarones",          precio: "$8.000", descripcion: "Arroz, palta, queso filadelfia, camarón, teriyaki" },
    { nombre: "Ensalada César con Camarones", precio: "$8.000", descripcion: "" },
    { nombre: "Ensalada César con Pollo",     precio: "$7.000", descripcion: "" },
  ]},
  "carta": { items: [
    { nombre: "Ceviche de Reineta Peruano",   precio: "$15.800", descripcion: "" },
    { nombre: "Ceviche Chileno",              precio: "$15.800", descripcion: "" },
    { nombre: "Reineta a la Mantequilla",     precio: "$13.900", descripcion: "" },
    { nombre: "Reineta a lo Macho",           precio: "$15.800", descripcion: "" },
    { nombre: "Salmón a la Plancha",          precio: "$13.900", descripcion: "" },
    { nombre: "Salmón a lo Macho",            precio: "$15.800", descripcion: "" },
    { nombre: "Risotto de Mariscos",          precio: "$15.800", descripcion: "" },
    { nombre: "Lomo Saltado",                 precio: "$13.800", descripcion: "" },
    { nombre: "Chorillana Individual",        precio: "$13.800", descripcion: "" },
    { nombre: "Lomo Vetado a lo Pobre",       precio: "$14.800", descripcion: "" },
    { nombre: "Lomo Vetado a la Pimienta",    precio: "$14.800", descripcion: "" },
    { nombre: "Pollo a lo Pobre",             precio: "$12.800", descripcion: "" },
    { nombre: "Milanesa de Vacuno",           precio: "$12.800", descripcion: "Con papas fritas y ensalada" },
    { nombre: "Filete Mar y Tierra",          precio: "$15.800", descripcion: "" },
    { nombre: "Fetuccini Huancaína c/ Lomo",  precio: "$14.800", descripcion: "" },
  ]},
  "pastas": { items: [
    { nombre: "Tallarines a la Boloñesa + Huevo Frito", precio: "$8.900",  descripcion: "" },
    { nombre: "Tallarines al Pesto",                    precio: "$8.900",  descripcion: "" },
    { nombre: "Tallarines Alfredo",                     precio: "$8.900",  descripcion: "" },
    { nombre: "Tallarines con Mechada",                 precio: "$9.500",  descripcion: "" },
    { nombre: "Tallarines en Salsa de Camarones",       precio: "$10.800", descripcion: "" },
    { nombre: "Fetuccini Huancaína c/ Pollo",           precio: "$12.800", descripcion: "" },
  ]},
};

function EditorMenuSabado({ data, setData }: { data: MenuSabadoState; setData: React.Dispatch<React.SetStateAction<MenuSabadoState>> }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirst = useRef(true);

  // Cargar desde DynamoDB al montar
  useEffect(() => {
    fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=menu-sabado-editable")
      .then((r) => r.json())
      .then((d: unknown) => {
        const rec = d as Record<string, unknown>;
        if (rec && Array.isArray(rec["platos-fondo"]) && (rec["platos-fondo"] as MenuSabadoItem[]).length > 0) {
          setData({
            "platos-fondo":  { items: rec["platos-fondo"]  as MenuSabadoItem[] },
            "hipocaloricos": { items: (rec["hipocaloricos"] as MenuSabadoItem[]) ?? [] },
            "carta":         { items: (rec["carta"]         as MenuSabadoItem[]) ?? [] },
            "pastas":        { items: (rec["pastas"]        as MenuSabadoItem[]) ?? [] },
          });
        } else {
          setData(MENU_SABADO_DEFAULT);
        }
        setLoading(false);
      })
      .catch(() => { setData(MENU_SABADO_DEFAULT); setLoading(false); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save con debounce
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving(true);
    saveTimer.current = setTimeout(async () => {
      try {
        await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fecha: "menu-sabado-editable",
            "platos-fondo":  data["platos-fondo"].items,
            "hipocaloricos": data["hipocaloricos"].items,
            "carta":         data["carta"].items,
            "pastas":        data["pastas"].items,
          }),
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch { /* silencioso */ }
      finally { setSaving(false); }
    }, 1000);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const updateItem = (sec: MenuSabadoSeccion, idx: number, field: keyof MenuSabadoItem, val: string) =>
    setData((prev) => {
      const next = [...prev[sec].items];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, [sec]: { items: next } };
    });

  const addItem = (sec: MenuSabadoSeccion) =>
    setData((prev) => ({ ...prev, [sec]: { items: [...prev[sec].items, { nombre: "", precio: "", descripcion: "" }] } }));

  const removeItem = (sec: MenuSabadoSeccion, idx: number) =>
    setData((prev) => ({ ...prev, [sec]: { items: prev[sec].items.filter((_, i) => i !== idx) } }));

  if (loading) return <div className="flex justify-center py-6"><Loader2 size={24} className="animate-spin text-amber-500" /></div>;

  return (
    <div>
      <div className="flex items-center justify-end mb-3">
        {saving && <span className="text-xs text-stone-400 flex items-center gap-1"><Loader2 size={11} className="animate-spin" /> Guardando…</span>}
        {saved  && <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={11} /> Guardado</span>}
      </div>
      {MENU_SABADO_SECCIONES.map((sec) => (
        <div key={sec.id} className={`bg-white border-2 ${sec.color} rounded-2xl p-4 mb-3`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-stone-700 uppercase tracking-wider">{sec.label}</span>
            <button type="button" onClick={() => addItem(sec.id)}
              className="flex items-center gap-1 text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-lg font-bold transition-colors">
              <Plus size={13} /> Agregar
            </button>
          </div>
          <div className="space-y-2">
            {data[sec.id].items.map((item, idx) => (
              <div key={idx} className="mb-2 bg-stone-50 border border-stone-100 rounded-2xl px-4 py-3">
                <div className="flex gap-2 items-center">
                  <input type="text" value={item.nombre}
                    onChange={(e) => updateItem(sec.id, idx, "nombre", e.target.value)}
                    placeholder="Nombre del plato"
                    className="flex-1 bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[14px] font-bold text-stone-800 outline-none" />
                  <input type="text" value={item.precio}
                    onChange={(e) => updateItem(sec.id, idx, "precio", e.target.value)}
                    placeholder="$0.000"
                    className="w-[88px] bg-transparent border-b-2 border-stone-100 focus:border-amber-400 py-1.5 text-[14px] font-bold text-amber-700 outline-none text-right shrink-0" />
                  <button type="button" onClick={() => removeItem(sec.id, idx)}
                    className="w-9 h-9 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0">
                    <Trash2 size={16} />
                  </button>
                </div>
                <input type="text" value={item.descripcion}
                  onChange={(e) => updateItem(sec.id, idx, "descripcion", e.target.value)}
                  placeholder="Descripción (opcional)"
                  className="w-full bg-transparent border-none py-1 text-xs text-stone-400 outline-none mt-0.5" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── MENÚ DÍA PDF PREVIEW (2 páginas carta 216×279mm portrait) ───────────────
const MDPDF = {
  bg: "#faf6ee",
  gold: "#b8952a",
  dark: "#1e1a12",
  terracota: "#b84520",
  cream: "#f5edd8",
  pattern: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%23c8a96e' fill-opacity='0.07'%3E%3Cpath d='M0 0h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 4h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 8h4v4H0zm16 0h4v4h-4zm16 0h4v4h-4zM4 12h4v4H4zm8 0h4v4h-4zm16 0h4v4h-4zM0 16h4v4H0zm8 8h4v4H8zm16-8h4v4h-4zM4 20h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 24h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 28h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 32h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 36h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z'/%3E%3C%2Fg%3E%3C%2Fsvg%3E")`,
  serif: "'Playfair Display', Georgia, serif",
  serif2: "'Cormorant Garamond', Georgia, serif",
};

function MDPagHdr({ titulo, subtitulo, pagina }: { titulo: string; subtitulo?: string; pagina: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${MDPDF.gold}` }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: `1.5px solid ${MDPDF.gold}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 3, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.3)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
      </div>
      <div style={{ textAlign: "center", flex: 1 }}>
        <div style={{ fontFamily: MDPDF.serif, fontSize: 26, fontWeight: 900, color: MDPDF.dark, letterSpacing: "0.18em", lineHeight: 1 }}>TINKU</div>
        <div style={{ fontFamily: MDPDF.serif2, fontSize: 11, color: "#8a7a5a", letterSpacing: "0.2em", fontStyle: "italic" }}>Restobar · Nueva Extremadura #4402</div>
        <div style={{ fontFamily: MDPDF.serif, fontSize: 16, fontWeight: 700, color: MDPDF.terracota, letterSpacing: "0.12em", textTransform: "uppercase" as const, marginTop: 4 }}>{titulo}</div>
        {subtitulo && <div style={{ fontFamily: MDPDF.serif2, fontSize: 11, color: "#8a7a5a", fontStyle: "italic", marginTop: 1 }}>{subtitulo}</div>}
      </div>
      <div style={{ fontFamily: MDPDF.serif2, fontSize: 10, color: "#b0a080", fontStyle: "italic", textAlign: "right" }}>
        {pagina} / 2
      </div>
    </div>
  );
}

function MDSeccion({ titulo, items, color, dual }: {
  titulo: string;
  items: MenuDiaItem[];
  color: { bg: string; border: string; label: string };
  dual: boolean;
}) {
  const filtered = items.filter((i) => i.nombre?.trim());
  if (!filtered.length) return null;
  return (
    <div style={{ backgroundColor: color.bg, border: `1px solid ${color.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 14 }}>
      <div style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 12, color: color.label, letterSpacing: "0.1em", textTransform: "uppercase" as const, marginBottom: dual ? 6 : 8, paddingBottom: 5, borderBottom: `0.5px solid ${color.border}` }}>
        {titulo}
      </div>
      {dual && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 24, marginBottom: 5 }}>
          <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: "#9a7d3a", letterSpacing: "0.08em" }}>COLACIÓN</span>
          <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: "#2e7d32", letterSpacing: "0.08em" }}>EJECUTIVO</span>
        </div>
      )}
      {filtered.map((item, i) => {
        const isItemDual = dual && !item.precio;
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginBottom: 6, paddingBottom: 5, borderBottom: i < filtered.length - 1 ? `0.5px solid rgba(200,169,110,0.2)` : "none" }}>
            <span style={{ fontFamily: MDPDF.serif2, fontSize: 14, fontWeight: 700, color: MDPDF.dark, lineHeight: 1.4, flex: 1 }}>{item.nombre}</span>
            {isItemDual ? (
              <div style={{ display: "flex", gap: 20, flexShrink: 0 }}>
                <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 13, color: "#9a7d3a" }}>{item.precioColacion || "$6.500"}</span>
                <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 13, color: "#2e7d32" }}>{item.precioEjecutivo || "$8.500"}</span>
              </div>
            ) : (
              <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 13, color: "#9a7d3a", whiteSpace: "nowrap" as const, flexShrink: 0 }}>{item.precio}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MDPagina({ children, id }: { children: React.ReactNode; id: string }) {
  return (
    <div
      id={id}
      data-menu-dia-page="true"
      style={{
        width: "216mm",
        position: "relative",
        backgroundColor: MDPDF.bg,
        backgroundImage: MDPDF.pattern,
        padding: "8mm 10mm 10mm",
        boxSizing: "border-box" as const,
      }}
    >
      {/* Bordes dorados */}
      <div style={{ position: "absolute", inset: 5, border: `1px solid ${MDPDF.gold}`, borderRadius: 6, pointerEvents: "none" as const, zIndex: 1 }} />
      <div style={{ position: "absolute", inset: 8, border: `0.5px solid #dfc090`, borderRadius: 4, pointerEvents: "none" as const, zIndex: 1 }} />
      {/* Ornamentos esquinas */}
      {[{ top: 8, left: 8 }, { top: 8, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }].map((pos, i) => (
        <div key={i} style={{ position: "absolute", ...pos, zIndex: 2 }}>
          <svg viewBox="0 0 24 24" width={14} height={14} fill="#b8860b" style={{ opacity: 0.4, transform: i % 2 === 1 ? "scaleX(-1)" : undefined }}>
            <circle cx="12" cy="12" r="2.5" />
            <ellipse cx="12" cy="6" rx="2" ry="4" />
            <ellipse cx="12" cy="18" rx="2" ry="4" />
            <ellipse cx="6" cy="12" rx="4" ry="2" />
            <ellipse cx="18" cy="12" rx="4" ry="2" />
          </svg>
        </div>
      ))}
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </div>
  );
}

// Helpers de items estáticos para el PDF completo
const mdFmt = (p: number) => `$${p.toLocaleString("es-CL")}`;
function MDItemSimple({ nombre, precio, desc }: { nombre: string; precio?: string; desc?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 4, marginBottom: 2.5, paddingBottom: 2, borderBottom: "0.5px solid rgba(200,169,110,0.12)" }}>
      <div>
        <span style={{ fontFamily: MDPDF.serif2, fontSize: 11, fontWeight: 700, color: MDPDF.dark, lineHeight: 1.3, textTransform: "uppercase" as const }}>{nombre}</span>
        {desc && <div style={{ fontFamily: MDPDF.serif2, fontSize: 9, color: "#7a6a4a", fontStyle: "italic" }}>{desc}</div>}
      </div>
      {precio && <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10.5, color: "#9a7d3a", whiteSpace: "nowrap" as const, flexShrink: 0 }}>{precio}</span>}
    </div>
  );
}
function MDBloque({ titulo, children, color, style: extraStyle }: { titulo: string; children: React.ReactNode; color: { bg: string; border: string; label: string }; style?: React.CSSProperties }) {
  return (
    <div style={{ backgroundColor: color.bg, border: `1px solid ${color.border}`, borderRadius: 6, padding: "6px 10px", marginBottom: 7, ...extraStyle }}>
      <div style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: color.label, letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 4, paddingBottom: 3, borderBottom: `0.5px solid ${color.border}` }}>{titulo}</div>
      {children}
    </div>
  );
}

function MenuDiaPDFPreview({ data }: { data: MenuDiaState }) {
  const colA = { bg: "rgba(255,249,240,0.95)", border: "#e8d5b0", label: "#b84520" };
  const colV = { bg: "rgba(232,245,233,0.95)", border: "#a5d6a7", label: "#2e7d32" };
  const colE = { bg: "rgba(250,250,250,0.95)", border: "#c8a96e", label: "#b84520" };
  const colP = { bg: "rgba(252,228,236,0.9)", border: "#f48fb1", label: "#880e4f" };
  const colT = { bg: "rgba(255,249,240,0.8)", border: "#e8d5b0", label: "#b84520" };
  const colB = { bg: "rgba(255,248,225,0.9)", border: "#ffe082", label: "#b8860b" };
  const colVi = { bg: "rgba(90,26,56,0.07)", border: "#c8a96e", label: "#5a1a38" };
  const colC = { bg: "rgba(90,58,26,0.07)", border: "#c8a96e", label: "#5a3a1a" };

  const PDualHeader = () => (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: 24, marginBottom: 4 }}>
      <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: "#9a7d3a" }}>COLACIÓN</span>
      <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: "#2e7d32" }}>EJECUTIVO</span>
    </div>
  );
  const PDualItem = ({ item }: { item: MenuDiaItem }) => {
    const isD = !item.precio;
    return (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6, marginBottom: 4, paddingBottom: 3, borderBottom: "0.5px solid rgba(200,169,110,0.15)" }}>
        <span style={{ fontFamily: MDPDF.serif2, fontSize: 12.5, fontWeight: 700, color: MDPDF.dark, flex: 1, textTransform: "uppercase" as const }}>{item.nombre}</span>
        {isD ? (
          <div style={{ display: "flex", gap: 18, flexShrink: 0 }}>
            <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 12, color: "#9a7d3a" }}>{item.precioColacion || "$6.500"}</span>
            <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 12, color: "#2e7d32" }}>{item.precioEjecutivo || "$8.500"}</span>
          </div>
        ) : (
          <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 12, color: "#9a7d3a", flexShrink: 0 }}>{item.precio}</span>
        )}
      </div>
    );
  };

  return (
    <div id="menu-dia-pdf-container">
      {/* ══ PÁGINA 1 ══ */}
      <MDPagina id="menu-dia-pag1">
        <MDPagHdr titulo="Menú del Día" subtitulo="Almuerzo" pagina={1} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, alignItems: "stretch" }}>
          {/* Columna izquierda pág 1 */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <MDBloque titulo="Platos de Fondo" color={colA}>
              {data["platos-fondo"].items.length > 0 && <PDualHeader />}
              {data["platos-fondo"].items.filter(i => i.nombre?.trim()).map((item, i) => <PDualItem key={i} item={item} />)}
            </MDBloque>
            <MDBloque titulo="Menú Vegano" color={colV}>
              {data["menu-vegano"].items.length > 0 && <PDualHeader />}
              {data["menu-vegano"].items.filter(i => i.nombre?.trim()).map((item, i) => <PDualItem key={i} item={item} />)}
            </MDBloque>
            <MDBloque titulo="Ensaladas Hipocalóricas" color={{ bg: "rgba(224,242,241,0.9)", border: "#80cbc4", label: "#00695c" }} style={{ flex: 1 }}>
              <div style={{ marginBottom: 3 }}>
                {[
                  { n: "Ensalada Pasta Pavo", d: "Mix lechuga, cherry, cebolla morada, palta, choclo" },
                  { n: "Salpicón de Lomito", d: "Lechuga, palmitos, atún, huevo duro, zanahoria, tomate" },
                  { n: "Ensalada Griega", d: "Lechuga, queso fresco, cherry, aceitunas, tostadas" },
                  { n: "Ensalada Pasta César", d: "Espirales trisabor, crotones, pollo, parmesano" },
                  { n: "Ensalada César Tradicional" },
                  { n: "Vegetales con Lomitos / Pollo" },
                ].map((e, i) => <MDItemSimple key={i} nombre={e.n} desc={e.d} precio="$6.500 / $8.500" />)}
                {[
                  { n: "Ensalada César con Camarones", p: "$8.000" },
                  { n: "Gohan con Pollo", p: "$7.000", d: "Arroz, palta, queso filadelfia, pollo, teriyaki" },
                  { n: "Gohan con Camarones", p: "$8.000", d: "Arroz, palta, queso filadelfia, camarón, teriyaki" },
                ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} desc={e.d} />)}
              </div>
            </MDBloque>
          </div>
          {/* Columna derecha pág 1 */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <MDBloque titulo="Menú Director" color={colE} style={{ flex: 1 }}>
              <div style={{ fontFamily: MDPDF.serif2, fontSize: 12, color: "#7a6a4a", fontStyle: "italic", marginBottom: 7 }}>Incluye: ensalada, consomé, plato de fondo, postres y bebida.</div>
              {data["menu-director"].items.filter(i => i.nombre?.trim()).map((item, i) => <MDItemSimple key={i} nombre={item.nombre} precio={item.precio} />)}
            </MDBloque>
            <MDBloque titulo="Pastas" color={colT}>
              {[
                { n: "Tallarines a la Boloñesa + Huevo Frito", p: "$8.900" },
                { n: "Tallarines al Pesto", p: "$8.900" },
                { n: "Tallarines Alfredo", p: "$8.900" },
                { n: "Tallarines con Mechada", p: "$9.500" },
                { n: "Tallarines en Salsa de Camarones", p: "$10.800" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Sandwich + Papas" color={colT}>
              {[
                { n: "Mechada Italiana", p: "$7.500" },
                { n: "Churrasco Italiano", p: "$7.500" },
                { n: "Barros Luco", p: "$5.200" },
                { n: "Chacarero", p: "$6.800" },
                { n: "Mechada Palta", p: "$7.000" },
                { n: "Barros Jarpa", p: "$4.800" },
                { n: "Ave Mayo", p: "$4.200" },
                { n: "Churrasco Palta Mayo", p: "$6.500" },
                { n: "Sandwich Vegano", p: "$6.800", d: "Seitan / hamburguesa soya / vegan burger / crispy" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} desc={(e as {d?:string}).d} />)}
            </MDBloque>
          </div>
        </div>
      </MDPagina>

      {/* ══ PÁGINA 2 ══ */}
      <MDPagina id="menu-dia-pag2">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, alignItems: "stretch" }}>
          {/* Columna izquierda pág 2 */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <MDBloque titulo="Platos a la Carta" color={colA}>
              {[
                { n: "Ceviche de Reineta Peruano", p: "$15.800" },
                { n: "Ceviche Chileno", p: "$15.800" },
                { n: "Reineta a la Mantequilla", p: "$13.900" },
                { n: "Salmón a la Plancha", p: "$13.900" },
                { n: "Chorillana Individual", p: "$13.800" },
                { n: "Lomo Saltado", p: "$13.800" },
                { n: "Arroz Chaufa de Lomo", p: "$13.800" },
                { n: "Tallarín Saltado Carne o Pollo", p: "$13.800" },
                { n: "Lomo Vetado a lo Pobre", p: "$14.800" },
                { n: "Pollo a lo Pobre", p: "$12.800" },
                { n: "Fetuccini Huancaína c/ Lomo", p: "$14.800" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Tablas para 2" color={colT}>
              {[
                { n: "Tabla Caliente Carne, Pollo y Papas Fritas", p: "$14.800" },
                { n: "Tabla Fría Aceitunas, Queso, Salame, Tostadas", p: "$13.800" },
                { n: "Tabla Lomo Saltado con Papas Fritas", p: "$16.800" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Tragos" color={colT}>
              {[
                { n: "Pisco Sour / Mango Sour / Maracuyá Sour", p: "$4.800" },
                { n: "Catedral", p: "$7.800" },
                { n: "Mojito", p: "$6.000" },
                { n: "Vaina / Amaretto Sour", p: "$5.800" },
                { n: "Corto de Pisco Mistral 40°", p: "$6.000" },
                { n: "Corto Mistral 35°", p: "$5.000" },
                { n: "Corto Ron Havana / Vodka", p: "$5.000-$6.000" },
                { n: "Sangría de 1 Litro", p: "$15.000" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Cervezas" color={colT} style={{ flex: 1 }}>
              {[
                { n: "Cervezas Individuales", p: "$3.800", d: "Royal / Heineken / Corona / Sol / Zero" },
                { n: "Kunstmann Torobayo", p: "$5.000" },
                { n: "Austral Calafate", p: "$5.200" },
                { n: "Shop Stella / Heineken / Kalafate", p: "$4.000-$5.200" },
                { n: "Cerveza de 1 Litro", p: "$4.800" },
                { n: "Michelada", p: "$4.800" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} desc={(e as {d?:string}).d} />)}
            </MDBloque>
          </div>
          {/* Columna derecha pág 2 */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <MDBloque titulo="Postres a la Carta" color={colP}>
              {[
                { n: "Torta Ricotta", p: "$4.000" },
                { n: "Volcán", p: "$5.800" },
                { n: "Copa de Helado (2 sabores)", p: "$2.900" },
                { n: "Copa de Helado con Salsa", p: "$4.500" },
                { n: "Torta Tres Leches", p: "$4.000" },
                { n: "Tiramisú", p: "$4.000" },
                { n: "Crema Volteada", p: "$4.000" },
                { n: "Kuchen de Manzana / Frambuesa / Nueces", p: "$4.000" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Jugos Naturales ($4.000)" color={colB}>
              <div style={{ fontFamily: MDPDF.serif2, fontSize: 12, color: MDPDF.dark, lineHeight: 1.6, marginBottom: 6 }}>
                Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana
              </div>
              {[
                { n: "Limonada Cremosa", p: "$5.000" },
                { n: "Jugo Guallarauco", p: "$4.800" },
                { n: "Jugo Watts", p: "$2.500" },
                { n: "Jugo con Leche", p: "$5.800", d: "Sabor a elección" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} desc={(e as {d?:string}).d} />)}
              <div style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 10, color: "#b8860b", textTransform: "uppercase" as const, marginTop: 6, marginBottom: 4 }}>Bebidas</div>
              {[
                { n: "Bebidas 1/4 · Lata · Express", p: "$4.800 / $2.000 / $1.700" },
                { n: "Red Bull", p: "$3.000" },
                { n: "Agua Mineral · Vidrio · Perrier", p: "$1.700 / $2.000 / $3.500" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Vinos" color={colVi}>
              {[
                { n: "Botella Vino Individual", p: "$3.300" },
                { n: "Botella Vino Mediano", p: "$4.800" },
                { n: "Botella Vino Carmenere", p: "$12.000" },
                { n: "Late Harvest", p: "$17.000" },
                { n: "Vino Carmen Gran Reserva", p: "$22.000" },
                { n: "Vino Terruño Carmenere", p: "$30.000" },
              ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
            </MDBloque>
            <MDBloque titulo="Café en Grano (Kimbo)" color={colC} style={{ flex: 1 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 8px" }}>
                {[
                  { n: "Espresso", p: "$1.800" },
                  { n: "Espresso Doble", p: "$2.800" },
                  { n: "Americano", p: "$2.500" },
                  { n: "Capuccino", p: "$2.800" },
                  { n: "Cortado", p: "$2.500" },
                  { n: "Frappuccino", p: "$4.800" },
                  { n: "Latte", p: "$3.000" },
                  { n: "Mocaccino", p: "$3.500" },
                ].map((e, i) => <MDItemSimple key={i} nombre={e.n} precio={e.p} />)}
              </div>
            </MDBloque>
            {/* Footer */}
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
                <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to right, transparent, ${MDPDF.gold})` }} />
                <div style={{ fontFamily: MDPDF.serif2, fontSize: 10, color: "#8a7a5a", fontStyle: "italic" }}>Reserva: +56 9 8905 8820 · restobartinku@gmail.com · tinkubar.cl</div>
                <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to left, transparent, ${MDPDF.gold})` }} />
              </div>
            </div>
          </div>
        </div>
      </MDPagina>
    </div>
  );
}

// ─── CARTA SÁBADO PDF PREVIEW (1 página letter portrait 216×279mm) ────────────
function CartaSabadoHoja({ id, data }: { id: string; data: MenuSabadoState }) {
  const colF  = { bg: "rgba(255,249,240,0.95)", border: "#e8d5b0", label: "#b84520" };
  const colH  = { bg: "rgba(224,242,241,0.90)", border: "#80cbc4", label: "#00695c" };
  const colC  = { bg: "rgba(255,249,240,0.95)", border: "#e8d5b0", label: "#b84520" };
  const colP  = { bg: "rgba(252,228,236,0.90)", border: "#f48fb1", label: "#880e4f" };
  const colB  = { bg: "rgba(240,245,255,0.90)", border: "#b0c4de", label: "#4a6fa5" };
  const colPo = { bg: "rgba(255,248,225,0.90)", border: "#ffe082", label: "#b8860b" };

  const SI = ({ n, p, d }: { n: string; p?: string; d?: string }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 4, marginBottom: 5, paddingBottom: 4, borderBottom: "0.5px solid rgba(200,169,110,0.15)" }}>
      <div>
        <span style={{ fontFamily: MDPDF.serif2, fontSize: 14, fontWeight: 700, color: MDPDF.dark, lineHeight: 1.3, textTransform: "uppercase" as const }}>{n}</span>
        {d && <div style={{ fontFamily: MDPDF.serif2, fontSize: 11, color: "#7a6a4a", fontStyle: "italic" }}>{d}</div>}
      </div>
      {p && <span style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 14, color: "#9a7d3a", whiteSpace: "nowrap" as const, flexShrink: 0 }}>{p}</span>}
    </div>
  );
  const BL = ({ titulo, color, children, style: extraStyle }: { titulo: string; color: { bg: string; border: string; label: string }; children: React.ReactNode; style?: React.CSSProperties }) => (
    <div style={{ backgroundColor: color.bg, border: `1px solid ${color.border}`, borderRadius: 6, padding: "8px 13px", marginBottom: 9, ...extraStyle }}>
      <div style={{ fontFamily: MDPDF.serif, fontWeight: 700, fontSize: 13, color: color.label, letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 6, paddingBottom: 4, borderBottom: `0.5px solid ${color.border}` }}>{titulo}</div>
      {children}
    </div>
  );

  const fondos      = data["platos-fondo"]?.items  ?? MENU_SABADO_DEFAULT["platos-fondo"].items;
  const hipo        = data["hipocaloricos"]?.items  ?? MENU_SABADO_DEFAULT["hipocaloricos"].items;
  const carta       = data["carta"]?.items          ?? MENU_SABADO_DEFAULT["carta"].items;
  const pastas      = data["pastas"]?.items         ?? MENU_SABADO_DEFAULT["pastas"].items;

  return (
    <div
      id={id}
      data-menu-dia-page="true"
      style={{ width: "216mm", height: "279mm", overflow: "hidden", position: "relative", backgroundColor: MDPDF.bg, backgroundImage: MDPDF.pattern, padding: "7mm 9mm 9mm", boxSizing: "border-box" as const }}
    >
      <div style={{ position: "absolute", inset: 5, border: `1px solid ${MDPDF.gold}`, borderRadius: 6, pointerEvents: "none" as const, zIndex: 1 }} />
      <div style={{ position: "absolute", inset: 8, border: `0.5px solid #dfc090`, borderRadius: 4, pointerEvents: "none" as const, zIndex: 1 }} />
      {[{ top: 8, left: 8 }, { top: 8, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }].map((pos, i) => (
        <div key={i} style={{ position: "absolute", ...pos, zIndex: 2 }}>
          <svg viewBox="0 0 24 24" width={13} height={13} fill="#b8860b" style={{ opacity: 0.4, transform: i % 2 === 1 ? "scaleX(-1)" : undefined }}>
            <circle cx="12" cy="12" r="2.5" /><ellipse cx="12" cy="6" rx="2" ry="4" /><ellipse cx="12" cy="18" rx="2" ry="4" /><ellipse cx="6" cy="12" rx="4" ry="2" /><ellipse cx="18" cy="12" rx="4" ry="2" />
          </svg>
        </div>
      ))}
      <div style={{ position: "relative", zIndex: 2 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, paddingBottom: 8, borderBottom: `1px solid ${MDPDF.gold}` }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${MDPDF.gold}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 2, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.3)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
          </div>
          <div style={{ textAlign: "center", flex: 1 }}>
            <div style={{ fontFamily: MDPDF.serif, fontSize: 20, fontWeight: 900, color: MDPDF.dark, letterSpacing: "0.18em", lineHeight: 1 }}>TINKU</div>
            <div style={{ fontFamily: MDPDF.serif2, fontSize: 9, color: "#8a7a5a", letterSpacing: "0.2em", fontStyle: "italic" }}>Restobar · Nueva Extremadura #4402</div>
            <div style={{ fontFamily: MDPDF.serif, fontSize: 13, fontWeight: 700, color: MDPDF.terracota, letterSpacing: "0.12em", textTransform: "uppercase" as const, marginTop: 3 }}>Carta Sábado</div>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${MDPDF.gold}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 2, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.3)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
          </div>
        </div>
        {/* Grid 3 columnas */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, alignItems: "start" }}>
          {/* Col 1: Fondos + Hipocalóricos */}
          <div>
            <BL titulo="Platos de Fondo" color={colF}>
              {fondos.filter(i => i.nombre?.trim()).map((i, k) => <SI key={k} n={i.nombre} p={i.precio || undefined} d={i.descripcion || undefined} />)}
            </BL>
            <BL titulo="Ensaladas Hipocalóricas" color={colH}>
              {hipo.filter(i => i.nombre?.trim()).map((i, k) => <SI key={k} n={i.nombre} p={i.precio || undefined} d={i.descripcion || undefined} />)}
            </BL>
          </div>
          {/* Col 2: Platos a la Carta */}
          <div>
            <BL titulo="Platos a la Carta" color={colC}>
              {carta.filter(i => i.nombre?.trim()).map((i, k) => <SI key={k} n={i.nombre} p={i.precio || undefined} d={i.descripcion || undefined} />)}
            </BL>
          </div>
          {/* Col 3: Pastas + Bebidas fijas + Postres fijos */}
          <div>
            <BL titulo="Pastas" color={colP}>
              {pastas.filter(i => i.nombre?.trim()).map((i, k) => <SI key={k} n={i.nombre} p={i.precio || undefined} d={i.descripcion || undefined} />)}
            </BL>
            <BL titulo="Bebidas" color={colB}>
              <SI n="Agua Mineral / Sin Gas" p="$1.500" />
              <SI n="Jugo Néctar"            p="$1.800" />
              <SI n="Bebida en Lata"         p="$2.000" />
              <SI n="Bebida Vidrio"          p="$2.500" />
              <SI n="Jugo Natural del Día"   p="$2.500" />
              <SI n="Jugo Natural Grande"    p="$4.500" />
            </BL>
            <BL titulo="Postres" color={colPo}>
              <SI n="Torta Tres Leches"   p="$4.000" />
              <SI n="Tiramisú"            p="$4.000" />
              <SI n="Kuchen de Frambuesa" p="$4.000" />
              <SI n="Volcán con Helado"   p="$6.000" />
              <SI n="Copa de Helado"      p="$2.900" />
            </BL>
          </div>
        </div>
        {/* Footer */}
        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to right, transparent, ${MDPDF.gold})` }} />
          <div style={{ fontFamily: MDPDF.serif2, fontSize: 9, color: "#8a7a5a", fontStyle: "italic", textAlign: "center" as const }}>
            Reserva: +56 9 8905 8820 · restobartinku@gmail.com · tinkubar.cl
          </div>
          <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to left, transparent, ${MDPDF.gold})` }} />
        </div>
      </div>
    </div>
  );
}

// ─── EDITOR CARTA ─────────────────────────────────────────────────────────────
function EditorCarta() {
  const [carta, setCarta] = useState<CartaState>({
    "desayuno":     { items: [] },
    "menu-dia":     { items: [] },
    "carta-tarde":  { items: [] },
    "once":         { items: [] },
    "carta-sabado": { items: [] },
  });
  const [menuDia,    setMenuDia]    = useState<MenuDiaState>(MENU_DIA_DEFAULT);
  const [menuSabado, setMenuSabado] = useState<MenuSabadoState>(MENU_SABADO_DEFAULT);
  const [openMenuDia,    setOpenMenuDia]    = useState(false);
  const [openMenuSabado, setOpenMenuSabado] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generatingDia, setGeneratingDia] = useState(false);
  const [generatingNoche, setGeneratingNoche] = useState(false);
  const [generatingSabado, setGeneratingSabado] = useState(false);
  const refDia = useRef<HTMLDivElement>(null);
  const refNoche = useRef<HTMLDivElement>(null);

  // Cargar desde DynamoDB al montar
  useEffect(() => {
    Promise.all(
      CARTA_SECCIONES.map(async (s) => {
        try {
          const r = await fetch(`https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=carta-${s.id}`);
          const d = await r.json() as { items?: CartaItem[] };
          return { id: s.id, items: d?.items ?? [] };
        } catch {
          return { id: s.id, items: [] };
        }
      })
    ).then((results) => {
      const state: CartaState = {
        "desayuno":     { items: [] },
        "menu-dia":     { items: [] },
        "carta-tarde":  { items: [] },
        "once":         { items: [] },
        "carta-sabado": { items: [] },
      };
      results.forEach((r) => {
        const secId = r.id as CartaSeccion;
        state[secId] = { items: r.items.length > 0 ? r.items : CARTA_BASE[secId] };
      });
      setCarta(state);
      // Cargar también menuDia editable
      fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=menu-dia-editable")
        .then((r) => r.json())
        .then((d: unknown) => {
          const rec = d as Record<string, unknown>;
          if (rec && Array.isArray(rec["platos-fondo"]) && (rec["platos-fondo"] as MenuDiaItem[]).length > 0) {
            setMenuDia({
              "platos-fondo":  { items: rec["platos-fondo"]  as MenuDiaItem[] },
              "menu-vegano":   { items: (rec["menu-vegano"]   as MenuDiaItem[]) ?? [] },
              "menu-director": { items: (rec["menu-director"] as MenuDiaItem[]) ?? [] },
            });
          }
        })
        .catch(() => {});
      setLoading(false);
    });
  }, []);

  // Descarga PDF Menú Día — Lambda + Puppeteer (igual que Minuta)
  const downloadMenuDiaPDF = async () => {
    setGeneratingDia(true);
    try {
      const container = document.getElementById("menu-dia-pdf-container");
      if (!container) { setGeneratingDia(false); return; }
      await document.fonts.ready;

      // Logo base64
      let outerHTML = container.outerHTML;
      try {
        const logoResp = await fetch("/logos/tinku.svg");
        const logoText = await logoResp.text();
        const logoBase64 = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
        outerHTML = outerHTML.replace(/src="\/logos\/tinku\.svg"/g, `src="${logoBase64}"`);
      } catch { /* silencioso */ }

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet"/>
<style>
  @page { size: letter portrait; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 216mm; background: #faf6ee; }
  [data-menu-dia-page] { display: block; page-break-after: always; break-after: page; }
  [data-menu-dia-page]:last-child { page-break-after: auto; }
</style>
</head>
<body>${outerHTML}</body>
</html>`;

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 55000);
      try {
        const response = await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ html, format: "letter", landscape: false }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (!response.ok) throw new Error(`API error ${response.status}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "menu-dia-tinku.pdf"; a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        clearTimeout(timer);
        throw err;
      }
    } catch (e) {
      console.error("PDF error:", e);
      alert("Error al generar el PDF. Intenta de nuevo.");
    } finally {
      setGeneratingDia(false);
    }
  };

  const downloadCartaEl = async (el: HTMLDivElement, filename: string, setLoading: (v: boolean) => void) => {
    setLoading(true);
    try {
      await document.fonts.ready;
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      try {
        const logoResp = await fetch("/logos/tinku.svg");
        const logoText = await logoResp.text();
        const logoBase64 = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
        el.querySelectorAll("img").forEach((img) => {
          if (img.src.includes("tinku.svg")) img.src = logoBase64;
        });
      } catch { /* silencioso */ }

      const canvas = await html2canvas(el, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#f5edd8",
        windowWidth: el.scrollWidth,
        width: el.scrollWidth,
        height: el.scrollHeight,
      });
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const ratio = canvas.width / canvas.height;
      let imgW = pageW;
      let imgH = imgW / ratio;
      if (imgH > pageH) { imgH = pageH; imgW = imgH * ratio; }
      const x = (pageW - imgW) / 2;
      const y = (pageH - imgH) / 2;
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.96), "JPEG", x, y, imgW, imgH);
      pdf.save(filename);
    } catch (e) {
      console.error(e);
      window.print();
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-10">
      <Loader2 size={28} className="animate-spin text-amber-500" />
    </div>
  );

  return (
    <div>
      {/* ── 1. EDITAR MENÚ DÍA (collapsible) ── */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setOpenMenuDia((v) => !v)}
          className="w-full flex items-center justify-between bg-amber-50 border-2 border-amber-200 hover:bg-amber-100 rounded-2xl px-5 py-3 transition-colors"
        >
          <span className="text-sm font-bold text-amber-800 uppercase tracking-wider">🥗 Editar Menú Día</span>
          <span className="text-amber-600 text-lg">{openMenuDia ? "▲" : "▼"}</span>
        </button>
        {openMenuDia && (
          <div className="mt-3">
            <EditorMenuDia data={menuDia} setData={setMenuDia} />
            <div className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">Vista previa — Menú del Día</span>
                <button
                  onClick={downloadMenuDiaPDF}
                  disabled={generatingDia}
                  className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 disabled:bg-stone-400 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                >
                  {generatingDia ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
                  {generatingDia ? "Generando…" : "Descargar PDF (2 pág.)"}
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-sm">
                <MenuDiaPDFPreview data={menuDia} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 2. EDITAR MENÚ SÁBADO (collapsible) ── */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setOpenMenuSabado((v) => !v)}
          className="w-full flex items-center justify-between bg-yellow-50 border-2 border-yellow-200 hover:bg-yellow-100 rounded-2xl px-5 py-3 transition-colors"
        >
          <span className="text-sm font-bold text-yellow-800 uppercase tracking-wider">🌟 Editar Menú Sábado</span>
          <span className="text-yellow-600 text-lg">{openMenuSabado ? "▲" : "▼"}</span>
        </button>
        {openMenuSabado && (
          <div className="mt-3">
            <EditorMenuSabado data={menuSabado} setData={setMenuSabado} />
            <div className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">Vista previa — Carta Sábado</span>
                <button
                  onClick={async () => {
                    setGeneratingSabado(true);
                    try {
                      const container = document.getElementById("carta-sabado-preview");
                      if (!container) { setGeneratingSabado(false); return; }
                      await document.fonts.ready;
                      let outerHTML = container.outerHTML;
                      try {
                        const logoResp = await fetch("/logos/tinku.svg");
                        const logoText = await logoResp.text();
                        const logoBase64 = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
                        outerHTML = outerHTML.replace(/src="\/logos\/tinku\.svg"/g, `src="${logoBase64}"`);
                      } catch { /* silencioso */ }
                      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet"/><style>@page{size:letter portrait;margin:0;}*{margin:0;padding:0;box-sizing:border-box;}html,body{width:216mm;background:#faf6ee;}[data-menu-dia-page]{display:block;page-break-after:always;break-after:page;}[data-menu-dia-page]:last-child{page-break-after:auto;}</style></head><body>${outerHTML}</body></html>`;
                      const ctrl = new AbortController();
                      const timer = setTimeout(() => ctrl.abort(), 55000);
                      const response = await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/pdf", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ html, format: "letter", landscape: false }),
                        signal: ctrl.signal,
                      });
                      clearTimeout(timer);
                      if (!response.ok) throw new Error(`API error ${response.status}`);
                      const blob = await response.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url; a.download = "carta-sabado-tinku.pdf"; a.click();
                      URL.revokeObjectURL(url);
                    } catch (e) {
                      console.error("PDF error:", e);
                      alert("Error al generar el PDF. Intenta de nuevo.");
                    } finally {
                      setGeneratingSabado(false);
                    }
                  }}
                  disabled={generatingSabado}
                  className="flex items-center gap-2 bg-yellow-700 hover:bg-yellow-600 disabled:bg-stone-400 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                >
                  {generatingSabado ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
                  {generatingSabado ? "Generando…" : "Descargar PDF Sábado"}
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-sm">
                <CartaSabadoHoja id="carta-sabado-preview" data={menuSabado} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 3. CARTA DEL DÍA ── */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">Carta del Día</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>
        {CARTA_SECCIONES.map((s) => (
          <CartaSeccionEditor
            key={s.id}
            seccion={s}
            data={carta[s.id]}
            onChange={(d) => setCarta((prev) => ({ ...prev, [s.id]: d }))}
          />
        ))}
      </div>
    </div>
  );
}

// ─── PANEL ADMIN ──────────────────────────────────────────────────────────────

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<"menudia" | "menu">("menudia");

  // Estado completo de la minuta — inicializa con DEFAULT_MINUTA
  const [minuta, setMinuta] = useState<MinutaSemanal>(() => ({
    ...DEFAULT_MINUTA,
    dias: { ...DEFAULT_MINUTA.dias },
  }));

  // Rango de fechas para el período
  const [rangoFecha, setRangoFecha] = useState<DateRange | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Cargar período guardado desde DynamoDB al montar
  useEffect(() => {
    fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=minuta-config")
      .then((r) => r.json())
      .then((data: unknown) => {
        const periodo = (data as Record<string, unknown>)?.periodo;
        if (typeof periodo === "string" && periodo) {
          setMinuta((m) => ({ ...m, periodo }));
        }
      })
      .catch(() => {});
  }, []);

  const previewRef = useRef<HTMLDivElement>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;
    setGeneratingPdf(true);
    try {
      const el = previewRef.current;

      // Convertir logo SVG a base64 para que Lambda lo pueda renderizar
      let outerHTML = el.outerHTML;
      try {
        const logoResp = await fetch("/logos/tinku.svg");
        const logoText = await logoResp.text();
        const logoBase64 = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
        outerHTML = outerHTML.replace(/src="\/logos\/tinku\.svg"/g, `src="${logoBase64}"`);
      } catch {
        // Si falla la carga del logo, continúa sin él
      }

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,400&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #f5edd8; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 8px; }
</style>
</head>
<body>${outerHTML}</body>
</html>`;

      const response = await fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html }),
      });

      if (!response.ok) throw new Error(`API error ${response.status}`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `minuta-tinku-${(minuta.periodo || "semanal").replace(/\s/g, "-").toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("PDF error:", e);
      window.print(); // fallback
    } finally {
      setGeneratingPdf(false);
    }
  };

  const MESES = ["", "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];

  const fmtFecha = (d: Date) =>
    `${d.getDate()} DE ${MESES[d.getMonth() + 1]}`;

  const handleRangoChange = (range: DateRange | undefined) => {
    setRangoFecha(range);
    if (!range) return;
    const { from, to } = range;
    if (from && to) {
      const periodo = `${fmtFecha(from)} AL ${fmtFecha(to)}`;
      setMinuta((m) => ({ ...m, periodo }));
      // Persistir período en DynamoDB (clave especial "minuta-config")
      fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fecha: "minuta-config", platos: [], veganos: [], hipocaloricos: [], agregados: [], ensaladas: [], postres: [], periodo }),
      }).catch(console.error);
    } else if (from) {
      setMinuta((m) => ({ ...m, periodo: `Desde ${fmtFecha(from)}…` }));
    }
  };

  return (
    <>
      {/* ── Estilos para print (solo imprime la minuta) ── */}
      <style>{`
        @media print {
          * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; print-color-adjust: exact !important; }
          body * { visibility: hidden !important; }
          #minuta-print-area, #minuta-print-area * { visibility: visible !important; }
          #minuta-print-area {
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            width: 100vw !important; height: 100vh !important;
            z-index: 99999 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important; margin: 0 !important;
            background: white !important;
          }
          #minuta-print-area > div { width: 100% !important; overflow: visible !important; border-radius: 0 !important; box-shadow: none !important; }
          #minuta-preview {
            width: 100% !important;
            min-width: unset !important;
            border-radius: 0 !important;
          }
          @page { size: A4 landscape; margin: 0; }
        }
      `}</style>

      <div className="min-h-screen bg-[#FDFBF7] font-sans">
        <header className="sticky top-0 z-40 bg-stone-900 text-white px-5 py-4 flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-3">
            <TinkuLogo size={100} invert static />
            <div className="border-l border-stone-700 pl-3">
              <h1 className="font-black text-base uppercase tracking-wide leading-tight">Admin</h1>
              <p className="text-stone-400 text-xs">{todayChile()}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-2 text-stone-400 hover:text-white hover:bg-stone-700 rounded-xl transition-colors"
          >
            <LogOut size={20} />
          </button>
        </header>

        {/* Tabs — Menú del día primero, luego Minuta */}
        <div className="flex border-b border-stone-200 bg-white sticky top-[72px] z-30">
          <button
            onClick={() => setTab("menudia")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold transition-colors ${
              tab === "menudia"
                ? "text-amber-600 border-b-2 border-amber-500"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            <Clock size={18} /> Menú del día
          </button>
          <button
            onClick={() => setTab("menu")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold transition-colors ${
              tab === "menu"
                ? "text-amber-600 border-b-2 border-amber-500"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            <UtensilsCrossed size={18} /> Minuta
          </button>
        </div>

        <main className="max-w-4xl mx-auto px-4 py-5 pb-20">
          <AnimatePresence mode="wait">
            {tab === "menu" && (
              <m.div
                key="menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Editor con selector de día */}
                <EditorMenu minuta={minuta} onMinutaChange={setMinuta} />

                {/* ── MINUTA SEMANAL ── */}
                <div className="mt-6">
                  {/* Header sección */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">
                        Minuta Semanal
                      </span>
                      <div className="w-16 h-px bg-stone-200" />
                    </div>
                    <button
                      onClick={handleDownloadPDF}
                      disabled={generatingPdf}
                      className="flex items-center gap-2 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-400 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                    >
                      {generatingPdf ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
                      {generatingPdf ? "Generando…" : "Descargar PDF"}
                    </button>
                  </div>

                  {/* ── Definir fecha ── */}
                  <div className="bg-white border-2 border-stone-200 rounded-2xl p-4 mb-4 relative">
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <CalendarDays size={14} className="text-amber-600" />
                      Definir fecha
                    </p>

                    {/* Botón para abrir/cerrar calendario */}
                    <button
                      type="button"
                      onClick={() => setCalendarOpen((o) => !o)}
                      className="w-full flex items-center justify-between gap-3 bg-stone-50 hover:bg-amber-50 border-2 border-stone-200 hover:border-amber-300 rounded-2xl px-4 py-3.5 transition-all active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="text-left flex-1 min-w-0">
                          {rangoFecha?.from ? (
                            <div>
                              <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">Período seleccionado</p>
                              <p className="text-sm font-bold text-stone-800 truncate">
                                {rangoFecha.from.toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                                {rangoFecha.to
                                  ? ` → ${rangoFecha.to.toLocaleDateString("es-CL", { day: "numeric", month: "short" })}`
                                  : " → …"}
                              </p>
                            </div>
                          ) : (
                            <div>
                              <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">Período</p>
                              <p className="text-sm text-stone-400">Selecciona las fechas de la semana</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <CalendarDays size={18} className={`shrink-0 transition-colors ${calendarOpen ? "text-amber-600" : "text-stone-400"}`} />
                    </button>

                    {/* Calendario desplegable */}
                    <AnimatePresence>
                      {calendarOpen && (
                        <m.div
                          initial={{ opacity: 0, y: -8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.97 }}
                          transition={{ duration: 0.18 }}
                          className="mt-3 bg-white border-2 border-stone-100 rounded-2xl shadow-xl overflow-hidden"
                          style={{
                            "--rdp-accent-color": "#d97706",
                            "--rdp-accent-background-color": "#fef3c7",
                          } as React.CSSProperties}
                        >
                          <DayPicker
                            mode="range"
                            selected={rangoFecha}
                            onSelect={handleRangoChange}
                            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
                            locale={es}
                            showOutsideDays
                            className="p-3"
                          />
                          {rangoFecha?.from && (
                            <div className="px-4 pb-3 flex justify-between items-center border-t border-stone-100 pt-3">
                              <button
                                type="button"
                                onClick={() => { setRangoFecha(undefined); setMinuta((m) => ({ ...m, periodo: DEFAULT_MINUTA.periodo })); }}
                                className="text-xs text-stone-400 hover:text-red-500 font-medium transition-colors"
                              >
                                Limpiar
                              </button>
                              {rangoFecha.to ? (
                                  <button
                                    type="button"
                                    onClick={() => setCalendarOpen(false)}
                                    className="text-xs bg-amber-600 text-white font-bold px-4 py-1.5 rounded-lg hover:bg-amber-500 transition-colors"
                                  >
                                    Confirmar
                                  </button>
                                ) : (
                                  <span className="text-xs text-amber-600 font-semibold animate-pulse">
                                    Selecciona la fecha final ↗
                                  </span>
                                )}
                            </div>
                          )}
                        </m.div>
                      )}
                    </AnimatePresence>

                    {minuta.periodo && (
                      <p className="text-xs text-amber-700 font-semibold mt-2 text-center tracking-wide">
                        {minuta.periodo}
                      </p>
                    )}
                  </div>

                  {/* Área imprimible */}
                  <div id="minuta-print-area" ref={previewRef}>
                    <div className="overflow-x-auto rounded-2xl shadow-sm">
                      <MinutaPreview minuta={minuta} />
                    </div>
                  </div>
                </div>
              </m.div>
            )}

            {tab === "menudia" && (
              <m.div key="menudia" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EditorCarta />
              </m.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </>
  );
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {!authenticated ? (
        <m.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LoginScreen onLogin={() => setAuthenticated(true)} />
        </m.div>
      ) : (
        <m.div key="panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <AdminPanel onLogout={() => setAuthenticated(false)} />
        </m.div>
      )}
    </AnimatePresence>
  );
}
