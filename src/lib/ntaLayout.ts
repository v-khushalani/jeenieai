/**
 * NTA (CBT) paper layout: subject tabs, Section A (MCQ) then Section B
 * (numerical) inside each subject, plus the 5 official palette states.
 */
import { normalizeSubjectName } from '@/config/examPatterns';

export type NtaStatus = 'not-visited' | 'not-answered' | 'answered' | 'marked' | 'answered-marked';

interface QLike { section?: string; subject?: string | null; question_type?: string | null }

export const isNumericalType = (t?: string | null) =>
  t === 'numerical_int' || t === 'numerical_decimal' || t === 'numerical';

/** Stable reorder: subject order from the pattern, MCQs before numericals. */
export function orderForNta<T extends QLike>(questions: T[], subjects: string[]): T[] {
  const rank = (q: T) => {
    const s = normalizeSubjectName(q.subject);
    const i = subjects.findIndex((x) => normalizeSubjectName(x) === s);
    return (i < 0 ? subjects.length : i) * 2 + (isNumericalType(q.question_type) ? 1 : 0);
  };
  return questions.map((q, i) => ({ q, i, r: rank(q) }))
    .sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.q);
}

export interface NtaSection { label: string; indices: number[] }
export interface NtaSubject { subject: string; sections: NtaSection[] }

/** Group (already ordered) questions by subject → section, keeping global indices. */
export function buildNtaLayout<T extends QLike>(questions: T[]): NtaSubject[] {
  const out: NtaSubject[] = [];
  questions.forEach((q, idx) => {
    const subject = normalizeSubjectName(q.subject) || 'General';
    let s = out.find((x) => x.subject === subject);
    if (!s) { s = { subject, sections: [] }; out.push(s); }
    const label = q.section || (isNumericalType(q.question_type) ? 'Section B' : 'Section A');
    let sec = s.sections.find((x) => x.label === label);
    if (!sec) { sec = { label, indices: [] }; s.sections.push(sec); }
    sec.indices.push(idx);
  });
  return out;
}

export function ntaStatus(a?: { selectedOption?: string; isMarkedForReview?: boolean }): NtaStatus {
  if (!a) return 'not-visited';
  if (a.isMarkedForReview) return a.selectedOption ? 'answered-marked' : 'marked';
  return a.selectedOption ? 'answered' : 'not-answered';
}

export interface Candidate extends QLike { id: string }
export const strictMock = (name: string) => name === 'NEET' || name === 'JEE Mains';

export function assembleMock<T extends Candidate>(pool: T[], pattern: import('@/config/examPatterns').ExamPattern) {
  const seen = new Set<string>();
  const buckets = new Map<string, T[]>();
  const missing: string[] = [];
  for (const q of pool) {
    const subject = normalizeSubjectName(q.subject);
    if (!subject || !q.id || seen.has(q.id)) continue;
    const type = q.question_type?.trim().toLowerCase();
    // Legacy single-choice rows can have a null type.
    const section = isNumericalType(type) ? 'numerical'
      : !type || ['single_correct', 'mcq', 'single_choice'].includes(type) ? 'MCQ' : null;
    if (!section) continue;
    seen.add(q.id);
    const key = subject + ' ' + section;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(q);
  }
  const questions: T[] = [];
  for (const subject of pattern.subjects) {
    const total = pattern.subjectConfig[subject].questionsPerSubject;
    const numeric = pattern.name === 'JEE Mains' ? 5 : 0;
    for (const [kind, count] of [['MCQ', total - numeric], ['numerical', numeric]] as const) {
      const key = subject + ' ' + kind;
      const chosen = (buckets.get(key) || []).slice(0, count);
      if (chosen.length < count) missing.push(key + ' ' + chosen.length + '/' + count);
      questions.push(...chosen);
    }
  }
  if (missing.length || questions.length !== pattern.totalQuestions) {
    throw new PaperShortage('Full paper unavailable. ' + missing.join(', ') + '. Try a chapter test instead.');
  }
  return questions;
}

export class PaperShortage extends Error {}
