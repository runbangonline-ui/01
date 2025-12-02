"use client";

import { useEffect, useState } from "react";
import { apiGet } from "../../../../shared/api";

type LogItem = {
  timestamp: string;
  user: string;
  role: string;
  action: string;
  script: string;
  status: "OK" | "FAIL" | "START";
  duration?: string | null;
  raw: string;
};

export default function DevopsLogsPage() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [q, setQ] = useState("");
  const [auto, setAuto] = useState(true);

  async function load() {
    try {
      const data = await apiGet<{ items: LogItem[] }>(
        "/admin/devops/logs" + (q ? `?q=${encodeURIComponent(q)}` : "")
      );
      setLogs(data.items);
    } catch (e) {
      console.error("加载 DevOps 日志失败", e);
    }
  }

  useEffect(() => {
    load();
    if (auto) {
      const id = setInterval(load, 10000);
      return () => clearInterval(id);
    }
  }, [q, auto]);

  return (
    <section>
      <h1>DevOps 操作审计日志</h1>

      <div style={{ marginTop: 12, marginBottom: 20, display: "flex", gap: 10 }}>
        <button onClick={load}>刷新</button>

        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
          />
          自动刷新（10 秒）
        </label>

        <input
          placeholder="搜索用户 / action / 全文..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            padding: "6px 10px",
            borderRadius: 6,
            border: "1px solid #64748b",
            background: "transparent",
            color: "#e2e8f0",
            flex: 1,
          }}
        />
      </div>

      <div>
        {logs.map((log, i) => (
          <div
            key={i}
            style={{
              padding: "12px 10px",
              marginBottom: 10,
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#0f172a",
            }}
          >
            <div style={{ marginBottom: 6, fontSize: 14, color: "#38bdf8" }}>
              {log.timestamp}
            </div>

            <div style={{ fontSize: 14 }}>
              <strong>{log.user}</strong>（{log.role}）
            </div>

            <div style={{ marginTop: 4, fontSize: 14 }}>
              action = <strong>{log.action}</strong>
              <br />
              script = {log.script}
            </div>

            <div style={{ marginTop: 4, fontSize: 14 }}>
              状态：{" "}
              <span
                style={{
                  color:
                    log.status === "OK"
                      ? "#22c55e"
                      : log.status === "FAIL"
                      ? "#ef4444"
                      : "#eab308",
                }}
              >
                {log.status}
              </span>{" "}
              {log.duration ? `(${log.duration})` : ""}
            </div>

            <details style={{ marginTop: 6 }}>
              <summary>原始内容</summary>
              <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, marginTop: 8 }}>
                {log.raw}
              </pre>
            </details>
          </div>
        ))}
      </div>
    </section>
  );
}
