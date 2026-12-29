-- Read-only, ordered batch. Preserve the existing validator's grants and scoring rules.
create or replace function public.validate_test_batch(p_answers jsonb)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
begin
  if auth.uid() is null or jsonb_typeof(p_answers) is distinct from 'array'
     or jsonb_array_length(p_answers) not between 1 and 500 then
    raise exception 'Invalid test submission';
  end if;
  return (
    select jsonb_agg(jsonb_build_object(
      'id', a->>'p_question_id',
      'key', public.validate_practice_answer(
        (a->>'p_question_id')::uuid,
        case when jsonb_typeof(a->'p_selected_options') = 'array'
          then array(select jsonb_array_elements_text(a->'p_selected_options')) end,
        (a->>'p_numerical_answer')::numeric
      ) - 'explanation'
    ) order by n)
    from jsonb_array_elements(p_answers) with ordinality as items(a,n)
  );
end;
$$;
revoke all on function public.validate_test_batch(jsonb) from public, anon;
grant execute on function public.validate_test_batch(jsonb) to authenticated;
