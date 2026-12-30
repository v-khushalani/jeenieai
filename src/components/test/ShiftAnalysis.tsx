import { TaggedMistakes } from './ShiftSolution';
import { analysis, score, subjects } from '@/lib/shiftExam';
import { findPaper, type Run } from '@/lib/shiftStore';
export const formatTime = (ms: number) =>
  [3600, 60, 1]
    .map((n) =>
      String(
        Math.floor(Math.ceil(Math.max(ms, 0) / 1000) / n) %
          (n === 3600 ? 24 : 60),
      ).padStart(2, '0'),
    )
    .join(':');
export function ShiftAnalysis({
  run,
  previous,
  pick,
  revise,
}: {
  run: Run;
  previous?: Run;
  pick: (i: number) => void;
  revise: (ids: number[]) => void;
}) {
  const paper = findPaper(run),
    stats = analysis(run, paper.key, run.times);
  const correct = stats.reduce((s, x) => s + x.correct, 0),
    wrong = stats.flatMap((s) => s.wrong),
    skipped = stats.flatMap((s) => s.skipped);
  const total = score(run, paper.key).total;
  const order = [...stats].sort((a, b) => a.marks - b.marks);
  const slow = run.times
    .map((ms, i) => ({ i, ms }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 5)
    .filter((x) => x.ms > 0);
  const days = order.map(
    (s) =>
      s.subject +
      ' · ' +
      (s.wrong.length
        ? 'Redo ' + s.wrong.length + ' incorrect questions'
        : s.skipped.length
          ? 'Attempt ' + Math.min(5, s.skipped.length) + ' skipped questions'
          : 'Practise a timed mixed set'),
  );
  const missed = [...wrong, ...skipped];
  return (
    <div className="space-y-4 p-4 overflow-y-auto">
      <h2 className="text-lg font-bold">Your result · {total}/300</h2>
      {previous && (
        <p>
          Previous attempt {score(previous, paper.key).total}/300 · Change{' '}
          {total - score(previous, paper.key).total} marks
        </p>
      )}
      <p>
        {correct} correct · {wrong.length} wrong · {skipped.length} skipped ·{' '}
        {paper.key.filter((v) => v === 'D').length} dropped · {wrong.length}{' '}
        marks lost to penalties
      </p>
      <div className="grid sm:grid-cols-3 gap-2">
        {stats.map((s) => (
          <div className="border rounded-xl p-3" key={s.subject}>
            <b>
              {s.subject} {s.marks}/100
            </b>
            <p>
              {s.accuracy === null ? 'No attempts' : s.accuracy + '% accuracy'}{' '}
              · {formatTime(s.time)}
            </p>
            <p>
              {s.correct} correct · {s.wrong.length} wrong · {s.skipped.length}{' '}
              skipped
            </p>
          </div>
        ))}
      </div>
      <p className="text-xs">
        Time counts active question views. Older attempts may have no timing
        data. Dropped questions earn four marks and are excluded from accuracy.
      </p>
      {!!wrong.length && (
        <button
          className="bg-primary text-primary-foreground px-3 py-2 rounded-lg"
          onClick={() => revise(wrong)}
        >
          Retry {wrong.length} {wrong.length === 1 ? 'mistake' : 'mistakes'}
        </button>
      )}
      {!!missed.length && (
        <TaggedMistakes run={run} missed={missed} pick={pick} />
      )}
      {!!missed.length && (
        <div>
          <b>Review wrong and skipped questions</b>
          <div className="flex gap-2 flex-wrap mt-2">
            {missed.map((i) => (
              <button
                className="border rounded p-2"
                key={i}
                onClick={() => pick(i)}
              >
                Q{i + 1} {wrong.includes(i) ? '−1' : '—'}
              </button>
            ))}
          </div>
        </div>
      )}
      {!!slow.length && (
        <div>
          Most time spent{' '}
          {slow.map(({ i, ms }) => (
            <button key={i} onClick={() => pick(i)} className="underline p-2">
              Q{i + 1} · {formatTime(ms)}
            </button>
          ))}
        </div>
      )}
      <h3 className="font-bold">Your next seven days</h3>
      {[
        ...days,
        'Review the longest questions and write down a faster method.',
        'Repeat ' + order[0].subject + ' under a 45-minute limit.',
        'Try a fresh ' + subjects.length + '-subject shift.',
        'Compare accuracy and penalties with this attempt.',
      ].map((x, i) => (
        <p key={i}>
          Day {i + 1} · {x}
        </p>
      ))}
    </div>
  );
}
