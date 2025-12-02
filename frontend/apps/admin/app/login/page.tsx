"use client";
import LoginForm from "../../../shared/ui/LoginForm";
import { getDictionary } from "../../../shared/i18n/i18n";
import { getInitialLocale } from "../../../shared/i18n/useI18n";

export default function AdminLogin() {
  const t = getDictionary(getInitialLocale());
  return (
    <LoginForm
      title={t.login_role_admin || "RBJT Global • Customer portal login"}
      redirectTo="/"
    />
  );
}
