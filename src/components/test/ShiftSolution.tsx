import { useState } from 'react';
import { aiAPI } from '@/services/api/modules/ai';
import { Button } from '@/components/ui/button';
import { MathDisplay } from '@/components/admin/MathDisplay';
import storage from '@/utils/safeStorage';
import { subjects } from '@/lib/shiftExam';
import { findPaper, type Run } from '@/lib/shiftStore';

type Note = {
  chapter: string;
  concept: string;
  easy: boolean;
  solution: string;
};
function noteKey(r: Run, i: number) {
  return 'shift-review:' + r.owner + ':' + r.paper + ':' + i;
}
function read(r: Run, i: number) {
  return storage.getJSON<Note>(noteKey(r, i), {
    chapter: '',
    concept: '',
    easy: false,
    solution: '',
  });
}

// Compose the original stem and its ordered options only after a student asks.
async function questionImage(images: string[]) {
  const parts = await Promise.all(
    images.map(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }),
  );
  const c = document.createElement('canvas');
  c.width = Math.max(...parts.map((p) => p.width)) + 80;
  c.height = parts.reduce((n, p) => n + Math.max(p.height, 30) + 18, 0);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#013062';
  let y = 0;
  parts.forEach((p, j) => {
    if (j) ctx.fillText(j + '.', 5, y + 22);
    ctx.drawImage(p, 50, y);
    y += Math.max(p.height, 30) + 18;
  });
  return c.toDataURL('image/jpeg', 0.95).split(',')[1];
}
export function ShiftSolution({
  run,
  index,
  images,
}: {
  run: Run;
  index: number;
  images: string[];
}) {
  const [note, set] = useState(() => read(run, index));
  const [busy, wait] = useState(false),
    [msg, info] = useState('');
  function save(n: Note) {
    set(n);
    info(
      storage.setJSON(noteKey(run, index), n)
        ? 'Saved on this device'
        : 'Browser storage unavailable',
    );
  }
  async function solve() {
    wait(true);
    info('');
    try {
      const key = findPaper(run).key[index];
      const { data, error } = await aiAPI.askJeenie({
        subject: subjects[Math.floor(index / 25)],
        mode: 'steps',
        image: await questionImage(images),
        contextPrompt:
          'Explain this JEE Main problem in English. Begin with two lines "Chapter: ..." and "Concept: ...". Then solve step by step and explain the common trap. If unreadable, say so. Compare with final key ' +
          (key === 'D'
            ? 'dropped'
            : key === 'NN'
              ? 'any non-negative integer'
              : key.split('|').join(' or ')) +
          '. Do not invent steps to fit the key.',
      });
      if (error || !data?.response || data.quota_exhausted) {
        info(
          data?.quota_exhausted
            ? 'AI allowance reached. Your results remain available.'
            : 'Explanation unavailable. Please retry.',
        );
        return;
      }
      const text = data.response.replace(/\*\*/g, '');
      save({
        ...note,
        chapter:
          note.chapter ||
          text.match(/^Chapter:\s*(.+)$/im)?.[1]?.slice(0, 80) ||
          '',
        concept:
          note.concept ||
          text.match(/^Concept:\s*(.+)$/im)?.[1]?.slice(0, 100) ||
          '',
        solution: text,
      });
    } catch {
      info('Unable to load the explanation. Please retry.');
    } finally {
      wait(false);
    }
  }
  return (
    <div className="mt-4 space-y-3 border-t pt-3">
      {note.solution ? (
        <div className="whitespace-pre-wrap">
          <b>AI explanation · Check against the final key</b>
          <MathDisplay text={note.solution.replace(/</g, '&lt;')} />
        </div>
      ) : (
        <Button variant="outline" disabled={busy} onClick={solve}>
          {busy ? 'Solving…' : 'Explain step by step · Uses AI allowance'}
        </Button>
      )}
      <p className="text-xs">
        Personal review tags on this browser. Check any AI suggestions before
        using them.
      </p>
      <div className="flex flex-wrap gap-2">
        {(['chapter', 'concept'] as const).map((k) => (
          <input
            key={k}
            disabled={busy}
            className="border bg-background rounded-lg p-2"
            aria-label={k}
            placeholder={k === 'chapter' ? 'Chapter' : 'Concept'}
            value={note[k]}
            maxLength={80}
            onChange={(e) => save({ ...note, [k]: e.target.value })}
          />
        ))}
        <label>
          <input
            type="checkbox"
            disabled={busy}
            checked={note.easy}
            onChange={(e) => save({ ...note, easy: e.target.checked })}
          />{' '}
          Easy for me
        </label>
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
export function TaggedMistakes({
  run,
  missed,
  pick,
}: {
  run: Run;
  missed: number[];
  pick: (n: number) => void;
}) {
  const tags = missed.map((i) => ({ i, ...read(run, i) }));
  const groups = new Map<string, number>();
  for (const x of tags)
    if (x.chapter.trim()) {
      const label = subjects[Math.floor(x.i / 25)] + ' · ' + x.chapter.trim();
      groups.set(
        label,
        (groups.get(label) || 0) + (run.responses[x.i]?.answer ? 5 : 4),
      );
    }
  return (
    <section className="space-y-2">
      <b>
        Chapter gaps · {tags.filter((t) => t.chapter.trim()).length}/
        {missed.length} misses tagged
      </b>
      <p>
        Review a question to tag its chapter, concept and difficulty. The gap
        compares your marks with a correct answer.
      </p>
      {[...groups.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => (
          <p key={k}>
            {k} · {v} marks
          </p>
        ))}
      {tags
        .filter((t) => t.easy || t.concept)
        .map((t) => (
          <button
            className="block underline"
            key={t.i}
            onClick={() => pick(t.i)}
          >
            Q{t.i + 1} {t.easy ? '· Easy miss' : ''} {t.concept}
          </button>
        ))}
    </section>
  );
}
