import { LoginForm } from "@rbjt/ui"
import { useI18n } from "@rbjt/shared/i18n/useI18n"

export default function LoginPage() {
  const { t } = useI18n()

  return (
    <div className="flex min-h-screen items-center justify-center">
      <LoginForm title={t("login.title")} />
    </div>
  )
}
