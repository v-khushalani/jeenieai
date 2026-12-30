import { it, expect } from 'vitest';
import { begin, navigate, score, mark, numerical, duration } from './shiftExam';
import shifts from './jeeShifts.json';
it('has complete, uniquely identified shift keys', () => {
  expect(new Set(shifts.map((s) => s.hash)).size).toBe(shifts.length);
  expect(new Set(shifts.map((s) => s.label)).size).toBe(shifts.length);
  for (const s of shifts) {
    expect(s.key).toHaveLength(75);
    s.key.forEach((v, i) =>
      expect(v).toMatch(
        numerical(i)
          ? /^(NN|D|-?\d+(\.\d+)?(\|-?\d+)*)$/
          : /^(D|[1-4](\|[1-4])*)$/,
      ),
    );
  }
});
it('evaluates saved and marked responses and blocks late edits', () => {
  const a = navigate(begin(0), 1, 500, { answer: '3', marked: true });
  expect(a.responses[0].marked).toBe(true);
  const b = navigate(a, 2, duration, { answer: '4', marked: false });
  expect(b.done).toBe(true);
  expect(b.responses[1].answer).toBe('');
  expect(score(b, ['3', '4']).total).toBe(4);
});
it('handles alternative answers, dropped questions and numerical exceptions', () => {
  expect(mark('', 'D')).toBe(4);
  expect(mark('', '1|2|3|4')).toBe(0);
  expect(mark('3', '1|3')).toBe(4);
  expect(mark('2', '1|3')).toBe(-1);
  expect(mark('-38', '38|-38')).toBe(4);
  expect(mark('0', 'NN')).toBe(4);
  expect(mark('0.2', 'NN')).toBe(-1);
});
