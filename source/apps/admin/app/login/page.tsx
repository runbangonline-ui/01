"use client"

import { LoginForm } from "@rbjt/ui"
import { useI18n } from "@rbjt/shared/i18n/useI18n"

export default function AdminLogin() {
  const { t } = useI18n()
  return (
    <LoginForm
      title={t("login_role_admin") || "RBJT Global • Customer portal login"}
      redirectTo="/"
    />
  )
}
