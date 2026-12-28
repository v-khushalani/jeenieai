# Practice repetition fixes
- [x] Retire correctly solved mistakes immediately and persist practice retries across devices without changing test records.
- [x] Use unseen parent-chapter questions when a topic runs out; never silently recycle solved questions.
- [x] Apply the same unresolved-mistake filtering to revision and weak practice; show honest empty/error states.
- [x] Run targeted regression checks and inspect the public practice entry; commit the changes.
- [ ] Signed-in practice end-to-end verification (blocked: external unmanaged authentication has no available session).
- [ ] Cross-device repair for test-linked questions (blocked: needs separately reviewed and approved server-owned repair storage; test history is preserved).

# Planner overhaul
- [x] Replace competing schedules with one time-budgeted, subject-balanced mission engine.
- [x] Connect coaching priorities, in-scope backlog, explicit offline work, and recalibration.
- [x] Connect task-specific practice evidence and spaced mistake repair; remove false score guarantees.
- [x] Check Today, Week, Overview and settings with isolated desktop/mobile browser inputs; review dashboard and practice/test handoffs.
- [ ] Signed-in end-to-end student verification (blocked: external unmanaged authentication has no available session).
- [x] Run regression tests and commit; keep rollout flags and production data unchanged.

## Existing work outside this request
- [ ] Implement approved landing stats, pricing tone, and Free PYQ access changes (separate request).

# Practice statistics update
- [x] Aggregate practice-only leaderboard counts and period-specific accuracy on the server; preserve private owner ranking.
- [x] Show rolling seven-day accuracy and secondary daily accuracy on desktop/mobile dashboard.
- [x] Run regression, database, and isolated desktop/mobile browser checks; independent review found no critical/high defects.
- [ ] Live signed-in dashboard/leaderboard verification (blocked: user-managed authentication cannot mint a session).
