import { NextResponse } from "next/server";
import { appendLog, nowIso, readDb, writeDb } from "../../../lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.products);
}

export async function POST(req: Request) {
  const payload = await req.json();
  const db = await readDb();
  const now = nowIso();
  const row = {
    id: crypto.randomUUID(),
    ...payload,
    baseCost: Number(payload.baseCost || 0),
    packageCost: Number(payload.packageCost || 0),
    laborCost: Number(payload.laborCost || 0),
    overheadCost: Number(payload.overheadCost || 0),
    domesticFreight: Number(payload.domesticFreight || 0),
    internationalFreight: Number(payload.internationalFreight || 0),
    moq: Number(payload.moq || 1),
    createdAt: now,
    updatedAt: now,
  };
  db.products.unshift(row);
  await writeDb(db);
  await appendLog("products", "create", row);
  return NextResponse.json(row);
}
