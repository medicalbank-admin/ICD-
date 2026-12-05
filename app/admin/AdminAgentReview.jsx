"use client";

import { useState } from "react";

export default function AdminAgentReview({ initialAgents }) {
  const [agents, setAgents] = useState(initialAgents);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function review(id, action) {
    setBusy(id);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/agents/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request could not be completed.");
      setAgents(current => current.filter(agent => agent.id !== id));
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message || "A network error occurred.");
    } finally {
      setBusy("");
    }
  }

  if (!agents.length) return <p className="admin-empty">There are no applications awaiting review.</p>;
  return <div>
    {message && <p className="admin-feedback" role="status">{message}</p>}
    <div className="admin-applications">{agents.map(agent => <article className="admin-application" key={agent.id}>
      <div className="admin-agent-meta"><strong>{agent.fullName}</strong><span>{agent.codename} · {agent.agentCode}</span><span>{agent.email}{agent.country ? ` · ${agent.country}` : ""}</span><small>SUBMITTED {new Date(agent.createdAt).toLocaleDateString("en-GB")}</small></div>
      <div className="admin-actions"><button disabled={!!busy} onClick={() => review(agent.id, "approve")}>{busy === agent.id ? "PLEASE WAIT…" : "APPROVE AGENT"}</button><button className="admin-reject" disabled={!!busy} onClick={() => review(agent.id, "suspend")}>SUSPEND</button></div>
    </article>)}</div>
  </div>;
}
