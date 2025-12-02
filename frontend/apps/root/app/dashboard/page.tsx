"use client";

import { requireRole } from "../../../shared/auth/requireRole";

function RootDashboardPage() {
  return (
    <section>
      <h1>系统监控 Dashboard</h1>
      <p>来自 VPS 自动生成的 HTML 监控报告。</p>

      <div style={{ marginTop: 16, border: "1px solid #1e293b" }}>
        <iframe
          src="/api/root/dashboard"
          style={{ width: "100%", height: "80vh", border: "none" }}
        />
      </div>
    </section>
  );
}

export default requireRole(["root"])(RootDashboardPage);
