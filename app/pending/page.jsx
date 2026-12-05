import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionAgent } from "@/lib/security/session";

export const dynamic = "force-dynamic";

export default async function PendingPage() {
  const agent = await getSessionAgent();
  if (!agent) redirect("/login");
  if (agent.status === "ACTIVE") redirect("/portal");
  if (agent.status === "SUSPENDED") redirect("/login");
  return <main className="auth-page"><section className="auth-card"><Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/><span><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></Link><div className="auth-eyebrow">APPLICATION STATUS</div><h1>Under <em>review.</em></h1><p className="auth-intro">Your agent application has been received. Directorate access remains restricted until an administrator approves your account.</p><div className="status-ticket"><small>YOUR AGENT ID</small><strong>{agent.agentCode}</strong><small>REGISTERED CODENAME</small><strong>{agent.codename}</strong><span>STATUS: PENDING APPROVAL</span></div><form action="/api/auth/logout" method="post"><button className="auth-secondary" formAction="/api/auth/logout">SIGN OUT</button></form><Link className="auth-back" href="/">← Return to Directorate</Link></section></main>;
}
