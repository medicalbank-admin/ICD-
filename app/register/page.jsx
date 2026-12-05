"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: "", codename: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cs, setCs] = useState({ state: "idle", message: "" });
  const rules = useMemo(() => [
    { label: "At least 10 characters", ok: form.password.length >= 10 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(form.password) },
    { label: "Lowercase letter", ok: /[a-z]/.test(form.password) },
    { label: "Number", ok: /[0-9]/.test(form.password) },
    { label: "Symbol", ok: /[^A-Za-z0-9]/.test(form.password) }
  ], [form.password]);

  useEffect(() => {
    const c = form.codename.trim();
    if (c.length < 3) { setCs({ state: "idle", message: "Enter at least 3 characters." }); return; }
    const t = setTimeout(async () => {
      setCs({ state: "checking", message: "Checking availability…" });
      try {
        const r = await fetch("/api/auth/check-codename?codename=" + encodeURIComponent(c));
        const x = await r.json();
        setCs({ state: x.available ? "available" : "taken", message: x.message });
      } catch { setCs({ state: "error", message: "Could not check availability." }); }
    }, 450);
    return () => clearTimeout(t);
  }, [form.codename]);

  function change(e) { setForm(v => ({ ...v, [e.target.name]: e.target.value })); }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (cs.state !== "available") throw Error("Choose a codename confirmed as available.");
      if (!rules.every(x => x.ok)) throw Error("Meet all password-strength requirements.");
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const x = await r.json();
      if (!r.ok) throw Error(x.error || "Registration failed.");
      setMessage(x.message + " Your Agent ID is " + x.agent.agentCode + ".");
      setForm({ fullName: "", codename: "", email: "", password: "" });
    } catch (x) { setError(x.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page"><div className="auth-card">
    <Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/></Link>
    <div className="auth-eyebrow">DIRECTORATE PERSONNEL / ENROLMENT</div>
    <h1>Establish your <em>identity.</em></h1>
    <p className="auth-intro">Create your agent record. All registrations are reviewed and require Directorate approval before account access.</p>
    <form onSubmit={submit} className="auth-form">
      <label>FULL NAME<input name="fullName" value={form.fullName} onChange={change} autoComplete="name" required minLength={2} maxLength={100}/></label>
      <label>AGENT CODENAME<input name="codename" value={form.codename} onChange={change} required minLength={3} maxLength={24} placeholder="e.g. Grey Falcon"/><small className={"codename-status " + cs.state}>{cs.state === "available" ? <CheckCircle2 size={14}/> : cs.state === "taken" ? <XCircle size={14}/> : null}{cs.message}</small></label>
      <label>EMAIL ADDRESS<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required/></label>
      <label>PASSWORD<input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" minLength={10} maxLength={72} required/><small>Password strength requirements:</small><div className="password-checklist">{rules.map(x=><span key={x.label} className={x.ok ? "passed" : ""}>{x.ok ? <CheckCircle2 size={13}/> : <XCircle size={13}/>} {x.label}</span>)}</div></label>
      <button disabled={busy || cs.state !== "available" || !rules.every(x => x.ok)}>{busy ? "CREATING SECURE RECORD…" : "SUBMIT APPLICATION"}</button>
    </form>
    {error && <p className="auth-error">{error}</p>}
    {message && <p className="auth-success">{message}</p>}
    <p className="auth-switch">Already registered? <Link href="/login">Agent sign in</Link></p>
    <Link className="auth-back" href="/">← Return to Directorate</Link>
  </div></main>;
}