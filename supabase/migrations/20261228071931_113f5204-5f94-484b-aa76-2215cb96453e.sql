DO $$
DECLARE student_id uuid; owner_id uuid; actual bigint; expected bigint; actual_acc numeric; expected_acc numeric; summary jsonb;
BEGIN
 SELECT id INTO student_id FROM public.profiles WHERE full_name='Sakshi Kumawat' LIMIT 1;
 IF student_id IS NOT NULL THEN
 PERFORM set_config('request.jwt.claim.sub',student_id::text,true);
 SELECT COUNT(*) INTO expected FROM public.question_attempts WHERE user_id=student_id AND COALESCE(mode,'practice')<>'test' AND test_session_id IS NULL AND created_at<=now();
 SELECT total_questions INTO actual FROM public.get_leaderboard_with_stats(100) WHERE id=student_id;
 IF actual IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Practice total regression: % vs %',actual,expected; END IF;
 summary:=public.get_my_practice_summary();
 IF (summary->>'total')::bigint IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Summary total regression'; END IF;
 SELECT COUNT(*), ROUND(100.0 * COUNT(*) FILTER(WHERE is_correct)/NULLIF(COUNT(*),0),1) INTO expected,expected_acc FROM public.question_attempts WHERE user_id=student_id AND COALESCE(mode,'practice')<>'test' AND test_session_id IS NULL AND created_at>=now()-interval '7 days' AND created_at<=now();
 SELECT total_questions,accuracy INTO actual,actual_acc FROM public.get_practice_leaderboard('week',100) WHERE id=student_id;
 IF actual IS DISTINCT FROM expected OR actual_acc IS DISTINCT FROM expected_acc THEN RAISE EXCEPTION 'Weekly stats regression'; END IF;
 SELECT id INTO owner_id FROM public.profiles WHERE lower(email)='pro@jeenie.website' LIMIT 1;
 IF owner_id IS NOT NULL THEN
 IF EXISTS(SELECT 1 FROM public.get_practice_leaderboard('alltime',100) WHERE id=owner_id) THEN RAISE EXCEPTION 'Hidden owner leaked'; END IF;
 PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
 IF NOT EXISTS(SELECT 1 FROM public.get_practice_leaderboard('alltime',100) WHERE id=owner_id AND is_private) THEN RAISE EXCEPTION 'Missing private position'; END IF;
 END IF;
 END IF;
 IF has_function_privilege('anon','public.get_practice_leaderboard(text,integer)','EXECUTE') OR has_function_privilege('anon','public.get_my_practice_summary()','EXECUTE') OR has_function_privilege('anon','public.get_leaderboard_with_stats(integer)','EXECUTE') THEN RAISE EXCEPTION 'Anonymous access regression'; END IF;
 PERFORM set_config('request.jwt.claim.sub','',true);
END $$;