const DECIMAL_PLACES = 4;

const round = (value, decimals = 2) => {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
};

const clampRate = (value, fallback) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
};

const safeNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const calcShipping = ({ lane, totalWeightKg, totalVolumeCbm, templateFallback }) => {
  if (!lane) {
    return round(templateFallback, 2);
  }

  const unitPrice = safeNumber(lane.unit_price_usd, 0);
  const minCharge = safeNumber(lane.min_charge_usd, 0);
  const fuelSurchargeRate = clampRate(lane.fuel_surcharge_rate, 0);

  let base = 0;
  if (lane.unit === 'kg') {
    base = totalWeightKg * unitPrice;
  } else if (lane.unit === 'cbm') {
    base = totalVolumeCbm * unitPrice;
  } else {
    base = unitPrice;
  }

  const fuelCharge = base * fuelSurchargeRate;
  return round(Math.max(base + fuelCharge, minCharge), 2);
};

const buildFormula = ({
  itemSubtotal,
  shippingCost,
  managementRate,
  financeRate,
  taxRate,
  profitRate,
  exchangeRateToUsd,
  totalQuantity,
}) => {
  const managementCost = round(itemSubtotal * managementRate, 2);
  const financeCost = round(itemSubtotal * financeRate, 2);
  const taxCost = round((itemSubtotal + shippingCost) * taxRate, 2);
  const subtotal = round(itemSubtotal + shippingCost + managementCost + financeCost + taxCost, 2);
  const profitAmount = round(subtotal * profitRate, 2);
  const quoteTotalUsd = round(subtotal + profitAmount, 2);

  const fx = exchangeRateToUsd > 0 ? exchangeRateToUsd : 1;
  const quoteTotalLocal = round(quoteTotalUsd * fx, 2);
  const avgUnitPriceLocal = totalQuantity > 0 ? round(quoteTotalLocal / totalQuantity, DECIMAL_PLACES) : 0;

  return {
    managementCost,
    financeCost,
    taxCost,
    subtotal,
    profitAmount,
    quoteTotalUsd,
    quoteTotalLocal,
    avgUnitPriceLocal,
  };
};

function calculateQuote({ template, lane, request, items }) {
  if (!template) {
    throw new Error('Quote template is required');
  }
  if (!items || !items.length) {
    throw new Error('At least one quote item is required');
  }

  const normalizedItems = items.map((item) => {
    const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
    const unitCostUsd = safeNumber(item.unit_cost_usd, 0);
    const weightKg = safeNumber(item.weight_kg, 0);
    const volumeCbm = safeNumber(item.volume_cbm, 0);
    return {
      ...item,
      quantity,
      unitCostUsd,
      weightKg,
      volumeCbm,
      lineCostUsd: round(quantity * unitCostUsd, 2),
      totalWeightKg: round(quantity * weightKg, 3),
      totalVolumeCbm: round(quantity * volumeCbm, 4),
    };
  });

  const itemSubtotal = round(normalizedItems.reduce((sum, item) => sum + item.lineCostUsd, 0), 2);
  const totalWeightKg = round(normalizedItems.reduce((sum, item) => sum + item.totalWeightKg, 0), 3);
  const totalVolumeCbm = round(normalizedItems.reduce((sum, item) => sum + item.totalVolumeCbm, 0), 4);
  const totalQuantity = normalizedItems.reduce((sum, item) => sum + item.quantity, 0);

  const shippingCost = calcShipping({
    lane,
    totalWeightKg,
    totalVolumeCbm,
    templateFallback: safeNumber(template.fallback_shipping_usd, 0),
  });

  const managementRate = clampRate(template.management_rate, 0.05);
  const financeRate = clampRate(template.finance_rate, 0.02);
  const taxRate = clampRate(template.tax_rate, 0.13);
  const defaultProfitRate = clampRate(template.profit_rate, 0.12);

  const requestProfitRate = clampRate(request?.profit_rate, defaultProfitRate);
  const exchangeRateToUsd = safeNumber(request?.exchange_rate_to_usd, 1);

  const formulaResult = buildFormula({
    itemSubtotal,
    shippingCost,
    managementRate,
    financeRate,
    taxRate,
    profitRate: requestProfitRate,
    exchangeRateToUsd,
    totalQuantity,
  });

  return {
    currency: request?.quote_currency || template.currency || 'USD',
    productCostUsd: itemSubtotal,
    shippingCostUsd: shippingCost,
    managementCostUsd: formulaResult.managementCost,
    financeCostUsd: formulaResult.financeCost,
    taxCostUsd: formulaResult.taxCost,
    subtotalUsd: formulaResult.subtotal,
    profitAmountUsd: formulaResult.profitAmount,
    quoteTotalUsd: formulaResult.quoteTotalUsd,
    quoteTotalLocal: formulaResult.quoteTotalLocal,
    avgUnitPriceLocal: formulaResult.avgUnitPriceLocal,
    totals: {
      totalQuantity,
      totalWeightKg,
      totalVolumeCbm,
    },
    formulaSnapshot: {
      formula: {
        itemSubtotal: 'Σ(quantity × unit_cost_usd)',
        shippingCost: 'max(logistics_base × (1 + fuel_surcharge_rate), min_charge)',
        subtotal: 'product + shipping + management + finance + tax',
        quoteTotalUsd: 'subtotal × (1 + profit_rate)',
        quoteTotalLocal: 'quoteTotalUsd × exchange_rate_to_usd',
      },
      parameters: {
        managementRate,
        financeRate,
        taxRate,
        profitRate: requestProfitRate,
        exchangeRateToUsd,
        laneUnit: lane?.unit || 'fallback',
      },
      itemSummary: normalizedItems.map((item) => ({
        product_sku: item.product_sku,
        quantity: item.quantity,
        unit_cost_usd: item.unitCostUsd,
        line_cost_usd: item.lineCostUsd,
      })),
      totals: {
        itemSubtotal,
        shippingCost,
        ...formulaResult,
        totalWeightKg,
        totalVolumeCbm,
        totalQuantity,
      },
    },
  };
}

module.exports = {
  calculateQuote,
};
