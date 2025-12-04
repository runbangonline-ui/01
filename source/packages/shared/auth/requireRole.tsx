"use client";

import { ComponentType, useEffect, useMemo, useState } from "react";

export type AllowedRole = "staff" | "admin" | "root" | "guest" | string;

function readRole(): AllowedRole {
  if (typeof window === "undefined") return "guest";
  return (localStorage.getItem("rbjt-role") as AllowedRole) || "guest";
}

export function requireRole(allowed: AllowedRole[]) {
  return function withRoleGuard<P>(Wrapped: ComponentType<P>) {
    return function Guarded(props: P) {
      const [role, setRole] = useState<AllowedRole>(() => readRole());

      useEffect(() => {
        setRole(readRole());
      }, []);

      const authorized = useMemo(() => allowed.includes(role), [allowed, role]);

      if (!authorized) {
        return (
          <div className="panel">
            <h1 className="panel__title">权限不足</h1>
            <p className="text-muted">
              当前账号未被授权访问该区域。请联系管理员或使用拥有 {allowed.join(" / ")}{" "}
              权限的账号登录。
            </p>
          </div>
        );
      }

      return <Wrapped {...props} />;
    };
  };
}
