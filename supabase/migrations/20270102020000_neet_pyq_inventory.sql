create or replace function public.neet_pyq_inventory() returns jsonb
language sql stable security invoker set search_path='' as $$
select coalesce(jsonb_agg(jsonb_build_array(id,subject,question_type,exam,pyq_exam,pyq_year,year,pyq_session,identity_number) order by id),'[]'::jsonb)
from (select id,subject,question_type,exam,pyq_exam,pyq_year,year,pyq_session,
dense_rank() over(order by coalesce(nullif(content_hash,''),id::text)) identity_number
from public.questions where is_active and is_pyq and exam in ('NEET','NEET UG')) q
$$;
revoke execute on function public.neet_pyq_inventory() from public,anon;
grant execute on function public.neet_pyq_inventory() to authenticated;
