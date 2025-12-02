"use client";

import { FormEvent, useState } from "react";
import { getDictionary } from "../i18n/i18n";
import { getInitialLocale } from "../i18n/useI18n";

interface Props {
  title?: string;
  redirectTo?: string;
}

const roles = [
  { label: "运营 (staff)", value: "staff" },
  { label: "管理员 (admin)", value: "admin" },
  { label: "超级管理员 (root)", value: "root" },
];

export default function LoginForm({ title, redirectTo = "/" }: Props) {
  const t = getDictionary(getInitialLocale());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    localStorage.setItem("rbjt-role", role);
    setTimeout(() => {
      window.location.href = redirectTo;
    }, 150);
  };

  return (
    <div className="panel panel--centered">
      <div className="panel__title">{title ?? t.login_title}</div>
      <p className="text-muted">{t.login_subtitle}</p>
      <form className="form" onSubmit={handleSubmit}>
        <label className="form__field">
          <span>{t.email}</span>
          <input
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="form__field">
          <span>{t.password}</span>
          <input
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <label className="form__field">
          <span>{t.role}</span>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <button className="button" type="submit" disabled={submitting}>
          {submitting ? t.signing_in : t.sign_in}
        </button>
      </form>
    </div>
  );
}
