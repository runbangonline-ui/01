# RBJT Quotation Service

外贸自动报价核心服务（V1.1）。

## 功能

- 根据询价明细自动计算报价。
- 自动匹配航线，若无航线则走模板兜底运费。
- 将公式参数与结果快照落库，支持审计复盘。
- 支持双站来源字段（`source_site` / `source_page`）写入，便于 zzjt/rbjt 统一中台归因。
- 生成可直接发送到 WhatsApp 的报价话术模板。
- 自动写入 `quote_sync_outbox`，供 Odoo/CRM 异步同步。

## 启动

```bash
npm install
npm run start
```

默认端口：`4100`

## 主要接口

- `POST /quotes/calculate`
- `GET /quotes/:requestNo`
- `GET /health`

## POST /quotes/calculate 示例

```json
{
  "customer_name": "Acme Buyer",
  "customer_email": "buyer@example.com",
  "customer_whatsapp": "+15551234567",
  "destination_country": "US",
  "incoterm": "FOB",
  "source_site": "zzjt.net",
  "source_page": "https://zzjt.net/products/caps",
  "contact_channel": "both",
  "items": [
    {
      "product_sku": "CAP-001",
      "product_name": "Custom Cap",
      "quantity": 1000,
      "unit_cost_usd": 1.35,
      "weight_kg": 0.08,
      "volume_cbm": 0.0003
    }
  ]
}
```

返回中包含：
- `quick_reply_message`：可直接复制到 WhatsApp/邮件的英文报价模板。
- `request_no`：用于 CRM/Odoo 关联主键。
