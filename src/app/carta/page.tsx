"use client";

import React, { useState, useEffect } from "react";

// ─── CONSTANTES DE DISEÑO ─────────────────────────────────────────────────────
const SERIF = "'Playfair Display', 'Georgia', serif";
const SERIF2 = "'Cormorant Garamond', 'Georgia', serif";
const BODY_BG = "#f5edd8";
const GOLD = "#c8a96e";
const ORNAMENT = "#b8860b";
const HEADER_BG = "#c4622d";
const HEADER_TEXT = "#fff";
const DARK = "#2a2015";
const GOLD_SECTION = "#9a7d3a";

const PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%23c8a96e' fill-opacity='0.10'%3E%3Cpath d='M0 0h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 4h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 8h4v4H0zm16 0h4v4h-4zm16 0h4v4h-4zM4 12h4v4H4zm8 0h4v4h-4zm16 0h4v4h-4zM0 16h4v4H0zm8 8h4v4H8zm16-8h4v4h-4zM4 20h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 24h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 28h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM0 32h4v4H0zm8 0h4v4H8zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4zM4 36h4v4H4zm8 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z'/%3E%3C%2Fg%3E%3C%2Fsvg%3E")`;

const fmt = (p: number) => `$${p.toLocaleString("es-CL")}`;

type Tab = "desayuno" | "menu-dia" | "carta-tarde" | "once" | "carta-sabado";

interface CartaItemDynamo { nombre: string; precio: string; descripcion: string; }
type CartaData = Record<Tab, CartaItemDynamo[]>;

// ─── DATOS DINÁMICOS DEL MENÚ DÍA (desde DynamoDB menu-dia-editable) ──────────
interface MenuDiaEditableItem { nombre: string; precioColacion: string; precioEjecutivo: string; precio: string; }
interface MenuDiaEditable {
  "platos-fondo": MenuDiaEditableItem[];
  "menu-vegano": MenuDiaEditableItem[];
  "menu-director": MenuDiaEditableItem[];
}

function SeccionDinamica({ titulo, items, color, dual }: { titulo: string; items: MenuDiaEditableItem[]; color: "amber" | "green" | "stone"; dual: boolean }) {
  const filtered = items.filter((i) => i.nombre?.trim());
  if (!filtered.length) return null;
  const styles = {
    amber: { bg: "rgba(255,249,240,0.9)", border: "#e8d5b0", label: "#c4622d" },
    green: { bg: "rgba(232,245,233,0.9)", border: "#a5d6a7", label: "#2e7d32" },
    stone: { bg: "rgba(250,250,250,0.9)", border: "#c8a96e", label: "#c4622d" },
  }[color];
  return (
    <div style={{ backgroundColor: styles.bg, border: `1px solid ${styles.border}`, borderRadius: 6, padding: "10px 14px", marginBottom: 12 }}>
      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 11, color: styles.label, letterSpacing: "0.1em", textTransform: "uppercase" as const, marginBottom: 6, paddingBottom: 3, borderBottom: `0.5px solid ${styles.border}` }}>
        {titulo}
      </div>
      {dual && filtered.some(i => !i.precio?.trim()) && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 20, marginBottom: 4 }}>
          <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 10, color: "#9a7d3a" }}>Colación</span>
          <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 10, color: "#2e7d32" }}>Ejecutivo</span>
        </div>
      )}
      {filtered.map((item, i) => {
        // Si el ítem tiene precio único, mostrarlo así; si no, mostrar dual
        const isItemDual = dual && !item.precio?.trim();
        return (
          <div key={i} style={{ marginBottom: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 700, fontSize: 13, color: "#2a2015", lineHeight: 1.4, flex: 1 }}>– {item.nombre}</span>
              {isItemDual ? (
                <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
                  <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 11.5, color: "#9a7d3a", whiteSpace: "nowrap" as const }}>{item.precioColacion || "$6.500"}</span>
                  <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 11.5, color: "#2e7d32", whiteSpace: "nowrap" as const }}>{item.precioEjecutivo || "$8.500"}</span>
                </div>
              ) : (
                <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 11.5, color: "#9a7d3a", whiteSpace: "nowrap" as const, flexShrink: 0 }}>{item.precio}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function fetchCartaSeccion(seccion: Tab): Promise<CartaItemDynamo[]> {
  try {
    const r = await fetch(
      `https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=carta-${seccion}`,
      { signal: AbortSignal.timeout(5000) }
    );
    const d = await r.json() as { items?: CartaItemDynamo[] };
    return d?.items?.filter((i) => i.nombre?.trim()) ?? [];
  } catch {
    return [];
  }
}

// ─── DYNAMO TAB — reemplaza contenido estático con datos del admin ─────────────
function DynamoTab({ items }: { items: CartaItemDynamo[] }) {
  if (!items.length) return null;
  // Agrupar por descripcion
  const groups = new Map<string, CartaItemDynamo[]>();
  items.forEach((item) => {
    if (!item.nombre?.trim()) return;
    const key = item.descripcion?.trim() || "General";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  });
  return (
    <div className="carta-grid">
      {Array.from(groups.entries()).map(([grupo, groupItems]) => (
        <Card key={grupo}>
          <SectionTitle title={grupo} />
          {groupItems.map((item, i) => (
            <Item key={i} name={item.nombre} price={item.precio ? parseInt(item.precio.replace(/\D/g, "")) || undefined : undefined} />
          ))}
        </Card>
      ))}
    </div>
  );
}

function DynamoItems({ items }: { items: CartaItemDynamo[] }) {
  if (!items.length) return null;
  return (
    <div style={{
      background: "rgba(255,255,255,0.6)",
      border: `1px solid ${GOLD}`,
      borderRadius: 4,
      padding: "10px 12px",
      marginBottom: 10,
    }}>
      <div style={{
        fontFamily: SERIF, fontWeight: 700, fontSize: 11, color: HEADER_BG,
        letterSpacing: "0.1em", textTransform: "uppercase" as const,
        marginBottom: 6, paddingBottom: 3, borderBottom: `0.5px solid ${GOLD}`,
      }}>
        ✦ Especial del día
      </div>
      {items.map((item, i) => (
        <div key={i} style={{ marginBottom: 5 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 4 }}>
            <span style={{ fontFamily: SERIF2, fontSize: 13, color: DARK, flex: 1, lineHeight: 1.4 }}>
              {item.nombre}
            </span>
            {item.precio && (
              <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11.5, color: GOLD_SECTION, whiteSpace: "nowrap" as const, flexShrink: 0 }}>
                {item.precio}
              </span>
            )}
          </div>
          {item.descripcion && (
            <span style={{ fontFamily: SERIF2, fontSize: 11, color: "#7a6a4a", fontStyle: "italic", lineHeight: 1.3, display: "block" }}>
              {item.descripcion}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── DETECTA TAB POR HORA CHILE ───────────────────────────────────────────────
function getTabByHour(): Tab {
  const now = new Date();
  // Hora en Santiago, Chile
  const santiago = new Date(now.toLocaleString("en-US", { timeZone: "America/Santiago" }));
  const dow   = santiago.getDay(); // 0=Dom, 6=Sáb
  const h     = santiago.getHours();
  const m     = santiago.getMinutes();
  const total = h * 60 + m;

  // Sábado: tab sábado por defecto en horario almuerzo/tarde
  if (dow === 6) {
    if (total >= 8 * 60 && total <= 11 * 60 + 59) return "desayuno";
    if (total >= 18 * 60 + 30 && total <= 23 * 60) return "once";
    return "carta-sabado";
  }

  if (total >= 8 * 60 && total <= 11 * 60 + 59) return "desayuno";
  if (total >= 12 * 60 && total <= 16 * 60 + 30) return "menu-dia";
  if (total >= 16 * 60 + 31 && total <= 18 * 60 + 29) return "carta-tarde";
  if (total >= 18 * 60 + 30 && total <= 23 * 60) return "once";
  return "menu-dia"; // fuera de horario → menú día por defecto
}

// ─── DETECTA SI ES SÁBADO EN SANTIAGO ─────────────────────────────────────────
function isSaturdayInSantiago(): boolean {
  const now = new Date();
  const santiago = new Date(now.toLocaleString("en-US", { timeZone: "America/Santiago" }));
  return santiago.getDay() === 6;
}

// ─── ORNAMENTO ESQUINA ────────────────────────────────────────────────────────
function CornerFlower({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" width={16} height={16} fill={ORNAMENT}
      style={{ opacity: 0.4, transform: flip ? "scaleX(-1)" : undefined }}>
      <circle cx="16" cy="16" r="3" />
      <ellipse cx="16" cy="8"  rx="2.5" ry="5" />
      <ellipse cx="16" cy="24" rx="2.5" ry="5" />
      <ellipse cx="8"  cy="16" rx="5"   ry="2.5" />
      <ellipse cx="24" cy="16" rx="5"   ry="2.5" />
      <ellipse cx="10" cy="10" rx="2"   ry="4"   transform="rotate(-45 10 10)" />
      <ellipse cx="22" cy="10" rx="2"   ry="4"   transform="rotate(45 22 10)"  />
      <ellipse cx="10" cy="22" rx="2"   ry="4"   transform="rotate(45 10 22)"  />
      <ellipse cx="22" cy="22" rx="2"   ry="4"   transform="rotate(-45 22 22)" />
    </svg>
  );
}

// ─── COMPONENTES BASE ─────────────────────────────────────────────────────────
function SectionTitle({ title, color }: { title: string; color?: string }) {
  return (
    <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11, color: color || HEADER_BG, letterSpacing: "0.1em", textTransform: "uppercase" as const, marginBottom: 6, paddingBottom: 3, borderBottom: `0.5px solid ${color || GOLD}` }}>
      {title}
    </div>
  );
}

function Item({ name, desc, price, badge }: { name: string; desc?: string; price?: number | null; badge?: string }) {
  return (
    <div style={{ marginBottom: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontFamily: SERIF2, fontSize: 13, color: DARK, lineHeight: 1.4, flex: 1 }}>{name}</span>
        {price != null && <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11.5, color: GOLD_SECTION, whiteSpace: "nowrap" as const, flexShrink: 0 }}>{fmt(price)}</span>}
        {badge && <span style={{ fontFamily: SERIF2, fontSize: 10.5, color: "#7a6a4a", fontStyle: "italic", whiteSpace: "nowrap" as const, flexShrink: 0 }}>{badge}</span>}
      </div>
      {desc && <span style={{ fontFamily: SERIF2, fontSize: 11, color: "#7a6a4a", fontStyle: "italic", lineHeight: 1.3, display: "block" }}>{desc}</span>}
    </div>
  );
}

function HighlightBox({ title, price, desc }: { title: string; price: number; desc: string }) {
  return (
    <div style={{ backgroundColor: HEADER_BG, padding: "8px 12px", marginBottom: 6, borderRadius: 3 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 12, color: HEADER_TEXT, letterSpacing: "0.08em", textTransform: "uppercase" as const }}>{title}</span>
        <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 12, color: HEADER_TEXT }}>{fmt(price)}</span>
      </div>
      <p style={{ fontFamily: SERIF2, fontSize: 10.5, color: "rgba(255,255,255,0.88)", margin: "2px 0 0", lineHeight: 1.35 }}>{desc}</p>
    </div>
  );
}

