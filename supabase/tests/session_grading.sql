begin;
create temp table session_check as select * from public.test_sessions with no data;
create trigger verify_completed_session before insert or update on session_check for each row execute function public.verify_completed_session();
with items as (
select id::text id,split_part(source_row_id,':',1) h, split_part(source_row_id,':',2)::int n,exam,year,correct_answer k, question_type like 'numerical%' num,question_type='multi_correct' multi from public.questions where source='jee-paper-v1'),
pick as(select *,case when blank or k in ('DROP','UNSCORED') or (year between 2021 and 2024 and (n-1)%30>=25) then '' when num then 'NUM:'||case when k='NN' then '0' else split_part(split_part(k,'|',1),':',1) end when multi then k else left(k,1) end s from items cross join (values(true),(false)) b(blank)),
papers as(select h,blank,exam,jsonb_agg(id order by n) ids,jsonb_object_agg(id,jsonb_build_object('selectedOption',s,'isCorrect',s<>'','points',case when k='DROP' and not(num and year between 2021 and 2024) then 4 when s='' then 0 when exam='JEE Advanced' and (n-1)%16<4 then 3 else 4 end)) ans from pick group by h,blank,exam)
insert into session_check(user_id,status,question_ids,total_questions,answers,score_summary,score) select gen_random_uuid(),'completed',ids,jsonb_array_length(ids),ans,jsonb_build_object('paperHash',h,'exam',case when exam='JEE Main' then 'JEE Mains' else exam end),999 from papers;
select count(*) checked,count(*) filter(where score=999) forged, min(score) lowest,max(score) highest,count(*) filter(where score>100) excessive from session_check;
do $$ begin if exists(select from session_check where score>100 or score<0 or score is null) or (select count(*) from session_check)<>372 then raise exception 'Archive verification failed'; end if;end $$;

update session_check set score=999;
do $$ declare r session_check; begin
 select * into strict r from session_check where score_summary?'paperHash' limit 1;
 begin
 r.answers:=jsonb_set(r.answers,array[r.question_ids->>0,'points'],'999');
 insert into session_check select r.*;
 raise exception 'Unexpected pass';
 exception when others then if sqlerrm not like 'Incorrect item score%' then raise;end if;end;
 begin
 r.question_ids:=jsonb_set(r.question_ids,'{0}',r.question_ids->1);
 insert into session_check select r.*;
 raise exception 'Unexpected pass';
 exception when others then if sqlerrm<>'Incomplete session evidence' then raise;end if;end;
if exists(select from session_check where score=999) then raise exception 'Retry changed score';end if;end $$;
select count(*) n,max(score) maximum from session_check;
rollback;
