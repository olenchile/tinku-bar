# 🔧 Tinku Lambda — Backend AWS

> AWS Lambda Function para Restobar Tinku  
> Maneja: PDF generation (Puppeteer) · DynamoDB CRUD · CORS

---

## 📍 Ubicación local

```
/home/olen/Desktop/tinku-lambda/
```

## ☁️ Infraestructura desplegada

```
AWS Lambda:      tinku-pdf-generator (Node 20.x, 1024MB, timeout 60s)
API Gateway:     https://aew1hdrora.execute-api.us-east-1.amazonaws.com
Region:          us-east-1
```

## 📋 Endpoints

| Método | Path | Descripción |
|--------|------|-------------|
| `POST` | `/api/pdf` | Genera PDF desde HTML con Puppeteer |
| `GET`  | `/api/menus?fecha=...` | Lee registro de DynamoDB |
| `POST` | `/api/menus` | Escribe/actualiza registro en DynamoDB |
| `GET`  | `/api/pedidos?fecha=...` | Lista pedidos del día |
| `POST` | `/api/pedidos` | Crea/actualiza pedido |
| `DELETE` | `/api/pedidos/:id` | Elimina pedido |
| `GET`  | `/api/empresas` | Lista empresas |
| `POST` | `/api/empresas` | Crea empresa |
| `PUT`  | `/api/empresas/:id` | Actualiza empresa |
| `DELETE` | `/api/empresas/:id` | Elimina empresa |

## 📦 DynamoDB Tables

| Tabla | Key | Descripción |
|-------|-----|-------------|
| `tinku-menus` | `fecha` (string) | Menús y cartas editables |
| `tinku-pedidos` | `id` (uuid) + `fecha-index` | Pedidos por día |
| `tinku-empresas` | `id` (uuid) | Empresas registradas |

### Keys especiales en `tinku-menus`

```
menu-dia-editable     → Platos Fondo / Vegano / Director
menu-sabado-editable  → Carta Sábado (4 secciones)
minuta-config         → Período semanal
carta-desayuno        → Ítems desayuno
carta-carta-tarde     → Ítems carta tarde
carta-once            → Ítems once
carta-sabado          → Ítems extra sábado
```

## 🛠️ Dependencias

```json
{
  "@aws-sdk/client-dynamodb": "^3.1155.0",
  "@aws-sdk/lib-dynamodb": "^3.1155.0",
  "@sparticuz/chromium-min": "^153.0.0",
  "puppeteer-core": "^25.16.0"
}
```

## 🚀 Deploy Lambda

```bash
cd /home/olen/Desktop/tinku-lambda

# 1. Instalar dependencias
npm install

# 2. Empaquetar (zip con node_modules)
zip -r function.zip index.mjs package.json node_modules/

# 3. Subir a Lambda
aws lambda update-function-code \
  --function-name tinku-pdf-generator \
  --zip-file fileb://function.zip \
  --region us-east-1
```

## 🧪 Test PDF local

```bash
curl -X POST https://aew1hdrora.execute-api.us-east-1.amazonaws.com/api/pdf \
  -H "Content-Type: application/json" \
  -d '{"html":"<h1>Test</h1>","format":"letter","landscape":false}' \
  --output test.pdf
```

## ⚠️ Notas

- Chromium se descarga desde GitHub releases en cada cold start (~15-20s primera vez)
- El binario de Chromium se cachea en `/tmp` entre invocaciones
- Timeout configurado a 60s para acomodar cold starts de Puppeteer
- `isBase64Encoded: true` requerido para response binaria del PDF
