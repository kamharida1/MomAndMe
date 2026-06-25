import { getChildAge, getLifeStage, getPostpartumWeek } from '@/shared/utils/age';

describe('age utilities', () => {
  describe('getChildAge', () => {
    it('returns days for newborns', () => {
      const recent = new Date();
      recent.setDate(recent.getDate() - 14);
      const result = getChildAge(recent.toISOString().split('T')[0]);
      expect(result.days).toBeGreaterThanOrEqual(13);
      expect(result.label).toContain('days');
    });

    it('returns months for infants', () => {
      const date = new Date();
      date.setMonth(date.getMonth() - 4);
      const result = getChildAge(date.toISOString().split('T')[0]);
      expect(result.months).toBeGreaterThanOrEqual(3);
    });
  });

  describe('getLifeStage', () => {
    it('identifies newborn stage', () => {
      const date = new Date();
      date.setDate(date.getDate() - 10);
      expect(getLifeStage(date.toISOString().split('T')[0])).toBe('newborn');
    });

    it('identifies toddler stage', () => {
      const date = new Date();
      date.setMonth(date.getMonth() - 18);
      expect(getLifeStage(date.toISOString().split('T')[0])).toBe('toddler');
    });
  });

  describe('getPostpartumWeek', () => {
    it('calculates week number from delivery date', () => {
      const date = new Date();
      date.setDate(date.getDate() - 14);
      expect(getPostpartumWeek(date.toISOString().split('T')[0])).toBe(2);
    });
  });
});
