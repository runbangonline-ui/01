"use client"

import { useAuth } from "@rbjt/shared/auth/useAuth"

export default function SSOCallbackPage() {
  const { handleSSOCallback } = useAuth()

  return (
    <div className="p-6">
      <h1>Processing SSO...</h1>
      {handleSSOCallback()}
    </div>
  )
}