function Card({ children, bg = "rgba(255,255,255,0.5)", border = GOLD }: { children: React.ReactNode; bg?: string; border?: string }) {
  return (
    <div style={{ backgroundColor: bg, border: `1px solid ${border}`, borderRadius: 4, padding: "10px 12px", marginBottom: 10 }}>
      {children}
    </div>
  );
}

function PriceRow({ name, desc, col1, col2 }: { name: string; desc?: string; col1: string; col2: string }) {
  return (
    <div style={{ marginBottom: 5 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 4 }}>
        <span style={{ fontFamily: SERIF2, fontSize: 13, color: DARK, flex: 1, lineHeight: 1.4 }}>{name}</span>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11.5, color: GOLD_SECTION, whiteSpace: "nowrap" as const, minWidth: 52, textAlign: "right" as const }}>{col1}</span>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11.5, color: GOLD_SECTION, whiteSpace: "nowrap" as const, minWidth: 52, textAlign: "right" as const }}>{col2}</span>
      </div>
      {desc && <span style={{ fontFamily: SERIF2, fontSize: 11, color: "#7a6a4a", fontStyle: "italic", display: "block", lineHeight: 1.3 }}>{desc}</span>}
    </div>
  );
}

function PriceHeader({ labels }: { labels: [string, string] }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: 20, marginBottom: 4 }}>
      <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: GOLD_SECTION, whiteSpace: "nowrap" as const }}>{labels[0]}</span>
      <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: GOLD_SECTION, whiteSpace: "nowrap" as const }}>{labels[1]}</span>
    </div>
  );
}

// ─── CONTENIDOS POR TAB ───────────────────────────────────────────────────────

function TabDesayuno({ adminItems }: { adminItems: CartaItemDynamo[] }) {
  if (adminItems.length > 0) return <DynamoTab items={adminItems} />;
  return (
    <div>
      <div className="carta-grid">
      {/* COLUMNA 1 */}
      <div>
        <Card>
          <SectionTitle title="Carta Desayuno" />
          <Item name="Paila Huevo + Café o Té" price={4500} />
          <Item name="Omelette + 1 Agregado + Café o Té" price={5500} />
          <Item name="Torta del Día + Café o Té" price={5500} />
          <Item name="Wafles con Fruta + Café o Té" price={6500} />
          <Item name="Tostadas con Palta + Café o Té" price={5500} />
          <Item name="Tostadas con Mermelada + Café o Té" price={4500} />
          <Item name="Paila Queso + Café o Té" desc="(5 láminas de queso)" price={4500} />
          <Item name="Sandwich Queso Fresco" price={3800} />
          <Item name="Empanadas" desc="(consultar disponibilidad)" price={3000} />
          <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 4 }}>Adicionales</div>
            <Item name="Palta / Jamón / Queso / Tocino / Huevo" price={1800} />
          </div>
        </Card>

        <Card>
          <SectionTitle title="Sandwich" />
          <Item name="Mechada Italiana" price={6800} />
          <Item name="Churrasco Italiano" price={6800} />
          <Item name="Barros Luco" price={4800} />
          <Item name="Chacarero" price={6000} />
          <Item name="Mechada Tomate" price={6000} />
          <Item name="Barros Jarpa" price={4800} />
          <Item name="Ave Mayo" price={4000} />
          <Item name="Churrasco" price={4800} />
          <Item name="Churrasco Palta Mayo" price={5800} />
        </Card>
      </div>

      {/* COLUMNA 2 */}
      <div>
        <Card bg="rgba(255,248,225,0.7)" border="#ffe082">
          <SectionTitle title="Jugos Naturales ($4.000)" color="#b8860b" />
          <p style={{ fontFamily: SERIF2, fontSize: 12.5, color: DARK, lineHeight: 1.55, marginBottom: 5 }}>
            Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana
          </p>
          <Item name="Limonada Cremosa" price={5000} />
          <Item name="Jugo Guallarauco" price={4800} />
              <Item name="Jugo Watts" price={2500} />
          <Item name="Jugo con Leche" desc="(sabor a elección)" price={5800} />
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginTop: 8, marginBottom: 4 }}>Bebidas</div>
          <div style={{ borderTop: `0.5px solid #ffe082`, marginTop: 0, paddingTop: 6 }}>
            <Item name="Bebidas 1/4" price={4800} />
            <Item name="Bebidas en Lata" price={2000} />
            <Item name="Bebidas Express" price={1700} />
            <Item name="Red Bull" price={3000} />
            <Item name="Agua Mineral" price={1700} />
            <Item name="Agua Mineral Vidrio" price={2000} />
            <Item name="Agua Mineral Por Venir" price={2500} />
            <Item name="Agua Perrier" price={3500} />
          </div>
        </Card>
      </div>

      {/* COLUMNA 3 */}
      <div>
        <Card>
          <SectionTitle title="Café en Grano Kimbo" />
          <Item name="Espresso" price={2200} />
          <Item name="Espresso Doble" price={3200} />
          <Item name="Americano" price={2900} />
          <Item name="Capuccino" price={3200} />
          <Item name="Cortado" price={2900} />
          <Item name="Cortado Doble" price={3500} />
          <Item name="Café con Leche" price={3800} />
          <Item name="Latte" price={3800} />
          <Item name="Mocaccino" price={3800} />
          <Item name="Frappuccino" price={5800} />
          <Item name="Tetera de Té para Dos" desc="(Ceylan / Canela / Frutilla)" price={4800} />
        </Card>

        <Card bg="rgba(252,228,236,0.6)" border="#f48fb1">
          <SectionTitle title="Postres Adicionales" color="#9b2d7a" />
          <Item name="Torta Tres Leches" price={4000} />
          <Item name="Tiramisú" price={4000} />
          <Item name="Crema Volteada" price={4000} />
          <Item name="Kuchen de Manzana" price={4000} />
          <Item name="Kuchen de Frambuesa" price={4000} />
          <Item name="Kuchen de Nueces" price={4000} />
          <Item name="Ricotta" price={4000} />
          <Item name="Croissant de Crema de Chocolate y Avellanas" price={1990} />
          <Item name="Croissant Curvo 2x" price={2500} />
          <Item name="Porción de Queque" price={1500} />
          <Item name="Porción de Budín de Pan" price={1500} />
          <Item name="Volcán con Helado" price={6000} />
        </Card>
      </div>
    </div>
    </div>
  );
}

