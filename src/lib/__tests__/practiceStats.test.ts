import { describe, expect, it } from 'vitest';
import { practiceAccuracy, summarizePractice } from '../practiceStats';

describe('practice accuracy', () => {
  it('keeps past mistakes out of weekly accuracy', () => {
    const stats = summarizePractice({ total: 600, correct: 305, today_total: 15, today_correct: 12,
      week_total: 100, week_correct: 80, previous_total: 100, previous_correct: 45 });
    expect(stats.weeklyAccuracy).toBe(80);
    expect(stats.todayAccuracy).toBe(80);
    expect(stats.accuracyChange).toBe(35);
    expect(stats.accuracy).toBe(51);
  });
  it('shows no attempts as unavailable, not a zero score', () => {
    expect(practiceAccuracy(0, 0)).toBeNull();
    expect(practiceAccuracy(0, 10)).toBe(0);
  });
  it('does not invent improvement when the previous week has no attempts', () => {
    expect(summarizePractice({ total: 15, correct: 12, today_total: 0, today_correct: 0,
      week_total: 15, week_correct: 12, previous_total: 0, previous_correct: 0 }).accuracyChange).toBeNull();
  });
});