import { NextResponse } from "next/server";
import { appendLog, readDb, writeDb } from "../../../lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    productPricingRules: db.productPricingRules,
    freightRules: db.freightRules,
    paymentRules: db.paymentRules,
  });
}

export async function POST(req: Request) {
  const payload = await req.json();
  const db = await readDb();
  if (payload.type === "pricing") db.productPricingRules.unshift({ id: crypto.randomUUID(), ...payload.data });
  if (payload.type === "freight") db.freightRules.unshift({ id: crypto.randomUUID(), ...payload.data });
  if (payload.type === "payment") db.paymentRules.unshift({ id: crypto.randomUUID(), ...payload.data });
  await writeDb(db);
  await appendLog("rules", "create", payload);
  return NextResponse.json({ ok: true });
}
