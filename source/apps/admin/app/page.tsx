"use client";

import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [stats, setStats] = useState({ customers: 0, products: 0, quotes: 0 });

  useEffect(() => {
    Promise.all([
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/quotes").then((r) => r.json()),
    ]).then(([customers, products, quotes]) => {
      setStats({ customers: customers.length, products: products.length, quotes: quotes.length });
    });
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">自动报价系统 V1 仪表盘</h2>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded border p-4"><p className="text-sm text-slate-500">客户总数</p><p className="text-2xl">{stats.customers}</p></div>
        <div className="bg-white rounded border p-4"><p className="text-sm text-slate-500">产品总数</p><p className="text-2xl">{stats.products}</p></div>
        <div className="bg-white rounded border p-4"><p className="text-sm text-slate-500">报价单总数</p><p className="text-2xl">{stats.quotes}</p></div>
      </div>
      <div className="bg-white border rounded p-4 text-sm leading-7">
        <p>已支持：客户管理、产品管理、规则管理、自动报价计算、报价单列表、报价导出（CSV，可直接Excel打开）。</p>
        <p>下一步建议：权限系统、审批流、PDF模板、ERP/WhatsApp/OpenClaw接口。</p>
      </div>
    </div>
  );
}
