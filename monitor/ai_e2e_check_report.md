# RBJT Global AI 自动巡检报告模板

使用 `ai_e2e_check.sh` 生成巡检结果时，可参考本模板编排输出，方便运维或监控大屏快速阅览。

## 元信息
- 生成时间：`<ISO 时间戳>`
- 执行环境：`prod | staging | test`
- BFF：`<BFF URL>`
- Gateway：`<Gateway URL>`

## 健康检查
| 服务 | 状态 | 说明 |
| --- | --- | --- |
| Gateway | ok / fail / skipped | `/health` 返回值或错误描述 |
| BFF | ok / fail / skipped | `/health` 返回值或错误描述 |
| user | ok / fail / skipped | `/user/health` 结果 |
| product | ok / fail / skipped | `/product/health` 结果 |
| order | ok / fail / skipped | `/order/health` 结果 |
| payment | ok / fail / skipped | `/payment/health` 结果 |
| shipping | ok / fail / skipped | `/shipping/health` 结果 |

## 业务链路
- 注册：`<成功/失败，userId>`
- 登录：`<成功/失败>`
- 购物车：`<sessionId / 报错信息>`
- 结账：`<orderId / paymentId / 报错信息>`
- 标记支付：`<成功/失败 + transactionNo>`
- 确认+发货：`<shipmentId / 报错信息>`
- 订单详情：`<状态>`
- 支付状态：`<status 或失败原因>`
- 物流状态：`<status 或失败原因>`

## 数据库校验
- MySQL：`<host>/<db>`
- users 表：`<计数或错误>`
- orders 表：`<计数或错误>`
- 备注：`<无法连接/权限不足等说明>`

## 结论
- 总体状态：`ok / fail`
- 备注：`<补充信息、下一步建议>`

> 若 `ai_e2e_check.sh` 的 `REPORT_OUTPUT` 未指定，将生成 `ai_e2e_check_report.generated.md`（不会覆盖本模板）。
