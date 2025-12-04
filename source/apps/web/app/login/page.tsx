"use client";

import { useState, type FormEvent } from "react";

function BasicLoginForm({
  title,
  redirectTo = "/",
}: {
  title: string;
  redirectTo?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    localStorage.setItem("rbjt-remember", remember ? "1" : "0");
    setTimeout(() => {
      window.location.href = redirectTo;
    }, 120);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-1 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
          RBJT Global
        </p>
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        <p className="text-sm text-slate-300">Secure portal access for verified users.</p>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-100">
        <span>Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white shadow-inner shadow-black/30 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-slate-100">
        <span>Password</span>
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white shadow-inner shadow-black/30 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
        />
      </label>

      <label className="flex items-center gap-2 text-sm text-slate-200">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-amber-400 focus:ring-amber-400"
        />
        <span>Keep me signed in on this device</span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/30 transition hover:bg-amber-400 disabled:opacity-60"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return <BasicLoginForm title="RBJT Global • Portal login" />;
}
