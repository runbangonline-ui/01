# RBJT 自动报价系统 V1（整合版）执行稿

## 1) 项目目录结构

```text
source/apps/admin
├─ app/
│  ├─ api/
│  │  ├─ customers
│  │  ├─ products
│  │  ├─ rules
│  │  └─ quotes
│  ├─ customers/page.tsx
│  ├─ products/page.tsx
│  ├─ rules/page.tsx
│  ├─ quotes/page.tsx
│  ├─ quotes/new/page.tsx
│  ├─ templates/page.tsx
│  ├─ settings/page.tsx
│  ├─ layout.tsx
│  └─ page.tsx
├─ lib/
│  ├─ types.ts
│  ├─ store.ts
│  └─ quote-engine.ts
└─ data/quote-v1.json
```

## 2) 数据库表结构设计（V1）

见 `source/infra/database/schema_quote_v1.sql`：
- customers
- products
- product_pricing_rules
- freight_rules
- payment_rules
- quote_orders
- quote_order_items
- system_params
- operation_logs

所有表都包含 `created_at` / `updated_at`（日志表使用 `created_at`）。

## 3) 报价公式设计（核心）

单行报价：
- `line_cost = unit_total_cost * qty + process_fee + tooling_fee + plate_fee + package_upgrade_fee`
- `freight = max(region_fee_per_kg * qty * 0.2, min_fee)`
- `risk_cost = (line_cost + freight) * payment_risk_factor`
- `profit = (line_cost + freight + risk_cost) * (max(customer_target_profit, category_profit, min_quote_rate) + tier_markup)`
- `recommended_line = line_cost + freight + risk_cost + profit + manual_adjust_amount`
- `discounted_line = recommended_line * (1 - special_discount_rate)`
- `floor_amount = (line_cost + freight) * (1 + min_quote_rate)`
- 若 `discounted_line < floor_amount` 则触发底价预警。

整单：
- 汇总每行 `subtotal_cost / total_freight / total_risk_cost / total_profit / recommended_amount`
- `final_amount = recommended_amount * (1 - customer_special_discount_rate)`

## 4) 后台页面清单与路由

- `/` 仪表盘
- `/customers` 客户管理
- `/products` 产品库
- `/rules` 报价规则
- `/quotes` 报价记录
- `/quotes/new` 新建报价
- `/templates` 模板管理（V1占位）
- `/settings` 系统设置（V1占位）

API：
- `GET/POST /api/customers`
- `GET/POST /api/products`
- `GET/POST /api/rules`
- `GET/POST /api/quotes`
- `GET /api/quotes/:id/export`

## 5) V1 开发顺序

1. 初始化项目骨架与管理后台导航
2. 建立数据模型与持久化（JSON 存储 + SQL schema 预留）
3. 客户/产品 CRUD
4. 报价规则管理
5. 报价计算引擎
6. 报价单创建与保存
7. 报价记录与导出
8. 部署与环境说明

## 6) 已完成 / 下一步

### 已完成
- 项目初始化和后台骨架。
- 数据模型与报价引擎。
- 客户、产品、规则、报价 API。
- 客户管理、产品管理、报价创建、报价列表页面。
- 导出 CSV（可由 Excel 打开）。

### 下一步
- 增加编辑/删除接口与操作。
- 接入 SQLite/PostgreSQL 正式库。
- 增加 PDF 模板输出。
- 新增 Odoo/OpenClaw/WhatsApp/企业微信扩展接口。
