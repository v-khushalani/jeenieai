import shifts from './jeeShifts.json';
export type Shift = (typeof shifts)[number];
export const subjects = ['Mathematics', 'Physics', 'Chemistry'];
export const numerical = (i: number) => i % 25 >= 20;
export const duration = 180 * 60000;
export type ResponseState = { answer: string; marked: boolean };
export type Attempt = {
  end: number;
  index: number;
  done: boolean;
  responses: Record<number, ResponseState>;
};
export function begin(now: number): Attempt {
  return {
    end: now + duration,
    index: 0,
    done: false,
    responses: { 0: { answer: '', marked: false } },
  };
}
export function mark(answer: string, key: string) {
  if (key === 'D') return 4;
  if (!answer) return 0;
  if (key === 'NN')
    return Number.isInteger(Number(answer)) && Number(answer) >= 0 ? 4 : -1;
  return key.split('|').some((v) => Number(v) === Number(answer)) ? 4 : -1;
}
export function score(a: Attempt, keys: string[]) {
  const marks = keys.map((k, i) => mark(a.responses[i]?.answer || '', k));
  return {
    total: marks.reduce<number>((s, v) => s + v, 0),
    marks,
    bySubject: subjects.map((_, j) =>
      marks.slice(j * 25, j * 25 + 25).reduce<number>((s, v) => s + v, 0),
    ),
  };
}
export function navigate(
  a: Attempt,
  index: number,
  now: number,
  save?: ResponseState,
): Attempt {
  if (a.done || now >= a.end) return { ...a, done: true };
  const responses = { ...a.responses };
  if (save) responses[a.index] = save;
  responses[index] ??= { answer: '', marked: false };
  return { ...a, index, responses };
}
export function clearResponse(a: Attempt, now: number) {
  return navigate(a, a.index, now, { answer: '', marked: false });
}
export function analysis(a: Attempt, keys: string[], times: number[]) {
  const result = score(a, keys);
  return subjects.map((subject, j) => {
    const ids = Array.from({ length: 25 }, (_, n) => j * 25 + n);
    const attempted = ids.filter(
      (i) => a.responses[i]?.answer && keys[i] !== 'D',
    );
    const wrong = attempted.filter((i) => result.marks[i] < 0);
    const correct = attempted.length - wrong.length;
    return {
      subject,
      marks: result.bySubject[j],
      wrong,
      correct,
      accuracy: attempted.length
        ? Math.round((100 * correct) / attempted.length)
        : null,
      skipped: ids.filter((i) => !a.responses[i]?.answer && keys[i] !== 'D'),
      time: ids.reduce((sum, i) => sum + times[i], 0),
    };
  });
}
