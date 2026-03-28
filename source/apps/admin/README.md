# RBJT 自动报价系统 V1（apps/admin）

## 启动

```bash
cd source
pnpm --filter admin dev
```

默认地址：`http://localhost:3000`

## V1 功能

- 客户管理 CRUD（新增 + 列表）
- 产品管理 CRUD（新增 + 列表）
- 报价规则管理（利润/运费/付款风险）
- 自动报价计算（客户 + 产品 + 数量 + 工艺附加费）
- 报价单保存与列表
- 报价导出 CSV（Excel 可直接打开）

## 存储

V1 使用 `apps/admin/data/quote-v1.json` 作为本地数据文件。

> 生产建议：切换到 `source/infra/database/schema_quote_v1.sql` 对应的 SQLite/PostgreSQL。

## 环境变量（预留）

- `RBJT_DB_URL`：数据库连接串
- `RBJT_EXPORT_DRIVER`：`csv` / `excel` / `pdf`
- `RBJT_OPENCLAW_WEBHOOK`：OpenClaw 回调地址
- `RBJT_ODOO_ENDPOINT`：Odoo API 地址

## VPS 部署建议

1. `pnpm install --frozen-lockfile`
2. `pnpm --filter admin build`
3. `pnpm --filter admin start`
4. 配置 Nginx 反向代理到 admin 端口
5. 将 `apps/admin/data` 挂载到持久化卷

## 蓝绿部署建议

- 使用 `/v1/admin-blue` 与 `/v1/admin-green` 两套容器。
- 共享同一数据库；静态资源分开。
- 切换流量前先跑 API 健康检查 `/api/customers`。
