"use client";

import { FormEvent, useEffect, useState } from "react";

const initForm = {
  customerName: "",
  countryRegion: "",
  contactPerson: "",
  whatsapp: "",
  email: "",
  source: "",
  customerLevel: "new",
  currency: "USD",
  paymentMethod: "T/T 30/70",
  tradeTerm: "FOB",
  targetProfitRate: 0.15,
  specialDiscountRate: 0,
  notes: "",
};

export default function CustomersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState<any>(initForm);

  const load = () => fetch("/api/customers").then((r) => r.json()).then(setRows);
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm(initForm);
    load();
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">客户管理</h2>
      <form onSubmit={onSubmit} className="bg-white border rounded p-4 grid grid-cols-4 gap-3 text-sm">
        {Object.entries(form).map(([k, v]) => (
          <input key={k} value={v as any} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={k} className="border rounded px-2 py-2" />
        ))}
        <button className="bg-slate-900 text-white rounded px-3 py-2">新增客户</button>
      </form>
      <div className="bg-white border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr><th className="p-2 text-left">客户名称</th><th className="p-2 text-left">国家地区</th><th className="p-2 text-left">等级</th><th className="p-2 text-left">币种</th><th className="p-2 text-left">贸易方式</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t"><td className="p-2">{r.customerName}</td><td className="p-2">{r.countryRegion}</td><td className="p-2">{r.customerLevel}</td><td className="p-2">{r.currency}</td><td className="p-2">{r.tradeTerm}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
