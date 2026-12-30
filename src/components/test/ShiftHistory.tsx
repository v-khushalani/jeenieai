import { Link } from 'react-router-dom';
import { findPaper, type Run } from '@/lib/shiftStore';
import { score } from '@/lib/shiftExam';
export function ShiftHistory({ runs }: { runs: Run[] }) {
  if (!runs.length) return null;
  return (
    <section className="rounded-xl bg-card border p-3 mb-4">
      <h3 className="font-semibold">
        {runs[0].done ? 'JEE Main · Shift results' : 'Continue your mock'}
      </h3>
      <div className="max-h-52 overflow-auto">
        {runs.map((r) => (
          <Link
            key={r.id}
            to={'/tests?shift=' + r.id}
            className="flex justify-between items-center gap-2 border-t py-2 text-sm hover:underline"
          >
            <span>
              {findPaper(r).label}
              <small className="block text-muted-foreground">
                {new Date(r.started).toLocaleString('en-IN')}
              </small>
            </span>
            <b>
              {r.done
                ? score(r, findPaper(r).key).total + '/300 · Review'
                : 'Resume Q' + (r.index + 1)}{' '}
              →
            </b>
          </Link>
        ))}
      </div>
    </section>
  );
}
