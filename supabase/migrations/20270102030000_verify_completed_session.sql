create or replace function public.verify_completed_session() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  h text := new.score_summary->>'paperHash';
  exam_name text := coalesce(new.score_summary->>'exam','');
  q record; a jsonb; s text; v numeric; ok boolean; dropped boolean;
  adv boolean; num boolean; opt boolean; chosen text[]; expected text[];
  i int:=0; slot int; cnt int; cap int; neg int; pts int; used int:=0;
  attempted int:=0; hits int:=0; pos int:=0; penalty int:=0; maxpts int:=0; eligible int:=0;
begin
  if tg_op='UPDATE' then
    if old.status='completed' then
      if old.user_id=new.user_id and old.question_ids=new.question_ids and old.answers=new.answers
        and new.status='completed' then return old; end if;
      raise exception 'Submitted sessions are final';
    end if;
    if old.user_id is distinct from new.user_id or (jsonb_array_length(old.question_ids)>0 and old.question_ids is distinct from new.question_ids) then
      raise exception 'Session identity changed';
    end if;
  end if;
  if new.status is distinct from 'completed' then return new; end if;
  cnt:=jsonb_array_length(new.question_ids);
  if new.score_summary is null or jsonb_typeof(new.answers) is distinct from 'object'
    or cnt is null or cnt not between 1 and 500 or new.total_questions is distinct from cnt
    or cnt<>(select count(distinct value) from jsonb_array_elements_text(new.question_ids))
    or cnt<>(select count(*) from jsonb_object_keys(new.answers)) then
    raise exception 'Incomplete session evidence';
  end if;
  for q in select x.id,x.source,x.source_row_id,x.exam,x.year,x.subject,x.question_type,x.correct_answer,x.is_active
    from jsonb_array_elements_text(new.question_ids) with ordinality ids(id,n)
    join public.questions x on x.id=ids.id::uuid order by ids.n
  loop
    a:=new.answers->q.id::text; s:=a->>'selectedOption';
    if s is null or length(s)>100 then raise exception 'Invalid response'; end if;
    dropped:=false; ok:=false; pts:=0; cap:=4; neg:=-1; v:=null;
    if s ~ '^NUM:[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)([eE][+-]?[0-9]{1,3})?$' then v:=substr(s,5)::numeric; end if;
    if h is not null then
      adv:=q.exam='JEE Advanced'; num:=q.question_type like 'numerical%';
      opt:=q.year between 2021 and 2024 and num;
      if q.source is distinct from 'jee-paper-v1' or q.source_row_id is distinct from h||':'||(i+1)::text
        or cnt<>(case when adv then 48 when q.year<2020 or q.year between 2021 and 2024 then 90 else 75 end)
        or exam_name<>(case when adv then 'JEE Advanced' else 'JEE Mains' end) then
        raise exception 'Paper identity mismatch'; end if;
      slot:=i%(cnt/3);
      if slot=0 then used:=0; end if;
      if opt and s<>'' then used:=used+1;
        if used>5 then raise exception 'Section B limit exceeded'; end if;
      end if;
      if adv and slot<4 then cap:=3; end if;
      if num and (adv or q.year<=2021) then neg:=0;
      elsif q.question_type='multi_correct' then neg:=-2; end if;
      dropped:=q.correct_answer in ('DROP','UNSCORED');
      if q.correct_answer='UNSCORED' then cap:=0;
      elsif q.correct_answer='DROP' then pts:=case when opt and v is null then 0 else 4 end;
      elsif s<>'' then
        pts:=neg;
        if num then
          if v is not null and (q.question_type='numerical_decimal' or q.year<=2021 or trunc(v)=v) then
            if q.correct_answer='NN' then ok:=v>=0 and trunc(v)=v;
            else select exists(select 1 from unnest(string_to_array(q.correct_answer,'|')) r
              where v between split_part(r,':',1)::numeric and coalesce(nullif(split_part(r,':',2),''),split_part(r,':',1))::numeric) into ok; end if;
          end if;
        elsif q.question_type='multi_correct' then
          chosen:=string_to_array(s,','); expected:=string_to_array(q.correct_answer,',');
          if chosen <@ expected and cardinality(chosen)=(select count(distinct z) from unnest(chosen) z) then
            ok:=cardinality(chosen)=cardinality(expected); pts:=cardinality(chosen); end if;
        else ok:=s=any(string_to_array(q.correct_answer,',')); end if;
        if ok then pts:=cap; end if;
      end if;
      if (a->>'points')::int is distinct from pts then raise exception 'Incorrect item score at %',i+1; end if;
      if slot=29 and opt then maxpts:=maxpts-20; eligible:=eligible-5; end if;
    else
      if q.is_active is not true or q.source='jee-paper-v1' then raise exception 'Unavailable question'; end if;
      if upper(exam_name) like '%FOUNDATION%' or upper(exam_name) like '%SCHOLARSHIP%' then cap:=1;neg:=0;
      elsif upper(exam_name) like '%CET%' then cap:=case when lower(q.subject) like 'math%' then 2 else 1 end;neg:=0;end if;
      if s<>'' then
        ok:=(public.validate_practice_answer(q.id,string_to_array(s,','),v)->>'is_correct')::boolean;
        pts:=case when ok then cap else neg end;
      end if;
    end if;
    if (a->>'isCorrect')::boolean is distinct from ok then raise exception 'Incorrect grading at %',i+1; end if;
    if s<>'' and not dropped then attempted:=attempted+1;end if;
    if ok then hits:=hits+1;end if;
    if cap>0 then eligible:=eligible+1;end if;
    pos:=pos+greatest(pts,0);penalty:=penalty+least(pts,0);maxpts:=maxpts+cap;i:=i+1;
  end loop;
  if i<>cnt or maxpts<=0 then raise exception 'Missing question';end if;
  new.correct_answers:=hits;new.attempted_questions:=attempted;
  new.score:=floor(1000.0*(pos+penalty)/maxpts+0.5)/10;
  new.accuracy:=coalesce(round(100.0*hits/nullif(attempted,0),1),0);
  new.score_summary:=jsonb_strip_nulls(jsonb_build_object('exam',exam_name,'paperHash',h,'attempted',attempted,'correct',hits,
    'positive',pos,'penalty',penalty,'earned',pos+penalty,'maximum',maxpts,'score',new.score,'accuracy',new.accuracy,
    'attemptRate',round(100.0*attempted/eligible,1)));
  return new;
end $$;
revoke all on function public.verify_completed_session() from public,anon,authenticated;
create trigger verify_completed_session before insert or update on public.test_sessions
for each row execute function public.verify_completed_session();
