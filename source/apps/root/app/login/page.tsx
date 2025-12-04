"use client"

import { LoginForm } from "@rbjt/ui"
import { useI18n } from "@rbjt/shared/i18n/useI18n"

export default function RootLoginPage() {
  const { t } = useI18n()
  return (
    <LoginForm
      title={t("login_role_root") || "RBJT Global • ROOT login"}
      redirectTo="/"
    />
  )
}
