import { useState } from 'react';
import { useStudentTarget } from '@/hooks/useStudentTarget';
import { istDay } from '@/utils/examTimeline';
export function ExamTarget({
  userId,
  exam,
  label,
}: {
  userId?: string;
  exam?: string | null;
  label: string;
}) {
  const { days, date, save } = useStudentTarget(userId, exam);
  const [editing, edit] = useState(false),
    [error, fail] = useState(false);
  if (!editing)
    return (
      <button
        className="rounded-lg border border-white/40 px-2 py-1 text-xs"
        onClick={() => edit(true)}
      >
        {label} ·{' '}
        {days === null
          ? 'Set target date'
          : days === 0
            ? 'Today'
            : days + ' days left'}{' '}
        {days !== null && '· ' + date + ' · Edit'}
      </button>
    );
  return (
    <form
      className="flex items-center flex-wrap gap-2 text-xs"
      onSubmit={async (e) => {
        e.preventDefault();
        const next = String(new FormData(e.currentTarget).get('date'));
        if (await save(next)) {
          edit(false);
          fail(false);
        } else fail(true);
      }}
    >
      <label>
        Your target date{' '}
        <input
          type="date"
          className="p-1 rounded bg-white text-[#013062]"
          name="date"
          defaultValue={days === null ? '' : date}
          required
          min={istDay()}
        />
      </label>
      <button type="submit" className="underline">
        Save
      </button>
      <button type="button" onClick={() => edit(false)}>
        Cancel
      </button>
      {error && <span role="alert">Could not save. Please retry.</span>}
    </form>
  );
}
