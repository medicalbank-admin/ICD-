import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
import { getAgentRank } from "@/lib/agent-ranks";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }
    const body = await request.json();
    const amount = Number(body.amount);
    const reason = String(body.reason || "").trim().slice(0, 300);
    if (!Number.isSafeInteger(amount) || amount === 0 || Math.abs(amount) > 5000 || reason.length < 5) {
      return NextResponse.json({ error: "Enter an XP adjustment from 1 to 5,000 (positive or negative) and a reason of at least 5 characters." }, { status: 400 });
    }
    const result = await prisma.$transaction(async (tx) => {
      const target = await tx.agent.findUnique({ where: { id: params.id }, select: { id: true, codename: true, totalXp: true, status: true } });
      if (!target) throw new Error("AGENT_NOT_FOUND");
      const nextXp = Math.max(0, target.totalXp + amount);
      if (nextXp === target.totalXp) throw new Error("XP_UNCHANGED");
      const updated = await tx.agent.update({ where: { id: target.id }, data: { totalXp: nextXp } });
      await tx.auditLog.create({ data: {
        actorId: admin.id, action: "UPDATE", entityType: "Agent", entityId: target.id,
        metadata: { operation: "XP_ADJUSTMENT", codename: target.codename, amount: nextXp - target.totalXp, previousXp: target.totalXp, totalXp: nextXp, reason }
      }});
      return updated;
    });
    const rank = getAgentRank(result.totalXp);
    return NextResponse.json({ message: "XP updated. Rank progression recalculated automatically.", totalXp: result.totalXp, rank });
  } catch (error) {
    if (error.message === "AGENT_NOT_FOUND") return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    if (error.message === "XP_UNCHANGED") return NextResponse.json({ error: "XP cannot be reduced below zero." }, { status: 400 });
    console.error("ICD XP adjustment error:", error);
    return NextResponse.json({ error: "Could not adjust agent XP." }, { status: 500 });
  }
}
