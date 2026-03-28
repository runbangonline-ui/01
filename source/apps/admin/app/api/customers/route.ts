import { NextResponse } from "next/server";
import { appendLog, nowIso, readDb, writeDb } from "../../../lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.customers);
}

export async function POST(req: Request) {
  const payload = await req.json();
  const db = await readDb();
  const now = nowIso();
  const row = {
    id: crypto.randomUUID(),
    ...payload,
    targetProfitRate: Number(payload.targetProfitRate || 0.15),
    specialDiscountRate: Number(payload.specialDiscountRate || 0),
    createdAt: now,
    updatedAt: now,
  };
  db.customers.unshift(row);
  await writeDb(db);
  await appendLog("customers", "create", row);
  return NextResponse.json(row);
}
