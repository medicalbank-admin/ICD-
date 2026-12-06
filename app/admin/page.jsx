import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
import AdminNavigation from "./AdminNavigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const current = await getSessionAgent();
  if (!current) redirect("/login");
  if (current.status !== "ACTIVE") redirect("/pending");
  if (current.role !== "ADMIN") redirect("/portal");

  const [activeAgents, pendingApplications, totalCases, publishedCases, totalVerdicts, pendingVerdicts, totalOrders, pendingOrders, totalProducts, lowStock] = await Promise.all([
    prisma.agent.count({ where: { status: "ACTIVE" } }),
    prisma.agent.count({ where: { status: "PENDING" } }),
    prisma.caseFile.count(),
    prisma.caseFile.count({ where: { status: "PUBLISHED" } }),
    prisma.verdict.count(),
    prisma.verdict.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } })
  ]);

  const metrics = [
    { label: "ACTIVE AGENTS", value: activeAgents, detail: "Approved community members", href: "/admin/agents" },
    { label: "PENDING APPLICATIONS", value: pendingApplications, detail: "Awaiting Directorate review", href: "/admin/applications" },
    { label: "TOTAL CASE FILES", value: totalCases, detail: publishedCases + " currently published", href: "/admin/cases" },
    { label: "VERDICT RECORDS", value: totalVerdicts, detail: pendingVerdicts + " awaiting review", href: "/admin/verdicts" },
    { label: "STORE ORDERS", value: totalOrders, detail: pendingOrders + " pending orders", href: "/admin/orders" },
    { label: "STORE PRODUCTS", value: totalProducts, detail: lowStock + " low-stock products", href: "/admin/products" }
  ];

  return <main className="admin-page">
    <header className="admin-topbar">
      <Link className="auth-brand" href="/"><img src="/icd-logo.png" alt="ICD"/></Link>
      <div className="admin-user"><span>ADMINISTRATOR ACCESS</span><AdminNavigation /></div>
    </header>
    <section className="admin-content admin-overview" id="overview">
      <div className="admin-heading">
        <div className="auth-eyebrow">SECURE OPERATIONS / OVERVIEW</div>
        <h1>Directorate <em>Command.</em></h1>
        <p>A consolidated view of Directorate activity and operational performance.</p>
      </div>
      <div className="admin-welcome">
        <div><span>WELCOME BACK</span><strong>Directorate Administrator</strong><p>Your command centre is ready. Review the latest operational figures below.</p></div>
        <div className="admin-welcome-mark">ICD<span>✦</span></div>
      </div>
      <div className="admin-analytics-head"><div><span className="auth-eyebrow">DIRECTORATE PERFORMANCE</span><h2>Operational analytics</h2></div><span>LIVE DATABASE TOTALS</span></div>
      <div className="admin-metrics admin-analytics-grid">
        {metrics.map((item,index)=><Link href={item.href} className="admin-metric-card" key={item.label}>
          <div className="admin-metric-top"><small>{item.label}</small><span>0{index+1}</span></div>
          <strong>{item.value}</strong><p>{item.detail}</p><span className="admin-metric-link">OPEN SECTION ↗</span>
        </Link>)}
      </div>
      <p className="admin-footnote">ACCESS EVENTS ARE RECORDED · HANDLE PERSONNEL DATA CONFIDENTIALLY</p>
    </section>
  </main>;
}
