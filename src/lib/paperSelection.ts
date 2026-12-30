import { normalizeSubjectName, type ExamPattern } from '@/config/examPatterns';
import { orderForNta, PaperShortage } from './ntaLayout';

export const examNames: Record<string,string[]> = {
  'JEE Mains': ['JEE Main', 'JEE Mains', 'JEE_MAINS', 'JEE_MAIN'],
  'JEE Advanced': ['JEE Advanced', 'JEE_ADVANCED'],
  NEET: ['NEET', 'NEET UG'],
  'MHT-CET': ['MHT-CET', 'MH-CET', 'MH_CET', 'MHT_CET'],
};

export interface Entry {
  id: string; exam: string | null; subject: string | null; question_type: string | null;
  is_pyq: boolean | null; pyq_year: number | null; year: number | null;
  pyq_session: string | null; pyq_exam: string | null; content_hash: string | null;
}
export interface PaperSet { hash?: string; year: number; session: string; ids: string[] }

function matches(q: Entry, pattern: ExamPattern) {
  const aliases = examNames[pattern.name] || [];
  const tag = q.is_pyq ? q.pyq_exam?.trim() : null;
  return !!q.id && pattern.subjects.includes(normalizeSubjectName(q.subject) || '') &&
    (aliases.includes(q.exam || '') || (q.exam === 'JEE' && !!tag && aliases.includes(tag))) &&
    (!tag || aliases.includes(tag));
}

// Keep actual sessions separate. The bank has no original question ordinal,
// so use a stable practice order and never advertise a reconstructed paper.
export function archive(rows: Entry[], pattern: ExamPattern, limit: number): PaperSet[] {
  const groups = new Map<string, Entry[]>();
  for (const q of rows) {
    const year = q.pyq_year ?? q.year;
    if (!matches(q, pattern) || !q.is_pyq || !year || (q.year && q.year !== year)) continue;
    const key = JSON.stringify([year, q.pyq_session?.trim() || 'Session unspecified']);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(q);
  }
  const sets: PaperSet[] = [];
  for (const [key, group] of groups) {
    const [year, session] = JSON.parse(key);
    const seen = new Set<string>();
    const unique = group.sort((a,b) => a.id.localeCompare(b.id)).filter(q => {
      const identity = q.content_hash || q.id;
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    });
    sets.push({year, session, ids: orderForNta(unique, pattern.subjects).map(q => q.id)});
  }
  sets.sort((a,b) => b.year-a.year || a.session.localeCompare(b.session,'en',{numeric:true}));
  const years = [...new Set(sets.map(s => s.year))].slice(0,limit);
  return sets.filter(s => years.includes(s.year));
}

export function freshPool(rows: Entry[], pattern: ExamPattern, excluded: Set<string>) {
  const blocked = new Set(rows.filter(q => excluded.has(q.id)).map(q => q.content_hash || q.id));
  return rows.filter(q => {
    if (!matches(q,pattern) || q.is_pyq !== false || q.year != null || q.pyq_year != null ||
        q.pyq_session || excluded.has(q.id)) return false;
    const identity = q.content_hash || q.id;
    if (blocked.has(identity)) return false;
    blocked.add(identity);
    return true;
  });
}

export function priorIds(attempts: {question_id: string}[], sessions: {question_ids: unknown}[]) {
  const ids = new Set(attempts.map(a => a.question_id));
  for (const row of sessions) {
    if (row.question_ids == null) continue;
    if (!Array.isArray(row.question_ids)) throw new PaperShortage('Could not verify mock history. Please retry.');
    for (const id of row.question_ids) if (typeof id === 'string') ids.add(id);
  }
  return ids;
}
