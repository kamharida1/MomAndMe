const LEVELS = [
  { level: 1, xp: 0, title: 'New Beginning', icon: '🌱' },
  { level: 2, xp: 100, title: 'Gentle Start', icon: '🌸' },
  { level: 3, xp: 250, title: 'Steady Caregiver', icon: '💪' },
  { level: 4, xp: 500, title: 'Nurturing Pro', icon: '🌟' },
  { level: 5, xp: 850, title: 'Wellness Warrior', icon: '🔥' },
  { level: 6, xp: 1300, title: 'Family Champion', icon: '🏆' },
  { level: 7, xp: 1900, title: 'Balance Master', icon: '⚖️' },
  { level: 8, xp: 2600, title: 'Health Hero', icon: '🦸' },
  { level: 9, xp: 3400, title: 'Legacy Builder', icon: '👑' },
  { level: 10, xp: 4300, title: 'Mama Legend', icon: '✨' },
] as const;

export function xpToLevel(totalXp: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  for (const row of LEVELS) {
    if (totalXp >= row.xp) current = row;
  }
  const next = LEVELS.find((l) => l.level === current.level + 1);
  return {
    level: current.level,
    title: current.title,
    icon: current.icon,
    xpForNext: next?.xp ?? current.xp + 100,
    xpInLevel: totalXp - current.xp,
    xpToNextLevel: (next?.xp ?? current.xp + 100) - totalXp,
  };
}

export function levelProgress(totalXp: number): number {
  const info = xpToLevel(totalXp);
  const prevXp = LEVELS.find((l) => l.level === info.level)?.xp ?? 0;
  const span = info.xpForNext - prevXp;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (totalXp - prevXp) / span));
}
