"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign-in failed.");
      router.push(data.redirectTo); router.refresh();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-card"><Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/><span><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></Link><div className="auth-eyebrow">SECURE PERSONNEL CHANNEL</div><h1>Agent <em>access.</em></h1><p className="auth-intro">Authenticate with your registered Directorate credentials.</p><form onSubmit={submit} className="auth-form"><label>EMAIL ADDRESS<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" required/></label><label>PASSWORD<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label><button disabled={busy}>{busy ? "AUTHENTICATING…" : "SIGN IN SECURELY"}</button></form>{error && <p className="auth-error">{error}</p>}<p className="auth-switch">New to the Directorate? <Link href="/register">Apply for agent registration</Link></p><Link className="auth-back" href="/">← Return to Directorate</Link></div></main>;
}
