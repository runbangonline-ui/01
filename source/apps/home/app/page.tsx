"use client";

import { useEffect, useMemo, useState } from "react";
import { requireRole } from "@rbjt/shared/auth/requireRole";
import { apiGet } from "@rbjt/shared/api";
import { getDictionary } from "@rbjt/shared/i18n/i18n";

type Health = { status: string; version?: string; timestamp?: string };
type CountResponse = { count: number };

type OpsSnapshot = {
  health: Health | null;
  orders: CountResponse | null;
  users: CountResponse | null;
};

function HomeDashboard() {
  const t = getDictionary("zh");
  const [snapshot, setSnapshot] = useState<OpsSnapshot>({
    health: null,
    orders: null,
    users: null,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [healthRes, ordersRes, usersRes] = await Promise.all([
          apiGet<Health>("/health"),
          apiGet<CountResponse>("/ops/orders/count"),
          apiGet<CountResponse>("/ops/users/count"),
        ]);
        setSnapshot({ health: healthRes, orders: ordersRes, users: usersRes });
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载数据失败");
      }
    }

    loadData();
  }, []);

  const metrics = useMemo(
    () => [
      { label: "订单总数", value: snapshot.orders?.count ?? "-", tag: "同比 +12%" },
      { label: "用户总数", value: snapshot.users?.count ?? "-", tag: "新增 +21" },
      { label: "API 延迟 (p95)", value: "183 ms", tag: "SLA 300ms" },
      { label: "错误率", value: "0.12%", tag: "预算 1%" },
    ],
    [snapshot.orders?.count, snapshot.users?.count]
  );

  const runbooks = [
    {
      title: "稳定性",
      items: [
        "实时监控 API / Gateway / BFF 三段延迟与错误率",
        "上线前跑通 E2E + 压测 + Log / Trace 采集",
        "为支付、登录等关键链路配置 Watchdog 与自动降级",
      ],
    },
    {
      title: "安全合规",
      items: [
        "JWT 校验、角色权限分级、接口签名与防重放",
        "日志脱敏与审计留痕，关键操作需二次确认",
        "定期安全扫描 (OSS 依赖、弱口令、暴露端口)",
      ],
    },
    {
      title: "交付效率",
      items: [
        "前后端分层：Next App Router + BFF (Server Actions)",
        "PR 自动 Code Review + Preview 环境",
        "多语言与 Dark Mode 预置，减少重复开发",
      ],
    },
  ];

  return (
    <main>
      <div className="grid">
        <div className="panel">
          <div className="panel__title">平台实时健康</div>
          <p className="panel__meta">基于思维导图的全链路观测与防御</p>
          <div className="chips">
            <span className="tag tag--success">
              API {snapshot.health?.status ?? "检测中"}
            </span>
            <span className="tag tag--warning">版本 {snapshot.health?.version ?? "未上报"}</span>
            <span className="tag">时间戳 {snapshot.health?.timestamp ?? "-"}</span>
          </div>
          {error && <p className="text-muted">{error}</p>}
        </div>

        {metrics.map((metric) => (
          <div key={metric.label} className="panel">
            <div className="metric">
              <div className="metric__value">{metric.value}</div>
              <div className="metric__label">{metric.label}</div>
              <div className="badge badge--info">{metric.tag}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2 className="section-title">运营指挥面板</h2>
        <p className="text-muted">
          高优先级信号：用户、订单、客服、链路健康。配合 SLI/SLO、RUM、日志聚合与压测数据，形成闭环。
        </p>
        <div className="grid">
          <div className="panel">
            <div className="panel__title">数据概览</div>
            <ul className="list">
              <li className="list__item">
                <span className="badge badge--neutral">数据</span> 用户画像、留存/转化、漏斗、分群 AB 实验
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">实时</span> 错误报警、慢 SQL、缓存命中率、库存与支付通道
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">增长</span> 渠道归因、广告素材表现、优惠/返利自动化
              </li>
            </ul>
          </div>

          <div className="panel">
            <div className="panel__title">工程与质量</div>
            <ul className="list">
              <li className="list__item">
                <span className="badge badge--neutral">CI/CD</span> 构建缓存、并行测试、蓝绿/灰度发布、Feature Flag
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">质量</span> Lint + Type Check、视觉回归、契约测试、防脏数据
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">可观测</span> OpenTelemetry Trace + Log + Metrics 统一查询
              </li>
            </ul>
          </div>

          <div className="panel">
            <div className="panel__title">平台特性</div>
            <ul className="list">
              <li className="list__item">
                <span className="badge badge--neutral">前端</span> Next 14 App Router、SSR/CSR 混合、渐进式增强 + CDN
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">后端</span> BFF + Gateway、Server Action、双写读写分离、缓存/消息队列
              </li>
              <li className="list__item">
                <span className="badge badge--neutral">数据</span> 分库分表、冷热分层、CDC、离线+实时数仓与画像
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title">运行手册与快速检查</h2>
        <div className="grid">
          {runbooks.map((block) => (
            <div key={block.title} className="panel">
              <div className="panel__title">{block.title}</div>
              <ul className="list">
                {block.items.map((item) => (
                  <li key={item} className="list__item">
                    <span className="badge badge--info">CHECK</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default requireRole(["staff", "admin", "root"])(HomeDashboard);
