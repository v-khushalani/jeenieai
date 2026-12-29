import { supabase } from '@/integrations/supabase/client';
import { loadLadder, saveLadder, type Track, type LadderState } from './difficultyLadder';
import { plannerToday, readEvidence, writeEvidence } from './plannerState';

export async function restoreLadder(uid: string, track: Track, scope: string) {
  const { data, error } = await supabase.from('learning_events').select('ladder')
    .eq('user_id', uid).eq('track', track).eq('scope', scope)
    .order('id', { ascending: false }).limit(1).maybeSingle();
  const state = data?.ladder as unknown as LadderState | null;
  if (!error && state && [1,2,3].includes(state.tier) && Array.isArray(state.window)
    && state.window.length <= 5 && state.window.every(v => typeof v === 'boolean')) {
    saveLadder(uid, track, scope, state);
    return state;
  }
  return loadLadder(uid, track, scope);
}

// Only real attempts travel between devices. Offline check-offs remain local.
export function restoreTasks(uid: string, rows: Array<{ task?: string; question_id: string; attempted_at: string; test_session_id?: string }>) {
  const today = plannerToday();
  const saved = readEvidence(uid);
  const touched = new Set<string>();
  for (const row of rows) {
    if (!row.task || !row.attempted_at || row.task in Object.prototype) continue;
    if (new Date(row.attempted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) !== today) continue;
    const entry = saved[row.task] ??= { questionIds: [] };
    if (row.test_session_id) entry.reviewed = true;
    else if (!entry.questionIds.includes(row.question_id)) entry.questionIds.push(row.question_id);
    touched.add(row.task);
  }
  for (const task of touched) writeEvidence(uid, task, saved[task]);
}
