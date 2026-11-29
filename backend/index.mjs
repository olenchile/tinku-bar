import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";
import chromium from "@sparticuz/chromium-min";
import puppeteer from "puppeteer-core";

const client = new DynamoDBClient({ region: "us-east-1" });
const ddb = DynamoDBDocumentClient.from(client);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
};

function res(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: { ...CORS, "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify(body),
  };
}

function today() {
  return new Date().toLocaleString("sv-SE", { timeZone: "America/Santiago" }).split(" ")[0];
}

// ─── PDF GENERATOR ────────────────────────────────────────────────────────────

async function generatePDF(html, format = "A4", landscape = true) {
  const executablePath = await chromium.executablePath(
    "https://github.com/Sparticuz/chromium/releases/download/v131.0.1/chromium-v131.0.1-pack.tar"
  );

  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath,
    headless: chromium.headless,
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 800 });
    await page.setContent(html, { waitUntil: "networkidle0", timeout: 20000 });
    await page.evaluateHandle("document.fonts.ready");

    const pdfBuffer = await page.pdf({
    format: format,
    landscape: landscape,
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

    return Buffer.from(pdfBuffer).toString("base64");
  } finally {
    await browser.close();
  }
}

// ─── HANDLER ──────────────────────────────────────────────────────────────────

export const handler = async (event) => {
  const method = event.httpMethod || event.requestContext?.http?.method || "GET";
  const path = event.path || event.rawPath || "/";
  const body = event.body ? JSON.parse(event.body) : {};

  if (method === "OPTIONS") return res(200, {});

  try {
    // ── PDF ────────────────────────────────────────────────────────────────
    if (path.startsWith("/api/pdf") && method === "POST") {
      const { html } = body;
      if (!html) return res(400, { error: "html required" });

      const pdfBase64 = await generatePDF(html, body.format || "A4", body.landscape !== undefined ? body.landscape : true);
      return {
        statusCode: 200,
        headers: {
          ...CORS,
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="minuta-tinku.pdf"`,
        },
        body: pdfBase64,
        isBase64Encoded: true,
      };
    }

    // ── MENÚS ──────────────────────────────────────────────────────────────
    if (path.startsWith("/api/menus")) {
      if (method === "GET") {
        const fecha = event.queryStringParameters?.fecha || today();
        const result = await ddb.send(new GetCommand({
          TableName: "tinku-menus",
          Key: { fecha },
        }));
        return res(200, result.Item || { fecha, platos: [], veganos: [], hipocaloricos: [], agregados: [], ensaladas: [], postres: [] });
      }
      if (method === "POST" || method === "PUT") {
        await ddb.send(new PutCommand({
          TableName: "tinku-menus",
          Item: { ...body, fecha: body.fecha || today(), updatedAt: new Date().toISOString() },
        }));
        return res(200, { ok: true });
      }
    }

    // ── PEDIDOS ────────────────────────────────────────────────────────────
    if (path.startsWith("/api/pedidos")) {
      if (method === "GET") {
        const fecha = event.queryStringParameters?.fecha || today();
        const result = await ddb.send(new QueryCommand({
          TableName: "tinku-pedidos",
          IndexName: "fecha-index",
          KeyConditionExpression: "fecha = :f",
          ExpressionAttributeValues: { ":f": fecha },
        }));
        return res(200, result.Items || []);
      }
      if (method === "POST") {
        const fecha = body.fecha || today();
        const existing = await ddb.send(new QueryCommand({
          TableName: "tinku-pedidos",
          IndexName: "fecha-index",
          KeyConditionExpression: "fecha = :f",
          FilterExpression: "trabajadorId = :t",
          ExpressionAttributeValues: { ":f": fecha, ":t": body.trabajadorId },
        }));
        if (existing.Items && existing.Items.length > 0) {
          const existingId = existing.Items[0].id;
          await ddb.send(new PutCommand({
            TableName: "tinku-pedidos",
            Item: { ...body, id: existingId, fecha, updatedAt: new Date().toISOString() },
          }));
          return res(200, { ok: true, id: existingId, updated: true });
        }
        const id = randomUUID();
        await ddb.send(new PutCommand({
          TableName: "tinku-pedidos",
          Item: { ...body, id, fecha, createdAt: new Date().toISOString() },
        }));
        return res(201, { ok: true, id });
      }
      if (method === "DELETE") {
        const id = path.split("/").pop();
        await ddb.send(new DeleteCommand({ TableName: "tinku-pedidos", Key: { id } }));
        return res(200, { ok: true });
      }
    }

    // ── EMPRESAS ───────────────────────────────────────────────────────────
    if (path.startsWith("/api/empresas")) {
      if (method === "GET") {
        const id = path.split("/")[3];
        if (id && id !== "empresas") {
          const result = await ddb.send(new GetCommand({ TableName: "tinku-empresas", Key: { id } }));
          return res(200, result.Item || null);
        }
        const result = await ddb.send(new ScanCommand({ TableName: "tinku-empresas" }));
        return res(200, result.Items || []);
      }
      if (method === "POST") {
        const id = body.id || randomUUID();
        await ddb.send(new PutCommand({
          TableName: "tinku-empresas",
          Item: { ...body, id, createdAt: new Date().toISOString() },
        }));
        return res(201, { ok: true, id });
      }
      if (method === "PUT") {
        const id = path.split("/").pop();
        await ddb.send(new PutCommand({
          TableName: "tinku-empresas",
          Item: { ...body, id, updatedAt: new Date().toISOString() },
        }));
        return res(200, { ok: true });
      }
      if (method === "DELETE") {
        const id = path.split("/").pop();
        await ddb.send(new DeleteCommand({ TableName: "tinku-empresas", Key: { id } }));
        return res(200, { ok: true });
      }
    }

    return res(404, { error: "Not found", path });
  } catch (err) {
    console.error(err);
    return res(500, { error: err.message });
  }
};