function TabMenuDia({ adminItems, menuDiaEditable }: { adminItems: CartaItemDynamo[]; menuDiaEditable?: MenuDiaEditable | null }) {
  // Ítems dinámicos (sólo los que tienen nombre)
  const fondoDual  = menuDiaEditable?.["platos-fondo"]?.filter(i => i.nombre?.trim() && !i.precio?.trim()) ?? [];
  const fondoUnico = menuDiaEditable?.["platos-fondo"]?.filter(i => i.nombre?.trim() && i.precio?.trim()) ?? [];
  const vegano     = menuDiaEditable?.["menu-vegano"]?.filter(i => i.nombre?.trim()) ?? [];
  const director   = menuDiaEditable?.["menu-director"]?.filter(i => i.nombre?.trim()) ?? [];

  return (
    <div>
      <div className="carta-grid">
      {/* COLUMNA 1 */}
      <div>
        <HighlightBox title="Colación" price={6500} desc="Plato de fondo con consomé, ensalada o postre." />
        <HighlightBox title="Ejecutivo" price={8500} desc="Plato de fondo, consomé, ensalada, bebida y postre." />

        <Card>
          <SectionTitle title="Platos de Fondo" />
          <PriceHeader labels={["Colación", "Ejecutivo"]} />
          {fondoDual.length > 0
            ? fondoDual.map((item, i) => <PriceRow key={i} name={item.nombre} col1={item.precioColacion || "$6.500"} col2={item.precioEjecutivo || "$8.500"} />)
            : [
                { name: "Chuleta Parrillera" },
                { name: "Palta Reina de Atún" },
                { name: "Cazuela de Vacuno" },
                { name: "Ají de Gallina", desc: "Con arroz y papa cocida" },
                { name: "Porotos Granados con Pilco" },
                { name: "Porotos con Rienda y Longaniza" },
              ].map((p) => <PriceRow key={p.name} name={p.name} desc={p.desc} col1="$6.500" col2="$8.500" />)
          }
          <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
            {fondoUnico.length > 0
              ? fondoUnico.map((item, i) => <Item key={i} name={item.nombre} price={parseInt(item.precio.replace(/\D/g, "")) || undefined} />)
              : <>
                  <Item name="Empanada (Unidad)" desc="Pino / Champiñón / Mechada" price={3800} />
                  <Item name="Pollo a la Plancha (Colación)" price={7500} />
                  <Item name="Pollo a la Plancha (Menú)" price={9200} />
                </>
            }
          </div>
        </Card>

        <Card bg="rgba(232,245,233,0.7)" border="#a5d6a7">
          <SectionTitle title="Menú Vegano" color="#3d7a72" />
          <PriceHeader labels={["Colación", "Ejecutivo"]} />
          {vegano.length > 0
            ? vegano.map((item, i) => <PriceRow key={i} name={item.nombre} col1={item.precioColacion || "$6.500"} col2={item.precioEjecutivo || "$8.500"} />)
            : ["Ensalada César Vegana", "Porotos Granados con Pilco", "Hamburguesa de Soya"].map((plato) => <PriceRow key={plato} name={plato} col1="$6.500" col2="$8.500" />)
          }
        </Card>

        <Card>
          <SectionTitle title="Ensaladas Hipocalóricas" />
          <PriceHeader labels={["Colación", "Ejecutivo"]} />
          {[
            { name: "Ensalada Pasta Pavo", desc: "Mix lechuga, cherry, cebolla morada, palta, choclo." },
            { name: "Salpicón de Lomito", desc: "Base lechuga, papas cubo, palmitos, atún, huevo duro, zanahoria, tomate, salsa." },
            { name: "Ensalada Griega", desc: "Mix lechuga, queso fresco, cherry, aceitunas, tostadas." },
            { name: "Ensalada Pasta César", desc: "Mix lechuga, espirales trisabor, crotones, pollo, parmesano + salsa." },
            { name: "Ensalada César Tradicional" },
            { name: "Vegetales con Lomitos / Pollo" },
          ].map((p) => <PriceRow key={p.name} name={p.name} desc={p.desc} col1="$6.500" col2="$8.500" />)}
          <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: HEADER_BG, letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 5 }}>
              A la Carta
            </div>
            <Item name="Ensalada César con Camarones" price={8000} />
            <Item name="Gohan con Pollo" desc="Arroz, palta, queso filadelfia + pollo, salsa teriyaki." price={7000} />
            <Item name="Gohan con Camarones" desc="Arroz, palta, queso filadelfia + camarón, salsa teriyaki." price={8000} />
          </div>
        </Card>

        <Card>
          <div style={{ marginBottom: 4 }}>
            <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11, color: HEADER_BG, letterSpacing: "0.08em", textTransform: "uppercase" as const }}>Menú Director</span>
          </div>
          <p style={{ fontFamily: SERIF2, fontSize: 10.5, color: "#7a6a4a", fontStyle: "italic", marginBottom: 6, lineHeight: 1.35 }}>Incluye: ensalada, consomé, plato de fondo, postres y bebida.</p>
          {director.length > 0
            ? director.map((item, i) => <Item key={i} name={item.nombre} price={parseInt(item.precio.replace(/\D/g, "")) || undefined} />)
            : <>
                <Item name="Lomo al Vino con Champiñones" price={12800} />
                <Item name="Costillar Asado" price={12800} />
                <Item name="Carne Mechada" price={12800} />
                <Item name="Salmón a la Plancha" price={15800} />
                <Item name="Reineta Frita o Plancha" price={15800} />
                <Item name="Reineta a lo Macho" price={15800} />
                <Item name="Risotto de Marisco" price={15800} />
                <Item name="Filete Mar y Tierra" price={15800} />
              </>
          }
          <div style={{ marginTop: 8, paddingTop: 6, borderTop: `0.5px solid ${GOLD}` }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginBottom: 4 }}>Agregados</div>
            {["Papas doradas", "Arroz", "Papas fritas", "Corbatas", "Puré con merkén"].map((a) => (
              <div key={a} style={{ fontFamily: SERIF2, fontSize: 12.5, color: DARK, marginBottom: 2 }}>– {a}</div>
            ))}
          </div>
        </Card>
      </div>

      {/* COLUMNA 2 */}
      <div>
        <Card bg="rgba(250,250,250,0.7)" border="#e0e0e0">
          <SectionTitle title="Ensaladas del Menú" color="#5a7a5a" />
          {["Espinaca", "Coliflor", "Apio Mixta", "Toscana", "Chilena", "Cebolla Escabeche", "Betarraga", "Habas"].map((e) => (
            <div key={e} style={{ fontFamily: SERIF2, fontSize: 13, color: DARK, marginBottom: 3 }}>– {e}</div>
          ))}
        </Card>

        <Card bg="rgba(252,228,236,0.5)" border="#f48fb1">
          <SectionTitle title="Postres del Menú" color="#9b2d7a" />
          {["Jalea", "Flan Chocolate", "Sémola Caramelo", "Durazno", "Macedonia"].map((p) => (
            <div key={p} style={{ fontFamily: SERIF2, fontSize: 13, color: DARK, marginBottom: 3 }}>– {p}</div>
          ))}
        </Card>

        <Card>
          <SectionTitle title="Pastas" />
          <Item name="Tallarines a la Boloñesa + Huevo Frito" price={8900} />
          <Item name="Tallarines al Pesto" price={8900} />
          <Item name="Tallarines Alfredo" price={8900} />
          <Item name="Tallarines con Mechada" price={9500} />
          <Item name="Tallarines en Salsa de Camarones" price={10800} />
        </Card>

      </div>

      {/* ── COLUMNA 3 ── */}
      <div>
        <Card>
          <SectionTitle title="Sandwich + Papas" />
              <Item name="Mechada Italiana" price={7500} />
              <Item name="Churrasco Italiano" price={7500} />
              <Item name="Barros Luco" price={5200} />
              <Item name="Chacarero" price={6800} />
              <Item name="Mechada Palta" price={7000} />
              <Item name="Barros Jarpa" price={4800} />
              <Item name="Ave Mayo" price={4200} />
              <Item name="Churrasco Palta Mayo" price={6500} />
              <Item name="Sandwich Vegano" desc="Seitan / hamburguesa soya / vegan burger / crispy" price={6800} />
            </Card>

            <Card>
              <SectionTitle title="Platos a la Carta" />
              <Item name="Ceviche de Reineta Peruano" price={15800} />
              <Item name="Ceviche Chileno" price={15800} />
              <Item name="Reineta a la Mantequilla" price={13900} />
              <Item name="Salmón a la Plancha" price={13900} />
              <Item name="Chorillana Individual" price={13800} />
              <Item name="Lomo Saltado" price={13800} />
              <Item name="Arroz Chaufa de Lomo" price={13800} />
              <Item name="Tallarín Saltado Carne o Pollo" price={13800} />
              <Item name="Lomo Vetado a lo Pobre" price={14800} />
              <Item name="Pollo a lo Pobre" price={12800} />
              <Item name="Fetuccini Huancaína c/ Lomo" price={14800} />
            </Card>

            <Card bg="rgba(252,228,236,0.6)" border="#f48fb1">
              <SectionTitle title="Postres a la Carta" color="#9b2d7a" />
              <Item name="Torta Ricotta" price={4000} />
              <Item name="Volcán" price={5800} />
              <Item name="Copa de Helado (2 sabores)" price={2900} />
              <Item name="Copa de Helado con Salsa" desc="(2 sabores, crema chantilly, salsa de chocolate o frambuesa)" price={4500} />
              <Item name="Torta Tres Leches" price={4000} />
              <Item name="Tiramisú" price={4000} />
              <Item name="Crema Volteada" price={4000} />
              <Item name="Kuchen de Manzana" price={4000} />
              <Item name="Kuchen de Frambuesa" price={4000} />
              <Item name="Kuchen de Nueces" price={4000} />
            </Card>

            <Card bg="rgba(255,248,225,0.7)" border="#ffe082">
              <SectionTitle title="Jugos Naturales ($4.000)" color="#b8860b" />
              <p style={{ fontFamily: SERIF2, fontSize: 12.5, color: DARK, lineHeight: 1.55, marginBottom: 5 }}>
                Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana
              </p>
              <Item name="Limonada Cremosa" price={5000} />
              <Item name="Jugo Guallarauco" price={4800} />
              <Item name="Jugo Watts" price={2500} />
              <Item name="Jugo con Leche" desc="(sabor a elección)" price={5800} />
              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginTop: 8, marginBottom: 4 }}>Bebidas</div>
              <div style={{ borderTop: `0.5px solid #ffe082`, marginTop: 0, paddingTop: 6 }}>
                <Item name="Bebidas 1/4" price={4800} />
                <Item name="Bebidas en Lata" price={2000} />
                <Item name="Bebidas Express" price={1700} />
                <Item name="Red Bull" price={3000} />
                <Item name="Agua Mineral" price={1700} />
                <Item name="Agua Mineral Vidrio" price={2000} />
                <Item name="Agua Mineral Por Venir" price={2500} />
                <Item name="Agua Perrier" price={3500} />
              </div>
            </Card>

            <Card>
              <SectionTitle title="Café en Grano (Kimbo)" />
              <div className="carta-cafe-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 8px" }}>
                <Item name="Espresso" price={1800} />
                <Item name="Espresso Doble" price={2800} />
                <Item name="Americano" price={2500} />
                <Item name="Capuccino" price={2800} />
                <Item name="Cortado" price={2500} />
                <Item name="Frappuccino" price={4800} />
                <Item name="Latte" price={3000} />
                <Item name="Mocaccino" price={3500} />
              </div>
            </Card>

            <Card>
              <SectionTitle title="Tablas para 2" />
              <Item name="Tabla Caliente Carne, Pollo y Papas Fritas" price={14800} />
              <Item name="Tabla Fría Aceitunas, Queso, Salame, Tostadas, Frutos Secos" price={13800} />
              <Item name="Tabla Lomo Saltado con Papas Fritas" price={16800} />
            </Card>

            <Card>
              <SectionTitle title="Tragos" />
              <Item name="Pisco Sour" price={4800} />
              <Item name="Mango Sour" price={4800} />
              <Item name="Maracuyá Sour" price={4800} />
              <Item name="Catedral" price={7800} />
              <Item name="Mojito" price={6000} />
              <Item name="Vaina" price={5800} />
              <Item name="Amaretto Sour" price={4800} />
              <Item name="Corto de Pisco Mistral 40°" desc="(sin bebida)" price={6000} />
              <Item name="Corto de Mistral 35°" desc="(sin bebida)" price={5000} />
              <Item name="Corto Ron Havana Añejo" desc="(sin bebida)" price={5000} />
              <Item name="Corto Vodka" desc="(sin bebida)" price={6000} />
              <Item name="Pisco Sour 1 Litro (solo delivery)" price={18900} />
              <Item name="Sangría de 1 Litro" price={15000} />
            </Card>

            <Card>
              <SectionTitle title="Cervezas" />
              <Item name="Cervezas Individuales" desc="Royal / Heineken / Corona / Sol / Zero alcohol" price={3800} />
              <Item name="Kunstmann Torobayo" price={5000} />
              <Item name="Austral Calafate" price={5200} />
              <Item name="Shop Stella" price={4000} />
              <Item name="Shop Heineken" price={4200} />
              <Item name="Shop Kalafate" price={5200} />
              <Item name="Cerveza de 1 Litro" price={4800} />
              <Item name="Michelada" price={4800} />
            </Card>

            <Card>
              <SectionTitle title="Vinos" />
              <Item name="Botella Vino Individual" price={3300} />
              <Item name="Botella Vino Mediano" price={4800} />
              <Item name="Botella Vino Carmenere" price={12000} />
              <Item name="Late Harvest" price={17000} />
              <Item name="Vino Carmen Gran Reserva" price={22000} />
              <Item name="Vino Terruño Carmenere" price={30000} />
              <Item name="Vino Blanco Castillo Molina 500cc" price={18500} />
              <Item name="Vino Blanco Concha y Toro 600cc" price={17000} />
            </Card>

            <Card bg="rgba(255,248,225,0.7)" border="#ffe082">
              <SectionTitle title="Promos 2x1" color="#b8860b" />
              <Item name="2x Corto de Pisco Mistral 40°" price={8000} />
              <Item name="2x Corto Mistral 35°" price={7000} />
              <Item name="2x Corto Ron Havana Añejo" price={7000} />
              <Item name="2x Corto Vodka" price={7000} />
              <Item name="2x Shop Stella" price={7000} />
              <Item name="2x Shop Heineken" price={7500} />
            </Card>

            {/* CARTA DE VINOS */}
            <Card>
              <SectionTitle title="Carta de Vinos" />
              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 4 }}>Terrunyo</div>
              <Item name="Carmenere Sauvignon 750 ML" price={30000} />

              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Concha y Toro <span style={{ fontWeight: 400, fontSize: 9 }}>(The Wine)</span></div>
              <Item name="Carmenere" price={25000} />
              <Item name="Cabernet Sauvignon" price={25000} />
              <Item name="Merlot" price={25000} />
              <Item name="Late Harvest 375ml" price={17000} />
              <Item name="Castillo de Molina 500ml" price={16000} />

              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Medalla Real <span style={{ fontWeight: 400, fontSize: 9 }}>(Reserva)</span></div>
              <Item name="Carmenere" price={22000} />
              <Item name="Cabernet Sauvignon" price={22000} />
              <Item name="Merlot" price={22000} />

              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Casillero del Diablo <span style={{ fontWeight: 400, fontSize: 9 }}>(Reserva)</span></div>
              <Item name="Carmenere" price={18000} />
              <Item name="Cabernet" price={18000} />
              <Item name="Merlot" price={18000} />

              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Misiones de Rengo <span style={{ fontWeight: 400, fontSize: 9 }}>(Gran Reserva)</span></div>
              <Item name="Carmenere" desc="(Medium sweet)" price={18000} />
              <Item name="Mision Red Blend" price={18000} />
              <Item name="Cabernet" price={18000} />
              <Item name="Merlot" price={18000} />

              <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
                <Item name="Mision de Rengo" price={12000} />
                <Item name="Gran 120" price={12000} />
                <Item name="Carmen Carmenere (Frida Kahlo)" price={15000} />
                <Item name="Mision de Rengo 375 ML" price={6000} />
                <Item name="Mision de Rengo 187ML" price={3800} />
                <Item name="Santa Emiliana Cabernet Sauvignon 375 ML" price={8000} />
              </div>
            </Card>
          </div>
      </div>
    </div>
  );
}

