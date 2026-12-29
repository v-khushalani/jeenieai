import { supabase } from '@/integrations/supabase/client';
import type { ExamPattern } from '@/config/examPatterns';
import { assembleMock, type Candidate } from './ntaLayout';

export async function mockIds(pattern: ExamPattern, excluded: Set<string>, year?: number) {
  const exams = pattern.name === 'NEET' ? ['NEET'] : ['JEE Main', 'JEE Mains', 'JEE'];
  const pool: Candidate[] = [];
  let after: string | undefined;
  for (;;) {
    let query = supabase.from('questions_public').select('id,subject,question_type')
      .in('exam', exams).or('is_active.is.null,is_active.eq.true').order('id').limit(1000);
    if (year != null) query = query.eq('year', year);
    if (after) query = query.gt('id', after);
    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) break;
    for (const row of data) {
      if (row.id && !excluded.has(row.id)) pool.push({ ...row, id: row.id });
    }
    const last = data[data.length - 1].id;
    if (!last || last === after) throw new Error('Inventory pagination failed');
    after = last;
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return assembleMock(pool, pattern).map(q => q.id);
}

export async function loadPaper(ids: string[]) {
  const chunks = await Promise.all(Array.from({ length: Math.ceil(ids.length / 40) }, async (_, i) => {
    const { data, error } = await supabase.from('questions_public').select('*')
      .in('id', ids.slice(i * 40, i * 40 + 40)).or('is_active.is.null,is_active.eq.true');
    if (error) throw error;
    return data || [];
  }));
  const byId = new Map(chunks.flat().map(q => [q.id, q] as const));
  return ids.map(id => {
    const row = byId.get(id);
    if (!row || !id) throw new Error('Paper changed while loading. Please retry.');
    return { ...row, id };
  });
}

export async function fullPaper(pattern: ExamPattern, excluded: Set<string>, year?: number) {
  const ids = await mockIds(pattern, excluded, year);
  return assembleMock(await loadPaper(ids), pattern);
}
