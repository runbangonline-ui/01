"use client";

import { FormEvent, useEffect, useState } from "react";

const initForm = {
  category: "",
  name: "",
  sku: "",
  model: "",
  material: "",
  size: "",
  color: "",
  process: "",
  baseCost: 0,
  packageCost: 0,
  laborCost: 0,
  overheadCost: 0,
  domesticFreight: 0,
  internationalFreight: 0,
  moq: 100,
  tierRules: '[{"minQty":100,"maxQty":499,"markupRate":0.08},{"minQty":500,"maxQty":999,"markupRate":0.05},{"minQty":1000,"markupRate":0.03}]',
  optionalAddons: "",
  notes: "",
};

export default function ProductsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState<any>(initForm);
  const load = () => fetch("/api/products").then((r) => r.json()).then(setRows);
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm(initForm);
    load();
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">产品管理</h2>
      <form onSubmit={onSubmit} className="bg-white border rounded p-4 grid grid-cols-4 gap-3 text-sm">
        {Object.entries(form).map(([k, v]) => (
          <input key={k} value={v as any} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={k} className="border rounded px-2 py-2" />
        ))}
        <button className="bg-slate-900 text-white rounded px-3 py-2">新增产品</button>
      </form>
      <div className="bg-white border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr><th className="p-2 text-left">SKU</th><th className="p-2 text-left">产品名称</th><th className="p-2 text-left">分类</th><th className="p-2 text-left">基础成本</th><th className="p-2 text-left">MOQ</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t"><td className="p-2">{r.sku}</td><td className="p-2">{r.name}</td><td className="p-2">{r.category}</td><td className="p-2">{r.baseCost}</td><td className="p-2">{r.moq}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
