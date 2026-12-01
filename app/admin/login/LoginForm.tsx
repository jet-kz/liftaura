"use client";

import { useActionState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="flex-col gap-4">
      <div>
        <label className="form-label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="form-input" />
      </div>
      <div>
        <label className="form-label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="form-input" />
      </div>
      {state?.error && (
        <div className="form-errors" role="alert">
          <AlertCircle size={18} /> <span>{state.error}</span>
        </div>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : "Sign in"}
      </button>
    </form>
  );
}
