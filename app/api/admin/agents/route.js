import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
import { getAgentRank } from "@/lib/agent-ranks";

export const runtime = "nodejs";

export async function GET() {
  try {
    const admin = await getSessionAgent();
    if (!admin || admin.status !== "ACTIVE" || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
    }
    const records = await prisma.agent.findMany({
      select: { id: true, agentCode: true, codename: true, fullName: true, email: true, country: true, status: true, role: true, totalXp: true, createdAt: true },
      orderBy: [{ totalXp: "desc" }, { createdAt: "desc" }],
      take: 300
    });
    const agents = records.map(agent => ({ ...agent, rank: getAgentRank(agent.totalXp) }));
    return NextResponse.json({ agents });
  } catch (error) {
    console.error("ICD agent directory error:", error);
    return NextResponse.json({ error: "Could not load agents." }, { status: 500 });
  }
}
