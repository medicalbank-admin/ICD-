"use client";

import { useState } from "react";
import Link from "next/link";

export default function BootstrapPage() {
  const [form,setForm] = useState({fullName:"",codename:"",email:"",password:"",bootstrapSecret:""});
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  function change(e){setForm({...form,[e.target.name]:e.target.value});}
  async function submit(e){
    e.preventDefault();setBusy(true);setError("");setMessage("");
    try{
      const response=await fetch("/api/auth/bootstrap",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Setup failed.");
      setMessage(data.message+" Your administrator ID is "+data.agent.agentCode+".");
      setForm({fullName:"",codename:"",email:"",password:"",bootstrapSecret:""});
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  return <main className="auth-page"><section className="auth-card"><Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/><span><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></Link><div className="auth-eyebrow">ONE-TIME SYSTEM INITIALIZATION</div><h1>Establish the <em>Director.</em></h1><p className="auth-intro">Create the first administrator account. This page works only while no administrator exists and only with the server-side bootstrap credentials.</p><form className="auth-form" onSubmit={submit}><label>ADMINISTRATOR FULL NAME<input name="fullName" value={form.fullName} onChange={change} required minLength={2} maxLength={100}/></label><label>ADMIN CODENAME<input name="codename" value={form.codename} onChange={change} required minLength={3} maxLength={24}/></label><label>ADMIN EMAIL<input name="email" type="email" value={form.email} onChange={change} required/></label><label>ADMIN PASSWORD<input name="password" type="password" value={form.password} onChange={change} minLength={12} maxLength={72} required/><small>At least 12 characters.</small></label><label>ONE-TIME BOOTSTRAP SECRET<input name="bootstrapSecret" type="password" value={form.bootstrapSecret} onChange={change} required autoComplete="off"/></label><button disabled={busy}>{busy?"INITIALIZING…":"CREATE FIRST ADMINISTRATOR"}</button></form>{error&&<p className="auth-error">{error}</p>}{message&&<p className="auth-success">{message}</p>}<p className="auth-switch">Administrator already created? <Link href="/login">Sign in</Link></p><Link className="auth-back" href="/">← Return to Directorate</Link></section></main>;
}
