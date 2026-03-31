# RBJT 数据库快速搭建（含 Odoo 场景说明）

## 为什么 cart/order/payment/quote 会失败

这些链路依赖 RBJT 业务库（MySQL）中的表与种子数据。若本地或测试环境未启动 MySQL，`/api/cart/add`、`/api/order/submit`、`/api/payment/pay`、`/api/quotes/calculate` 会出现失败或跳过。

## 一键启动本地 MySQL（推荐）

在仓库根目录执行：

```bash
./source/infra/database/bootstrap_local_mysql.sh
```

脚本会完成：

1. 启动 `mysql:8` 容器（`rbjt-mysql`）。
2. 创建数据库/用户（默认 `rbjt_prod` / `rbjt_app`）。
3. 执行 `migrations/*.sql`。
4. 执行 `seed.sql` + `seed_quote_engine.sql`。
5. 通过 `schema_migrations` 做幂等控制，避免重复执行失败。

## 服务环境变量

将下面变量写入你的运行环境（BFF / core services）：

```env
DB_HOST=127.0.0.1
DB_USER=rbjt_app
DB_PASS=rbjt_app_pwd
DB_NAME=rbjt_prod
```

## 你提到的 VPS Odoo 数据库如何使用

> 关键点：**Odoo 默认是 PostgreSQL**，而本项目当前业务服务是 **MySQL schema**。两者不能直接共用同一套业务表。

可行方案：

1. **RBJT 主业务库继续用 MySQL**（本目录脚本搭建）——用于 cart/order/payment/quote 在线事务。
2. **Odoo PostgreSQL 作为 ERP 底座**——通过 `quote_sync_outbox`（已在迁移中）做异步同步。
3. 同步方向建议先做单向：RBJT → Odoo（客户、询盘、报价、订单摘要）。

如果你要直接接 VPS 的 Odoo：

- 在应用侧新增 Odoo Connector（读取 `quote_sync_outbox`）。
- 通过 Odoo API / XML-RPC / JSON-RPC 写入 CRM/销售模块。
- 成功后回写 `sync_status=success` 与 `synced_at`。

## 验证

数据库起来后可执行：

```bash
BASE_URL=http://127.0.0.1:9000 ./monitor/ai_e2e_check.sh
```

重点看 `cart/order/payment/quote` 四项是否转为 `ok`。