function TabCartaTarde({ adminItems }: { adminItems: CartaItemDynamo[] }) {
  if (adminItems.length > 0) return <DynamoTab items={adminItems} />;
  return (
    <div>
      <div className="carta-grid">
        {/* COLUMNA 1 */}
        <div>
          <Card>
            <SectionTitle title="Platos a la Carta" />
            <Item name="Ceviche a lo Peruano" price={14800} />
            <Item name="Ceviche Chileno" price={14300} />
            <Item name="Reineta a la Mantequilla" price={12000} />
            <Item name="Lomo + Agregado" price={12800} />
            <Item name="Salmón en Salsa de Alcaparra" price={13800} />
            <Item name="Costillar + Agregado" price={10800} />
            <Item name="Chorillana Individual" price={13800} />
            <Item name="Carne Mechada + Agregado" price={9800} />
            <Item name="Lomo al Vino con Salsa de Champiñón" price={12000} />
            <Item name="Chuleta Parrillera + Agregado" price={8800} />
            <Item name="Chorillana para 2 Personas" price={21000} />
            <Item name="Lomo Saltado" price={13800} />
            <Item name="Reineta a lo Macho" price={14800} />
            <Item name="Arroz Chaufa de Lomo" price={13800} />
            <Item name="Tallarín Saltado Carne o Pollo" price={13500} />
            <Item name="Lomo Vetado a lo Pobre" price={14800} />
            <Item name="Pollo a lo Pobre" price={12800} />
            <Item name="Pollo a la Plancha + Agregado" price={10000} />
            <Item name="Risotto de Marisco" price={14800} />
            <Item name="Filete Mar y Tierra" price={14800} />
            <Item name="Salsa Alcaparra Adicional" price={2000} />
          </Card>

          <Card>
            <SectionTitle title="Clásicos para Compartir" />
            <Item name="Empanadas Queso (8 unidades)" price={5800} />
            <Item name="Camarón al Pilpil" price={7800} />
            <Item name="Chorrillana Clásica" price={14800} />
            <Item name="Papas Suprime (Queso-Orégano individual)" price={4800} />
            <Item name="Aros de Cebolla (10 unidades)" price={2800} />
            <Item name="Mini Sopaipillas" price={4500} />
            <Item name="Empanadas" desc="Mechada queso / Champiñón queso / Queso / Napolitana / Pino" price={3000} />
            <Item name="Papas Fritas Chica" price={4800} />
            <Item name="Papas Fritas Grande" price={6000} />
          </Card>

          <Card>
            <SectionTitle title="Tablas para 2" />
            <Item name="Tabla Fría Aceitunas, Queso, Salame, Tostadas, Frutos Secos" price={13800} />
            <Item name="Tabla Lomo Saltado con Papas Fritas" price={16800} />
            <Item name="Tabla Caliente Carne, Pollo y Papas Fritas" price={14800} />
          </Card>

          <Card>
            <SectionTitle title="Pastas" />
            <Item name="Tallarines a la Boloñesa + Huevo Frito" price={8900} />
            <Item name="Tallarines al Pesto" price={8900} />
            <Item name="Tallarines Alfredo" price={8900} />
            <Item name="Tallarines con Mechada" price={9500} />
            <Item name="Tallarines en Salsa de Camarones" price={10800} />
            <Item name="Pasta en Salsa de Champiñones" price={8900} />
          </Card>
        </div>

        {/* COLUMNA 2 */}
        <div>
          <Card>
            <SectionTitle title="Tragos" />
            <Item name="Pisco Sour" price={4800} />
            <Item name="Mango Sour" price={4800} />
            <Item name="Maracuyá Sour" price={4800} />
            <Item name="Catedral" price={7800} />
            <Item name="Mojito" price={6000} />
            <Item name="Vaina" price={5800} />
            <Item name="Amaretto Sour" price={4800} />
            <Item name="Corto de Pisco Mistral 40°" desc="(sin bebida)" price={6000} />
            <Item name="Corto de Mistral 35°" desc="(sin bebida)" price={5000} />
            <Item name="Corto Ron Havana Añejo" desc="(sin bebida)" price={5000} />
            <Item name="Corto Vodka" desc="(sin bebida)" price={6000} />
            <Item name="Pisco Sour 1 Litro (solo delivery)" price={18900} />
            <Item name="Sangría de 1 Litro" price={15000} />
          </Card>

          <Card>
            <SectionTitle title="Cervezas" />
            <Item name="Cervezas Individuales" desc="Royal / Heineken / Corona / Sol / Zero alcohol" price={3800} />
            <Item name="Kunstmann Torobayo" price={5000} />
            <Item name="Austral Calafate" price={5200} />
            <Item name="Shop Stella" price={4000} />
            <Item name="Shop Heineken" price={4200} />
            <Item name="Shop Kalafate" price={5200} />
            <Item name="Cerveza de 1 Litro" price={4800} />
            <Item name="Michelada" price={4800} />
          </Card>

          <Card>
            <SectionTitle title="Vinos" />
            <Item name="Botella Vino Individual" price={3300} />
            <Item name="Botella Vino Mediano" price={4800} />
            <Item name="Botella Vino Carmenere" price={12000} />
            <Item name="Late Harvest" price={17000} />
            <Item name="Vino Carmen Gran Reserva" price={22000} />
            <Item name="Vino Terruño Carmenere" price={30000} />
            <Item name="Vino Blanco Castillo Molina 500cc" price={18500} />
            <Item name="Vino Blanco Concha y Toro 600cc" price={17000} />
          </Card>

          <Card bg="rgba(255,248,225,0.7)" border="#ffe082">
            <SectionTitle title="Promos 2x1" color="#b8860b" />
            <Item name="2x Corto de Pisco Mistral 40°" price={8000} />
            <Item name="2x Corto Mistral 35°" price={7000} />
            <Item name="2x Corto Ron Havana Añejo" price={7000} />
            <Item name="2x Corto Vodka" price={7000} />
            <Item name="2x Shop Stella" price={7000} />
            <Item name="2x Shop Heineken" price={7500} />
          </Card>
        </div>

        {/* COLUMNA 3 */}
        <div>
          <Card>
            <SectionTitle title="Carta de Vinos" />
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 4 }}>Terrunyo</div>
            <Item name="Carmenere Sauvignon 750 ML" price={30000} />

            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Concha y Toro <span style={{ fontWeight: 400, fontSize: 9 }}>(The Wine)</span></div>
            <Item name="Carmenere" price={25000} />
            <Item name="Cabernet Sauvignon" price={25000} />
            <Item name="Merlot" price={25000} />
            <Item name="Late Harvest 375ml" price={17000} />
            <Item name="Castillo de Molina 500ml" price={16000} />

            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Medalla Real <span style={{ fontWeight: 400, fontSize: 9 }}>(Reserva)</span></div>
            <Item name="Carmenere" price={22000} />
            <Item name="Cabernet Sauvignon" price={22000} />
            <Item name="Merlot" price={22000} />

            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Casillero del Diablo <span style={{ fontWeight: 400, fontSize: 9 }}>(Reserva)</span></div>
            <Item name="Carmenere" price={18000} />
            <Item name="Cabernet" price={18000} />
            <Item name="Merlot" price={18000} />

            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: DARK, letterSpacing: "0.06em", textTransform: "uppercase" as const, marginBottom: 3, marginTop: 6 }}>Misiones de Rengo <span style={{ fontWeight: 400, fontSize: 9 }}>(Gran Reserva)</span></div>
            <Item name="Carmenere" desc="(Medium sweet)" price={18000} />
            <Item name="Mision Red Blend" price={18000} />
            <Item name="Cabernet" price={18000} />
            <Item name="Merlot" price={18000} />

            <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
              <Item name="Mision de Rengo" price={12000} />
              <Item name="Gran 120" price={12000} />
              <Item name="Carmen Carmenere (Frida Kahlo)" price={15000} />
              <Item name="Mision de Rengo 375 ML" price={6000} />
              <Item name="Mision de Rengo 187ML" price={3800} />
              <Item name="Santa Emiliana Cabernet Sauvignon 375 ML" price={8000} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function TabOnce({ adminItems }: { adminItems: CartaItemDynamo[] }) {
  if (adminItems.length > 0) return <DynamoTab items={adminItems} />;
  return (
    <div>
      <div className="carta-grid">
      {/* COLUMNA 1 */}
      <div>
        <Card>
          <SectionTitle title="Tardes de Once" />
          <Item name="Paila Huevo + Café o Té" price={4500} />
          <Item name="Omelette + 1 Agregado + Café o Té" price={5500} />
          <Item name="Torta del Día + Café o Té" price={5500} />
          <Item name="Wafles con Fruta + Café o Té" price={5800} />
          <Item name="Tostadas con Palta + Café o Té" price={4800} />
          <Item name="Tostadas con Mermelada y Mantequilla + Café o Té" price={4500} />
          <Item name="Paila Queso + Café o Té" price={4300} />
          <Item name="Sandwich Queso Fresco" price={3500} />
          <div style={{ borderTop: `0.5px solid ${GOLD}`, marginTop: 6, paddingTop: 6 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", textTransform: "uppercase" as const, marginBottom: 4 }}>Adicionales</div>
            <Item name="Palta / Jamón / Queso / Tocino / Huevo" price={1800} />
          </div>
        </Card>

        <Card>
          <SectionTitle title="Sandwich + Papas Fritas" />
          <Item name="Mechada Palta" price={7000} />
          <Item name="Mechada Tomate" price={6800} />
          <Item name="Mechada Italiana" price={7500} />
          <Item name="Churrasco Italiano" price={7500} />
          <Item name="Barros Luco" price={5200} />
          <Item name="Chacarero" price={6800} />
          <Item name="Barros Jarpa" price={4800} />
          <Item name="Ave Mayo" price={4200} />
          <Item name="Churrasco Solo" price={4800} />
          <Item name="Churrasco Palta Mayo" price={6500} />
          <Item name="Sandwich Vegano" price={6800} />
          <Item name="Completo Italiano + Papas Fritas" price={3800} />
        </Card>
      </div>

      {/* COLUMNA 2 */}
      <div>
        <Card bg="rgba(252,228,236,0.6)" border="#f48fb1">
          <SectionTitle title="Postres" color="#9b2d7a" />
          <Item name="Torta Tres Leches" price={4000} />
          <Item name="Tiramisú" price={4000} />
          <Item name="Crema Volteada" price={4000} />
          <Item name="Kuchen de Manzana" price={4000} />
          <Item name="Kuchen de Frambuesa" price={4000} />
          <Item name="Kuchen de Nueces" price={4000} />
          <Item name="Ricotta" price={4000} />
          <Item name="Frappuccino" price={5800} />
          <Item name="Café con Helado" price={5800} />
          <Item name="Volcán" price={5800} />
          <Item name="Copa de Helado (2 sabores)" price={2900} />
          <Item name="Copa de Helado con Salsa" desc="(2 sabores, crema chantilly, salsa de chocolate o frambuesa)" price={4500} />
        </Card>

        <Card bg="rgba(255,248,225,0.7)" border="#ffe082">
          <SectionTitle title="Jugos Naturales ($4.000)" color="#b8860b" />
          <p style={{ fontFamily: SERIF2, fontSize: 12.5, color: DARK, lineHeight: 1.55, marginBottom: 5 }}>
            Mango · Frambuesa · Piña · Kiwi · Limonada · Frutilla · Melón · Lúcuma · Arándanos · Papaya Peruana
          </p>
          <Item name="Limonada Cremosa" price={5000} />
          <Item name="Jugo Guallarauco" price={4800} />
              <Item name="Jugo Watts" price={2500} />
          <Item name="Jugo con Leche" desc="(sabor a elección)" price={5800} />
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 10, color: "#b8860b", letterSpacing: "0.08em", textTransform: "uppercase" as const, marginTop: 8, marginBottom: 4 }}>Bebidas</div>
          <div style={{ borderTop: `0.5px solid #ffe082`, marginTop: 0, paddingTop: 6 }}>
            <Item name="Bebidas 1/4" price={4800} />
            <Item name="Bebidas en Lata" price={2000} />
            <Item name="Bebidas Express" price={1700} />
            <Item name="Red Bull" price={3000} />
            <Item name="Agua Mineral" price={1700} />
            <Item name="Agua Mineral Vidrio" price={2000} />
            <Item name="Agua Mineral Por Venir" price={2500} />
            <Item name="Agua Perrier" price={3500} />
          </div>
        </Card>
      </div>

      {/* COLUMNA 3 */}
      <div>
        <Card>
          <SectionTitle title="Café en Grano Kimbo" />
          <Item name="Espresso" price={2200} />
          <Item name="Espresso Doble" price={3200} />
          <Item name="Americano" price={2900} />
          <Item name="Capuccino" price={3200} />
          <Item name="Cortado" price={2900} />
          <Item name="Cortado Doble" price={3500} />
          <Item name="Café con Leche" price={3800} />
          <Item name="Latte" price={3800} />
          <Item name="Mocaccino" price={3800} />
          <Item name="Tetera de Té para Dos" desc="(Ceylan / Canela / Frutilla)" price={4800} />
        </Card>

        <Card bg="rgba(232,245,233,0.7)" border="#a5d6a7">
          <SectionTitle title="Bajativos" color="#3d7a72" />
          {["Manzanilla", "Manzanilla Frappe", "Menta", "Menta Frappe", "Bitter", "Araucano"].map((b) => (
            <div key={b} style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontFamily: SERIF2, fontSize: 13, color: DARK }}>{b}</span>
              <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 11.5, color: GOLD_SECTION }}>$1.800</span>
            </div>
          ))}
        </Card>
      </div>
      </div>
    </div>
  );
}

