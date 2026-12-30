import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '@/integrations/supabase/client';
import storage from '@/utils/safeStorage';
import shifts from '@/lib/jeeShifts.json';
import {
  type Attempt,
  type Shift,
  begin,
  navigate,
  numerical,
  score,
  subjects,
} from '@/lib/shiftExam';

const primary =
  'rounded-lg bg-[#013062] text-white font-semibold px-4 py-2 disabled:opacity-50';
const secondary =
  'rounded-lg bg-white border border-[#013062] text-[#013062] font-semibold px-3 py-2';
const years = [...new Set(shifts.map((s) => s.year))].sort((a, b) => b - a);
const keyFor = (user: string, s: Shift) => 'jee-cbt-v1:' + user + ':' + s.hash;
const clock = (ms: number) =>
  [3600, 60, 1]
    .map((n) =>
      String(
        Math.floor(Math.ceil(Math.max(ms, 0) / 1000) / n) %
          (n === 3600 ? 24 : 60),
      ).padStart(2, '0'),
    )
    .join(':');
const statusLabels = [
  'Not visited',
  'Not answered',
  'Answered',
  'Marked for review',
  'Answered & marked',
];
function stateAt(a: Attempt, i: number) {
  const r = a.responses[i];
  return !r ? 0 : r.marked ? (r.answer ? 4 : 3) : r.answer ? 2 : 1;
}
const palette = [
  'bg-[#e9e9e9]',
  'bg-white border-dashed border-[#013062]',
  'bg-[#013062] text-white',
  'bg-[#e6eeff] rounded-full',
  'bg-[#013062] text-white rounded-full',
];
export default function ShiftMock({
  userId,
  limit,
}: {
  userId: string;
  limit: number;
}) {
  const [year, setYear] = useState(years[0]);
  const [selected, setSelected] = useState<Shift>();
  const [images, setImages] = useState<string[][]>();
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function prepare(s: Shift) {
    setSelected(s);
    setBusy(true);
    setError(false);
    setImages(undefined);
    try {
      const [{ shiftImages }, file] = await Promise.all([
        import('@/lib/shiftImages'),
        supabase.storage.from('pyq-originals').download(s.hash + '.pdf'),
      ]);
      if (file.error || !file.data) throw Error();
      setImages(
        await shiftImages(
          await file.data.arrayBuffer(),
          s.hash,
          s.year === 2025,
        ),
      );
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  if (!userId) return <p>Sign in to start your mock.</p>;
  if (selected) {
    const key = keyFor(userId, selected);
    const previous = storage.getJSON<Attempt | null>(key, null);
    if (open && images)
      return createPortal(
        <Exam
          paper={selected}
          images={images}
          storageKey={key}
          previous={previous}
          close={() => {
            setOpen(false);
            setImages(undefined);
            setSelected(undefined);
          }}
        />,
        document.body,
      );
    return (
      <div className="space-y-3 text-sm">
        <h3 className="font-bold text-lg">{selected.label}</h3>
        <p>English · 180 minutes · 75 questions · 300 marks</p>
        <p>
          Each subject has 20 single-choice and 5 numerical questions. Correct
          +4, incorrect −1, unanswered 0. Dropped questions receive +4.
        </p>
        <p>
          Use Save &amp; Next or Mark for Review &amp; Next to record an answer.
          Saved answers marked for review count towards your score. Jumping to
          another question discards unsaved edits.
        </p>
        <p>
          Your attempt stays on this browser. The timer keeps running if you
          leave. Practice scores use the NTA final key and do not affect your
          graded test history.
        </p>
        {selected.label.includes('Jan') && (
          <p>January paper sourced from a third-party archive.</p>
        )}
        {busy ? (
          <p role="status">Preparing questions and diagrams…</p>
        ) : error ? (
          <p role="alert">
            Could not load the complete shift.{' '}
            <button className={secondary} onClick={() => prepare(selected)}>
              Retry
            </button>
          </p>
        ) : null}
        <div className="flex gap-2">
          <button
            className={secondary}
            disabled={busy}
            onClick={() => {
              setSelected(undefined);
              setImages(undefined);
              setError(false);
            }}
          >
            Back
          </button>
          {images && (
            <button className={primary} onClick={() => setOpen(true)}>
              {previous
                ? previous.done || previous.end <= Date.now()
                  ? 'Review result'
                  : 'Resume mock'
                : 'Start mock'}
            </button>
          )}
        </div>
      </div>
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
      <label className="font-semibold">
        2. Year{' '}
        <select
          className="ml-2 border p-2 rounded-lg"
          value={year}
          onChange={(e) => setYear(+e.target.value)}
        >
          {years.slice(0, limit).map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </label>
      <p className="text-sm">
        {list.length} shifts · English · 75 questions · 3 hours · 300 marks
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {list.map((s) => {
          const prev = storage.getJSON<Attempt | null>(keyFor(userId, s), null);
          return (
            <button
              key={s.hash}
              className="p-4 text-left rounded-xl bg-[#e6eeff] text-[#013062] hover:underline"
              onClick={() => prepare(s)}
            >
              <strong>{s.label}</strong>
              <span className="block text-sm mt-1">
                {prev
                  ? prev.done || prev.end <= Date.now()
                    ? 'View score & reattempt'
                    : 'Resume attempt'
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
  paper,
  images,
  storageKey,
  previous,
  close,
}: {
  paper: Shift;
  images: string[][];
  storageKey: string;
  previous: Attempt | null;
  close: () => void;
}) {
  const [a, set] = useState<Attempt>(() =>
    previous
      ? { ...previous, done: previous.done || previous.end <= Date.now() }
      : begin(Date.now()),
  );
  const [draft, edit] = useState(a.responses[a.index]?.answer || '');
  const [now, tick] = useState(Date.now);
  const [panel, show] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [failed, warn] = useState(false);
  const [large, zoom] = useState(false);
  const i = a.index;
  const section = Math.floor(i / 25);
  const result = score(a, paper.key);
  const answered = Object.values(a.responses).filter((r) => r.answer).length;
  useEffect(() => {
    warn(!storage.setJSON(storageKey, a));
  }, [storageKey, a]);
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  useEffect(() => {
    if (a.done) return;
    const update = () => {
      const t = Date.now();
      tick(t);
      if (t >= a.end) {
        set((v) => ({ ...v, done: true }));
        setConfirm(false);
        show(false);
      }
    };
    const id = setInterval(update, 500);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', update);
    };
  }, [a.done, a.end]);
  function go(index: number, save?: boolean) {
    const next = a.done
      ? { ...a, index }
      : navigate(
          a,
          index,
          Date.now(),
          save === undefined ? undefined : { answer: draft, marked: save },
        );
    set(next);
    edit(next.responses[next.index]?.answer || '');
    show(false);
  }
  const valid = !draft || /^-?\d+(\.\d+)?$/.test(draft);
  const saved = a.responses[i]?.answer || '';
  const value = a.done ? saved : draft;
  const correct = paper.key[i];
  const forward = i === 74 ? i : i + 1;
  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col text-[#013062] bg-white text-sm"
      role="dialog"
      aria-label="JEE Main mock"
    >
      <header className="bg-[#013062] text-white flex justify-between items-center p-3 gap-2">
        <strong className="truncate">JEE Main · {paper.label}</strong>
        <strong className="font-mono text-base whitespace-nowrap">
          {a.done ? result.total + ' / 300' : clock(a.end - now)}
        </strong>
        <button
          onClick={() => {
            if (
              a.done ||
              window.confirm(
                'Leave this mock? The clock continues. Only saved answers are retained.',
              )
            )
              close();
          }}
        >
          {a.done ? 'Close' : 'Exit'}
        </button>
      </header>
      {failed && (
        <div role="alert">
          Browser storage unavailable. Stay on this page to keep your attempt.
        </div>
      )}
      {a.done && (
        <div className="flex flex-wrap justify-between gap-2 p-2 bg-[#e6eeff] items-center">
          <b>Result · {answered}/75 attempted</b>
          {subjects.map((s, j) => (
            <span key={s}>
              {s} {result.bySubject[j]}/100
            </span>
          ))}
          <button
            className={secondary}
            onClick={() => {
              if (
                window.confirm(
                  'Start a fresh attempt and replace this local result?',
                )
              ) {
                const t = Date.now();
                set(begin(t));
                tick(t);
                edit('');
                show(false);
                setConfirm(false);
              }
            }}
          >
            Reattempt
          </button>
        </div>
      )}
      <nav className="flex flex-wrap gap-1 p-2 border-b">
        {subjects.map((s, j) => (
          <button
            key={s}
            className={
              (section === j ? primary : secondary) +
              ' !px-2 text-xs sm:text-sm'
            }
            onClick={() => go(25 * j)}
          >
            {s}
          </button>
        ))}
        <button
          className="lg:hidden ml-auto font-semibold"
          onClick={() => show(!panel)}
        >
          {panel ? 'Hide' : 'Palette'}
        </button>
      </nav>
      <div className="flex flex-1 min-h-0 relative">
        <main className="flex flex-col min-w-0 flex-1">
          <div className="p-3 flex gap-2 justify-between flex-wrap bg-[#e6eeff]">
            <b>
              Question {i + 1} · Section{' '}
              {numerical(i) ? 'B · Numerical' : 'A · MCQ'}
            </b>
            <span>+4 / −1</span>
            <button onClick={() => zoom(!large)}>
              {large ? 'Fit' : 'Zoom +'}
            </button>
          </div>
          <div key={i} className="flex-1 overflow-auto p-3 sm:p-6">
            {a.done && (
              <div className="mb-3 p-3 bg-[#e6eeff] rounded-lg">
                Your response · {saved || 'Unanswered'} ·  Key ·{' '}
                {correct === 'D'
                  ? 'Dropped'
                  : correct === 'NN'
                    ? 'Any non-negative integer'
                    : correct.split('|').join(' or ')}
                 ·  Marks · {result.marks[i]}
              </div>
            )}
            <div className={large ? 'w-[1200px]' : 'w-full max-w-[960px]'}>
              <img
                src={images[i][0]}
                className="w-full mb-4"
                alt={'Question ' + (i + 1)}
              />
              {!numerical(i)
                ? images[i].slice(1).map((src, j) => (
                    <label
                      key={j}
                      className={
                        'flex gap-3 items-center cursor-pointer py-3 px-2 border rounded-lg mb-2 ' +
                        (value === String(j + 1)
                          ? 'bg-[#e6eeff] border-[#013062]'
                          : '')
                      }
                    >
                      <input
                        type="radio"
                        name="response"
                        aria-label={'Option ' + (j + 1)}
                        disabled={a.done}
                        checked={value === String(j + 1)}
                        onChange={() => edit(String(j + 1))}
                      />
                      <span>{j + 1}.</span>
                      <img
                        alt={'Choice ' + (j + 1)}
                        src={src}
                        className="max-w-[80%] min-w-0"
                        style={{ zoom: large ? 1.5 : 1 }}
                      />
                    </label>
                  ))
                : !a.done && (
                    <div className="w-60">
                      <input
                        aria-label="Numerical response"
                        className="p-3 border rounded w-full"
                        readOnly
                        value={draft}
                      />
                      <div className="grid grid-cols-3 gap-1 mt-2">
                        {'789456123-0.'.split('').map((k) => (
                          <button
                            key={k}
                            className={secondary}
                            onClick={() => {
                              const v = draft + k;
                              if (/^-?\d{0,9}(\.\d{0,6})?$/.test(v)) edit(v);
                            }}
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                      <button
                        className={secondary + ' mt-1 w-full'}
                        onClick={() => edit(draft.slice(0, -1))}
                      >
                        Backspace
                      </button>
                    </div>
                  )}
            </div>
          </div>
          <footer className="flex gap-2 flex-wrap p-2 border-t text-xs sm:text-sm">
            {a.done ? (
              <>
                <button
                  className={secondary}
                  disabled={!i}
                  onClick={() => go(i - 1)}
                >
                  Previous
                </button>
                <button
                  className={primary}
                  disabled={i === 74}
                  onClick={() => go(i + 1)}
                >
                  Next
                </button>
              </>
            ) : (
              <>
                <button
                  className={secondary}
                  disabled={!valid}
                  onClick={() => go(forward, true)}
                >
                  Mark for Review &amp; Next
                </button>
                <button className={secondary} onClick={() => edit('')}>
                  Clear Response
                </button>
                <button
                  className={primary}
                  disabled={!valid}
                  onClick={() => go(forward, false)}
                >
                  Save &amp; Next
                </button>
                <button
                  className={secondary + ' ml-auto'}
                  onClick={() => setConfirm(true)}
                >
                  Submit
                </button>
              </>
            )}
          </footer>
        </main>
        <aside
          className={
            (panel ? 'absolute inset-0 z-10 ' : 'hidden ') +
            'lg:static lg:block lg:w-80 border-l bg-white p-4 overflow-auto'
          }
        >
          <strong>
            {subjects[section]} · {answered}/75 saved
          </strong>
          {['Section A', 'Section B'].map((title, j) => (
            <div key={title}>
              <h4 className="mt-4 mb-2 font-semibold">{title}</h4>
              <div className="grid grid-cols-5 gap-2">
                {Array.from(
                  { length: j ? 5 : 20 },
                  (_, n) => section * 25 + j * 20 + n,
                ).map((n) => {
                  const state = stateAt(a, n);
                  return (
                    <button
                      key={n}
                      aria-label={
                        'Question ' + (n + 1) + ' ' + statusLabels[state]
                      }
                      onClick={() => go(n)}
                      className={
                        'border h-10 ' +
                        palette[state] +
                        (i === n ? ' ring-2 ring-[#013062] ring-offset-1' : '')
                      }
                    >
                      {n + 1}
                      {state >= 3 ? '★' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-5 space-y-2">
            {statusLabels.map((s, j) => (
              <div key={s} className="flex gap-2 items-center">
                <span className={'border text-center w-7 h-6 ' + palette[j]}>
                  {paper.key.filter((_, n) => stateAt(a, n) === j).length}
                </span>
                {s}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs">
            Saved answers marked for review are evaluated.
          </p>
        </aside>
      </div>
      {confirm && !a.done && (
        <div className="absolute inset-0 bg-[#013062]/70 flex items-center justify-center p-4">
          <div className="max-w-md p-6 bg-white space-y-4 rounded-xl">
            <h2 className="text-xl font-bold">Submit this attempt?</h2>
            <p>
              {answered} saved · {75 - answered} unanswered
            </p>
            {subjects.map((s, j) => (
              <p key={s}>
                {s} ·{' '}
                {
                  Array.from(
                    { length: 25 },
                    (_, k) => a.responses[j * 25 + k]?.answer,
                  ).filter(Boolean).length
                }
                /25
              </p>
            ))}
            {draft !== saved && (
              <strong className="block">
                Your current edit is unsaved. Return and press Save &amp; Next
                to include it.
              </strong>
            )}
            <div className="flex gap-2">
              <button className={secondary} onClick={() => setConfirm(false)}>
                Return
              </button>
              <button
                className={primary}
                onClick={() => {
                  set({ ...a, done: true });
                  setConfirm(false);
                }}
              >
                Confirm submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
