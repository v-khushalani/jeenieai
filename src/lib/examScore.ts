import { getSubjectMarking } from '@/config/examPatterns';

export interface ScoredResponse {
  questionId: string;
  dropped?:boolean; points?: number; maximum?: number; isMarkedForReview?: boolean;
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
    if(row.points!=null && row.maximum!=null){
      maximum+=row.maximum;
      positive+=Math.max(0,row.points);
      penalty+=Math.min(0,row.points);
      if(row.selectedOption && !row.dropped){attempted++;if(row.isCorrect)correct++}
      continue;
    }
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
    attemptRate: percent(attempted, rows.filter(r=>r.maximum!==0).length) };
}
export type ScoreSummary = ReturnType<typeof examScore>;
export interface PaperSnapshot {
  exam: string;
  rows: ScoredResponse[];
  task?: string;
  paperHash?:string;
}
export function snapshot(rows: ScoredResponse[], exam = '', task?: string): PaperSnapshot {
  return { exam, task, rows: rows.map(({ questionId, selectedOption, isCorrect, subject, timeSpent,points,maximum,dropped,isMarkedForReview }) =>
    ({ questionId, selectedOption, isCorrect, subject, timeSpent,...(points==null?{}:{points,maximum,dropped,isMarkedForReview}) })) };
}

export function sessionFields(paper: PaperSnapshot) {
  const summary = examScore(paper.rows, paper.exam);
  return {
    score_summary: paper.paperHash ? {...summary,paperHash:paper.paperHash} : summary,
    question_ids: paper.rows.map(r => r.questionId),
    answers: Object.fromEntries(paper.rows.map(r => [r.questionId, {
      selectedOption: r.selectedOption, isCorrect: r.isCorrect, timeSpent: r.timeSpent,
      ...(paper.paperHash ? {points:r.points,maximum:r.maximum,isMarkedForReview:r.isMarkedForReview}:{}),
      subject: r.subject ?? null, task: paper.task ?? null,
    }])),
    score: summary.score, accuracy: summary.accuracy,
    attempted_questions: summary.attempted, correct_answers: summary.correct,
  };
}
