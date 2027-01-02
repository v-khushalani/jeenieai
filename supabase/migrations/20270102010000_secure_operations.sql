revoke execute on function public.backfill_text_quality(integer) from public,anon,authenticated;
grant execute on function public.backfill_text_quality(integer) to service_role;
do $$ declare r record; begin
 for r in select p.oid::regprocedure as fn from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.prosecdef and (proname like 'admin_%' or proname in ('check_and_award_badges','pick_available_chapters','count_unseen_questions','get_system_health_status','validate_practice_answer','validate_test_batch')) loop
 execute format('revoke execute on function %s from public,anon',r.fn);
 execute format('grant execute on function %s to authenticated,service_role',r.fn);
 end loop;
end $$;
create table jeenie_private.roast_usage(actor uuid primary key references auth.users(id) on delete cascade,day_key date not null,requests int not null,last_at timestamptz not null);
alter table jeenie_private.roast_usage enable row level security;
revoke all on jeenie_private.roast_usage from public,anon,authenticated;
create function public.reserve_roast(p_actor uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 insert into jeenie_private.roast_usage as u values(p_actor,d,1,now())
 on conflict(actor) do update set day_key=d,requests=case when u.day_key=d then u.requests+1 else 1 end,last_at=now()
 where (u.day_key<>d or u.requests<5) and u.last_at<=now()-interval '30 seconds';
 return found;
end $$;
revoke all on function public.reserve_roast(uuid) from public,anon,authenticated;
grant execute on function public.reserve_roast(uuid) to service_role;
create function public.activate_verified_order(p_actor uuid,p_order text,p_payment text,p_signature text,p_amount numeric,p_currency text,p_plan text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.payments%rowtype; plan public.subscription_plans%rowtype; prof public.profiles%rowtype; expiry timestamptz;
begin
 select * into strict o from public.payments where razorpay_order_id=p_order for update;
 if o.user_id is distinct from p_actor or o.plan_id is distinct from p_plan or o.batch_id is not null or o.amount is distinct from p_amount or o.currency is distinct from p_currency or p_currency is distinct from 'INR' or coalesce(p_payment,'')='' then raise exception 'Order mismatch'; end if;
 if o.status='paid' and o.razorpay_payment_id=p_payment then return jsonb_build_object('alreadyProcessed',true); end if;
 if o.status is distinct from 'created' or o.plan_duration is null or o.plan_duration<=0 then raise exception 'Order unavailable'; end if;
 select * into strict plan from public.subscription_plans where id=o.plan_id;
 select * into strict prof from public.profiles where id=p_actor for update;
 expiry:=greatest(now(),prof.subscription_end_date)+make_interval(days=>o.plan_duration);
 update public.profiles set subscription_end_date=expiry,is_premium=true,subscription_tier=plan.tier,subscription_plan=plan.id,subscription_status='active' where id=p_actor;
 update public.payments set razorpay_payment_id=p_payment,razorpay_signature=p_signature,status='paid',updated_at=now() where id=o.id;
 return jsonb_build_object('alreadyProcessed',false,'expiry',expiry);
end $$;
revoke all on function public.activate_verified_order(uuid,text,text,text,numeric,text,text) from public,anon,authenticated;
grant execute on function public.activate_verified_order(uuid,text,text,text,numeric,text,text) to service_role;
