export function practiceAccuracy(correct: number, total: number): number | null {
  return total > 0 ? Math.round((correct / total) * 100) : null;
}

export interface PracticeSummary {
  total: number;
  correct: number;
  today_total: number;
  today_correct: number;
  week_total: number;
  week_correct: number;
  previous_total: number;
  previous_correct: number;
}

export function summarizePractice(s: PracticeSummary) {
  const weeklyAccuracy = practiceAccuracy(s.week_correct, s.week_total);
  const previousAccuracy = practiceAccuracy(s.previous_correct, s.previous_total);
  return {
    accuracy: practiceAccuracy(s.correct, s.total),
    todayAccuracy: practiceAccuracy(s.today_correct, s.today_total),
    weeklyAccuracy,
    accuracyChange: weeklyAccuracy !== null && previousAccuracy !== null
      ? weeklyAccuracy - previousAccuracy : null,
  };
}