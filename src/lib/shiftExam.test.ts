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
import { analysis, clearResponse } from './shiftExam';
import { getDaysUntilDate, getExamDateForGrade } from '@/utils/examTimeline';
it('clears the saved numerical and its review flag immediately', () => {
  let a = navigate(begin(0), 20, 100);
  a = navigate(a, 20, 200, { answer: '9', marked: true });
  a = navigate(clearResponse(a, 300), 25, 400);
  expect(a.responses[20]).toEqual({ answer: '', marked: false });
  expect(score(a, Array(75).fill('65')).total).toBe(0);
});
it('does not accept clearing after expiration', () => {
  const a = navigate(begin(0), 0, 5, { answer: '3', marked: true });
  expect(clearResponse(a, duration).responses[0].answer).toBe('3');
});
it('keeps dropped questions out of accuracy', () => {
  const a = navigate(begin(0), 1, 50, { answer: '1', marked: true });
  const keys = Array(75).fill('D');
  keys[0] = '2';
  const stats = analysis(a, keys, Array(75).fill(100));
  expect(stats[0]).toMatchObject({
    accuracy: 0,
    time: 2500,
    wrong: [0],
    skipped: [],
  });
  expect(stats[2].accuracy).toBeNull();
});
it('respects the Indian midnight boundary without grade offsets', () => {
  expect(
    getDaysUntilDate('2027-01-01', Date.parse('2026-12-31T18:29:59Z')),
  ).toBe(1);
  expect(getDaysUntilDate('2027-01-01', Date.parse('2026-12-31T18:30Z'))).toBe(
    0,
  );
  expect(getExamDateForGrade('2099-01-01', 11)).toBe('2099-01-01');
  expect(getExamDateForGrade('2001-01-01', 12)).toBeNull();
});
