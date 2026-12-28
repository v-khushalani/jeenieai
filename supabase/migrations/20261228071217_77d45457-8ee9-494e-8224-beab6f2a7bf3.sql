CREATE OR REPLACE FUNCTION public.get_practice_leaderboard(p_period text DEFAULT 'alltime', limit_count integer DEFAULT 100)
RETURNS TABLE(id uuid, full_name text, avatar_url text, total_points integer, current_streak integer, total_questions bigint, accuracy numeric, leaderboard_rank bigint, is_private boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_since timestamptz;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF p_period NOT IN ('today','week','alltime') OR p_period IS NULL THEN RAISE EXCEPTION 'Invalid period'; END IF;
 v_since := CASE p_period WHEN 'today' THEN date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata' WHEN 'week' THEN now() - interval '7 days' ELSE NULL END;
 RETURN QUERY
 WITH stats AS (
 SELECT p.id, p.full_name, p.avatar_url, COALESCE(p.total_points,0)::integer points, COALESCE(p.current_streak,0)::integer streak,
 COUNT(a.id)::bigint questions,
 CASE WHEN COUNT(a.id)>0 THEN ROUND(100.0 * COUNT(a.id) FILTER (WHERE a.is_correct) / COUNT(a.id),1) ELSE NULL END acc,
 (lower(COALESCE(p.email,'')) IN ('user@jeenie.website','pro@jeenie.website','proplus@jeenie.website','educator@jeenie.website','admin@jeenie.website','super@jeenie.website') OR lower(COALESCE(p.email,'')) LIKE '%@jeenie.test' OR lower(COALESCE(p.email,'')) LIKE '%@jeenieapp.test' OR COALESCE(p.full_name,'') ILIKE 'test %' OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=p.id AND r.role IN ('admin','super_admin','educator'))) hidden
 FROM public.profiles p LEFT JOIN public.question_attempts a ON a.user_id=p.id AND COALESCE(a.mode,'practice') <> 'test' AND a.test_session_id IS NULL AND (v_since IS NULL OR a.created_at>=v_since) AND a.created_at<=now()
 GROUP BY p.id
 ), ranked AS (
 SELECT s.*, row_number() OVER (ORDER BY CASE WHEN p_period='alltime' THEN s.points ELSE s.questions END DESC, s.questions DESC, s.id) rk FROM stats s WHERE NOT s.hidden AND (s.questions>0 OR (p_period='alltime' AND s.points>0))
 ), visible AS (
 SELECT r.id,r.full_name,r.avatar_url,r.points,r.streak,r.questions,r.acc,r.rk,false private FROM ranked r WHERE r.rk<=LEAST(GREATEST(limit_count,1),100) OR r.id=auth.uid()
 UNION ALL
 SELECT s.id,s.full_name,s.avatar_url,s.points,s.streak,s.questions,s.acc,
 (1+(SELECT COUNT(*) FROM ranked r WHERE (CASE WHEN p_period='alltime' THEN r.points ELSE r.questions END) > (CASE WHEN p_period='alltime' THEN s.points ELSE s.questions END) OR ((CASE WHEN p_period='alltime' THEN r.points ELSE r.questions END) = (CASE WHEN p_period='alltime' THEN s.points ELSE s.questions END) AND (r.questions>s.questions OR (r.questions=s.questions AND r.id<s.id)))))::bigint, true FROM stats s WHERE s.id=auth.uid() AND NOT EXISTS(SELECT 1 FROM ranked r WHERE r.id=s.id)
 ) SELECT v.id,v.full_name,v.avatar_url,v.points,v.streak,v.questions,v.acc,v.rk,v.private FROM visible v ORDER BY v.rk;
END $$;
REVOKE ALL ON FUNCTION public.get_practice_leaderboard(text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_practice_leaderboard(text,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_leaderboard_with_stats(limit_count integer DEFAULT 100)
RETURNS TABLE(id uuid,full_name text,avatar_url text,total_points integer,current_streak integer,total_questions bigint,accuracy numeric)
LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT l.id,l.full_name,l.avatar_url,l.total_points,l.current_streak,l.total_questions,l.accuracy FROM public.get_practice_leaderboard('alltime',limit_count) l WHERE NOT l.is_private;
$$;
REVOKE ALL ON FUNCTION public.get_leaderboard_with_stats(integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_leaderboard_with_stats(integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_my_practice_summary()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; day_start timestamptz := date_trunc('day',now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 SELECT jsonb_build_object('total',COUNT(*),'correct',COUNT(*) FILTER(WHERE is_correct), 'today_total',COUNT(*) FILTER(WHERE created_at>=day_start),'today_correct',COUNT(*) FILTER(WHERE created_at>=day_start AND is_correct),'week_total',COUNT(*) FILTER(WHERE created_at>=now()-interval '7 days'),'week_correct',COUNT(*) FILTER(WHERE created_at>=now()-interval '7 days' AND is_correct),'previous_total',COUNT(*) FILTER(WHERE created_at>=now()-interval '14 days' AND created_at<now()-interval '7 days'),'previous_correct',COUNT(*) FILTER(WHERE created_at>=now()-interval '14 days' AND created_at<now()-interval '7 days' AND is_correct)) INTO result FROM public.question_attempts WHERE user_id=auth.uid() AND COALESCE(mode,'practice')<>'test' AND test_session_id IS NULL AND created_at<=now();
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.get_my_practice_summary() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_my_practice_summary() TO authenticated;