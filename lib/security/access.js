import { prisma } from "../prisma";

export async function requireActiveAgent(agentId) {
  if (!agentId) throw new Error("UNAUTHENTICATED");
  const agent = await prisma.agent.findUnique({
    where: { id: agentId },
    select: { id: true, status: true, role: true, agentCode: true, codename: true }
  });
  if (!agent || agent.status !== "ACTIVE") throw new Error("AGENT_NOT_ACTIVE");
  return agent;
}

export async function requireCaseAccess(agentId, caseFileId) {
  const agent = await requireActiveAgent(agentId);
  const activation = await prisma.caseActivation.findUnique({
    where: { agentId_caseFileId: { agentId: agent.id, caseFileId } },
    select: { id: true, caseFileId: true, activatedAt: true }
  });
  if (!activation) throw new Error("CASE_ACCESS_DENIED");
  return activation;
}

export async function requireReviewer(agentId) {
  const agent = await requireActiveAgent(agentId);
  if (!["REVIEWER", "EDITOR", "ADMIN"].includes(agent.role)) throw new Error("FORBIDDEN");
  return agent;
}

export async function requireAdmin(agentId) {
  const agent = await requireActiveAgent(agentId);
  if (agent.role !== "ADMIN") throw new Error("FORBIDDEN");
  return agent;
}
