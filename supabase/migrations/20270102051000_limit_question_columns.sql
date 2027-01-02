revoke select on public.questions from public,anon,authenticated;
grant select(id,question,question_text,question_image_url,option_a,option_b,option_c,option_d,options,
question_type,difficulty,difficulty_jee_mains,difficulty_neet,subject,subject_id,chapter,chapter_id,topic_id,
concept_id,batch_id,exam,exam_relevance,year,pyq_year,is_pyq,source,source_row_id,is_active,is_verified,
created_at,updated_at,topic,content_hash,pyq_session,pyq_exam,language,class_level,text_quality,
option_a_image_url,option_b_image_url,option_c_image_url,option_d_image_url) on public.questions to authenticated;
