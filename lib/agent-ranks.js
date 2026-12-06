export const AGENT_RANKS = [
  { name: "Trainee Agent", minXp: 0, badge: "TRAINEE", color: "bronze" },
  { name: "Junior Investigator", minXp: 250, badge: "JUNIOR", color: "silver" },
  { name: "Field Investigator", minXp: 750, badge: "FIELD", color: "gold" },
  { name: "Senior Investigator", minXp: 1500, badge: "SENIOR", color: "platinum" },
  { name: "Elite Investigator", minXp: 3000, badge: "ELITE", color: "elite" },
  { name: "Master Investigator", minXp: 6000, badge: "MASTER", color: "master" }
];

export function getAgentRank(totalXp = 0) {
  const xp = Math.max(0, Number(totalXp) || 0);
  const index = AGENT_RANKS.reduce((best, rank, i) => xp >= rank.minXp ? i : best, 0);
  const current = AGENT_RANKS[index];
  const next = AGENT_RANKS[index + 1] || null;
  return {
    ...current,
    next,
    progress: next ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)) : 100,
    xpToNext: next ? Math.max(0, next.minXp - xp) : 0
  };
}
