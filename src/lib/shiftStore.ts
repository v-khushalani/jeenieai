import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import storage from '@/utils/safeStorage';
import shifts from './jeeShifts.json';
import { begin, duration, type Attempt, type Shift } from './shiftExam';

export type Run = Attempt & {
  id: string;
  paper: string;
  started: number;
  finished?: number;
  times: number[];
  revision: string;
  owner: string;
};
export const findPaper = (r: Run) => shifts.find((p) => p.hash === r.paper)!;
export const fresh = (owner: string, p: Shift, now = Date.now()): Run => ({
  ...begin(now),
  id: crypto.randomUUID(),
  owner,
  paper: p.hash,
  started: now,
  times: Array(75).fill(0),
  revision: crypto.randomUUID(),
});
type Entry = {
  run: Run;
  base: string | null;
  pending: boolean;
  conflict?: boolean;
};
const cache = new Map<string, Entry>(),
  busy = new Set<string>(),
  volatile = new Set<string>();
const prefix = (uid: string) => 'jee-shift-v2:' + uid + ':';
const idOf = (r: Run) => prefix(r.owner) + r.id;
const publish = () => window.dispatchEvent(new Event('shift-update'));
function put(e: Entry) {
  const k = idOf(e.run);
  cache.set(k, e);
  if (storage.setJSON(k, e)) volatile.delete(k);
  else volatile.add(k);
  publish();
}
export function syncStatus(run: Run) {
  const k = idOf(run),
    e = cache.get(k);
  if (e?.conflict)
    return 'Another device saved changes. Reload the cloud copy before continuing.';
  if (!e?.pending) return 'Cloud saved';
  if (volatile.has(k))
    return 'Storage unavailable. Keep this tab open until synced.';
  return navigator.onLine
    ? 'Saved here · Sync pending'
    : 'Offline · Saved here';
}
function valid(run: Run, owner: string) {
  return (
    run &&
    run.owner === owner &&
    !!findPaper(run) &&
    Number.isFinite(run.end) &&
    Number.isInteger(run.index) &&
    run.index >= 0 &&
    run.index < 75 &&
    Array.isArray(run.times) &&
    run.times.length === 75 &&
    run.responses &&
    typeof run.responses === 'object'
  );
}
async function flush(k: string) {
  const first = cache.get(k);
  if (!first?.pending || busy.has(k) || !navigator.onLine || first.conflict)
    return;
  busy.add(k);
  try {
    while (cache.get(k)?.pending) {
      const e = cache.get(k)!,
        r = e.run;
      if (e.conflict) break;
      const row = {
        state: JSON.parse(JSON.stringify(r)),
        revision: r.revision,
      };
      const db = supabase.from('shift_attempts');
      const op = e.base
        ? db
            .update(row)
            .eq('user_id', r.owner)
            .eq('id', r.id)
            .eq('revision', e.base)
        : db.insert({ ...row, user_id: r.owner, id: r.id, paper: r.paper });
      const { data, error } = await op.select('revision').maybeSingle();
      if (error && error.code !== '23505') break;
      if (!data) {
        const check = await supabase
          .from('shift_attempts')
          .select('revision')
          .eq('id', r.id)
          .eq('user_id', r.owner)
          .maybeSingle();
        if (check.error || !check.data) break;
        if (check.data.revision !== r.revision) {
          put({ ...cache.get(k)!, conflict: true });
          break;
        }
      }
      const latest = cache.get(k)!;
      put({
        ...latest,
        base: r.revision,
        pending: latest.run.revision !== r.revision,
      });
    }
  } catch {
    /* Pending writes retry on reconnect and every 15 seconds. */
  } finally {
    busy.delete(k);
  }
}
export function persist(r: Run) {
  const k = idOf(r),
    last = cache.get(k);
  if (last?.conflict || last?.run.done) return;
  put({ run: r, base: last?.base ?? null, pending: true });
  void flush(k);
}
function readLocal(uid: string) {
  try {
    for (const k of Object.keys(localStorage).filter((k) =>
      k.startsWith(prefix(uid)),
    )) {
      const e = storage.getJSON<Entry | null>(k, null);
      if (e && valid(e.run, uid) && idOf(e.run) === k && !cache.has(k))
        cache.set(k, e);
    }
    for (const p of shifts) {
      const key = 'jee-cbt-v1:' + uid + ':' + p.hash;
      const old = storage.getJSON<Attempt | null>(key, null);
      if (!old?.responses || !Number.isFinite(old.end)) continue;
      const run = {
        ...fresh(uid, p, old.end - duration),
        ...old,
        owner: uid,
        paper: p.hash,
      };
      if (!valid(run, uid)) continue;
      if (
        ![...cache.values()].some(
          (e) =>
            e.run.owner === uid &&
            e.run.paper === p.hash &&
            e.run.end === old.end,
        )
      )
        persist(run);
      if (storage.getItem(idOf(run))) storage.removeItem(key);
    }
  } catch {
    /* Cloud recovery still works when local storage is blocked. */
  }
}
export function useShiftHistory(uid?: string) {
  const [, update] = useState(0);
  const [loaded, setLoaded] = useState(''),
    [offline, setOffline] = useState(false);
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    const redraw = () => {
      if (alive) update((n) => n + 1);
    };
    window.addEventListener('shift-update', redraw);
    readLocal(uid);
    redraw();
    const retry = () => {
      for (const [k, e] of cache)
        if (e.run.owner === uid) {
          if (!e.run.done && e.run.end <= Date.now() && !e.conflict)
            persist({
              ...e.run,
              done: true,
              finished: e.run.end,
              revision: crypto.randomUUID(),
            });
          else if (e.pending) void flush(k);
        }
    };
    async function load() {
      try {
        let start = 0;
        while (alive) {
          const { data, error } = await supabase
            .from('shift_attempts')
            .select('id,revision,state,paper')
            .eq('user_id', uid!)
            .order('created_at', { ascending: false })
            .order('id')
            .range(start, start + 99);
          if (!alive) return;
          if (error) throw error;
          for (const row of data) {
            const run = row.state as unknown as Run;
            if (
              !valid(run, uid!) ||
              run.id !== row.id ||
              run.paper !== row.paper ||
              row.revision !== run.revision
            )
              continue;
            const k = idOf(run),
              local = cache.get(k);
            if (busy.has(k) || (local?.pending && !local.conflict)) continue;
            put({ run, base: row.revision, pending: false });
          }
          if (data.length < 100) break;
          start += 100;
        }
        if (alive) setOffline(false);
      } catch {
        if (alive) setOffline(true);
      } finally {
        if (alive) {
          retry();
          setLoaded(uid!);
        }
      }
    }
    void load();
    const timer = setInterval(retry, 15000);
    window.addEventListener('online', load);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener('online', load);
      window.removeEventListener('shift-update', redraw);
    };
  }, [uid]);
  const runs = [...cache.values()]
    .map((e) => e.run)
    .filter((r) => r.owner === uid)
    .sort((a, b) => b.started - a.started);
  return { runs, ready: !!uid && loaded === uid, offline };
}
