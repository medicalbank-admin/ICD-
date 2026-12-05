import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
import AdminAgentReview from "./AdminAgentReview";
import AdminStoreManager from "./AdminStoreManager";
import AdminNavigation from "./AdminNavigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const current = await getSessionAgent();
  if (!current) redirect("/login");
  if (current.status !== "ACTIVE") redirect("/pending");
  if (current.role !== "ADMIN") redirect("/portal");

  const [pendingAgents, activeCount, caseCount, verdictCount, orderCount, recentAgents, products, recentOrders] = await Promise.all([
    prisma.agent.findMany({ where: { status: "PENDING" }, select: { id: true, agentCode: true, codename: true, fullName: true, email: true, country: true, createdAt: true }, orderBy: { createdAt: "asc" }, take: 50 }),
    prisma.agent.count({ where: { status: "ACTIVE" } }),
    prisma.caseFile.count(),
    prisma.verdict.count(),
    prisma.order.count(),
    prisma.agent.findMany({ where: { status: "ACTIVE" }, select: { id: true, agentCode: true, codename: true, role: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.product.findMany({ include: { caseFile: { include: { evidence: { orderBy: { sortOrder: "asc" } } } } }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.order.findMany({ include: { items: { include: { product: { select: { name: true, sku: true, imageUrl: true, images: true } } } } }, orderBy: { createdAt: "desc" }, take: 100 })
  ]);

  return <main className="admin-page">
    <header className="admin-topbar">
      <Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/></Link>
      <div className="admin-user"><span>ADMINISTRATOR ACCESS</span><AdminNavigation /></div>
    </header>
    <section className="admin-content" id="overview">
      <div className="admin-heading"><div className="auth-eyebrow">SECURE OPERATIONS / OVERVIEW</div><h1>Directorate <em>Command.</em></h1><p>Manage personnel applications, the public case store and customer orders.</p></div><div className="admin-welcome"><div><span>WELCOME BACK</span><strong>Directorate Administrator</strong><p>Your command centre is ready. Review operations and keep the Directorate moving.</p></div><div className="admin-welcome-mark">ICD<span>✦</span></div></div>
      <div className="admin-metrics">
        <article><small>ACTIVE AGENTS</small><strong>{activeCount}</strong></article>
        <article><small>PENDING APPLICATIONS</small><strong>{pendingAgents.length}</strong></article>
        <article><small>CASE FILES</small><strong>{caseCount}</strong></article>
        <article><small>VERDICT RECORDS</small><strong>{verdictCount}</strong></article>
        <article><small>STORE ORDERS</small><strong>{orderCount}</strong></article>
      </div>
      <section className="admin-panel" id="applications"><div className="admin-panel-head"><div><span className="auth-eyebrow">PERSONNEL / INTAKE</span><h2>Agent applications</h2></div><span className="admin-count">{pendingAgents.length} AWAITING REVIEW</span></div>
        <AdminAgentReview initialAgents={pendingAgents.map(a => ({...a, createdAt:a.createdAt.toISOString()}))}/>
      </section>
      <section className="admin-panel" id="store"><div className="admin-panel-head"><div><span className="auth-eyebrow">COMMERCE / STORE CONTROL</span><h2>Case store &amp; orders</h2></div><span className="admin-count">PUBLIC STOREFRONT</span></div>
        <AdminStoreManager initialProducts={products.map(p=>({...p,price:Number(p.price)}))} initialOrders={recentOrders.map(o=>({...o,total:Number(o.total)}))}/>
      </section>
      <section className="admin-panel" id="agents"><div className="admin-panel-head"><div><span className="auth-eyebrow">PERSONNEL / DIRECTORY</span><h2>Recently activated</h2></div></div>
        {recentAgents.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>AGENT ID</th><th>CODENAME</th><th>ROLE</th><th>JOINED</th></tr></thead><tbody>{recentAgents.map(a=><tr key={a.id}><td>{a.agentCode}</td><td>{a.codename}</td><td>{a.role}</td><td>{a.createdAt.toLocaleDateString("en-GB")}</td></tr>)}</tbody></table></div> : <p className="admin-empty">No active personnel records yet.</p>}
      </section>
      <p className="admin-footnote">ACCESS EVENTS ARE RECORDED · HANDLE PERSONNEL DATA CONFIDENTIALLY</p>
    </section>
  </main>;
}
