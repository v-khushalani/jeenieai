import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { getDaysUntilDate } from '@/utils/examTimeline';
import { useExamDates } from './useExamDates';
export function useStudentTarget(userId?: string, examName?: string | null) {
  const exam = /^jee( mains?)?$/i.test(examName || 'JEE')
    ? 'JEE'
    : examName || 'JEE';
  const { getExamDate } = useExamDates();
  const [record, setRecord] = useState({ scope: '', date: '' });
  const scope = userId + '|' + exam;
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    supabase
      .from('student_exam_targets')
      .select('target_date')
      .eq('user_id', userId)
      .eq('exam', exam)
      .maybeSingle()
      .then(({ data }) => {
        if (active && data) setRecord({ scope, date: data.target_date });
      });
    return () => {
      active = false;
    };
  }, [userId, exam, scope]);
  const personal = record.scope === scope ? record.date : '';
  const date = personal || getExamDate(exam);
  async function save(next: string) {
    if (!userId || getDaysUntilDate(next) === null) return false;
    const { error } = await supabase
      .from('student_exam_targets')
      .upsert({ user_id: userId, exam, target_date: next });
    if (!error) setRecord({ scope, date: next });
    return !error;
  }
  return { date, days: getDaysUntilDate(date, now), save };
}
