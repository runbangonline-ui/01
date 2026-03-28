import { promises as fs } from "fs";
import path from "path";
import type { DbSchema } from "./types";

const DB_FILE = path.join(process.cwd(), "data", "quote-v1.json");

const seed: DbSchema = {
  customers: [],
  products: [],
  productPricingRules: [
    {
      id: crypto.randomUUID(),
      productCategory: "服装",
      customerLevel: "new",
      profitRate: 0.22,
      minQuoteRate: 0.12,
      sampleOrderRate: 0.08,
    },
  ],
  freightRules: [
    { id: crypto.randomUUID(), region: "Europe", tradeTerm: "DDP", feePerKg: 4.5, minFee: 60 },
  ],
  paymentRules: [
    { id: crypto.randomUUID(), paymentMethod: "T/T 30/70", riskFactor: 0.015 },
    { id: crypto.randomUUID(), paymentMethod: "OA 30D", riskFactor: 0.05 },
  ],
  quotes: [],
  systemParams: [
    { id: crypto.randomUUID(), paramKey: "default_currency", paramValue: "USD", description: "默认币种" },
  ],
  operationLogs: [],
};

async function ensureDb() {
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export async function readDb(): Promise<DbSchema> {
  await ensureDb();
  const content = await fs.readFile(DB_FILE, "utf-8");
  return JSON.parse(content) as DbSchema;
}

export async function writeDb(data: DbSchema) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export function nowIso() {
  return new Date().toISOString();
}

export async function appendLog(module: string, action: string, payload: unknown) {
  const db = await readDb();
  db.operationLogs.unshift({
    id: crypto.randomUUID(),
    module,
    action,
    payload: JSON.stringify(payload),
    createdAt: nowIso(),
  });
  await writeDb(db);
}
