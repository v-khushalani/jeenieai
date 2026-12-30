import { ShiftSolution } from './test/ShiftSolution';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import shifts from '@/lib/jeeShifts.json';
import {
  clearResponse,
  mark,
  navigate,
  numerical,
  score,
  subjects,
  type Shift,
} from '@/lib/shiftExam';
import {
  fresh,
  persist,
  findPaper,
  syncStatus,
  type Run,
  type useShiftHistory,
} from '@/lib/shiftStore';
import { NtaPalette, NtaSubjectTabs } from '@/components/test/NtaPalette';
import { buildNtaLayout, ntaStatus } from '@/lib/ntaLayout';
import { ShiftAnalysis, formatTime } from '@/components/test/ShiftAnalysis';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Clock, LayoutGrid, X } from 'lucide-react';

const years = [...new Set(shifts.map((s) => s.year))].sort((a, b) => b - a);
const layout = buildNtaLayout(
  Array.from({ length: 75 }, (_, i) => ({
    subject: subjects[Math.floor(i / 25)],
    question_type: numerical(i) ? 'numerical' : 'mcq',
  })),
);
let cached: { hash: string; data: Promise<string[][]> } | undefined;
function prepare(p: Shift, progress: (n: number) => void) {
  if (cached?.hash === p.hash) return cached.data;
  const data = Promise.all([
    import('@/lib/shiftImages'),
    supabase.storage.from('pyq-originals').download(p.hash + '.pdf'),
  ])
    .then(async ([m, file]) => {
      if (file.error || !file.data) throw Error('Source unavailable');
      return m.shiftImages(
        await file.data.arrayBuffer(),
        p.hash,
        p.year === 2025,
        progress,
      );
    })
    .catch((e) => {
      if (cached?.hash === p.hash) cached = undefined;
      throw e;
    });
  cached = { hash: p.hash, data };
  return data;
}
type Props = {
  userId: string;
  limit: number;
  archive: ReturnType<typeof useShiftHistory>;
  attemptId?: string;
};
export default function ShiftMock({
  userId,
  limit,
  archive,
  attemptId,
}: Props) {
  const route = useNavigate();
  const [year, setYear] = useState(years[0]);
  const [selected, select] = useState<Shift>();
  const [images, setImages] = useState<string[][]>();
  const [error, fail] = useState(false),
    [progress, update] = useState(0),
    [retry, again] = useState(0);
  const run = archive.runs.find((r) => r.id === attemptId);
  const paper = run ? findPaper(run) : selected;
  const ready = archive.ready;
  useEffect(() => {
    if (!paper) return;
    let active = true;
    setImages(undefined);
    update(0);
    fail(false);
    prepare(paper, (n) => {
      if (active) update(n);
    })
      .then((v) => {
        if (active) setImages(v);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [paper, retry]);
  if (!userId) return <p>Sign in to start.</p>;
  const close = () => {
    select(undefined);
    if (attemptId) route('/tests', { replace: true });
  };
  const open = (r: Run) =>
    route('/tests?shift=' + r.id, { replace: !!attemptId });
  function start(p: Shift) {
    const next = fresh(userId, p);
    persist(next);
    open(next);
  }
  if (attemptId && !run)
    return (
      <div className="p-6">
        {ready
          ? 'Attempt unavailable. Check your connection and account.'
          : 'Restoring your attempt…'}
        <Button variant="outline" onClick={close}>
          Back to tests
        </Button>
      </div>
    );
  if (paper) {
    const matching = archive.runs.filter((r) => r.paper === paper.hash);
    const prev = matching.find(
      (r) => r.done && r.started < (run?.started ?? Infinity),
    );
    if (run && images && ready)
      return createPortal(
        <Exam
          key={run.id}
          run={run}
          previous={prev}
          paper={paper}
          images={images}
          close={close}
          restart={() => route('/tests?paper='+paper.hash,{replace:true})}
        />,
        document.body,
      );
    return (
      <Card className="p-5 space-y-3 text-sm">
        <h2 className="font-bold text-lg">{paper.label}</h2>
        {!run && (
          <>
            <p>English · 180 minutes · 75 questions · 300 marks</p>
            <p>
              Each subject has 20 single-choice and 5 numerical questions.
              Correct +4, incorrect −1, unanswered 0. Dropped questions receive
              +4.
            </p>
            <p>
              Save &amp; Next and Mark for Review &amp; Next record your answer.
              Clear Response removes it immediately. The timer continues if you
              leave.
            </p>
            <p>
              Self-practice using the NTA final key. Results appear in Test
              History and do not affect rankings.
            </p>
            {paper.label.includes('Jan') && (
              <p>Paper from a third-party archive.</p>
            )}
          </>
        )}
        {error ? (
          <div role="alert">
            Unable to load the complete shift.{' '}
            <Button onClick={() => again(retry + 1)}>Retry</Button>
          </div>
        ) : !images || !ready ? (
          <div role="status">
            {!progress
              ? 'Loading paper…'
              : 'Preparing diagrams · ' + progress + '%'}
            <progress
              className="block w-full"
              value={progress || undefined}
              max={100}
            />
          </div>
        ) : null}
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={close}>
            Back
          </Button>
          {images && ready && !run && (
            <Button onClick={() => start(paper)}>Start mock</Button>
          )}
        </div>
      </Card>
    );
  }
  const list = shifts
    .filter((s) => s.year === year)
    .sort(
      (a, b) =>
        Number(a.label.includes('Apr')) - Number(b.label.includes('Apr')) ||
        a.label.localeCompare(b.label, 'en', { numeric: true }),
    );
  return (
    <div className="space-y-3">
      <label>
        2. Year{' '}
        <select
          className="rounded-lg border p-2 bg-card"
          value={year}
          onChange={(e) => setYear(+e.target.value)}
        >
          {years.slice(0, limit).map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </label>
      <p className="text-sm">
        {list.length} shifts · English · 75 questions · 180 minutes · 300 marks
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {list.map((s) => {
          const last = archive.runs.find((r) => r.paper === s.hash);
          return (
            <button
              className="rounded-xl border p-4 text-left bg-card hover:border-primary"
              key={s.hash}
              onClick={() => (last ? open(last) : select(s))}
            >
              <b>{s.label}</b>
              <span className="block mt-1 text-sm">
                {last
                  ? last.done
                    ? score(last, s.key).total + '/300 · Review or reattempt'
                    : 'Resume Q' + (last.index + 1)
                  : 'View instructions'}{' '}
                →
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Exam({
  run,
  previous,
  paper,
  images,
  close,
  restart,
}: {
  run: Run;
  previous?: Run;
  paper: Shift;
  images: string[][];
  close: () => void;
  restart: () => void;
}) {
  const [cursor, move] = useState(run.index),
    [draft, edit] = useState(run.responses[run.index]?.answer || '');
  const [now, tick] = useState(Date.now),
    [panel, show] = useState(false),
    [confirm, ask] = useState(false),
    [large, zoom] = useState(false);
  const [summary, report] = useState(run.done),
    [practice, retry] = useState<number[]>([]),
    [checked, check] = useState(false);
  const last = useRef(Date.now());
  const elapsed = useRef(0);
  useEffect(() => {
    const visibility = () => {
      const now = Math.min(Date.now(), run.end);
      if (document.hidden) {
        elapsed.current += Math.max(0, now - last.current);
        last.current = Infinity;
      } else last.current = now;
    };
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, [run.end]);
  useEffect(() => {
    if (run.done) {
      report(true);
      ask(false);
      show(false);
    }
  }, [run.done]);

  const i = run.done ? cursor : run.index;
  const subject = subjects[Math.floor(i / 25)];
  const result = score(run, paper.key);
  const saved = run.responses[i]?.answer || '';
  const revising = practice.length > 0;
  const review = run.done && !revising;
  const valid = !draft || /^-?\d+(\.\d+)?$/.test(draft);
  const value = review ? saved : draft;
  const status = syncStatus(run);
  const blocked = status.startsWith('Another');
  const answered = Object.values(run.responses).filter((r) => r.answer).length;
  function change(
    action: 'save' | 'mark' | 'clear' | 'jump' | 'finish',
    next = i,
  ) {
    if (run.done || blocked) return;
    const t = Date.now(),
      times = [...run.times];
    times[i] +=
      elapsed.current + Math.max(0, Math.min(t, run.end) - last.current);
    elapsed.current = 0;
    last.current = t;
    const state =
      action === 'clear'
        ? clearResponse(run, t)
        : navigate(
            run,
            next,
            t,
            action === 'save' || action === 'mark'
              ? { answer: draft, marked: action === 'mark' }
              : undefined,
          );
    const done = action === 'finish' || state.done;
    const updated = {
      ...run,
      ...state,
      times,
      done,
      revision: crypto.randomUUID(),
      finished: done ? Math.min(t, run.end) : undefined,
    };
    persist(updated);
    move(updated.index);
    edit(updated.responses[updated.index]?.answer || '');
    show(false);
    if (done) {
      ask(false);
      report(true);
    }
  }
  const finish = useRef(() => change('finish'));
  finish.current = () => change('finish');
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  useEffect(() => {
    if (run.done) return;
    const update = () => {
      const t = Date.now();
      tick(t);
      if (t >= run.end) finish.current();
    };
    const timer = setInterval(update, 500);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [run.done, run.end]);
  function pick(n: number) {
    if (run.done) {
      move(n);
      report(false);
      show(false);
      return;
    }
    if (
      draft !== saved &&
      !window.confirm('Discard your unsaved edit and switch questions?')
    )
      return;
    change('jump', n);
  }
  function statusOf(n: number) {
    const r = run.responses[n];
    return ntaStatus(
      r ? { selectedOption: r.answer, isMarkedForReview: r.marked } : undefined,
    );
  }
  function revise(ids: number[]) {
    retry(ids);
    report(!ids.length);
    check(false);
    edit('');
    if (ids.length) move(ids[0]);
  }
  const key = paper.key[i];
  const next = Math.min(74, i + 1);
  const tabs = { layout, activeSubject: subject, onPick: pick };
  const write = (s: string) => {
    if (/^-?\d{0,9}(\.\d{0,6})?$/.test(s)) edit(s);
  };
  return (
    <div
      className="fixed inset-0 z-[9999] bg-secondary text-foreground flex flex-col text-sm"
      role="dialog"
      aria-label="JEE Main mock"
    >
      <header className="bg-card shadow-sm border-b p-2 sm:p-3 flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (
              run.done ||
              window.confirm(
                'Leave this mock? Time continues. Only saved responses are kept.',
              )
            ) {
              if (!run.done) change('jump');
              close();
            }
          }}
        >
          <X size={15} />
          {run.done ? 'Close' : 'Exit'}
        </Button>
        <b className="hidden sm:block font-bold text-xl">JEEnie</b>
        <div className="hidden md:block font-semibold">{paper.label}</div>
        <strong className="flex items-center gap-1 tabular-nums text-base">
          <Clock size={17} />
          {run.done ? result.total + ' / 300' : formatTime(run.end - now)}
        </strong>
        {run.done && (
          <Button
            size="sm"
            onClick={() => {
              if (
                window.confirm(
                  'Start another attempt? Your previous result will stay in history.',
                )
              )
                restart();
            }}
          >
            Reattempt
          </Button>
        )}
        {!summary && !revising && (
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => show(!panel)}
          >
            <LayoutGrid size={15} />
            {panel ? 'Hide' : 'Palette'}
          </Button>
        )}
      </header>
      <div
        className="flex items-center justify-between gap-2 px-3 py-1 text-xs"
        role="status"
      >
        {status}
        {blocked && (
          <button onClick={() => window.location.reload()}>Reload</button>
        )}
        {run.done && !summary && (
          <Button size="sm" variant="outline" onClick={() => revise([])}>
            Result analysis
          </Button>
        )}
      </div>
      {summary && run.done ? (
        <Card className="mx-auto w-full max-w-4xl overflow-auto">
          <Button className="m-3" onClick={() => pick(0)}>
            Review all questions
          </Button>
          <ShiftAnalysis
            run={run}
            previous={previous}
            pick={pick}
            revise={revise}
          />
        </Card>
      ) : (
        <div className="relative container mx-auto px-2 pb-2 flex gap-3 flex-1 min-h-0">
          <main className="flex flex-col flex-1 min-w-0">
            {!revising ? (
              <NtaSubjectTabs {...tabs} />
            ) : (
              <b className="p-2">
                Mistake practice · {practice.length} left · Original score
                unchanged
              </b>
            )}
            <Card className="min-h-0 flex-1 flex flex-col overflow-hidden">
              <div className="p-3 flex items-center justify-between gap-2 border-b text-xs sm:text-sm">
                <b>
                  Question {i + 1} of 75 ·{' '}
                  {numerical(i) ? 'B · Numerical' : 'A · MCQ'}
                </b>
                <span>+4 / −1</span>
                <button className="shrink-0" onClick={() => zoom(!large)}>
                  {large ? 'Fit' : 'Zoom +'}
                </button>
              </div>
              <div className="flex-1 overflow-auto p-3 sm:p-5" key={i}>
                {(review || checked) && (
                  <div className="bg-secondary p-3 mb-3 rounded-lg">
                    {review
                      ? 'Your response · ' +
                        (saved || 'Unanswered') +
                        ' · ' +
                        result.marks[i] +
                        ' marks · ' +
                        formatTime(run.times[i])
                      : mark(draft, key) === 4
                        ? 'Correct'
                        : 'Incorrect'}{' '}
                    · Key ·{' '}
                    {key === 'D'
                      ? 'Dropped'
                      : key === 'NN'
                        ? 'Any non-negative integer'
                        : key.split('|').join(' or ')}
                  </div>
                )}
                <div className={large ? 'w-[1200px]' : 'max-w-[960px] w-full'}>
                  <img
                    src={images[i][0]}
                    className="w-full mb-4 bg-white"
                    alt={'Question ' + (i + 1)}
                  />
                  {!numerical(i)
                    ? images[i].slice(1).map((src, j) => (
                        <label
                          key={j}
                          className={
                            'flex gap-3 items-center py-3 px-3 rounded-lg border mb-2 cursor-pointer text-[#013062] ' +
                            (value === String(j + 1)
                              ? 'bg-[#e6eeff] border-[#013062]'
                              : 'bg-white')
                          }
                        >
                          <input
                            type="radio"
                            name="response"
                            aria-label={'Option ' + (j + 1)}
                            disabled={review || checked}
                            checked={value === String(j + 1)}
                            onChange={() => edit(String(j + 1))}
                          />
                          {j + 1}.
                          <img
                            src={src}
                            alt={'Choice ' + (j + 1)}
                            className="min-w-0 max-w-[78%]"
                            style={{ zoom: large ? 1.5 : 1 }}
                          />
                        </label>
                      ))
                    : !review && (
                        <div className="w-60">
                          <input
                            aria-label="Numerical response"
                            className="w-full border rounded-lg p-3 bg-background"
                            inputMode="decimal"
                            autoComplete="off"
                            disabled={checked}
                            value={draft}
                            onChange={(e) => write(e.target.value)}
                          />
                          <div className="grid grid-cols-3 gap-1 my-1">
                            {'789456123-0.'.split('').map((k) => (
                              <Button
                                key={k}
                                variant="outline"
                                disabled={checked}
                                onClick={() => write(draft + k)}
                              >
                                {k}
                              </Button>
                            ))}
                          </div>
                          <Button
                            variant="outline"
                            disabled={checked}
                            className="w-full"
                            onClick={() => edit(draft.slice(0, -1))}
                          >
                            Backspace
                          </Button>
                        </div>
                      )}
                </div>
                {(review || checked) && (
                  <ShiftSolution
                    key={i}
                    run={run}
                    index={i}
                    images={images[i]}
                  />
                )}
              </div>
              <footer className="flex flex-wrap gap-2 p-2 border-t [&_button]:text-xs [&_button]:px-2">
                {revising ? (
                  checked ? (
                    <Button onClick={() => revise(practice.slice(1))}>
                      {practice.length > 1 ? 'Next mistake' : 'Finish revision'}
                    </Button>
                  ) : (
                    <Button
                      disabled={!draft || !valid}
                      onClick={() => check(true)}
                    >
                      Check answer
                    </Button>
                  )
                ) : review ? (
                  <>
                    <Button
                      variant="outline"
                      disabled={!i}
                      onClick={() => pick(i - 1)}
                    >
                      Previous
                    </Button>
                    <Button disabled={i === 74} onClick={() => pick(i + 1)}>
                      Next
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      disabled={!valid || blocked}
                      onClick={() => change('mark', next)}
                    >
                      {i === 74 ? 'Mark for Review' : 'Mark for Review & Next'}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={blocked}
                      onClick={() => change('clear')}
                    >
                      Clear Response
                    </Button>
                    <Button
                      disabled={!valid || blocked}
                      onClick={() => {
                        change('save', next);
                        if (i === 74) ask(true);
                      }}
                    >
                      {i === 74 ? 'Save & Finish' : 'Save & Next'}
                    </Button>
                    <Button
                      variant="outline"
                      className="lg:hidden"
                      disabled={blocked}
                      onClick={() => ask(true)}
                    >
                      Submit Test
                    </Button>
                  </>
                )}
              </footer>
            </Card>
          </main>
          {!revising && (
            <aside
              className={
                (panel ? 'absolute inset-0 z-10 ' : 'hidden ') +
                'lg:static lg:flex flex-col w-full lg:w-72 rounded-xl bg-card border p-4 overflow-auto'
              }
            >
              <h3 className="font-bold mb-2">
                Question Palette · {answered}/75 saved
              </h3>
              <NtaPalette {...tabs} current={i} statusOf={statusOf} />
              {!run.done && (
                <Button
                  disabled={blocked}
                  className="w-full"
                  onClick={() => ask(true)}
                >
                  Submit Test
                </Button>
              )}
            </aside>
          )}
        </div>
      )}
      {confirm && !run.done && (
        <div className="absolute inset-0 bg-[#013062]/70 flex items-center justify-center p-4 z-20">
          <Card className="p-5 space-y-3">
            <h2 className="font-bold text-lg">Submit this attempt?</h2>
            <p>
              {answered} saved · {75 - answered} unanswered
            </p>
            {subjects.map((s, j) => (
              <p key={s}>
                {s} ·{' '}
                {
                  Array.from(
                    { length: 25 },
                    (_, n) => run.responses[j * 25 + n]?.answer,
                  ).filter(Boolean).length
                }
                /25
              </p>
            ))}
            {draft !== saved && (
              <strong className="block">
                Unsaved edit. Return to save it before submitting.
              </strong>
            )}
            <Button variant="outline" onClick={() => ask(false)}>
              Return
            </Button>{' '}
            <Button disabled={blocked} onClick={() => change('finish')}>
              Confirm submission
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
