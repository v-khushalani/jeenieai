import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import PointsService from '@/services/pointsService';
import StreakService from '@/services/streakService';
import { logger } from '@/utils/logger';
import { normalizeProgram, PROGRAM_SUBJECTS } from '@/utils/programConfig';
import { parseGrade } from '@/utils/gradeParser';
import { summarizePractice, type PracticeSummary } from '@/lib/practiceStats';

export interface UserStats {
  totalQuestions: number;
  questionsToday: number;
  questionsWeek: number;
  correctAnswers: number;
  accuracy: number;
  todayAccuracy: number | null;
  weeklyAccuracy: number | null;
  accuracyChange: number | null;
  streak: number;
  rank: number | null;
  rankChange: number | null;
  percentile: number | null;
  todayGoal: number;
  todayProgress: number;
  weakestTopic: string;
  strongestTopic: string;
  avgQuestionsPerDay: number;
  topRankersAvg: number | null;
  subjectStats: Record<string, { correct: number; total: number }>;
  pointsToNext: number;
  currentLevel: number;
  totalPoints: number;
}

export const useUserStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUserData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Recalibrate the dynamic daily goal (streak target) from recent activity.
      // No-op if the user locked / disabled the smart goal, or already synced today.
      await StreakService.refreshDynamicGoal(user.id).catch(() => null);

      // PARALLEL: fetch everything independent in one round-trip batch.
      const [
        profileRes,
        attemptsRes,
        summaryRes,
        leaderboardRes,
        levelInfoRes,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, current_streak, daily_goal, total_points, total_questions_solved, overall_accuracy, target_exam, grade")
          .eq("id", user.id)
          .single(),
        supabase
          .from("question_attempts")
          .select("is_correct, created_at, question_id, mode")
          .eq("user_id", user.id)
          .or("mode.is.null,mode.neq.test")
          .is("test_session_id", null)
          .order("created_at", { ascending: false })
          .limit(3000),
        supabase.rpc('get_my_practice_summary'),
        Promise.resolve(supabase.rpc('get_leaderboard_with_stats', { limit_count: 100 })).catch(() => ({ data: null } as any)),
        PointsService.getUserPoints(user.id).catch(() => null),
      ]);

      const { data: profileData, error: profileError } = profileRes as any;
      if (profileError) { logger.error("Profile fetch error:", profileError); throw profileError; }
      setProfile(profileData);

      const { data: practiceAttempts, error: attemptsError } = attemptsRes as any;
      if (attemptsError) { logger.error("Attempts fetch error:", attemptsError); throw attemptsError; }

      // PARALLEL question metadata chunks (was a serial await loop).
      const questionIds = [...new Set((practiceAttempts || []).map((a: any) => a.question_id))] as string[];
      const questionMeta: Record<string, any> = {};
      if (questionIds.length > 0) {
        const chunks: string[][] = [];
        for (let i = 0; i < questionIds.length; i += 500) chunks.push(questionIds.slice(i, i + 500));
        const metaResults = await Promise.all(
          chunks.map(chunk =>
            supabase.from("questions_public").select("id, subject, topic, chapter").in("id", chunk)
          )
        );
        metaResults.forEach(({ data: qData }: any) => {
          (qData || []).forEach((q: any) => { questionMeta[q.id] = q; });
        });
      }

      const attempts = (practiceAttempts || []).map(a => ({
        ...a,
        subject: questionMeta[a.question_id]?.subject || null,
        topic: questionMeta[a.question_id]?.topic || null,
        chapter: questionMeta[a.question_id]?.chapter || null,
      }));

      if (summaryRes.error) throw summaryRes.error;
      const summary = summaryRes.data as unknown as PracticeSummary;
      if (!summary) throw new Error('Practice statistics unavailable');
      const recent = summarizePractice(summary);
      const totalQuestions = Number(summary.total);
      const correctAnswers = Number(summary.correct);
      const accuracy = recent.accuracy ?? 0;
      const todayTotal = Number(summary.today_total);
      const todayAccuracy = recent.todayAccuracy;
      const weeklyAccuracy = recent.weeklyAccuracy;
      const accuracyChange = recent.accuracyChange;
      const attemptsWithDate = attempts.map(a => ({ ...a, parsedDate: new Date(a.created_at) }))
        .filter(a => !isNaN(a.parsedDate.getTime()));

      const streak = profileData.current_streak || 0;

      // Topic/Subject breakdown — limit subjects to the user's exam track
      // (e.g. JEE → P/C/M only, NEET → P/C/B). Prevents legacy attempts in
      // other subjects from showing up (e.g. Biology for a JEE student).
      const userProgram = normalizeProgram(profileData?.target_exam);
      const userGradeNum = parseGrade(profileData?.grade || 12);
      const allowedSubjects = new Set(
        (userGradeNum >= 11 ? (PROGRAM_SUBJECTS[userProgram] || []) : (PROGRAM_SUBJECTS['Class'] || []))
          .map(s => s.toLowerCase())
      );

      const topicStats: Record<string, { correct: number; total: number }> = {};
      const subjectStats: Record<string, { correct: number; total: number }> = {};
      attemptsWithDate.forEach(attempt => {
        const rawTopic = attempt.topic;
        const subject = attempt.subject;
        const chapter = attempt.chapter;

        // If topic is missing or generic (General/Misc), prefer chapter name for clarity
        const topicLabel = rawTopic && !['general','miscellaneous','misc'].includes(String(rawTopic).toLowerCase())
          ? rawTopic
          : (chapter ? `General — ${chapter}` : 'General');

        if (topicLabel) {
          if (!topicStats[topicLabel]) topicStats[topicLabel] = { correct: 0, total: 0 };
          topicStats[topicLabel].total++;
          if (attempt.is_correct) topicStats[topicLabel].correct++;
        }

        if (subject && allowedSubjects.has(String(subject).toLowerCase())) {
          if (!subjectStats[subject]) subjectStats[subject] = { correct: 0, total: 0 };
          subjectStats[subject].total++;
          if (attempt.is_correct) subjectStats[subject].correct++;
        }
      });

      let weakestTopic = "Not enough data";
      let strongestTopic = "Not enough data";
      let lowestAccuracy = 100;
      let highestAccuracy = 0;
      Object.entries(topicStats).forEach(([topic, s]) => {
        if (s.total >= 5) {
          const acc = (s.correct / s.total) * 100;
          if (acc < lowestAccuracy) { lowestAccuracy = acc; weakestTopic = topic; }
          if (acc > highestAccuracy) { highestAccuracy = acc; strongestTopic = topic; }
        }
      });

      const profileGoal = profileData?.daily_goal || 15;

      // Days active
      const earliestAttempt = attemptsWithDate.length > 0
        ? attemptsWithDate.reduce((prev, curr) =>
            new Date(prev.parsedDate) < new Date(curr.parsedDate) ? prev : curr
          )
        : null;
      let daysActive = 1;
      if (earliestAttempt) {
        const diff = Math.ceil(
          (new Date().setHours(0, 0, 0, 0) - new Date(earliestAttempt.parsedDate).setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24)
        );
        daysActive = Math.max(1, diff);
      }

      const avgQuestionsPerDay = Math.round(totalQuestions / daysActive);

      // Leaderboard
      let rank: number | null = null;
      let percentile: number | null = null;
      let topRankersAvg: number | null = null;

      try {
        const leaderboard = (leaderboardRes as any)?.data;
        if (Array.isArray(leaderboard)) {
          const idx = leaderboard.findIndex((p: any) => p.id === user.id);
          rank = idx >= 0 ? idx + 1 : null;
          percentile = idx >= 0 && leaderboard.length > 0
            ? Math.round(((leaderboard.length - idx) / leaderboard.length) * 10000) / 100
            : null;

          const topSlice = leaderboard.slice(0, 10);
          if (topSlice.length > 0) {
            const sum = topSlice.reduce((acc: number, p: any) => acc + (p.total_points || 0), 0);
            topRankersAvg = Math.round(sum / topSlice.length);
          }
        }
      } catch (err) {
        logger.error("Error computing leaderboard metrics:", err);
      }

      // Points and level (already fetched in parallel above)
      const totalPoints = profileData?.total_points || 0;
      const levelInfo = (levelInfoRes as any) || await PointsService.getUserPoints(user.id);
      const pointsToNext = levelInfo?.levelInfo?.pointsToNext ?? 0;
      const currentLevel = (() => {
        const levelName = levelInfo?.level;
        const levelMap: Record<string, number> = {
          'BEGINNER': 1, 'LEARNER': 2, 'ACHIEVER': 3, 'EXPERT': 4, 'MASTER': 5, 'LEGEND': 6
        };
        return levelMap[levelName] || 1;
      })();

      setStats({
        totalQuestions,
        questionsToday: todayTotal,
        questionsWeek: Number(summary.week_total),
        correctAnswers,
        accuracy,
        todayAccuracy,
        weeklyAccuracy,
        accuracyChange,
        streak,
        rank,
        rankChange: null,
        percentile,
        todayGoal: profileGoal,
        todayProgress: todayTotal,
        weakestTopic,
        strongestTopic,
        avgQuestionsPerDay,
        topRankersAvg,
        subjectStats,
        pointsToNext,
        currentLevel,
        totalPoints,
      });
    } catch (err) {
      logger.error("Error loading user data:", err);
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // Real-time subscription
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('user-stats-realtime')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        () => {
          loadUserData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, loadUserData]);

  return {
    stats,
    profile,
    loading,
    error,
    refresh: loadUserData,
  };
};
