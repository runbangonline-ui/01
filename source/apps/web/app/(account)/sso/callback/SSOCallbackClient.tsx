"use client";

import { useAuth } from "@rbjt/shared/auth/useAuth";

export function SSOCallbackClient() {
  const { handleSSOCallback } = useAuth();
  return <>{handleSSOCallback()}</>;
}
