"use client";

import { FormEvent, useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const body = await response.json();
    setPending(false);

    if (!response.ok) {
      setError(body.error ?? "Authentication failed");
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-[2rem] border border-white/60 bg-white/90 p-6 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tide">{mode}</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          {mode === "login" ? "Operate the content studio" : "Create the operator account"}
        </h1>
      </div>

      {mode === "register" ? (
        <label className="grid gap-2">
          <span className="text-sm font-medium text-slate-700">Full name</span>
          <input name="fullName" required className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm" />
        </label>
      ) : null}

      <label className="grid gap-2">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <input name="email" type="email" required className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm" />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-slate-700">Password</span>
        <input
          name="password"
          type="password"
          required
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
      </button>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </form>
  );
}
