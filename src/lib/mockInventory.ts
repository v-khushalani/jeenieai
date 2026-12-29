import { supabase } from '@/integrations/supabase/client';
import type { ExamPattern } from '@/config/examPatterns';
import { assembleMock, PaperShortage } from './ntaLayout';
import { archive, examNames, freshPool, priorIds, type Entry, type PaperSet } from './paperSelection';
import { fetchAllPaginated } from '@/utils/supabasePagination';

async function inventory(pattern: ExamPattern, pyq: boolean) {
  const pool: Entry[] = [];
  const exams = [...(examNames[pattern.name] || [])];
  if (pyq && pattern.name.startsWith('JEE')) exams.push('JEE');
  let after = '';
  for (;;) {
    let query = supabase.from('questions')
      .select('id,subject,question_type,exam,is_pyq,pyq_exam,pyq_year,year,pyq_session,content_hash')
      .eq('is_active',true).eq('is_pyq',pyq).in('exam',exams).order('id').limit(1000);
    if (after) query = query.gt('id', after);
    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) return pool;
    pool.push(...data);
    const last = data[data.length-1].id;
    if (!last || last === after) throw new Error('Inventory pagination failed');
    after = last;
  }
}

export async function pastPapers(pattern: ExamPattern, limit: number) {
  return archive(await inventory(pattern,true), pattern, limit);
}

export async function mockHistory(uid: string) {
  const [attempts, sessions] = await Promise.all([
    fetchAllPaginated<{question_id:string}>(() => supabase.from('learning_events')
      .select('question_id').eq('user_id',uid).order('id')),
    fetchAllPaginated<{question_ids:unknown}>(() => supabase.from('test_sessions')
      .select('question_ids').eq('user_id',uid).order('id')),
  ]);
  return priorIds(attempts,sessions);
}

export async function mockIds(pattern: ExamPattern, excluded: Set<string>) {
  const pool = freshPool(await inventory(pattern,false), pattern, excluded);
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

export async function pastPaper(pattern: ExamPattern, set: PaperSet) {
  if (!set.ids.length) throw new PaperShortage('No questions in this session.');
  const rows = await loadPaper(set.ids);
  if (rows.some(q => !q.is_pyq || (q.pyq_year ?? q.year) !== set.year ||
    ![...examNames[pattern.name], ...(pattern.name.startsWith('JEE') ? ['JEE'] : [])].includes(q.exam || ''))) {
    throw new PaperShortage('The archive changed. Select the session again.');
  }
  return rows;
}

export async function fullPaper(pattern: ExamPattern, excluded: Set<string>) {
  const ids = await mockIds(pattern, excluded);
  const rows = await loadPaper(ids);
  if (rows.some(q => q.is_pyq !== false || q.pyq_year != null || q.year != null ||
      excluded.has(q.id) || !examNames[pattern.name].includes(q.exam || ''))) {
    throw new PaperShortage('The question bank changed. Please retry.');
  }
  return assembleMock(rows, pattern);
}
