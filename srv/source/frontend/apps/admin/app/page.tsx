"use client";

import { useEffect, useState } from "react";
import { requireRole } from "../../shared/auth/requireRole";
import { apiGet } from "../../shared/api";
import { getDictionary } from "../../shared/i18n/i18n";

function AdminDashboard() {
  const t = getDictionary("en");
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      const data = await apiGet("/health");
      setStats(data);
    }

    loadData();
  }, []);

  return (
    <main style={{ padding: 40 }}>
      <h1>{t.nav_dashboard}（ADMIN 仪表盘）</h1>
      <pre>{stats ? JSON.stringify(stats, null, 2) : "加载中..."}</pre>
    </main>
  );
}

export default requireRole(["customer", "admin", "root"])(AdminDashboard);
