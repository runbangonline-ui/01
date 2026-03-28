"use client";

import { FormEvent, useEffect, useState } from "react";

export default function RulesPage() {
  const [data, setData] = useState<any>({ productPricingRules: [], freightRules: [], paymentRules: [] });
  const [payload, setPayload] = useState<any>({ type: "pricing", data: {} });
  const load = () => fetch("/api/rules").then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/rules", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setPayload({ type: "pricing", data: {} });
    load();
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">报价规则</h2>
      <form onSubmit={onSubmit} className="bg-white border rounded p-4 flex gap-3 text-sm">
        <select className="border rounded px-2" value={payload.type} onChange={(e) => setPayload({ ...payload, type: e.target.value })}>
          <option value="pricing">利润规则</option><option value="freight">运费规则</option><option value="payment">付款方式风险</option>
        </select>
        <textarea className="border rounded px-2 py-1 w-full" rows={2} placeholder='JSON，如{"productCategory":"服装","customerLevel":"vip","profitRate":0.2,"minQuoteRate":0.12,"sampleOrderRate":0.05}' value={JSON.stringify(payload.data)} onChange={(e) => { try { setPayload({ ...payload, data: JSON.parse(e.target.value || "{}") }); } catch {} }} />
        <button className="bg-slate-900 text-white rounded px-3 py-2">保存规则</button>
      </form>
      <pre className="bg-white border rounded p-4 text-xs overflow-auto">{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