// ─── TABS CONFIG ──────────────────────────────────────────────────────────────
const TABS_SEMANA: { id: Tab; label: string; emoji: string }[] = [
  { id: "desayuno",    label: "Desayuno",    emoji: "🍳" },
  { id: "menu-dia",   label: "Menú Día",    emoji: "🥗" },
  { id: "carta-tarde", label: "Carta Tarde", emoji: "🍽️" },
  { id: "once",       label: "Once",        emoji: "🫖" },
];

const TABS_SABADO: { id: Tab; label: string; emoji: string }[] = [
  { id: "desayuno",     label: "Desayuno",     emoji: "🍳" },
  { id: "carta-sabado", label: "Carta Sábado", emoji: "🌟" },
  { id: "carta-tarde",  label: "Carta Tarde",  emoji: "🍽️" },
  { id: "once",         label: "Once",         emoji: "🫖" },
];

const TAB_TITLES: Record<Tab, string> = {
  "desayuno":     "DESAYUNO",
  "menu-dia":     "MENÚ DÍA",
  "carta-tarde":  "CARTA TARDE",
  "once":         "ONCE",
  "carta-sabado": "CARTA SÁBADO",
};

// ─── COMPONENTE CARTA SÁBADO ──────────────────────────────────────────────────
interface MenuSabadoItemLocal { nombre: string; precio: string; }
interface MenuSabadoEditableLocal {
  "platos-fondo":  MenuSabadoItemLocal[];
  "hipocaloricos": MenuSabadoItemLocal[];
  "carta":         MenuSabadoItemLocal[];
  "pastas":        MenuSabadoItemLocal[];
}

