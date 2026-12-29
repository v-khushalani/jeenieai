import { describe, it, expect, vi } from 'vitest';
import { evaluateTest, validationClient } from '../testEvaluation';

const qs = [{ id: 'a' }, { id: 'b' }, { id: 'skip' }];
const responses = {
  a: { selectedOption: 'A,C', timeSpent: 23, isMarkedForReview: true },
  b: { selectedOption: 'NUM:0', timeSpent: 14, isMarkedForReview: false },
};
const data = [
  { id: 'a', key: { is_correct: false, correct_options: ['B'] } },
  { id: 'b', key: { is_correct: true, numerical_answer: 0 } },
];
const ok = { data, error: null };
const pause = async () => {};
describe('submission grading', () => {
  it('preserves zero, multiple selections and blanks in one batch', async () => {
    const send = vi.fn().mockResolvedValue(ok);
    const result = await evaluateTest(qs, responses, send, pause);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0].map(a => [a.p_selected_options,a.p_numerical_answer])).toEqual([[['A','C'],null],[null,0]]);
    expect(result.map(r => [r.selectedOption,r.correctOption,r.isCorrect])).toEqual([['A,C','B',false],['NUM:0','0',true],['','',false]]);
  });
  it('retries transient failures and returns only a verified set', async () => {
    const send = vi.fn().mockRejectedValueOnce(Error('offline')).mockResolvedValueOnce({error:'timeout'}).mockResolvedValue(ok);
    expect(await evaluateTest(qs,responses,send,pause)).toHaveLength(3);
    expect(send).toHaveBeenCalledTimes(3);
  });
  it('never grades incomplete, malformed, reordered or error replies', async () => {
    for (const bad of [null, [], data.slice(1), [...data].reverse(), [data[0],{id:'b',key:{is_correct:false}}],
      [{id:'a',key:{error:'question_not_found',is_correct:false}},data[1]], [{id:'a',key:{is_correct:'false',correct_option:'A'}},data[1]]]) {
      const send = vi.fn().mockResolvedValue({data:bad,error:null});
      await expect(evaluateTest(qs,responses,send,pause)).rejects.toThrow();
      expect(send).toHaveBeenCalledTimes(3);
    }
  });
  it('skips the network when all questions are blank', async () => {
    const send = vi.fn();
    expect(await evaluateTest(qs,{},send)).toHaveLength(3);
    expect(send).not.toHaveBeenCalled();
  });
  it('falls back only for an absent batch function', async () => {
    const single = vi.fn().mockResolvedValueOnce({data:data[0].key}).mockResolvedValueOnce({data:data[1].key});
    const validate = validationClient(async () => ({data:null,error:{code:'PGRST202'}}), single);
    expect(await evaluateTest(qs,responses,validate,pause)).toHaveLength(3);
    expect(single).toHaveBeenCalledTimes(2);
    await expect(evaluateTest(qs,responses,validationClient(async () => ({data:null,error:'offline'}),single),pause)).rejects.toThrow();
    expect(single).toHaveBeenCalledTimes(2);
  });
});
