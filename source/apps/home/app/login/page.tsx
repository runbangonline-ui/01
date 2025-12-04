"use client"

import { LoginForm } from "@rbjt/ui"
import { useI18n } from "@rbjt/shared/i18n/useI18n"

export default function HomeLogin() {
  const { t } = useI18n()
  return (
    <LoginForm
      title={t("login_role_home") || "RBJT Global • Internal ops login"}
      redirectTo="/"
    />
  )
}