function TabCartaSabado({ adminItems: _adminItems, menuSabadoEditable }: { adminItems: CartaItemDynamo[]; menuSabadoEditable?: MenuSabadoEditableLocal | null }) {
  const parsePrice = (p: string) => parseInt(p.replace(/\D/g, "")) || undefined;

  const fondos = menuSabadoEditable?.["platos-fondo"]?.filter(i => i.nombre?.trim()) ?? [];
  const hipo   = menuSabadoEditable?.["hipocaloricos"]?.filter(i => i.nombre?.trim()) ?? [];
  const carta2 = menuSabadoEditable?.["carta"]?.filter(i => i.nombre?.trim()) ?? [];
  const pastas = menuSabadoEditable?.["pastas"]?.filter(i => i.nombre?.trim()) ?? [];

  const staticFondos = [
    { name: "Cazuela de Vacuno" }, { name: "Cazuela de Pollo" },
    { name: "Ají de Gallina", desc: "Con arroz y papa cocida" },
    { name: "Porotos Granados con Pilco" }, { name: "Porotos con Rienda y Longaniza" },
    { name: "Chuleta Parrillera" }, { name: "Reineta Frita o Sudada" },
    { name: "Empanada (Unidad)", desc: "Pino / Champiñón / Mechada", price: 3800 },
    { name: "Colación", price: 6500 }, { name: "Ejecutivo", price: 8500 },
  ];
  const staticHipo = [
    { name: "Ensalada Pasta Pavo", desc: "Mix lechuga, cherry, cebolla morada, palta, choclo", price: 6500 },
    { name: "Gohan con Pollo", desc: "Arroz, palta, queso filadelfia, pollo, salsa teriyaki", price: 7000 },
    { name: "Gohan con Camarones", desc: "Arroz, palta, queso filadelfia, camarón, salsa teriyaki", price: 8000 },
    { name: "Ensalada César con Camarones", price: 8000 },
    { name: "Ensalada César con Pollo", price: 7000 },
  ];
  const staticCarta = [
    { name: "Ceviche de Reineta Peruano", price: 15800 }, { name: "Ceviche Chileno", price: 15800 },
    { name: "Reineta a la Mantequilla", price: 13900 }, { name: "Reineta a lo Macho", price: 15800 },
    { name: "Salmón a la Plancha", price: 13900 }, { name: "Salmón a lo Macho", price: 15800 },
    { name: "Risotto de Mariscos", price: 15800 }, { name: "Lomo Saltado", price: 13800 },
    { name: "Chorillana Individual", price: 13800 }, { name: "Lomo Vetado a lo Pobre", price: 14800 },
    { name: "Lomo Vetado a la Pimienta", price: 14800 }, { name: "Pollo a lo Pobre", price: 12800 },
    { name: "Milanesa de Vacuno", desc: "Con papas fritas y ensalada", price: 12800 },
    { name: "Filete Mar y Tierra", price: 15800 }, { name: "Fetuccini Huancaína c/ Lomo", price: 14800 },
  ];
  const staticPastas = [
    { name: "Tallarines a la Boloñesa + Huevo Frito", price: 8900 },
    { name: "Tallarines al Pesto", price: 8900 }, { name: "Tallarines Alfredo", price: 8900 },
    { name: "Tallarines con Mechada", price: 9500 },
    { name: "Tallarines en Salsa de Camarones", price: 10800 },
    { name: "Fetuccini Huancaína c/ Pollo", price: 12800 },
  ];

  return (
    <div>
      <div className="carta-grid">

        {/* ── COLUMNA 1: Platos de Fondo + Hipocalóricos ── */}
        <div>
          <Card bg="rgba(255,249,240,0.9)" border="#e8d5b0">
            <SectionTitle title="Platos de Fondo" color="#c4622d" />
            {fondos.length > 0
              ? fondos.map((i, k) => <Item key={k} name={i.nombre} price={parsePrice(i.precio)} />)
              : staticFondos.map((i, k) => <Item key={k} name={i.name} desc={i.desc} price={i.price} />)
            }
          </Card>
          <Card bg="rgba(232,245,233,0.85)" border="#a5d6a7">
            <SectionTitle title="Ensaladas Hipocalóricas" color="#2e7d32" />
            {hipo.length > 0
              ? hipo.map((i, k) => <Item key={k} name={i.nombre} price={parsePrice(i.precio)} />)
              : staticHipo.map((i, k) => <Item key={k} name={i.name} desc={i.desc} price={i.price} />)
            }
          </Card>
        </div>

        {/* ── COLUMNA 2: Platos a la Carta ── */}
        <div>
          <Card bg="rgba(255,249,240,0.9)" border="#e8d5b0">
            <SectionTitle title="Platos a la Carta" color="#c4622d" />
            {carta2.length > 0
              ? carta2.map((i, k) => <Item key={k} name={i.nombre} price={parsePrice(i.precio)} />)
              : staticCarta.map((i, k) => <Item key={k} name={i.name} desc={i.desc} price={i.price} />)
            }
          </Card>
        </div>

        {/* ── COLUMNA 3: Pastas + Bebidas ── */}
        <div>
          <Card bg="rgba(255,249,240,0.9)" border="#e8d5b0">
            <SectionTitle title="Pastas" color="#c4622d" />
            {pastas.length > 0
              ? pastas.map((i, k) => <Item key={k} name={i.nombre} price={parsePrice(i.precio)} />)
              : staticPastas.map((i, k) => <Item key={k} name={i.name} price={i.price} />)
            }
          </Card>

          <Card bg="rgba(240,245,255,0.85)" border="#b0c4de">
            <SectionTitle title="Bebidas" color="#4a6fa5" />
            <Item name="Agua Mineral / Sin Gas" price={1500} />
            <Item name="Jugo Néctar" price={1800} />
            <Item name="Bebida en Lata" price={2000} />
            <Item name="Bebida Vidrio" price={2500} />
            <Item name="Jugo Natural del Día" price={2500} />
            <Item name="Jugo Natural Grande" price={4500} />
          </Card>

          <Card bg="rgba(255,245,235,0.85)" border="#f4c97a">
            <SectionTitle title="Postres" color="#b8860b" />
            <Item name="Torta Tres Leches" price={4000} />
            <Item name="Tiramisú" price={4000} />
            <Item name="Kuchen de Frambuesa" price={4000} />
            <Item name="Volcán con Helado" price={6000} />
            <Item name="Copa de Helado" price={2900} />
          </Card>
        </div>

      </div>
    </div>
  );
}

