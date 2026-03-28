"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

export default function NewQuotePage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState<any>({ customerId: "", productId: "", quantity: 100, processFee: 0, toolingFee: 0, plateFee: 0, packageUpgradeFee: 0, manualAdjustAmount: 0, notes: "" });

  useEffect(() => {
    fetch("/api/customers").then((r) => r.json()).then((d) => { setCustomers(d); if (d[0]) setForm((f: any) => ({ ...f, customerId: d[0].id })); });
    fetch("/api/products").then((r) => r.json()).then((d) => { setProducts(d); if (d[0]) setForm((f: any) => ({ ...f, productId: d[0].id })); });
  }, []);

  const selectedCustomer = useMemo(() => customers.find((c) => c.id === form.customerId), [customers, form.customerId]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { customerId: form.customerId, notes: form.notes, lineItems: [{ productId: form.productId, quantity: Number(form.quantity), processFee: Number(form.processFee), toolingFee: Number(form.toolingFee), plateFee: Number(form.plateFee), packageUpgradeFee: Number(form.packageUpgradeFee), manualAdjustAmount: Number(form.manualAdjustAmount) }] };
    const res = await fetch("/api/quotes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then((r) => r.json());
    setResult(res);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">新建报价单</h2>
      <form onSubmit={onSubmit} className="bg-white border rounded p-4 grid grid-cols-3 gap-3 text-sm">
        <select className="border rounded px-2 py-2" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>{customers.map((c) => <option key={c.id} value={c.id}>{c.customerName}</option>)}</select>
        <select className="border rounded px-2 py-2" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>{products.map((p) => <option key={p.id} value={p.id}>{p.name} / {p.sku}</option>)}</select>
        <input className="border rounded px-2 py-2" type="number" placeholder="quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
        <input className="border rounded px-2 py-2" type="number" placeholder="processFee" value={form.processFee} onChange={(e) => setForm({ ...form, processFee: e.target.value })} />
        <input className="border rounded px-2 py-2" type="number" placeholder="toolingFee" value={form.toolingFee} onChange={(e) => setForm({ ...form, toolingFee: e.target.value })} />
        <input className="border rounded px-2 py-2" type="number" placeholder="plateFee" value={form.plateFee} onChange={(e) => setForm({ ...form, plateFee: e.target.value })} />
        <input className="border rounded px-2 py-2" type="number" placeholder="packageUpgradeFee" value={form.packageUpgradeFee} onChange={(e) => setForm({ ...form, packageUpgradeFee: e.target.value })} />
        <input className="border rounded px-2 py-2" type="number" placeholder="manualAdjustAmount" value={form.manualAdjustAmount} onChange={(e) => setForm({ ...form, manualAdjustAmount: e.target.value })} />
        <textarea className="border rounded px-2 py-2 col-span-3" rows={2} placeholder="备注" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button className="bg-slate-900 text-white rounded px-3 py-2">计算并保存报价单</button>
      </form>

      {selectedCustomer && <div className="bg-white border rounded p-3 text-sm">客户：{selectedCustomer.customerName} / 等级：{selectedCustomer.customerLevel} / 贸易方式：{selectedCustomer.tradeTerm}</div>}

      {result && (
        <div className="bg-white border rounded p-4 grid grid-cols-3 gap-2 text-sm">
          <div>成本合计：{result.subtotalCost?.toFixed?.(2)}</div>
          <div>运费：{result.totalFreight?.toFixed?.(2)}</div>
          <div>风险成本：{result.totalRiskCost?.toFixed?.(2)}</div>
          <div>利润：{result.totalProfit?.toFixed?.(2)}</div>
          <div>推荐报价：{result.recommendedAmount?.toFixed?.(2)}</div>
          <div className="font-semibold">最终报价：{result.finalAmount?.toFixed?.(2)}</div>
          <div className="col-span-3">底价预警：{result.floorWarning ? "⚠️ 低于底价" : "正常"}</div>
        </div>
      )}
    </div>
  );
}
