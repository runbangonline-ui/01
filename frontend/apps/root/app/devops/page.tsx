"use client";

import { useState } from "react";
import { apiPost } from "../../shared/api";

type Action =
  | "switch_blue"
  | "switch_green"
  | "promote_blue"
  | "promote_green"
  | "rollback_blue"
  | "rollback_green";

async function callDevops(action: Action) {
  return apiPost("/admin/devops/bluegreen", { action });
}

export default function DevopsPage() {
  const [log, setLog] = useState<string>("");

  async function handle(action: Action, label: string) {
    setLog(`执行中：${label}...`);
    try {
      const res = await callDevops(action);
      setLog(JSON.stringify(res, null, 2));
    } catch (e: any) {
      setLog("调用失败：" + e?.message);
    }
  }

  return (
    <section>
      <h1>蓝绿部署控制台（ROOT）</h1>
      <p>通过后端接口调用 VPS 上的脚本，完成切换 / 发布 / 回滚。</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <button onClick={() => handle("switch_blue", "切换到 BLUE")}>
          切到 BLUE
        </button>
        <button onClick={() => handle("switch_green", "切换到 GREEN")}>
          切到 GREEN
        </button>
        <button onClick={() => handle("promote_blue", "BLUE 升级为正式")}>
          BLUE → PROD
        </button>
        <button onClick={() => handle("promote_green", "GREEN 升级为正式")}>
          GREEN → PROD
        </button>
        <button onClick={() => handle("rollback_blue", "回滚到 BLUE")}>
          回滚到 BLUE
        </button>
        <button onClick={() => handle("rollback_green", "回滚到 GREEN")}>
          回滚到 GREEN
        </button>
      </div>

      <h2 style={{ marginTop: 24 }}>执行结果</h2>
      <pre
        style={{
          marginTop: 8,
          background: "#020617",
          borderRadius: 8,
          padding: 12,
          fontSize: 12,
          border: "1px solid #1e293b",
          maxHeight: 260,
          overflow: "auto",
        }}
      >
        {log}
      </pre>
    </section>
  );
}
