set local lock_timeout='3s';
-- NTA 4 Sep 2020 morning, final key pp. 10-11. Physics, Chemistry, Mathematics.
with papers as (
 select * from jsonb_to_recordset('[{"hash":"a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56","year":2020,"label":"4th Sep 2020 Shift 1","key":["B","C","C","D","B","C","B","A","C","A","C","D","A","B","B","A","B","D","B","C","11","20","266:267","6.25","10553:10554","A","D","A","D","B","B","A","B","B","B","D","C","B","A","B","B","B","D","B","C","3400","600","60","85","4","B","D","B","B","C","B","C","B","C","C","D","B","C","A","B","D","B","C","A","D","5","8","10","3","3"]}]'::jsonb)
 as p(hash text,year int,label text,key text[],boxes jsonb)
), items as (
 select p.*, k.answer, k.n, cardinality(key)=48 adv,
 (k.n-1)%case when cardinality(key)=48 then 16 else 25 end pos,
 'jee-asset:'||hash||'/'||k.n||'/' loc
 from papers p cross join lateral unnest(key) with ordinality k(answer,n)
), typed as (
 select *, case when adv then 'JEE Advanced' else 'JEE Main' end family,
 case when adv and pos between 7 and 12 then 'numerical_decimal'
 when adv and pos between 4 and 6 then 'multi_correct'
 when not adv and pos>=20 then 'numerical_decimal' else 'single_correct' end kind
 from items
)
insert into public.questions(id,source,source_row_id,question_text,question_image_url,
 option_a_image_url,option_b_image_url,option_c_image_url,option_d_image_url,
 question_type,subject,exam,pyq_exam,year,pyq_year,pyq_session,is_pyq,is_active,is_verified,
 correct_answer,correct_option,correct_options,numerical_answer,options,content_hash)
select (left(hash,28)||lpad(n::text,4,'0'))::uuid,'jee-paper-v1',hash||':'||n,
 family||' '||label||case when adv then ' 2025' else '' end||' Q'||n,loc||'stem',
 case when kind not like 'numerical%' then loc||'A' end,
 case when kind not like 'numerical%' then loc||'B' end,
 case when kind not like 'numerical%' then loc||'C' end,
 case when kind not like 'numerical%' then loc||'D' end,
 kind, (array['Physics','Chemistry','Mathematics'])[1+((n-1)/case when adv then 16 else 25 end)::int],
 family,family,year,year,label,true,false,false,
 answer,case when answer ~ '^[A-D]$' then answer end,
 case when answer ~ '^[A-D](,[A-D])*$' then string_to_array(answer,',') end,
 case when answer ~ '^-?[0-9]+([.][0-9]+)?$' then answer::numeric end,
 jsonb_build_object('paper',hash,'position',n,'officialId',('["40503611156","40503611157","40503611158","40503611159","40503611160","40503611161","40503611162","40503611163","40503611164","40503611165","40503611166","40503611167","40503611168","40503611169","40503611170","40503611171","40503611172","40503611173","40503611174","40503611175","40503611176","40503611177","40503611178","40503611179","40503611180","40503611181","40503611182","40503611183","40503611184","40503611185","40503611186","40503611187","40503611188","40503611189","40503611190","40503611191","40503611192","40503611193","40503611194","40503611195","40503611196","40503611197","40503611198","40503611199","40503611200","40503611201","40503611202","40503611203","40503611204","40503611205","40503611206","40503611207","40503611208","40503611209","40503611210","40503611211","40503611212","40503611213","40503611214","40503611215","40503611216","40503611217","40503611218","40503611219","40503611220","40503611221","40503611222","40503611223","40503611224","40503611225","40503611226","40503611227","40503611228","40503611229","40503611230"]'::jsonb)->(n::int-1)), 'jee-paper-v1:'||hash||':'||n
from typed;


