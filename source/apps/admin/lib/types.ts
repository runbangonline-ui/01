export type TradeTerm = "EXW" | "FOB" | "CIF" | "DDP";

export interface Customer {
  id: string;
  customerName: string;
  countryRegion: string;
  contactPerson: string;
  whatsapp: string;
  email: string;
  source: string;
  customerLevel: "new" | "standard" | "vip" | "strategic";
  currency: string;
  paymentMethod: string;
  tradeTerm: TradeTerm;
  targetProfitRate: number;
  specialDiscountRate: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  category: string;
  name: string;
  sku: string;
  model: string;
  material: string;
  size: string;
  color: string;
  process: string;
  baseCost: number;
  packageCost: number;
  laborCost: number;
  overheadCost: number;
  domesticFreight: number;
  internationalFreight: number;
  moq: number;
  tierRules: string;
  optionalAddons: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreightRule {
  id: string;
  region: string;
  tradeTerm: TradeTerm;
  feePerKg: number;
  minFee: number;
}

export interface PaymentRule {
  id: string;
  paymentMethod: string;
  riskFactor: number;
}

export interface ProductPricingRule {
  id: string;
  productCategory: string;
  customerLevel: Customer["customerLevel"];
  profitRate: number;
  minQuoteRate: number;
  sampleOrderRate: number;
}

export interface QuoteLine {
  productId: string;
  quantity: number;
  processFee: number;
  toolingFee: number;
  plateFee: number;
  packageUpgradeFee: number;
  manualAdjustAmount: number;
}

export interface Quote {
  id: string;
  customerId: string;
  currency: string;
  tradeTerm: TradeTerm;
  paymentMethod: string;
  status: "draft" | "sent" | "approved" | "rejected";
  lineItems: QuoteLine[];
  subtotalCost: number;
  totalFreight: number;
  totalRiskCost: number;
  totalProfit: number;
  finalAmount: number;
  recommendedAmount: number;
  floorWarning: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemParam {
  id: string;
  paramKey: string;
  paramValue: string;
  description: string;
}

export interface OperationLog {
  id: string;
  module: string;
  action: string;
  payload: string;
  createdAt: string;
}

export interface DbSchema {
  customers: Customer[];
  products: Product[];
  productPricingRules: ProductPricingRule[];
  freightRules: FreightRule[];
  paymentRules: PaymentRule[];
  quotes: Quote[];
  systemParams: SystemParam[];
  operationLogs: OperationLog[];
}
