-- Deploy before the new client. Keep question_attempts as the unique per-question
-- projection for legacy unseen-question queries, existing triggers and quotas.
alter table public.test_sessions add column if not exists score_summary jsonb;
create table public.learning_events (
  id bigint generated always as identity primary key,
  event_id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  test_session_id uuid,
  mode text not null,
  selected_option text,
  selected_options text[],
  is_correct boolean,
  time_spent integer,
  created_at timestamptz not null default clock_timestamp(),
  track text, scope text, ladder jsonb, task text,
  unique(user_id,event_id),
  unique(user_id,test_session_id,question_id)
);
alter table public.learning_events enable row level security;
revoke all on public.learning_events from public, anon, authenticated;
grant select on public.learning_events to authenticated;
create policy own_event_history on public.learning_events for select to authenticated
  using (user_id = (select auth.uid()));
create index learning_history_by_time on public.learning_events(user_id,created_at desc,id desc);
create index learning_history_by_scope on public.learning_events(user_id,track,scope,id desc);
create index learning_history_by_question on public.learning_events(question_id);
create schema if not exists jeenie_private;
revoke all on schema jeenie_private from public, anon, authenticated;

-- Import surviving observations only. Never synthesize overwritten attempts.
insert into public.learning_events(event_id,user_id,question_id,test_session_id,mode,selected_option,selected_options,is_correct,time_spent,created_at)
select q.id,q.user_id,q.question_id,q.test_session_id,coalesce(q.mode,'practice'),q.selected_option,q.selected_options,q.is_correct,q.time_spent,
       coalesce(q.attempted_at,q.created_at,now())
from public.question_attempts q join auth.users u on u.id=q.user_id
order by coalesce(q.attempted_at,q.created_at),q.id on conflict do nothing;

-- Archive test answers in the same transaction as the completed session.
-- A repeat submission or a late projection write cannot duplicate a session item.
create function jeenie_private.capture_test() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if new.status='completed' and new.score_summary is not null and jsonb_typeof(new.answers)='object' then
    insert into public.learning_events(user_id,question_id,test_session_id,mode,selected_option,is_correct,time_spent,task)
    select new.user_id,k::uuid,new.id,'test',a->>'selectedOption',(a->>'isCorrect')::boolean,
      (a->>'timeSpent')::integer,a->>'task'
    from jsonb_each(new.answers) as e(k,a) where nullif(a->>'selectedOption','') is not null
    on conflict do nothing;
  end if;
  return new;
end $$;
create trigger archive_completed_test after insert or update of status,answers on public.test_sessions
for each row execute function jeenie_private.capture_test();

-- Older clients writing the projection directly still leave an observation.
create function jeenie_private.capture_projection() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if current_setting('jeenie.event_write', true) = 'on' then return new; end if;
  insert into public.learning_events(user_id,question_id,test_session_id,mode,selected_option,selected_options,is_correct,time_spent)
    values(new.user_id,new.question_id,new.test_session_id,coalesce(new.mode,'practice'),new.selected_option,new.selected_options,new.is_correct,new.time_spent)
    on conflict do nothing;
  return new;
end $$;
create trigger archive_projection after insert or update of attempted_at,selected_option,is_correct on public.question_attempts
for each row execute function jeenie_private.capture_projection();

-- Security-definer implementation is private. Bind ownership to the signed-in
-- account and derive correctness through the same server validator as tests.
create function jeenie_private.record_attempt(p jsonb) returns boolean language plpgsql
security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  qid uuid := (p->>'question')::uuid;
  eid uuid := (p->>'event')::uuid;
  opts text[] := array(select jsonb_array_elements_text(p->'options'));
  num numeric := (p->>'numeric')::numeric;
  result jsonb;
  elapsed integer := greatest(0,(p->>'seconds')::integer);
  kind text := case when p->>'mode'='class_recap' then 'class_recap' else 'practice' end;
begin
  if uid is null or uid is distinct from (p->>'user')::uuid or qid is null or eid is null
    or (cardinality(opts)=0 and num is null) then raise exception 'Invalid submission'; end if;
  result := public.validate_practice_answer(qid,opts,num);
  if result is null or result ? 'error' or jsonb_typeof(result->'is_correct') is distinct from 'boolean'
    or (result->>'is_correct')::boolean is distinct from (p->>'correct')::boolean then
    raise exception 'Answer validation unavailable or changed';
  end if;
  insert into public.learning_events(event_id,user_id,question_id,mode,selected_option,selected_options,is_correct,time_spent,track,scope,ladder,task)
    values(eid,uid,qid,kind,p->>'selected',opts,(result->>'is_correct')::boolean,elapsed,
      p->>'track',p->>'scope',p->'ladder',p->>'task')
    on conflict(user_id,event_id) do nothing;
  if not found then
    if not exists(select 1 from public.learning_events where user_id=uid and event_id=eid and question_id=qid
      and selected_option=p->>'selected') then raise exception 'Mismatched retry'; end if;
    return true;
  end if;
  perform set_config('jeenie.event_write','on',true);
  insert into public.question_attempts(user_id,question_id,selected_option,selected_options,is_correct,time_spent,mode,attempted_at)
    values(uid,qid,p->>'selected',opts,(result->>'is_correct')::boolean,elapsed,kind,clock_timestamp())
    on conflict(user_id,question_id) do update set selected_option=excluded.selected_option,
      selected_options=excluded.selected_options,is_correct=excluded.is_correct,
      time_spent=excluded.time_spent,attempted_at=excluded.attempted_at
    where question_attempts.mode='practice' and question_attempts.test_session_id is null;
  perform set_config('jeenie.event_write','off',true);
  return true;
end $$;
create function public.record_learning_attempt(p jsonb) returns boolean
language sql security invoker set search_path = '' as $$
  select jeenie_private.record_attempt(p)
$$;
revoke all on all functions in schema jeenie_private from public,anon,authenticated;
grant usage on schema jeenie_private to authenticated;
grant execute on function jeenie_private.record_attempt(jsonb) to authenticated;
revoke all on function public.record_learning_attempt(jsonb) from public,anon;
grant execute on function public.record_learning_attempt(jsonb) to authenticated;

create or replace function public.get_my_practice_summary() returns jsonb
language sql security invoker set search_path = '' as $$
  with a as (
    select is_correct,created_at>=date_trunc('day',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as today,
      created_at>=now()-interval '7 days' as recent,created_at>=now()-interval '14 days' as fortnight
    from public.learning_events where user_id=auth.uid() and mode <> 'test' and created_at <= now()
  )
  select jsonb_build_object('total',count(*),'correct',count(*) filter(where is_correct),
    'today_total',count(*) filter(where today),'today_correct',count(*) filter(where today and is_correct),
    'week_total',count(*) filter(where recent),'week_correct',count(*) filter(where recent and is_correct),
    'previous_total',count(*) filter(where fortnight and not recent),
    'previous_correct',count(*) filter(where fortnight and not recent and is_correct)) from a
$$;
revoke all on function public.get_my_practice_summary() from public,anon;
grant execute on function public.get_my_practice_summary() to authenticated;

-- Only the authenticated maintenance Edge Functions use these privileged RPCs.
revoke execute on function public.repair_mojibake_batch(integer), public.next_damaged_questions(integer) from public,anon,authenticated;
grant execute on function public.repair_mojibake_batch(integer), public.next_damaged_questions(integer) to service_role;
