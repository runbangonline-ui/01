import { NextResponse } from "next/server";
import { readDb } from "../../../../../lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDb();
  const quote = db.quotes.find((q) => q.id === id);
  if (!quote) return NextResponse.json({ message: "quote not found" }, { status: 404 });
  const customer = db.customers.find((c) => c.id === quote.customerId);

  const csv = [
    ["Quote No", quote.id],
    ["Customer", customer?.customerName || ""],
    ["Trade Term", quote.tradeTerm],
    ["Payment", quote.paymentMethod],
    ["Currency", quote.currency],
    ["Subtotal Cost", quote.subtotalCost.toFixed(2)],
    ["Freight", quote.totalFreight.toFixed(2)],
    ["Risk Cost", quote.totalRiskCost.toFixed(2)],
    ["Profit", quote.totalProfit.toFixed(2)],
    ["Recommended", quote.recommendedAmount.toFixed(2)],
    ["Final", quote.finalAmount.toFixed(2)],
    ["Floor Warning", quote.floorWarning ? "YES" : "NO"],
  ]
    .map((row) => row.join(","))
    .join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=quote-${quote.id}.csv`,
    },
  });
}
