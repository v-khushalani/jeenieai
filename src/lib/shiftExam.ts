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