// ─── SCHEMA.ORG JSON-LD ───────────────────────────────────────────────────────
const MENU_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Menu",
  "name": "Menú Restobar Tinku",
  "description": "Carta completa de Restobar Tinku: desayunos, menú del día, platos a la carta, vinos, tragos, jugos y postres. Quinta Normal, Santiago.",
  "url": "https://tinkubar.cl/carta",
  "provider": {
    "@type": "Restaurant",
    "name": "Restobar Tinku",
    "address": { "@type": "PostalAddress", "streetAddress": "Nueva Extremadura #4402", "addressLocality": "Quinta Normal", "addressRegion": "Región Metropolitana", "addressCountry": "CL" },
    "telephone": "+56989058820",
    "url": "https://tinkubar.cl",
    "servesCuisine": ["Chilena", "Internacional", "Vegana"],
    "priceRange": "$$"
  },
  "hasMenuSection": [
    { "@type": "MenuSection", "name": "Colación", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Colación", "description": "Plato de fondo con consomé, ensalada o postre", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Ejecutivo", "description": "Plato de fondo, consomé, ensalada, bebida y postre", "offers": { "@type": "Offer", "price": "8500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Menú Director", "description": "Ensalada, consomé, plato de fondo, postres y bebida", "offers": { "@type": "Offer", "price": "12800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Salmón a la Plancha", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Reineta a lo Macho", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Risotto de Marisco", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Filete Mar y Tierra", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Platos de Fondo", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Chuleta Parrillera", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Cazuela de Vacuno", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Ají de Gallina", "description": "Con arroz y papa cocida", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Porotos Granados con Pilco", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Porotos con Rienda y Longaniza", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Empanada (Unidad)", "description": "Pino / Champiñón / Mechada", "offers": { "@type": "Offer", "price": "3800", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Platos a la Carta", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Ceviche de Reineta Peruano", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Ceviche Chileno", "offers": { "@type": "Offer", "price": "15800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Reineta a la Mantequilla", "offers": { "@type": "Offer", "price": "13900", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Salmón a la Plancha", "offers": { "@type": "Offer", "price": "13900", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Lomo Saltado", "offers": { "@type": "Offer", "price": "13800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Chorillana Individual", "offers": { "@type": "Offer", "price": "13800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Lomo Vetado a lo Pobre", "offers": { "@type": "Offer", "price": "14800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Pollo a lo Pobre", "offers": { "@type": "Offer", "price": "12800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Fetuccini Huancaína c/ Lomo", "offers": { "@type": "Offer", "price": "14800", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Pastas", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Tallarines a la Boloñesa + Huevo Frito", "offers": { "@type": "Offer", "price": "8900", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tallarines al Pesto", "offers": { "@type": "Offer", "price": "8900", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tallarines Alfredo", "offers": { "@type": "Offer", "price": "8900", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tallarines con Mechada", "offers": { "@type": "Offer", "price": "9500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tallarines en Salsa de Camarones", "offers": { "@type": "Offer", "price": "10800", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Ensaladas Hipocalóricas", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Ensalada Pasta Pavo", "description": "Mix lechuga, cherry, cebolla morada, palta, choclo", "suitableForDiet": "https://schema.org/LowCalorieDiet" },
      { "@type": "MenuItem", "name": "Gohan con Pollo", "description": "Arroz, palta, queso filadelfia, pollo, salsa teriyaki", "offers": { "@type": "Offer", "price": "7000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Gohan con Camarones", "description": "Arroz, palta, queso filadelfia, camarón, salsa teriyaki", "offers": { "@type": "Offer", "price": "8000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Ensalada César con Camarones", "offers": { "@type": "Offer", "price": "8000", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Menú Vegano", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Ensalada César Vegana", "suitableForDiet": "https://schema.org/VeganDiet" },
      { "@type": "MenuItem", "name": "Porotos Granados con Pilco", "suitableForDiet": "https://schema.org/VeganDiet" },
      { "@type": "MenuItem", "name": "Hamburguesa de Soya", "suitableForDiet": "https://schema.org/VeganDiet" }
    ]},
    { "@type": "MenuSection", "name": "Desayunos", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Paila Huevo + Café o Té", "offers": { "@type": "Offer", "price": "4500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Wafles con Fruta + Café o Té", "offers": { "@type": "Offer", "price": "6500", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tostadas con Palta + Café o Té", "offers": { "@type": "Offer", "price": "5500", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Postres", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Torta Tres Leches", "offers": { "@type": "Offer", "price": "4000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Tiramisú", "offers": { "@type": "Offer", "price": "4000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Kuchen de Frambuesa", "offers": { "@type": "Offer", "price": "4000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Volcán con Helado", "offers": { "@type": "Offer", "price": "6000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Copa de Helado", "offers": { "@type": "Offer", "price": "2900", "priceCurrency": "CLP" } }
    ]},
    { "@type": "MenuSection", "name": "Tragos y Vinos", "hasMenuItem": [
      { "@type": "MenuItem", "name": "Pisco Sour", "offers": { "@type": "Offer", "price": "4800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Mango Sour", "offers": { "@type": "Offer", "price": "4800", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Mojito", "offers": { "@type": "Offer", "price": "6000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Terruño Carmenere 750ml", "offers": { "@type": "Offer", "price": "30000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Casillero del Diablo", "offers": { "@type": "Offer", "price": "18000", "priceCurrency": "CLP" } },
      { "@type": "MenuItem", "name": "Vino Individual", "offers": { "@type": "Offer", "price": "3300", "priceCurrency": "CLP" } }
    ]}
  ]
});

// ─── TIPOS MENÚ SÁBADO (cargado desde admin) ──────────────────────────────────
interface MenuSabadoItem { nombre: string; precio: string; }
interface MenuSabadoEditable {
  "platos-fondo":  MenuSabadoItem[];
  "hipocaloricos": MenuSabadoItem[];
  "carta":         MenuSabadoItem[];
  "pastas":        MenuSabadoItem[];
}

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
export function CartaPageClient({ initialTab = "menu-dia", lockTab = false }: { initialTab?: Tab; lockTab?: boolean }) {
  // Estado inicial seguro para SSG (evita hydration mismatch)
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [isSabado, setIsSabado] = useState(false);
  const TABS = isSabado ? TABS_SABADO : TABS_SEMANA;

  const [cartaData, setCartaData] = useState<CartaData>({
    "desayuno":     [],
    "menu-dia":     [],
    "carta-tarde":  [],
    "once":         [],
    "carta-sabado": [],
  });
  const [menuDiaEditable,    setMenuDiaEditable]    = useState<MenuDiaEditable | null>(null);
  const [menuSabadoEditable, setMenuSabadoEditable] = useState<MenuSabadoEditable | null>(null);

  // Detecta día y hora en el cliente (post-hidratación)
  useEffect(() => {
    const sabado = isSaturdayInSantiago();
    setIsSabado(sabado);
    if (!lockTab) setActiveTab(getTabByHour());
  }, [lockTab]);

  // Carga datos dinámicos desde admin en background
  useEffect(() => {
    // Cargar secciones de carta desde DynamoDB (desayuno, carta-tarde, once, etc.)
    const tabs: Tab[] = ["desayuno", "menu-dia", "carta-tarde", "once", "carta-sabado"];
    tabs.forEach(async (t) => {
      const items = await fetchCartaSeccion(t);
      if (items.length > 0) {
        setCartaData((prev) => ({ ...prev, [t]: items }));
      }
    });
    // Cargar menú día editable
    fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=menu-dia-editable")
      .then((r) => r.json())
      .then((d: unknown) => {
        const rec = d as Record<string, unknown>;
        if (rec && rec["platos-fondo"]) {
          setMenuDiaEditable({
            "platos-fondo":  (rec["platos-fondo"]  as MenuDiaEditableItem[]) ?? [],
            "menu-vegano":   (rec["menu-vegano"]   as MenuDiaEditableItem[]) ?? [],
            "menu-director": (rec["menu-director"] as MenuDiaEditableItem[]) ?? [],
          });
        }
      })
      .catch(() => {});
    // Cargar menú sábado editable
    fetch("https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/menus?fecha=menu-sabado-editable")
      .then((r) => r.json())
      .then((d: unknown) => {
        const rec = d as Record<string, unknown>;
        if (rec && rec["platos-fondo"]) {
          setMenuSabadoEditable({
            "platos-fondo":  (rec["platos-fondo"]  as MenuSabadoItem[]) ?? [],
            "hipocaloricos": (rec["hipocaloricos"] as MenuSabadoItem[]) ?? [],
            "carta":         (rec["carta"]         as MenuSabadoItem[]) ?? [],
            "pastas":        (rec["pastas"]        as MenuSabadoItem[]) ?? [],
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: BODY_BG, backgroundImage: PATTERN, paddingBottom: 80 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: MENU_SCHEMA }} />
      <style>{`
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait; margin: 8mm; }
          .bottom-nav { display: none !important; }
        }
        .carta-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; align-items: start; }
        @media (max-width: 820px) {
          .carta-grid { grid-template-columns: 1fr 1fr !important; gap: 10px !important; }
        }
        @media (max-width: 600px) {
          .carta-grid { grid-template-columns: 1fr !important; gap: 0 !important; }
          .carta-logo-right { display: none !important; }
          .carta-header-inner { flex-wrap: wrap !important; }
          .carta-cafe-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ── CONTENEDOR ── */}
      <div style={{ maxWidth: 820, margin: "0 auto", position: "relative", backgroundColor: BODY_BG, backgroundImage: PATTERN, padding: "14px 16px 18px", boxSizing: "border-box" as const }}>

        {/* Bordes dorados */}
        <div style={{ position: "absolute", inset: 4, border: `1px solid ${GOLD}`, borderRadius: 7, pointerEvents: "none" as const, zIndex: 1 }} />
        <div style={{ position: "absolute", inset: 7, border: `0.5px solid #dfc090`, borderRadius: 5, pointerEvents: "none" as const, zIndex: 1 }} />

        {/* Ornamentos */}
        <div style={{ position: "absolute", top: 7, left: 7, zIndex: 2 }}><CornerFlower /></div>
        <div style={{ position: "absolute", top: 7, right: 7, zIndex: 2 }}><CornerFlower flip /></div>
        <div style={{ position: "absolute", bottom: 7, left: 7, zIndex: 2 }}><CornerFlower flip /></div>
        <div style={{ position: "absolute", bottom: 7, right: 7, zIndex: 2 }}><CornerFlower /></div>

        {/* ── HEADER ── */}
        <div className="carta-header-inner" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: `0.5px solid ${GOLD}`, position: "relative", zIndex: 2 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", border: `1.5px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 3, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.2)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 700, color: DARK, letterSpacing: "0.2em", lineHeight: 1 }}>TINKU</div>
            <div style={{ fontFamily: SERIF2, fontSize: 10, color: "#8a7a5a", letterSpacing: "0.2em", fontStyle: "italic" }}>Restobar</div>
          </div>
          <div style={{ textAlign: "center", flex: 1 }}>
            <div style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 700, color: HEADER_BG, letterSpacing: "0.12em", textTransform: "uppercase" as const }}>{TAB_TITLES[activeTab]}</div>
            <div style={{ fontFamily: SERIF2, fontSize: 10, color: "#8a7a5a", fontStyle: "italic", marginTop: 2, letterSpacing: "0.06em" }}>Nueva Extremadura #4402, Quinta Normal</div>
          </div>
          <div className="carta-logo-right" style={{ width: 42, height: 42, borderRadius: "50%", border: `1.5px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 3, flexShrink: 0, backgroundColor: "rgba(255,255,255,0.2)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/tinku.svg" alt="Tinku" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0.15) sepia(1) hue-rotate(10deg) saturate(3)" }} />
          </div>
        </div>

        {/* ── CONTENIDO DEL TAB ── */}
        <div style={{ position: "relative", zIndex: 2 }}>
          {activeTab === "desayuno"     && <TabDesayuno    adminItems={cartaData["desayuno"]} />}
          {activeTab === "menu-dia"     && <TabMenuDia     adminItems={cartaData["menu-dia"]} menuDiaEditable={menuDiaEditable} />}
          {activeTab === "carta-tarde"  && <TabCartaTarde  adminItems={cartaData["carta-tarde"]} />}
          {activeTab === "once"         && <TabOnce        adminItems={cartaData["once"]} />}
          {activeTab === "carta-sabado" && <TabCartaSabado adminItems={cartaData["carta-sabado"]} menuSabadoEditable={menuSabadoEditable} />}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, position: "relative", zIndex: 2 }}>
          <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to right, transparent, ${GOLD})` }} />
          <div style={{ fontFamily: SERIF2, fontSize: 9, color: "#8a7a5a", fontStyle: "italic", letterSpacing: "0.1em", textAlign: "center" }}>
            +56 9 8905 8820 · tinkubar.cl
          </div>
          <div style={{ flex: 1, height: 0.5, background: `linear-gradient(to left, transparent, ${GOLD})` }} />
        </div>

      </div>

      {/* ── BARRA NAVEGACIÓN INFERIOR ── */}
      <nav className="bottom-nav" style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: "#2a2015",
        borderTop: `1px solid ${GOLD}`,
        display: "flex",
        height: 68,
        paddingBottom: "env(safe-area-inset-bottom)",
      }}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px 4px",
                borderTop: active ? `2px solid ${GOLD}` : "2px solid transparent",
                transition: "all 0.2s",
              }}
            >
              <span style={{ fontSize: 20, lineHeight: 1 }}>{tab.emoji}</span>
              <span style={{
                fontFamily: SERIF,
                fontSize: 10,
                fontWeight: active ? 700 : 400,
                color: active ? GOLD : "rgba(200,169,110,0.55)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}

// Default export para la ruta /carta (detecta hora automáticamente)
export default function CartaPage() {
  return <CartaPageClient />;
}
