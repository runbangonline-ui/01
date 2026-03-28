"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function QuotesPage() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { fetch("/api/quotes").then((r) => r.json()).then(setRows); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">报价记录</h2>
        <Link href="/quotes/new" className="bg-slate-900 text-white rounded px-3 py-2 text-sm">+ 新建报价</Link>
      </div>
      <div className="bg-white border rounded overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr><th className="p-2 text-left">报价号</th><th className="p-2 text-left">状态</th><th className="p-2 text-left">金额</th><th className="p-2 text-left">底价预警</th><th className="p-2 text-left">操作</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.id.slice(0, 8)}</td><td className="p-2">{r.status}</td><td className="p-2">{r.finalAmount?.toFixed?.(2)}</td><td className="p-2">{r.floorWarning ? "⚠️" : "-"}</td>
                <td className="p-2"><a href={`/api/quotes/${r.id}/export`} className="text-blue-600">导出Excel(CSV)</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
