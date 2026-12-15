
- Adaptive practice (separate Main/Advanced/NEET tracks, L1-L3 each, rolling 5-answer window promote/demote, ~30% mistake-repair interleave) lives only in src/lib/difficultyLadder.ts, persisted per user+track+scope in localStorage — zero AI cost, deterministic, unit-tested.

- Daily planner missions come only from src/lib/missionEngine.ts (pure, deterministic, unit-tested; cohort + phase + score-leak + test-to-plan rules) — keeps planning zero-AI-cost and testable.

- Planner Today and Week share missionEngine; preferences and task-scoped, device-local evidence live in plannerState so navigation never counts as completion and offline check-offs never alter mastery.
- Planner practice links carry planner_task and bounded target; test links use canonical /tests with explicit mode so chapter scope survives navigation.
- Practice exhaustion uses unseen-only parent-chapter fallback in practiceFeed; never widen exam scope or silently recycle solved items, so daily practice stays fresh.
- Practice retries update only practice-owned question_attempts rows; test-linked records remain unchanged to preserve assessment evidence.
- Practice attempt persistence lives in practiceAttempts and is independently regression-tested to prevent retry-save failures being treated as success.

- Native shell setup (Android back button, status bar, splash) lives only in src/lib/nativeShell.ts and no-ops on web, so web behaviour never changes.
- Android appId stays ai.jeenie.app forever; Play Store binds the listing to it.

- Standalone auth uses origin-local browserAuthStorage; never forward session credentials to embedding windows.
- All AI consumers use the shared direct Google SDK adapter and native multimodal conversion; keep provider keys server-only and preserve existing response contracts.
- Hostinger exports exclude editor-injected packages, metadata, credentials and Git internals; verify the production bundle for platform markers before delivery.
