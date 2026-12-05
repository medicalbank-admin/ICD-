import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionAgent } from "@/lib/security/session";

export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const agent = await getSessionAgent();
  if (!agent) redirect("/login");
  if (agent.status === "PENDING") redirect("/pending");
  if (agent.status !== "ACTIVE") redirect("/login");
  if (agent.role === "ADMIN") redirect("/admin");
  return <main className="auth-page"><section className="auth-card portal-card"><Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/><span><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></Link><div className="auth-eyebrow">AUTHENTICATED PERSONNEL / {agent.role}</div><h1>Welcome, <em>{agent.codename}.</em></h1><p className="auth-intro">Your secure agent identity has been verified. This is the initial portal shell; case archive and operational modules will be connected in the next implementation stage.</p><div className="status-ticket"><small>AGENT IDENTIFICATION</small><strong>{agent.agentCode}</strong><small>DIRECTORATE ROLE</small><strong>{agent.role}</strong><small>EXPERIENCE POINTS</small><strong>{agent.totalXp.toLocaleString()}</strong></div><form action="/api/auth/logout" method="post"><button className="auth-secondary">SIGN OUT</button></form><Link className="auth-back" href="/">← Return to Directorate</Link></section></main>;
}
