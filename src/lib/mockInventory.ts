import { catalogFor, paperByHash, paperRows } from './jeePaper';
import { prepareMedia } from './jeeMedia';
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
  if (pattern.name.startsWith('JEE')) return catalogFor(pattern.name,limit);
  if (pattern.name === 'NEET') {
    const { data, error } = await supabase.rpc('neet_pyq_inventory' as never);
    if (!error && Array.isArray(data)) {
      const rows: Entry[] = (data as unknown as [string,string,string,string,string,number,number,string,number][]).map(
        ([id,subject,question_type,exam,pyq_exam,pyq_year,year,pyq_session,identity]) =>
          ({id,subject,question_type,exam,pyq_exam,pyq_year,year,pyq_session,is_pyq:true,content_hash:String(identity)}));
      return archive(rows, pattern, limit);
    }
  }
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
  if (pattern.name.startsWith('JEE')) {
    const p=paperByHash(set.hash);
    if (!p || !catalogFor(pattern.name,100).some(row=>row.hash===set.hash && row.year===set.year && row.session===set.session))
      throw new PaperShortage('Select a complete paper from this examination.');
    const rows=paperRows(p);
    for(let i=0;i<2;i++) {
      try {
        const {data:payload,error}=await supabase.rpc('jee_paper_items' as never,{p_hash:p.hash} as never)
          .abortSignal(AbortSignal.timeout(15000));
        const data:unknown=payload;
        if(error || !Array.isArray(data) || data.length!==rows.length ||
          rows.some((q,j)=>data[j]?.id!==q.id || data[j]?.ordinal!==j+1 ||
            data[j]?.subject!==q.subject || data[j]?.question_type!==q.question_type ||
            data[j]?.stem!=='jee-asset:'+p.hash+'/'+(j+1)+'/stem')) throw Error('Paper changed');
        await prepareMedia(p.hash);
        return rows;
      } catch {
        if(i===1) throw new PaperShortage('Could not verify every question and diagram. Retry to start the paper.');
      }
    }
    throw new PaperShortage('Paper unavailable');
  }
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
