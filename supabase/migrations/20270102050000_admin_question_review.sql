create or replace view public.admin_question_review with (security_barrier=true) as
select id,question,question_text,question_image_url,option_a,option_b,option_c,option_d,
option_a_image_url,option_b_image_url,option_c_image_url,option_d_image_url,
correct_option,explanation,explanation_image_url,subject,chapter,text_quality,is_active
from public.questions where (select public.has_role(auth.uid(),'admin'::public.app_role))
 or (select public.has_role(auth.uid(),'super_admin'::public.app_role));
revoke all on public.admin_question_review from public,anon,authenticated;
grant select on public.admin_question_review to authenticated;
