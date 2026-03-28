'use client';

import { useMemo, useState } from 'react';

type QuoteResponse = {
  status: string;
  request_no?: string;
  lane_used?: string;
  quote?: {
    quoteTotalUsd: number;
    quoteTotalLocal: number;
    avgUnitPriceLocal: number;
    shippingCostUsd: number;
    profitAmountUsd: number;
  };
  message?: string;
};

const defaultPayload = {
  customer_name: 'Demo Buyer LLC',
  customer_email: 'buyer@example.com',
  destination_country: 'US',
  incoterm: 'CIF',
  quote_currency: 'USD',
  exchange_rate_to_usd: 1,
  template_code: 'RBJT_STD_V1',
  items: [
    {
      product_sku: 'RBJT-ROLLER-001',
      product_name: 'Steel Conveyor Roller',
      quantity: 500,
      unit_cost_usd: 3.2,
      weight_kg: 1.1,
      volume_cbm: 0.0042,
      carton_count: 25,
    },
  ],
};

export default function QuotePage() {
  const [payload, setPayload] = useState(JSON.stringify(defaultPayload, null, 2));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuoteResponse | null>(null);

  const bffBase = useMemo(() => process.env.NEXT_PUBLIC_BFF_BASE_URL || 'http://localhost:4000', []);

  const submit = async () => {
    setLoading(true);
    setResult(null);
    try {
      const parsed = JSON.parse(payload);
      const res = await fetch(`${bffBase}/api/quotes/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });

      const data = (await res.json()) as QuoteResponse;
      setResult(data);
    } catch (e) {
      setResult({ status: 'error', message: e instanceof Error ? e.message : '未知错误' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 16px' }}>
      <h1>RBJT 自动报价系统 V1</h1>
      <p>录入询价 JSON，点击“计算报价”即可生成外贸报价结果。</p>

      <textarea
        value={payload}
        onChange={(e) => setPayload(e.target.value)}
        style={{ width: '100%', minHeight: 340, fontFamily: 'monospace', fontSize: 13 }}
      />

      <div style={{ marginTop: 12 }}>
        <button
          onClick={submit}
          disabled={loading}
          style={{ padding: '8px 14px', background: '#0f62fe', color: '#fff', border: 0, cursor: 'pointer' }}
        >
          {loading ? '计算中...' : '计算报价'}
        </button>
      </div>

      {result && (
        <section style={{ marginTop: 20, background: '#f8f9fb', padding: 16, borderRadius: 6 }}>
          <h3>报价结果</h3>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(result, null, 2)}</pre>
        </section>
      )}
    </main>
  );
}
