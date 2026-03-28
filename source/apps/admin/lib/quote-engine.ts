import type { Customer, DbSchema, Product, Quote, QuoteLine } from "./types";

function parseTierMarkup(tierRules: string, quantity: number): number {
  try {
    const tiers = JSON.parse(tierRules) as Array<{ minQty: number; maxQty?: number; markupRate: number }>;
    const hit = tiers.find((t) => quantity >= t.minQty && (t.maxQty ? quantity <= t.maxQty : true));
    return hit?.markupRate ?? 0;
  } catch {
    return 0;
  }
}

function getTotalUnitCost(product: Product) {
  return (
    product.baseCost +
    product.packageCost +
    product.laborCost +
    product.overheadCost +
    product.domesticFreight +
    product.internationalFreight
  );
}

export function calculateQuote(db: DbSchema, input: {
  customer: Customer;
  lineItems: QuoteLine[];
  paymentMethod: string;
  tradeTerm: Quote["tradeTerm"];
  currency: string;
}) {
  let subtotalCost = 0;
  let totalFreight = 0;
  let totalRiskCost = 0;
  let totalProfit = 0;
  let recommendedAmount = 0;

  for (const line of input.lineItems) {
    const product = db.products.find((p) => p.id === line.productId);
    if (!product) continue;

    const baseUnitCost = getTotalUnitCost(product);
    const tierMarkup = parseTierMarkup(product.tierRules, line.quantity);

    const pricingRule =
      db.productPricingRules.find(
        (r) => r.productCategory === product.category && r.customerLevel === input.customer.customerLevel,
      ) ?? db.productPricingRules[0];

    const tradeFreightRate = db.freightRules.find(
      (r) => r.region === input.customer.countryRegion && r.tradeTerm === input.tradeTerm,
    );

    const paymentRisk = db.paymentRules.find((r) => r.paymentMethod === input.paymentMethod)?.riskFactor ?? 0;

    const addons = line.processFee + line.toolingFee + line.plateFee + line.packageUpgradeFee;
    const lineCost = baseUnitCost * line.quantity + addons;
    const freight = Math.max((tradeFreightRate?.feePerKg ?? 0) * line.quantity * 0.2, tradeFreightRate?.minFee ?? 0);
    const profitRate = Math.max(
      input.customer.targetProfitRate,
      pricingRule?.profitRate ?? 0,
      pricingRule?.minQuoteRate ?? 0,
    );

    const specialDiscount = input.customer.specialDiscountRate || 0;
    const riskCost = (lineCost + freight) * paymentRisk;
    const profit = (lineCost + freight + riskCost) * (profitRate + tierMarkup);

    const recommendedLineAmount = lineCost + freight + riskCost + profit + line.manualAdjustAmount;
    const discountedLineAmount = recommendedLineAmount * (1 - specialDiscount);
    const floorAmount = (lineCost + freight) * (1 + (pricingRule?.minQuoteRate ?? 0));

    subtotalCost += lineCost;
    totalFreight += freight;
    totalRiskCost += riskCost;
    totalProfit += profit;
    recommendedAmount += recommendedLineAmount;

    if (discountedLineAmount < floorAmount) {
      return {
        subtotalCost,
        totalFreight,
        totalRiskCost,
        totalProfit,
        recommendedAmount,
        finalAmount: discountedLineAmount,
        floorWarning: true,
      };
    }
  }

  const finalAmount = recommendedAmount * (1 - (input.customer.specialDiscountRate || 0));

  return {
    subtotalCost,
    totalFreight,
    totalRiskCost,
    totalProfit,
    recommendedAmount,
    finalAmount,
    floorWarning: false,
  };
}
