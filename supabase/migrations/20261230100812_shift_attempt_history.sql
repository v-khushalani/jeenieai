-- Self-practice only. Never used for rankings, subscription limits or rewards.
create table public.shift_attempts (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id uuid not null,
 paper text not null check(paper ~ '^[a-f0-9]{64}$'),
 state jsonb not null check(jsonb_typeof(state)='object' and length(state::text)<65000
   and state ?& array['responses','end','index','done']
   and jsonb_typeof(state->'responses')='object'
   and jsonb_typeof(state->'done')='boolean'
   and jsonb_typeof(state->'end')='number'
   and (state->>'index')::int between 0 and 74),
 revision uuid not null,
 created_at timestamptz not null default now(),
 primary key(user_id,id)
);
create index shift_attempts_recent on public.shift_attempts(user_id,created_at desc);
alter table public.shift_attempts enable row level security;
revoke all on public.shift_attempts from public,anon,authenticated;
grant select,insert(user_id,id,paper,state,revision),update(state,revision) on public.shift_attempts to authenticated;
create policy shift_read on public.shift_attempts for select to authenticated using((select auth.uid())=user_id);
create policy shift_create on public.shift_attempts for insert to authenticated with check((select auth.uid())=user_id);
create policy shift_save on public.shift_attempts for update to authenticated using((select auth.uid())=user_id and state->>'done'='false') with check((select auth.uid())=user_id);

create table public.student_exam_targets (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 exam text not null check(length(exam) between 1 and 64),
 target_date date not null,
 primary key(user_id,exam)
);
alter table public.student_exam_targets enable row level security;
revoke all on public.student_exam_targets from public,anon,authenticated;
grant select,insert,update on public.student_exam_targets to authenticated;
create policy target_owner on public.student_exam_targets for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
