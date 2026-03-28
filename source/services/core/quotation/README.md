# RBJT Quotation Service

外贸自动报价核心服务（V1）。

## 功能

- 根据询价明细自动计算报价。
- 自动匹配航线，若无航线则走模板兜底运费。
- 将公式参数与结果快照落库，支持审计复盘。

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
