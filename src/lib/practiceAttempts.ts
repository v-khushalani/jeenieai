import { supabase } from '@/integrations/supabase/client';
import type { LadderState, Track } from './difficultyLadder';

interface PracticeSubmission {
  userId: string;
  questionId: string;
  selectedOption: string;
  selectedOptions: string[];
  correct: boolean;
  seconds: number;
  numeric?: number | null;
  track?: Track;
  scope?: string;
  ladder?: LadderState;
  task?: string;
  mode?: 'practice' | 'class_recap';
}

// The RPC appends an immutable observation and updates the legacy projection
// atomically. A lost reply must reuse the same event ID on retry.
export async function savePracticeAttempt(a: PracticeSubmission, event = crypto.randomUUID()) {
  const p = {
    event, user: a.userId, question: a.questionId, selected: a.selectedOption,
    options: a.selectedOptions, correct: a.correct, seconds: a.seconds,
    numeric: a.numeric ?? null, track: a.track, scope: a.scope,
    ladder: a.ladder && { ...a.ladder }, task: a.task, mode: a.mode,
  };
  const { data, error } = await supabase.rpc('record_learning_attempt', { p });
  if (error) throw error;
  if (data !== true) throw Error('Attempt was not confirmed');
  return true;
}
