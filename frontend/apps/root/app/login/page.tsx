"use client";
import LoginForm from "../../../shared/ui/LoginForm";
import { getDictionary } from "../../../shared/i18n/i18n";
import { getInitialLocale } from "../../../shared/i18n/useI18n";

export default function RootLoginPage() {
  const t = getDictionary(getInitialLocale());
  return (
    <LoginForm
      title={t.login_role_root || "RBJT Global • ROOT login"}
      redirectTo="/"
    />
  );
}
