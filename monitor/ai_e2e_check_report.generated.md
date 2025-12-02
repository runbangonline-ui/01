# RBJT Global AI 自动巡检报告（v1.1）

## 元信息
- 生成时间：`2025-11-24T13:03:46+00:00`
- 执行环境：`prod`
- BFF：`https://rbjtglobal.com`
- Gateway：`https://rbjtglobal.com`
- 巡检 ID：`1763989425`
- 测试账号：`ai-check-user_1763989425@example.com`

## 健康检查
| 服务      | 状态    | 说明 |
|----------|---------|------|
| 首页     | ok | HTTP: 307 |
| Gateway  | fail | /gateway/health |
| BFF      | fail | /bff/health |
| user     | fail | /user/health |
| product  | ok | /product/health |
| order    | fail | /order/health |
| payment  | fail | /payment/health |
| shipping | fail | /shipping/health |

## 业务链路
- 注册：`fail`（userId: ）
- 登录：`fail`
- 购物车/选品：`fail`（productId: ）
- 下单：`fail`（orderId: ）
- 标记支付：`fail`（paymentId: ）
- 发货：`fail`（shipmentId: ）
- 订单详情查询：`skipped`
- 支付状态查询：`skipped`
- 物流状态查询：`skipped`

## 数据库校验（占位）
- users 表：`TODO: Codex 接入 MySQL 查询 users 表计数`
- orders 表：`TODO: Codex 接入 MySQL 查询 orders 表计数`

## 结论
- 总体状态：`fail`
- 备注：`Codex 可根据本报告逐项打通接口与链路，直至所有步骤为 ok`
