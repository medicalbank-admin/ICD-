"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: "", codename: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Registration failed.");
      setMessage(data.message + " Your Agent ID is " + data.agent.agentCode + ".");
      setForm({ fullName: "", codename: "", email: "", password: "" });
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-card"><Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/><span><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></Link><div className="auth-eyebrow">DIRECTORATE PERSONNEL / ENROLMENT</div><h1>Establish your <em>identity.</em></h1><p className="auth-intro">Create your agent record. All applications are reviewed before access is granted.</p><form onSubmit={submit} className="auth-form"><label>FULL NAME<input name="fullName" value={form.fullName} onChange={change} autoComplete="name" required minLength={2} maxLength={100}/></label><label>AGENT CODENAME<input name="codename" value={form.codename} onChange={change} required minLength={3} maxLength={24} placeholder="e.g. Grey Falcon"/></label><label>EMAIL ADDRESS<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required/></label><label>PASSWORD<input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" minLength={10} maxLength={72} required/><small>Use at least 10 characters.</small></label><button disabled={busy}>{busy ? "SUBMITTING…" : "SUBMIT APPLICATION"}</button></form>{error && <p className="auth-error">{error}</p>}{message && <p className="auth-success">{message}</p>}<p className="auth-switch">Already registered? <Link href="/login">Agent sign in</Link></p><Link className="auth-back" href="/">← Return to Directorate</Link></div></main>;
}
