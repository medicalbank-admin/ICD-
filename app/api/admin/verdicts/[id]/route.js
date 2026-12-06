import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }
    const body = await request.json();
    const status = String(body.status || "");
    const reviewNotes = String(body.reviewNotes || "").trim();
    if (!["UNDER_REVIEW", "APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid verdict decision." }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const old = await tx.verdict.findUnique({
        where: { id: params.id },
        include: { caseFile: { select: { xpReward: true, title: true } }, agent: { select: { id: true, totalXp: true, codename: true } } }
      });
      if (!old) throw new Error("VERDICT_NOT_FOUND");

      const shouldAward = status === "APPROVED" && old.awardedXp === 0;
      const xp = shouldAward ? Math.max(0, old.caseFile.xpReward) : 0;
      const updated = await tx.verdict.update({
        where: { id: params.id },
        data: {
          status,
          reviewNotes: reviewNotes || null,
          reviewerId: admin.id,
          reviewedAt: status === "APPROVED" || status === "REJECTED" ? new Date() : null,
          ...(shouldAward ? { awardedXp: xp } : {})
        }
      });
      if (shouldAward && xp > 0) {
        await tx.agent.update({ where: { id: old.agent.id }, data: { totalXp: { increment: xp } } });
      }
      await tx.auditLog.create({
        data: {
          actorId: admin.id, action: "VERDICT_REVIEW", entityType: "Verdict", entityId: updated.id,
          metadata: { from: old.status, to: status, xpAwarded: xp, agentCodename: old.agent.codename, caseTitle: old.caseFile.title }
        }
      });
      const agent = await tx.agent.findUnique({ where: { id: old.agent.id }, select: { totalXp: true } });
      return { verdict: updated, xpAwarded: xp, totalXp: agent.totalXp };
    });
    return NextResponse.json({
      message: result.xpAwarded ? `Verdict approved. ${result.xpAwarded} XP awarded automatically.` : "Verdict review saved.",
      verdict: result.verdict, xpAwarded: result.xpAwarded, totalXp: result.totalXp
    });
  } catch (error) {
    if (error.message === "VERDICT_NOT_FOUND") return NextResponse.json({ error: "Verdict not found." }, { status: 404 });
    console.error("ICD verdict review error:", error);
    return NextResponse.json({ error: "Could not update verdict." }, { status: 500 });
  }
}
