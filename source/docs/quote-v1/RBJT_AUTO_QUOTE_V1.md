# RBJT 自动报价系统 V1（整合版）

## 1. 项目目录（首批可运行结构）

```text
source/
├── services/
│   └── core/
│       └── quotation/
│           ├── app.js                 # 报价服务 API
│           ├── package.json
│           └── lib/
│               └── pricingEngine.js   # 报价计算引擎
├── infra/
│   └── database/
│       ├── migrations/
│       │   └── 20260328_add_rbjt_quote_engine.sql
│       └── seed_quote_engine.sql
└── docs/
    └── quote-v1/
        └── RBJT_AUTO_QUOTE_V1.md
```

## 2. 数据表设计（V1 核心）

- `quote_templates`：利润率、税率、管理费率、资金费率、兜底运费。
- `shipping_lanes`：航线/条款运费规则（按 kg/cbm/container）。
- `quote_requests`：客户询价主记录。
- `quote_request_items`：询价商品明细。
- `quote_results`：最终报价结果与公式快照（JSON，可审计）。

## 3. 报价公式（已落地到 `pricingEngine.js`）

1. 商品成本：
   - `itemSubtotal = Σ(quantity × unit_cost_usd)`
2. 物流成本：
   - `shippingCost = max(logistics_base × (1 + fuel_surcharge_rate), min_charge)`
   - 当无匹配航线时使用模板 `fallback_shipping_usd`
3. 费用项：
   - `managementCost = itemSubtotal × management_rate`
   - `financeCost = itemSubtotal × finance_rate`
   - `taxCost = (itemSubtotal + shippingCost) × tax_rate`
4. 报价核心：
   - `subtotal = itemSubtotal + shippingCost + managementCost + financeCost + taxCost`
   - `quoteTotalUsd = subtotal × (1 + profit_rate)`
   - `quoteTotalLocal = quoteTotalUsd × exchange_rate_to_usd`
   - `avgUnitPriceLocal = quoteTotalLocal / totalQuantity`

## 4. 初始化步骤

1. 执行迁移 SQL：`source/infra/database/migrations/20260328_add_rbjt_quote_engine.sql`
2. 执行初始化数据：`source/infra/database/seed_quote_engine.sql`
3. 启动报价服务：
   - `cd source/services/core/quotation`
   - `npm install`
   - `npm run start`

## 5. API（首批可用）

- `POST /quotes/calculate`
  - 入参：客户信息 + 条款 + 汇率 + 商品明细
  - 出参：报价明细 + 总价 + 公式快照
- `GET /quotes/:requestNo`
  - 按报价单号查询最终结果
- `GET /health`
  - 健康检查
