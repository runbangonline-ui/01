import { NextResponse } from "next/server";
import { calculateQuote } from "../../../lib/quote-engine";
import { appendLog, nowIso, readDb, writeDb } from "../../../lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.quotes);
}

export async function POST(req: Request) {
  const payload = await req.json();
  const db = await readDb();
  const customer = db.customers.find((c) => c.id === payload.customerId);
  if (!customer) return NextResponse.json({ message: "customer not found" }, { status: 404 });

  const calc = calculateQuote(db, {
    customer,
    lineItems: payload.lineItems,
    paymentMethod: payload.paymentMethod || customer.paymentMethod,
    tradeTerm: payload.tradeTerm || customer.tradeTerm,
    currency: payload.currency || customer.currency,
  });

  const now = nowIso();
  const quote: any = {
    id: crypto.randomUUID(),
    customerId: customer.id,
    currency: payload.currency || customer.currency,
    tradeTerm: payload.tradeTerm || customer.tradeTerm,
    paymentMethod: payload.paymentMethod || customer.paymentMethod,
    status: "draft",
    lineItems: payload.lineItems,
    ...calc,
    notes: payload.notes || "",
    createdAt: now,
    updatedAt: now,
  };
  db.quotes.unshift(quote);
  await writeDb(db);
  await appendLog("quotes", "create", quote);
  return NextResponse.json(quote);
}
