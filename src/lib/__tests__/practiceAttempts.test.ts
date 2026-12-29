import { beforeEach, expect, it, vi } from 'vitest';
import { savePracticeAttempt } from '../practiceAttempts';
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
const answer = { userId: 'student', questionId: 'question', selectedOption: 'B', selectedOptions: ['B'], correct: true, seconds: 30 };
beforeEach(() => { rpc.mockReset().mockResolvedValue({data:true}); });
it('sends every new retry as an independent event', async () => {
  await savePracticeAttempt(answer);
  await savePracticeAttempt(answer);
  expect(rpc.mock.calls[0][1].p.event).not.toEqual(rpc.mock.calls[1][1].p.event);
  expect(rpc.mock.calls[0][1].p).toMatchObject({ user:'student', question:'question', seconds:30, selected:'B' });
});
it('keeps the same ID for a lost reply and never treats a failed write as success', async () => {
  const id = crypto.randomUUID();
  rpc.mockResolvedValueOnce({error:{code:'42501'}});
  await expect(savePracticeAttempt(answer,id)).rejects.toEqual({code:'42501'});
  expect(await savePracticeAttempt(answer,id)).toBe(true);
  expect(rpc.mock.calls[0][1]).toEqual(rpc.mock.calls[1][1]);
});
it('rejects missing confirmation', async () => {
  rpc.mockResolvedValueOnce({data:null});
  await expect(savePracticeAttempt(answer)).rejects.toThrow();
});
it('persists zero, scope, track and the resulting ladder together', async () => {
  await savePracticeAttempt({...answer,numeric:0,selectedOption:'0',selectedOptions:[],track:'neet',scope:'t:x',ladder:{tier:2,window:[true]}});
  expect(rpc.mock.calls[0][1].p).toMatchObject({ numeric:0,track:'neet',scope:'t:x',ladder:{tier:2,window:[true]} });
});
