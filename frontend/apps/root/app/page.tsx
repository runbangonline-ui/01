"use client";

import { useState } from "react";
import { requireRole } from "../../shared/auth/requireRole";

function RootDashboard() {
  const [msg, setMsg] = useState("");

  async function callScript(script: string) {
    const res = await fetch(`/api/root/exec?script=${script}`);
    setMsg(await res.text());
  }

  return (
    <main style={{ padding:40 }}>
      <h1>RBJT Global — 超级管理员控制台 (ROOT)</h1>

      <section style={{ marginTop:20 }}>
        <h2>蓝绿部署控制台</h2>

        <button onClick={()=>callScript("switch_blue")}>切换到 BLUE</button>
        <button onClick={()=>callScript("switch_green")}>切换到 GREEN</button>

        <button onClick={()=>callScript("promote_blue")}>Blue → 正式</button>
        <button onClick={()=>callScript("promote_green")}>Green → 正式</button>

        <button onClick={()=>callScript("rollback_blue")}>回滚到 Blue</button>
        <button onClick={()=>callScript("rollback_green")}>回滚到 Green</button>

        <pre>{msg}</pre>
      </section>

      <section style={{ marginTop:20 }}>
        <h2>系统健康监控</h2>
        <p>下一步可接入 generate_dashboard.sh 输出的 HTML</p>
      </section>
    </main>
  );
}

export default requireRole(["root"])(RootDashboard);
