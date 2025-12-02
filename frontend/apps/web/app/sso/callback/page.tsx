"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { setAuth } from "../../../shared/auth/useAuth";
import type { Role } from "../../../shared/auth/types";

/**
 * SSO 回调页面
 * 示例 URL:
 *   /sso/callback?token=xxx&email=xx@test.com&role=customer&provider=google
 */

export default function SsoCallbackPage() {
  const params = useSearchParams();
  const [msg, setMsg] = useState("正在处理 SSO 登录...");

  useEffect(() => {
    const token = params.get("token");
    const email = params.get("email");
    const role = (params.get("role") || "customer") as Role;
    const provider = params.get("provider") || "sso";

    if (!token || !email) {
      setMsg("SSO 回调参数缺失，无法登录。");
      return;
    }

    // 写入本地登录信息
    setAuth({
      id: `${provider}:${email}`,
      email,
      role,
      token
    });

    // 根据角色跳转
    let target = "/";

    if (role === "root") {
      target = "/root";   // 如果 root 前端是独立域名，你后面改成 https://root.rbjtglobal.com
    } else if (role === "staff" || role === "admin") {
      target = "/home";   // 内部运维/管理系统
    } else if (role === "customer") {
      target = "/admin";  // 客户中心
    }

    setMsg(`SSO 登录成功，正在跳转到 ${target} ...`);

    setTimeout(() => {
      window.location.href = target;
    }, 800);
  }, [params]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        color: "#e2e8f0"
      }}
    >
      <div
        style={{
          padding: 24,
          borderRadius: 12,
          border: "1px solid #1e293b",
          background: "#020617",
          maxWidth: 420,
          textAlign: "center"
        }}
      >
        <h1>RBJT Global • SSO</h1>
        <p style={{ marginTop: 12, fontSize: 14 }}>{msg}</p>
      </div>
    </main>
  );
}
