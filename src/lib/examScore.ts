import { getSubjectMarking } from '@/config/examPatterns';

export interface ScoredResponse {
  questionId: string;
  selectedOption: string;
  subject?: string | null;
  isCorrect: boolean;
  timeSpent: number;
}
const percent = (n: number, d: number) => d ? Math.round(n * 1000 / d) / 10 : 0;

export function examScore(rows: ScoredResponse[], exam = '') {
  let attempted = 0, correct = 0, positive = 0, penalty = 0, maximum = 0;
  const seen = new Set<string>();
  for (const row of rows) {
    if (!row.questionId || seen.has(row.questionId)) throw Error('Invalid paper question IDs');
    seen.add(row.questionId);
    const scheme = getSubjectMarking(exam, row.subject);
    maximum += scheme.correctMarks;
    if (!row.selectedOption) continue;
    attempted++;
    if (row.isCorrect) {
      correct++;
      positive += scheme.correctMarks;
    } else penalty += scheme.incorrectMarks;
  }
  const earned = positive + penalty;
  return { exam, attempted, correct, positive, penalty, earned, maximum,
    score: percent(earned, maximum), accuracy: percent(correct, attempted),
    attemptRate: percent(attempted, rows.length) };
}
export type ScoreSummary = ReturnType<typeof examScore>;
export interface PaperSnapshot {
  exam: string;
  rows: ScoredResponse[];
  task?: string;
}
export function snapshot(rows: ScoredResponse[], exam = '', task?: string): PaperSnapshot {
  return { exam, task, rows: rows.map(({ questionId, selectedOption, isCorrect, subject, timeSpent }) =>
    ({ questionId, selectedOption, isCorrect, subject, timeSpent })) };
}

export function sessionFields(paper: PaperSnapshot) {
  const summary = examScore(paper.rows, paper.exam);
  return {
    score_summary: summary,
    question_ids: paper.rows.map(r => r.questionId),
    answers: Object.fromEntries(paper.rows.map(r => [r.questionId, {
      selectedOption: r.selectedOption, isCorrect: r.isCorrect, timeSpent: r.timeSpent,
      subject: r.subject ?? null, task: paper.task ?? null,
    }])),
    score: summary.score, accuracy: summary.accuracy,
    attempted_questions: summary.attempted, correct_answers: summary.correct,
  };
}
