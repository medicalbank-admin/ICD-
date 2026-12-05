import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function POST(request, { params }) {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }

    const id = String(params.id || "");
    const body = await request.json();
    const action = body.action;
    if (!id || !["approve", "suspend"].includes(action)) {
      return NextResponse.json({ error: "Invalid personnel review request." }, { status: 400 });
    }

    const target = await prisma.agent.findUnique({ where: { id }, select: { id: true, status: true, role: true, codename: true } });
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
        action: action === "approve" ? "UPDATE" : "UPDATE",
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
