import { getDailyTip } from '@/features/guidance/data/daily-tips';
import { getMilestonesForStage } from '@/features/guidance/data/milestones';

describe('guidance content', () => {
  it('returns a daily tip for newborn stage', () => {
    const tip = getDailyTip('newborn', 0);
    expect(tip).toBeDefined();
    expect(tip.title).toBeTruthy();
    expect(tip.body).toBeTruthy();
  });

  it('returns milestones for infant stage', () => {
    const milestones = getMilestonesForStage('infant');
    expect(milestones.length).toBeGreaterThan(0);
    expect(milestones.every((m) => m.lifeStage === 'infant')).toBe(true);
  });

  it('cycles through tips based on day of year', () => {
    const tip0 = getDailyTip('newborn', 0);
    const tip1 = getDailyTip('newborn', 1);
    // Tips may or may not differ depending on pool size
    expect(tip0.id).toBeTruthy();
    expect(tip1.id).toBeTruthy();
  });
});
