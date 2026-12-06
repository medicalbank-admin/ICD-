import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

async function requireAdmin() {
  const admin = await getSessionAgent();
  if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") return null;
  return admin;
}

// Existing application review endpoint.
export async function POST(request, { params }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

    const id = String(params.id || "");
    const body = await request.json();
    const action = body.action;
    if (!id || !["approve", "suspend"].includes(action)) {
      return NextResponse.json({ error: "Invalid personnel review request." }, { status: 400 });
    }

    const target = await prisma.agent.findUnique({
      where: { id },
      select: { id: true, status: true, role: true, codename: true }
    });
    if (!target) return NextResponse.json({ error: "Agent record was not found." }, { status: 404 });
    if (target.role === "ADMIN") return NextResponse.json({ error: "Administrator accounts cannot be changed from this review screen." }, { status: 400 });
    if (target.status !== "PENDING" && action === "approve") {
      return NextResponse.json({ error: "Only pending applications can be approved." }, { status: 409 });
    }

    const nextStatus = action === "approve" ? "ACTIVE" : "SUSPENDED";
    await prisma.$transaction([
      prisma.agent.update({ where: { id }, data: { status: nextStatus } }),
      prisma.auditLog.create({ data: {
        actorId: admin.id,
        action: "UPDATE",
        entityType: "Agent",
        entityId: id,
        metadata: { operation: action === "approve" ? "AGENT_APPROVED" : "AGENT_SUSPENDED", codename: target.codename }
      } })
    ]);

    return NextResponse.json({ message: action === "approve" ? "Agent approved and activated." : "Agent account suspended.", status: nextStatus });
  } catch (error) {
    console.error("ICD agent review error:", error);
    return NextResponse.json({ error: "Personnel review is temporarily unavailable." }, { status: 500 });
  }
}

// Agent directory status and role management.
export async function PATCH(request, { params }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

    const body = await request.json();
    const status = String(body.status || "");
    const role = String(body.role || "");
    if (!["PENDING", "ACTIVE", "SUSPENDED"].includes(status) ||
        !["AGENT", "REVIEWER", "EDITOR", "ADMIN"].includes(role)) {
      return NextResponse.json({ error: "Invalid agent update." }, { status: 400 });
    }

    const old = await prisma.agent.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, role: true }
    });
    if (!old) return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    if (old.id === admin.id || old.role === "ADMIN") {
      return NextResponse.json({ error: "Administrator accounts cannot be changed here." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const agent = await tx.agent.update({ where: { id: params.id }, data: { status, role } });
      await tx.auditLog.create({ data: {
        actorId: admin.id,
        action: "ROLE_CHANGE",
        entityType: "Agent",
        entityId: agent.id,
        metadata: { fromStatus: old.status, toStatus: status, fromRole: old.role, toRole: role }
      } });
      return agent;
    });

    return NextResponse.json({
      message: "Agent record updated.",
      agent: { id: updated.id, status: updated.status, role: updated.role }
    });
  } catch (error) {
    console.error("ICD agent update error:", error);
    return NextResponse.json({ error: "Could not update agent." }, { status: 500 });
  }
}
