# 🍽️ Suite Tinku — Restobar Tinku Platform

> Plataforma digital completa para Restobar Tinku · Quinta Normal, Santiago de Chile  
> **Live:** [tinkubar.cl](https://tinkubar.cl) · **Carta:** [tinkubar.cl/carta](https://tinkubar.cl/carta) · **Admin:** [tinkubar.cl/admin](https://tinkubar.cl/admin)

---

## 📁 Estructura del proyecto (local)

```
/home/olen/Desktop/
├── tinku-bar/              ← Proyecto Next.js principal
│   ├── src/
│   │   ├── app/
│   │   │   ├── carta/              ← Carta pública (cliente)
│   │   │   │   ├── page.tsx        ← Carta completa con tabs dinámicos
│   │   │   │   └── menudia/
│   │   │   │       └── page.tsx    ← URL para clientes: /carta/menudia
│   │   │   ├── admin/
│   │   │   │   └── page.tsx        ← Panel admin (password protegido)
│   │   │   ├── portalempresas/
│   │   │   │   └── page.tsx        ← Portal B2B empresas
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   └── minuta-preview.tsx  ← Preview semanal Minuta
│   │   ├── data/
│   │   │   └── menu.ts             ← Datos estáticos de menú
│   │   └── lib/
│   │       └── minuta-store.ts     ← Defaults de la minuta semanal
│   ├── public/
│   │   └── logos/
│   │       └── tinku.svg           ← Logo oficial
│   └── lambda/                     ← Función Lambda (separada)
│
└── tinku-lambda/           ← AWS Lambda (PDF generation)
    └── index.mjs           ← Puppeteer + Chromium para generar PDFs
```

---

## 🚀 Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS v3 + inline styles |
| UI | Shadcn/ui + Radix Primitives |
| Fonts | Playfair Display · Cormorant Garamond (Google Fonts) |
| State | React Hook Form + Zod |
| Deploy | AWS S3 (static export) + CloudFront CDN |
| Database | AWS DynamoDB (`tinku-menus` table) |
| PDF | AWS Lambda + Puppeteer + @sparticuz/chromium-min |
| API | AWS API Gateway → Lambda |

---

## ☁️ Infraestructura AWS

```
CloudFront Distribution: E109KGDQFVOEOE
S3 Bucket:              s3://tinkubar.cl
DynamoDB Table:         tinku-menus (key: fecha)
API Gateway:            https://aew1hdrora.execute-api.us-east-1.amazonaws.com
Lambda:                 tinku-pdf-generator (Puppeteer)
```

### DynamoDB Keys

| `fecha` (key) | Contenido |
|---------------|-----------|
| `menu-dia-editable` | Platos Fondo / Vegano / Director (editable desde admin) |
| `menu-sabado-editable` | Carta Sábado completa (editable desde admin) |
| `minuta-config` | Período semanal de la minuta |
| `carta-desayuno` | Ítems sección Desayuno |
| `carta-carta-tarde` | Ítems sección Carta Tarde |
| `carta-once` | Ítems sección Once |
| `carta-sabado` | Ítems extra Carta Sábado |

---

## 🛠️ Desarrollo local

### Prerequisitos
```bash
node >= 20
pnpm / npm
AWS CLI configurado
GitHub CLI (gh)
```

### Instalación
```bash
git clone https://github.com/olenchile/suite-tinku.git
cd suite-tinku
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

### Variables de entorno
No se requieren variables de entorno locales. La API y DynamoDB se acceden directamente desde el cliente.

---

## 📦 Deploy a producción

```bash
# 1. Build estático
npm run build

# 2. Subir a S3
aws s3 sync out/ s3://tinkubar.cl --delete

# 3. Invalidar caché CloudFront
aws cloudfront create-invalidation \
  --distribution-id E109KGDQFVOEOE \
  --paths "/*"
```

---

## 🗺️ Rutas

| URL | Descripción |
|-----|-------------|
| `/` | Home principal Tinku |
| `/carta` | Carta completa con tabs (abre por hora Chile) |
| `/carta/menudia` | Carta fija en Menú Día (para compartir con clientes) |
| `/admin` | Panel de administración (password protegido) |
| `/portalempresas` | Portal B2B para empresas |

---

## 📋 Features implementados

### Carta pública (`/carta`)
- ✅ **4 pestañas dinámicas** por hora Chile (America/Santiago): Desayuno · Menú Día · Carta Tarde · Once
- ✅ **Carta Sábado** — reemplaza Menú Día los sábados automáticamente
- ✅ **Sincronización en tiempo real** con DynamoDB (cambios del admin se reflejan al instante)
- ✅ Recuadros naranjos destacados para Colación ($6.500) y Ejecutivo ($8.500)
- ✅ SEO con Schema.org JSON-LD
- ✅ Responsive mobile-first

### Admin (`/admin`)
- ✅ **Editar Menú Día** — collapsible, auto-save a DynamoDB con debounce
- ✅ **Editar Menú Sábado** — 4 secciones (Fondos / Hipocalóricos / Carta / Pastas)
- ✅ **Carta del Día** — editor CRUD para 5 secciones (Desayuno, Menú Día, Carta Tarde, Once, Carta Sábado)
- ✅ **PDF Menú Día** — 2 páginas letter portrait via Lambda/Puppeteer, MAYÚSCULAS
- ✅ **PDF Carta Sábado** — 1 página letter portrait via Lambda/Puppeteer
- ✅ **Minuta Semanal** — preview tabla semanal + PDF via Lambda
- ✅ Indicadores de guardado en tiempo real

### Lambda PDF (`tinku-lambda/`)
- ✅ Puppeteer + @sparticuz/chromium-min
- ✅ Soporta `format` y `landscape` params
- ✅ Fonts Google Fonts embedded (Playfair Display + Cormorant Garamond)

---

## 📐 Diseño & Estética

**Paleta de colores:**
- `#f5edd8` — fondo beige pergamino
- `#c4622d` — terracota (header, títulos sección)
- `#c8a96e` — dorado (bordes, ornamentos)
- `#2a2015` — marrón oscuro (texto)
- `#9a7d3a` — dorado precios

**Tipografía:**
- `Playfair Display` — títulos, precios, headers (serif elegante)
- `Cormorant Garamond` — descripción ítems (serif de alta legibilidad)

---

## 👥 Equipo

- **Diseño & Desarrollo:** Suite Tinku Platform
- **Restaurante:** Restobar Tinku · Nueva Extremadura #4402, Quinta Normal, Santiago
- **Contacto:** +56 9 8905 8820 · restobartinku@gmail.com

---

*Generado con Next.js 16 · Deployed on AWS S3 + CloudFront*
