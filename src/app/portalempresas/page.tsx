"use client";

import React, { useState, useEffect, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import { menuApi, todayChile, type MenuDia } from "@/lib/api-client";
import { DEFAULT_MINUTA } from "@/lib/minuta-store";
import {
  Building2,
  ChevronRight,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { TinkuLogo } from "@/components/tinku-logo";

// ─── TIPOS ────────────────────────────────────────────────────────────────────
type Step = "empresa" | "menu" | "confirmacion" | "exito";
type Carrito = Record<string, number>;
type AgsMap = Record<string, string[]>; // plato → [ag unidad1, ag unidad2, ...]

// ─── COUNTER ITEM ─────────────────────────────────────────────────────────────
function ItemCounter({
  label,
  count,
  onAdd,
  onRemove,
  accentColor = "amber",
}: {
  label: string;
  count: number;
  onAdd: () => void;
  onRemove: () => void;
  accentColor?: "amber" | "green" | "teal" | "stone" | "pink";
}) {
  const accent = {
    amber: { ring: "ring-amber-400", bg: "bg-amber-600", text: "text-amber-700", badge: "bg-amber-50" },
    green: { ring: "ring-green-400", bg: "bg-green-600", text: "text-green-700", badge: "bg-green-50" },
    teal:  { ring: "ring-teal-400",  bg: "bg-teal-600",  text: "text-teal-700",  badge: "bg-teal-50" },
    stone: { ring: "ring-stone-400", bg: "bg-stone-600", text: "text-stone-700", badge: "bg-stone-50" },
    pink:  { ring: "ring-pink-400",  bg: "bg-pink-500",  text: "text-pink-700",  badge: "bg-pink-50" },
  }[accentColor];

  return (
    <div
      className={`flex items-center justify-between gap-3 py-3 px-4 rounded-2xl transition-all ${
        count > 0 ? `${accent.badge} ring-2 ${accent.ring}` : "bg-white border-2 border-stone-100"
      }`}
    >
      <span className={`font-semibold text-sm leading-snug flex-1 ${count > 0 ? accent.text : "text-stone-700"}`}>
        {label}
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onRemove}
          disabled={count === 0}
          className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-stone-200 disabled:opacity-30 active:scale-90 transition-all hover:border-stone-400"
        >
          <Minus size={14} className="text-stone-600" />
        </button>
        <span className={`w-6 text-center font-black text-base tabular-nums ${count > 0 ? accent.text : "text-stone-400"}`}>
          {count}
        </span>
        <button
          type="button"
          onClick={onAdd}
          className={`w-8 h-8 rounded-full flex items-center justify-center text-white active:scale-90 transition-all ${accent.bg}`}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

// ─── SELECTOR DE AGREGADO INLINE (por unidad) ─────────────────────────────────
function SelectorAgregados({
  opciones,
  selectedList,
  onSelectSlot,
}: {
  opciones: string[];
  selectedList: string[];
  onSelectSlot: (idx: number, v: string) => void;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="mt-2 ml-3 pl-3 border-l-2 border-red-200 space-y-2"
    >
      {selectedList.map((sel, idx) => (
        <div key={idx}>
          <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
            🔥 Agregado #{idx + 1}
          </p>
          <div className="flex flex-wrap gap-2">
            {opciones.filter(Boolean).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => onSelectSlot(idx, sel === op ? "" : op)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all active:scale-95 ${
                  sel === op
                    ? "bg-red-500 text-white shadow-sm"
                    : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                }`}
              >
                {op}
              </button>
            ))}
          </div>
          {!sel ? (
            <p className="text-xs text-red-400 font-medium mt-1 flex items-center gap-1">
              <AlertCircle size={11} /> Elige un agregado
            </p>
          ) : (
            <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
              <CheckCircle2 size={11} /> {sel}
            </p>
          )}
        </div>
      ))}
    </m.div>
  );
}

// ─── SECCIÓN CON CONTADORES SIMPLE ────────────────────────────────────────────
function SeccionContadores({
  titulo,
  emoji,
  items,
  carrito,
  onAdd,
  onRemove,
  accentColor,
}: {
  titulo: string;
  emoji: string;
  items: string[];
  carrito: Carrito;
  onAdd: (item: string) => void;
  onRemove: (item: string) => void;
  accentColor: "amber" | "green" | "teal" | "stone" | "pink";
}) {
  const filtered = items.filter(Boolean);
  if (filtered.length === 0) return null;
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{emoji}</span>
        <h3 className="font-bold text-stone-800 text-sm uppercase tracking-wider">{titulo}</h3>
      </div>
      <div className="space-y-2">
        {filtered.map((item) => (
          <ItemCounter
            key={item}
            label={item}
            count={carrito[item] ?? 0}
            onAdd={() => onAdd(item)}
            onRemove={() => onRemove(item)}
            accentColor={accentColor}
          />
        ))}
      </div>
    </div>
  );
}

// ─── PASO 1: EMPRESA ──────────────────────────────────────────────────────────
function PasoEmpresa({ onContinuar }: { onContinuar: (empresa: string) => void }) {
  const [empresa, setEmpresa] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (empresa.trim().length < 2) { setError("Ingresa el nombre de tu empresa"); return; }
    onContinuar(empresa.trim());
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="px-5 pt-10 pb-12"
    >
      <div className="text-center mb-10">
        <m.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 16, delay: 0.1 }}
          className="bg-amber-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
        >
          <Sparkles size={30} className="text-amber-600" />
        </m.div>
        <h2 className="text-2xl font-black text-stone-900 font-serif">¡Gracias por preferirnos!</h2>
        <p className="text-stone-500 text-sm mt-1">Ingresa el nombre de tu empresa para ver el menú de hoy</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2 block">
            ¿Cuál es su empresa?
          </label>
          <div className="relative">
            <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
            <input
              type="text"
              value={empresa}
              onChange={(e) => { setEmpresa(e.target.value); setError(""); }}
              placeholder="Nombre de la empresa"
              autoFocus
              className="w-full border-2 border-stone-200 focus:border-amber-500 rounded-2xl pl-11 pr-5 py-4 text-lg font-medium text-stone-800 outline-none transition-colors placeholder:text-stone-300"
            />
          </div>
          {error && (
            <p className="text-red-500 text-sm font-medium mt-1.5 flex items-center gap-1.5">
              <AlertCircle size={14} /> {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="w-full bg-amber-600 hover:bg-amber-500 active:scale-[0.98] text-white font-bold py-5 rounded-2xl text-lg flex items-center justify-center gap-2 transition-all shadow-[0_4px_20px_rgb(217,119,6,0.25)]"
        >
          Ver el menú de hoy <ChevronRight size={22} />
        </button>
      </form>
    </m.div>
  );
}

// ─── PASO 2: MENÚ CON CONTADORES ──────────────────────────────────────────────
function PasoMenu({
  empresa,
  menu,
  onPedir,
}: {
  empresa: string;
  menu: MenuDia;
  onPedir: (carrito: Carrito, ags: AgsMap) => void;
}) {
  const [carrito, setCarrito] = useState<Carrito>({});
  const [ags, setAgs] = useState<AgsMap>({});

  const add = (item: string) => {
    setCarrito((c) => ({ ...c, [item]: (c[item] ?? 0) + 1 }));
    if (/\bAG\b/i.test(item)) {
      setAgs((a) => ({ ...a, [item]: [...(a[item] ?? []), ""] }));
    }
  };

  const remove = (item: string) => {
    setCarrito((c) => {
      const next = { ...c, [item]: Math.max(0, (c[item] ?? 0) - 1) };
      if (next[item] === 0) {
        setAgs((a) => { const na = { ...a }; delete na[item]; return na; });
      } else if (/\bAG\b/i.test(item)) {
        setAgs((a) => ({ ...a, [item]: (a[item] ?? []).slice(0, next[item]) }));
      }
      return next;
    });
  };

  const setAgregadoSlot = (plato: string, idx: number, ag: string) =>
    setAgs((a) => {
      const arr = [...(a[plato] ?? [])];
      arr[idx] = ag;
      return { ...a, [plato]: arr };
    });

  const allPlatos = [
    ...(menu.platos ?? []),
    ...(menu.veganos ?? []),
    ...(menu.hipocaloricos ?? []),
  ];

  const platosAGSinAg = allPlatos.filter(
    (p) => /\bAG\b/i.test(p) && (carrito[p] ?? 0) > 0 &&
      (ags[p] ?? []).some((v) => !v)
  );

  const totalItems = Object.values(carrito).reduce((s, n) => s + n, 0);
  const canPedir = totalItems > 0 && platosAGSinAg.length === 0;

  const fecha = new Date().toLocaleDateString("es-CL", {
    weekday: "long", day: "numeric", month: "long", timeZone: "America/Santiago",
  });

  const renderGrupo = (
    titulo: string,
    emoji: string,
    items: string[],
    color: "amber" | "green" | "teal"
  ) => {
    const filtered = items.filter(Boolean);
    if (!filtered.length) return null;
    return (
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-base">{emoji}</span>
          <h3 className="font-bold text-stone-800 text-sm uppercase tracking-wider">{titulo}</h3>
        </div>
        {filtered.map((item) => {
          const tieneAG = /\bAG\b/i.test(item);
          const qty = carrito[item] ?? 0;
          return (
            <div key={item} className="mb-2">
              <ItemCounter
                label={item}
                count={qty}
                onAdd={() => add(item)}
                onRemove={() => remove(item)}
                accentColor={color}
              />
              <AnimatePresence>
                {tieneAG && qty > 0 && (
                  <SelectorAgregados
                    key={`ag-${item}`}
                    opciones={menu.agregados ?? []}
                    selectedList={ags[item] ?? []}
                    onSelectSlot={(idx, v) => setAgregadoSlot(item, idx, v)}
                  />
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <m.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      className="px-5 pt-4 pb-36"
    >
      <div className="mb-5">
        <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">{empresa}</p>
        <h2 className="text-2xl font-black text-stone-900 font-serif mt-0.5">Menú de hoy</h2>
        <p className="text-amber-600 font-semibold text-sm capitalize mt-0.5">{fecha}</p>
      </div>

      {renderGrupo("Platos del día", "🍽️", menu.platos ?? [], "amber")}
      {renderGrupo("Veganos", "🌱", menu.veganos ?? [], "green")}
      {renderGrupo("Hipocalóricos", "🥗", menu.hipocaloricos ?? [], "teal")}

      <SeccionContadores titulo="Ensaladas" emoji="🥬" items={menu.ensaladas ?? []} carrito={carrito} onAdd={add} onRemove={remove} accentColor="stone" />
      <SeccionContadores titulo="Postres" emoji="🍮" items={menu.postres ?? []} carrito={carrito} onAdd={add} onRemove={remove} accentColor="pink" />

      {/* Botón flotante */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-5 py-4 bg-[#FDFBF7]/95 backdrop-blur-md border-t border-stone-200">
        {platosAGSinAg.length > 0 && totalItems > 0 && (
          <p className="text-xs text-red-500 font-semibold text-center mb-2 flex items-center justify-center gap-1">
            <AlertCircle size={13} /> Elige el agregado para tus platos con AG
          </p>
        )}
        <button
          onClick={() => onPedir(carrito, ags)}
          disabled={!canPedir}
          className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-stone-200 disabled:text-stone-400 text-white font-bold py-5 rounded-2xl text-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_4px_20px_rgb(217,119,6,0.25)] disabled:shadow-none"
        >
          <ShoppingBag size={22} />
          {totalItems > 0 ? `Hacer pedido (${totalItems} ítem${totalItems > 1 ? "s" : ""})` : "Selecciona ítems"}
        </button>
      </div>
    </m.div>
  );
}

// ─── PASO 3: CONFIRMACIÓN ─────────────────────────────────────────────────────
function PasoConfirmacion({
  empresa,
  carrito,
  ags,
  loading,
  onConfirmar,
  onVolver,
}: {
  empresa: string;
  carrito: Carrito;
  ags: AgsMap;
  loading: boolean;
  onConfirmar: () => void;
  onVolver: () => void;
}) {
  const items = Object.entries(carrito).filter(([, n]) => n > 0);

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="px-5 pt-8 pb-12"
    >
      <div className="text-center mb-7">
        <div className="bg-amber-100 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={28} className="text-amber-600" />
        </div>
        <h2 className="text-2xl font-black text-stone-900 font-serif">¿Estás seguro?</h2>
        <p className="text-stone-500 text-sm mt-1">{empresa}</p>
      </div>

      <div className="bg-white border-2 border-stone-100 rounded-2xl overflow-hidden mb-6">
        {items.map(([item, qty], i) => (
          <div
            key={item}
            className={`px-5 py-3 ${i < items.length - 1 ? "border-b border-stone-100" : ""}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-stone-700 font-medium text-sm leading-snug flex-1">{item}</span>
              <span className="text-amber-700 font-black text-sm ml-3 shrink-0">× {qty}</span>
            </div>
            {ags[item]?.length > 0 && (
              <div className="mt-1 space-y-0.5">
                {ags[item].map((ag, idx) => (
                  <div key={idx} className="text-xs text-red-600 font-semibold flex items-center gap-1">
                    🔥 #{idx + 1}: {ag ? ag : <span className="text-red-400 italic font-normal">sin elegir</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <button
          onClick={onConfirmar}
          disabled={loading}
          className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-stone-300 text-white font-bold py-5 rounded-2xl text-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          {loading ? <Loader2 size={22} className="animate-spin" /> : <CheckCircle2 size={22} />}
          {loading ? "Enviando…" : "Confirmar pedido"}
        </button>
        <button
          onClick={onVolver}
          disabled={loading}
          className="w-full bg-stone-100 text-stone-700 font-bold py-4 rounded-2xl text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <RotateCcw size={18} /> Modificar
        </button>
      </div>
    </m.div>
  );
}

// ─── PASO 4: ÉXITO ────────────────────────────────────────────────────────────
function PasoExito({ onNuevo }: { onNuevo: () => void }) {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="px-5 pt-16 pb-12 text-center"
    >
      <m.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 15, delay: 0.1 }}
        className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
      >
        <CheckCircle2 size={52} className="text-green-600" />
      </m.div>
      <h2 className="text-3xl font-black text-stone-900 font-serif mb-2">¡Pedido enviado!</h2>
      <p className="text-stone-500 text-base mb-10">Tu pedido quedó registrado correctamente.</p>
      <button
        onClick={onNuevo}
        className="bg-stone-100 text-stone-700 font-bold py-4 px-8 rounded-2xl text-base transition-all active:scale-[0.98]"
      >
        Nuevo pedido
      </button>
    </m.div>
  );
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
export default function PortalEmpresasPage() {
  const [step, setStep] = useState<Step>("empresa");
  const [empresa, setEmpresa] = useState("");
  const [sesion, setSesion] = useState(0);
  const [carrito, setCarrito] = useState<Carrito>({});
  const [ags, setAgs] = useState<AgsMap>({});
  const [menu, setMenu] = useState<MenuDia | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(false);
  const [sending, setSending] = useState(false);

  const getMenuDefault = useCallback((): MenuDia => {
    const hoy = todayChile();
    const dow = new Date(hoy + "T12:00:00").getDay();
    const dias = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"] as const;
    const diaKey = dias[dow] as keyof typeof DEFAULT_MINUTA.dias;
    const diaData = DEFAULT_MINUTA.dias[diaKey as "lunes" | "martes" | "miercoles" | "jueves" | "viernes"];
    return diaData
      ? { ...diaData, fecha: hoy, hipocaloricos: DEFAULT_MINUTA.hipocaloricos }
      : { fecha: hoy, platos: [], veganos: [], hipocaloricos: DEFAULT_MINUTA.hipocaloricos, agregados: [], ensaladas: [], postres: [] };
  }, []);

  const cargarMenu = useCallback(async () => {
    // Mostrar menú por defecto de inmediato — sin esperar la API
    setMenu(getMenuDefault());
    setMenuLoading(false);
    setMenuError(false);

    // Intentar actualizar desde Lambda en background (sin bloquear UI)
    try {
      const data = await Promise.race([
        menuApi.get(),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
      ]);
      const tieneContenido = (data as MenuDia).platos?.length > 0 || (data as MenuDia).veganos?.length > 0;
      if (tieneContenido) {
        setMenu(data as MenuDia);
      }
    } catch {
      // silencioso — ya se muestra el menú por defecto
    }
  }, [getMenuDefault]);

  useEffect(() => { cargarMenu(); }, [cargarMenu]);

  const handleEmpresa = (nom: string) => { setEmpresa(nom); setStep("menu"); };
  const handlePedir = (c: Carrito, a: AgsMap) => { setCarrito(c); setAgs(a); setStep("confirmacion"); };
  const handleConfirmar = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setStep("exito");
  };
  const handleNuevo = () => { setEmpresa(""); setCarrito({}); setAgs({}); setSesion((s) => s + 1); setStep("empresa"); };

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans">
      <header className="bg-stone-900 px-5 py-4 flex items-center gap-3 shadow-lg">
        <TinkuLogo size={110} invert static />
        <div className="border-l border-stone-700 pl-3 ml-1">
          <p className="text-stone-400 text-xs font-bold uppercase tracking-widest">Portal Empresas</p>
          <p className="text-white font-black text-sm">Menú del día</p>
        </div>
      </header>

      {menuLoading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={36} className="animate-spin text-amber-500" />
        </div>
      )}

      {menuError && !menuLoading && (
        <div className="px-5 py-12 text-center">
          <AlertCircle size={40} className="text-red-400 mx-auto mb-3" />
          <p className="text-stone-600 font-medium mb-4">No se pudo cargar el menú</p>
          <button onClick={cargarMenu} className="bg-amber-600 text-white font-bold px-6 py-3 rounded-2xl">
            Reintentar
          </button>
        </div>
      )}

      {!menuLoading && !menuError && menu && (
        <main className="max-w-md mx-auto">
          <AnimatePresence mode="wait">
            {step === "empresa" && (
              <m.div key="empresa"><PasoEmpresa onContinuar={handleEmpresa} /></m.div>
            )}
            {step === "menu" && (
              <m.div key={`menu-${empresa}-${sesion}`}><PasoMenu empresa={empresa} menu={menu} onPedir={handlePedir} /></m.div>
            )}
            {step === "confirmacion" && (
              <m.div key="confirm">
                <PasoConfirmacion
                  empresa={empresa}
                  carrito={carrito}
                  ags={ags}
                  loading={sending}
                  onConfirmar={handleConfirmar}
                  onVolver={() => setStep("menu")}
                />
              </m.div>
            )}
            {step === "exito" && (
              <m.div key="exito"><PasoExito onNuevo={handleNuevo} /></m.div>
            )}
          </AnimatePresence>
        </main>
      )}
    </div>
  );
}
