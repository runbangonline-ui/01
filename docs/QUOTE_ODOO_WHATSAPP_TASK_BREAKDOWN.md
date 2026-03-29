# 报价系统 × Odoo ERP × WhatsApp（龙虾联动）任务拆分

## 目标

两个网站负责引流（zzjt / rbjt），一个中台负责成交和复购（报价、会话、ERP）。

## Phase 1（当天可上线）

1. 统一询盘字段（客户名、国家、产品、数量、联系方式、来源站点、来源页）。
2. 报价接口接收来源字段并落库。
3. 返回标准话术模板给销售同事直发 WhatsApp。

## Phase 2（1-3天）

1. 增加 Odoo 同步 Outbox（pending/failed/retry）。
2. 单独 worker 消费 outbox，对接 Odoo lead/opportunity。
3. 回写 Odoo ID 和同步状态。

## Phase 3（3-7天）

1. WhatsApp 自动跟进编排（首响、24h、48h、7d）。
2. 人工接管机制（高金额/高风险国家）。
3. BI 指标：首响时长、报价发送率、7日成交率。

## 当前 PR 范围

- 报价服务新增来源归因 + WhatsApp 联系字段。
- 报价结果返回 `quick_reply_message`。
- 新增 `quote_sync_outbox` 数据结构，作为 Odoo 同步入口。
