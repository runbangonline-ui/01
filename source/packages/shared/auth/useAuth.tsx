"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export type Role = "root" | "staff" | "admin" | "customer" | string;

interface AuthPayload {
  id: string;
  email: string;
  role: Role;
  token: string;
}

export function setAuth(payload: AuthPayload) {
  if (typeof window === "undefined") return;

  localStorage.setItem("rbjt-auth", JSON.stringify(payload));
  localStorage.setItem("rbjt-role", payload.role);
}

function resolveRedirect(role: Role): string {
  if (role === "root") return "/root";
  if (role === "staff" || role === "admin") return "/home";
  if (role === "customer") return "/admin";
  return "/";
}

export function useAuth() {
  const params = useSearchParams();
  const [message, setMessage] = useState("Processing SSO...");

  useEffect(() => {
    const token = params.get("token");
    const email = params.get("email");
    const role = (params.get("role") || "customer") as Role;
    const provider = params.get("provider") || "sso";

    if (!token || !email) {
      setMessage("Missing SSO parameters. Unable to complete login.");
      return;
    }

    setAuth({
      id: `${provider}:${email}`,
      email,
      role,
      token,
    });

    const target = resolveRedirect(role);
    setMessage(`SSO login successful, redirecting to ${target} ...`);

    const timer = setTimeout(() => {
      window.location.href = target;
    }, 800);

    return () => clearTimeout(timer);
  }, [params]);

  const handleSSOCallback = useMemo(
    () => () => <p style={{ marginTop: 12, fontSize: 14 }}>{message}</p>,
    [message],
  );

  return { handleSSOCallback, message };
}
