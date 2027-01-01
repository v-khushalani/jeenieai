import PyqExam from "@/components/test/PyqExam";
import { PaperImage,usePaperMedia } from '@/components/test/PaperMedia';
import { evaluatePaper,hasOptional, paperByHash,rules } from '@/lib/jeePaper';
import { snapshot, examScore } from '@/lib/examScore';
import { evaluateTest, validationClient } from '@/lib/testEvaluation';
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import LoadingScreen from '@/components/ui/LoadingScreen';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { writeEvidence } from '@/lib/plannerState';
import { invalidatePlannerCache } from '@/lib/plannerCache';
import safeLocalStorage from '@/utils/safeStorage';
import {
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Flag,
  BookOpen,
  Target,
  Timer,
  Trophy,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { testsAPI } from "@/services/api";
import { logger } from "@/utils/logger";
import { toast } from "sonner";
import { buildNtaLayout, ntaStatus } from '@/lib/ntaLayout';
import { NtaPalette, NtaSubjectTabs } from '@/components/test/NtaPalette';
import { getSubjectMarking, normalizeSubjectName } from '@/config/examPatterns';
import { formatSubjectDisplay } from '@/utils/subjectDisplay';
import { MathDisplay } from "@/components/admin/MathDisplay";
import { QuestionReportDialog, ReportButton } from '@/components/QuestionReportDialog';
import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
import 'katex/dist/katex.min.css';

interface Question {
  subject?: string | null;
  id: string;
  question: string;
  question_text?: string | null;
  question_image_url?: string | null;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  correct_options?: string[] | null;
  question_type?: string | null;
  numerical_answer?: number | null;
  numerical_tolerance?: number | null;
  explanation?: string;
  topic?: string;
  chapter?: string;
  difficulty?: string;
  subjects?: { name: string };
}

// Encode a multi-correct selection (e.g. ['A','C']) into a stored string "A,C"
const encodeMulti = (letters: string[]) => letters.slice().sort().join(',');
// Encode a numerical answer as "NUM:<value>"
const encodeNumerical = (v: string | number) => `NUM:${v}`;
const isNumericalSel = (s: string) => typeof s === 'string' && s.startsWith('NUM:');

interface TestSession {
  pyq?:boolean;
  paperHash?:string; ownerId?:string;
  id: string;
  title: string;
  subject?: string;
  questions: Question[];
  duration: number;
  startTime: string;
  groupTestId?: string;
  groupTestCode?: string;
  examPattern?: string;
  sessionId?: string;
  plannerTaskId?: string;
}

interface UserAnswer {
  questionId: string;
  selectedOption: string;
  timeSpent: number;
  isMarkedForReview: boolean;
}

const draftKey = (userId: string, session: TestSession) =>
  `test-draft:${userId}:${session.sessionId || session.id}:${session.startTime}`;

const LOCAL_TEST_HISTORY_KEY = 'local_test_history_v1';

const normalizeTestSession = (session: TestSession): TestSession => ({
  ...session,
  questions: Array.isArray(session.questions) ? session.questions : [],
});

const TestAttemptPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const media=usePaperMedia(testSession?.paperHash);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: string]: UserAnswer }>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [zoomed,setZoomed]=useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const submitting = React.useRef(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const reportsEnabled = useFeatureFlag('question_reports');
  const [reportingQuestionId, setReportingQuestionId] = useState<string | null>(null);
  const submitRef = React.useRef<(() => void) | undefined>(undefined);

  // Keep submitRef updated so the timer always calls the latest version
  submitRef.current = () => handleSubmitTest();

  // ── Test Strictness: prevent back navigation & tab close ──
  useEffect(() => {
    if (testSubmitted && !storageWarning) return;

    // Warn on tab close / refresh
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    // Intercept browser back button
    const handlePopState = () => {
      // Push state back so the user stays on the page
      window.history.pushState(null, '', window.location.href);
      setShowExitDialog(true);
    };

    // Push an extra history entry so "back" fires popstate instead of leaving
    window.history.pushState(null, '', window.location.href);

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [testSubmitted, storageWarning]);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please login to attempt tests");
      navigate("/login");
      return;
    }

    if (!user?.id) return;
    try {
      const routed = (location.state as { currentTest?: TestSession } | null)?.currentTest;
      const session = routed || JSON.parse(safeLocalStorage.getItem('currentTest') || 'null');
      if (!session?.questions?.length || (session.ownerId && session.ownerId !== user.id)) {
        throw Error('No active paper');
      }
      // Preserve the exact ordered paper and duration that were reserved, even offline.
      const paper = normalizeTestSession({ ...session, ownerId: user.id });
      const end = Date.parse(paper.startTime) + paper.duration * 60000;
      if (!Number.isFinite(end)) throw Error('Invalid test deadline');
      const saved = JSON.parse(safeLocalStorage.getItem(draftKey(user.id, paper)) || 'null');
      if (saved?.completed) {
        navigate('/tests', { replace: true });
        return;
      }
      setStorageWarning(!safeLocalStorage.setItem('currentTest', JSON.stringify(paper)));
      setUserAnswers(saved?.answers ?? {});
      setCurrentQuestionIndex(saved?.index>=0 && saved.index<paper.questions.length ? saved.index : 0);
      setPending(!!saved?.locked);
      setTestSubmitted(!!saved?.locked);
      setTimeRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
      setTestSession(paper);
      setQuestionStartTime(Date.now());
    } catch (error) {
      logger.error('Could not resume test', error);
      toast.error('Cannot restore this paper. No score was submitted.');
      navigate('/tests');
    }
  }, [location.state, testId, isAuthenticated, user?.id, navigate]);

  useEffect(() => {
    if (!testSession || !user?.id || testSubmitted || submitting.current) return;
    if (!safeLocalStorage.setItem(draftKey(user.id, testSession), JSON.stringify({ answers: userAnswers,index:currentQuestionIndex }))) {
      setStorageWarning(true);
    }
  }, [testSession, user?.id, testSubmitted, userAnswers,currentQuestionIndex]);

  useEffect(() => {
    if (!testSession || testSubmitted || !user?.id) return;
    const end = Date.parse(testSession.startTime) + testSession.duration * 60000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setTimeRemaining(left);
      if (!left) {
        window.clearInterval(timer);
        submitRef.current?.();
      }
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, [testSession, testSubmitted, user?.id]);

  useEffect(() => {
    if (!pending) return;
    const retry = () => submitRef.current?.();
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [pending]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAnswerSelect = async (option: string) => {
    if (!testSession) return;

    const currentQuestion = testSession.questions[currentQuestionIndex];
    const qType = currentQuestion.question_type || 'single_correct';
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    // For multi-correct: toggle option in/out of selection
    if (qType === 'multi_correct') {
      setUserAnswers((prev) => {
        const prevSel = prev[currentQuestion.id]?.selectedOption || '';
        const set = new Set(prevSel ? prevSel.split(',').filter(Boolean) : []);
        if (option === '') {
          set.clear();
        } else if (set.has(option)) {
          set.delete(option);
        } else {
          set.add(option);
        }
        return {
          ...prev,
          [currentQuestion.id]: {
            questionId: currentQuestion.id,
            selectedOption: encodeMulti(Array.from(set)),
            timeSpent,
            isMarkedForReview: prev[currentQuestion.id]?.isMarkedForReview || false,
          },
        };
      });
      return;
    }

    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        selectedOption: option,
        timeSpent,
        isMarkedForReview: prev[currentQuestion.id]?.isMarkedForReview || false,
      },
    }));
  };

  const optionalPaper=hasOptional(paperByHash(testSession?.paperHash));
  const sectionStart=Math.floor(currentQuestionIndex/30)*30+20;
  const sectionCount=testSession?.questions.slice(sectionStart,sectionStart+10)
    .filter(q=>userAnswers[q.id]?.selectedOption).length ?? 0;
  const handleNumericalChange = (value: string) => {
    if (!testSession) return;
    const currentQuestion = testSession.questions[currentQuestionIndex];
    if(optionalPaper && value.trim() && !userAnswers[currentQuestion.id]?.selectedOption && sectionCount>=5){
      toast.error('Clear one Section B answer in this subject before choosing another.');
      return;
    }
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        selectedOption: value.trim() === '' ? '' : encodeNumerical(value.trim()),
        timeSpent,
        isMarkedForReview: prev[currentQuestion.id]?.isMarkedForReview || false,
      },
    }));
  };

  const handleMarkForReview = () => {
    if (!testSession) return;

    const currentQuestion = testSession.questions[currentQuestionIndex];
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        questionId: currentQuestion.id,
        selectedOption: prev[currentQuestion.id]?.selectedOption || "",
        timeSpent: prev[currentQuestion.id]?.timeSpent || 0,
        isMarkedForReview: !prev[currentQuestion.id]?.isMarkedForReview,
      },
    }));
  };

  const navigateQuestion = (direction: "next" | "prev" | number) => {
    if (!testSession) return;

    let newIndex: number;
    if (typeof direction === "number") {
      newIndex = direction;
    } else {
      newIndex =
        direction === "next"
          ? Math.min(currentQuestionIndex + 1, testSession.questions.length - 1)
          : Math.max(currentQuestionIndex - 1, 0);
    }

    setZoomed(false);
    setCurrentQuestionIndex(newIndex);
    setQuestionStartTime(Date.now());
  };

  const handleSubmitTest = async () => {
    if (!testSession || !user || submitting.current) return;
    submitting.current = true;
    setPending(false);
    setShowSubmitConfirm(false);
    setShowExitDialog(false);
    setTestSubmitted(true);
    const key = draftKey(user.id, testSession);
    if (!safeLocalStorage.setItem(key, JSON.stringify({ answers: userAnswers, locked: true }))) {
      setStorageWarning(true);
    }
    try {
      const timeout = (ms: number) => {
        if (typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
        const controller = new AbortController();
        window.setTimeout(() => controller.abort(), ms);
        return controller.signal;
      };
      const validate = validationClient(
        async answers => supabase.rpc('validate_test_batch' as never, { p_answers: answers } as never)
          .abortSignal(timeout(30000)),
        async answer => supabase.rpc('validate_practice_answer', answer)
          .abortSignal(timeout(15000)),
      );
      const results = testSession.paperHash ? evaluatePaper(testSession.paperHash,testSession.questions,userAnswers) : await evaluateTest(testSession.questions, userAnswers, validate);
      const answered = results.filter(r => r.selectedOption && !('dropped' in r && r.dropped));
      const correctAnswers = answered.filter(r => r.isCorrect).length;
      const totalAnswered = answered.length;
      const totalTimeSpent = testSession.paperHash ? Math.max(0,Math.min(testSession.duration*60,Math.floor((Date.now()-Date.parse(testSession.startTime))/1000))) : answered.reduce((total, r) => total + r.timeSpent, 0);

      const paper = snapshot(results, testSession.examPattern, testSession.plannerTaskId);
      if(testSession.paperHash)paper.paperHash=testSession.paperHash;
      const summary = examScore(paper.rows, paper.exam);
      const percentage = summary.accuracy;
      let syncPending = false;
      let persistedSessionId: string | null = null;
      // Build the retry payload before either cloud write can fail.
      const attempts = answered.map(r => ({
        user_id: user.id,
        question_id: r.questionId,
        selected_option: r.selectedOption,
        is_correct: r.isCorrect,
        time_spent: r.timeSpent,
      }));

      const appendLocalHistory = () => {
        try {
          const historyEntry = {
            id: `local-${Date.now()}`,
            title: testSession.title || 'Mock Test',
            status: 'completed',
            score: summary.score,
            accuracy: summary.accuracy,
            correct_answers: correctAnswers,
            total_questions: testSession.questions.length,
            time_taken: totalTimeSpent,
            group_test_id: testSession.groupTestId || null,
            completed_at: new Date().toISOString(),
            started_at: testSession.startTime,
            created_at: new Date().toISOString(),
          };

          const existingRaw = safeLocalStorage.getItem(LOCAL_TEST_HISTORY_KEY + user.id);
          const existing = existingRaw ? JSON.parse(existingRaw) : [];
          const list = Array.isArray(existing) ? existing : [];
          const merged = [historyEntry, ...list].slice(0, 30);
          safeLocalStorage.setItem(LOCAL_TEST_HISTORY_KEY + user.id, JSON.stringify(merged));
        } catch (historyError) {
          logger.error('Failed to persist local test history:', historyError);
        }
      };

      try {
        // Save test session
        const currentSessionId = testSession.sessionId || null;
        const sessionResult = await testsAPI.saveTestSessionLegacy(
          user.id,
          formatSubjectDisplay(testSession.subject, testSession.title),
          testSession.questions.length,
          correctAnswers,
          totalTimeSpent,
          totalAnswered,
          testSession.groupTestId || undefined,
          currentSessionId || undefined, paper
        );

        if (sessionResult.error || !sessionResult.data?.id) {
          throw new Error(sessionResult.error?.message || 'Failed to save test session');
        }

        persistedSessionId = sessionResult.data.id;

        const attemptInserts = attempts.map(row => ({
          ...row, test_session_id: persistedSessionId, mode: 'test',
        }));

        if (attemptInserts.length > 0) {
          // Upsert with ignoreDuplicates so a race / retry never breaks the batch.
          // Unique constraint on (user_id, question_id) enforces "one attempt per question, forever".
          const { error: attemptsError } = await supabase
            .from('question_attempts')
            .upsert(attemptInserts, { onConflict: 'user_id,question_id', ignoreDuplicates: true });
          if (attemptsError) {
            throw attemptsError;
          }
        }

        logger.info('Test results saved to database');
      } catch (dbError) {
        logger.error("Database save error:", dbError);
        const queued = testsAPI.queuePendingTestSync({
          userId: user.id,
          subject: formatSubjectDisplay(testSession.subject, testSession.title),
          totalQuestions: testSession.questions.length,
          correctAnswers,
          totalTime: totalTimeSpent,
          attemptedQuestions: totalAnswered,
          groupTestId: testSession.groupTestId || undefined,
          sessionId: persistedSessionId || testSession.sessionId || null,
          attempts, paper,
        });
        if (!queued) throw dbError;
        appendLocalHistory();
        syncPending = true;
        toast.error("Cloud save failed. Result is stored locally and visible in Tests history.");
      }

      const savedResults = safeLocalStorage.setItem(
        "testResults",
        JSON.stringify({
          scoreSummary: summary,
          paperHash:testSession.paperHash,ownerId:user.id,
          testTitle: testSession.title,
          totalQuestions: testSession.questions.length,
          answeredQuestions: totalAnswered,
          correctAnswers,
          percentage: percentage.toFixed(1),
          timeSpent: totalTimeSpent,
          results,
          questions: testSession.questions,
          completedAt: new Date().toISOString(),
          groupTestCode: testSession.groupTestCode || null,
          examPattern: testSession.examPattern || null,
          sessionId: persistedSessionId || testSession.sessionId || null,
        })
      );

      if (!savedResults && !persistedSessionId) throw Error('Could not save result');
      safeLocalStorage.setItem(key, JSON.stringify({ completed: true }));
      safeLocalStorage.removeItem("currentTest");
      if (!savedResults) safeLocalStorage.removeItem('testResults');
      if (testSession.plannerTaskId) writeEvidence(user.id, testSession.plannerTaskId, { questionIds: [], reviewed: true });
      invalidatePlannerCache(user.id);
      if (!syncPending) toast.success("Test submitted successfully!");
      navigate(persistedSessionId ? `/test-results/${persistedSessionId}` : "/test-results");

    } catch (error) {
      logger.error("Test submission failed:", error);
      submitting.current = false;
      setPending(true);
    }
  };
  
  const getQuestionStatus = (questionIndex: number) => {
    if (!testSession) return "not-visited";

    const question = testSession.questions[questionIndex];
    const userAnswer = userAnswers[question.id];

    if (!userAnswer) return "not-visited";
    if (userAnswer.isMarkedForReview) return "marked-for-review";
    if (userAnswer.selectedOption) return "answered";
    // Visited but not answered - show as "not-answered"
    return "not-answered";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "answered":
        return "bg-green-500 text-white";
      case "marked-for-review":
        return "bg-yellow-500 text-white";
      case "not-answered":
        return "bg-red-500 text-white";
      default:
        return "bg-muted text-foreground";
    }
  };

  if (!testSession) {
    return <LoadingScreen pageName="Test" message="Loading your test..." />;
  }

  if (testSubmitted) {
    return (
      <main className="min-h-dvh grid place-items-center p-6 bg-background text-foreground">
        <div className="max-w-md space-y-4 text-center" role="status">
          <h1 className="text-xl font-semibold">{pending ? 'Evaluation pending' : 'Checking your answers…'}</h1>
          <p>{pending ? 'We could not finish checking or saving your submission. No provisional score has been assigned. Retry when connected. If this continues, contact support.' : 'Please keep this tab open.'}</p>
          <p>{storageWarning ? 'Device storage unavailable. Keep this tab open to preserve answers.' : 'Your answers are locked and saved on this device.'}</p>
          {pending && <Button onClick={handleSubmitTest}>Retry evaluation</Button>}
        </div>
      </main>
    );
  }

  if(media.status)return media.status;
  const frame=media.rows?.[currentQuestionIndex];
  const currentQuestion = testSession.questions[currentQuestionIndex];
  
  // Guard against empty questions array
  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">No questions available in this test.</p>
          <Button onClick={() => navigate('/tests')} className="mt-4">Back to Tests</Button>
        </div>
      </div>
    );
  }

  const userAnswer = userAnswers[currentQuestion.id];
  const answeredCount = Object.values(userAnswers).filter((a) => a.selectedOption).length;
  const markedCount = Object.values(userAnswers).filter((a) => a.isMarkedForReview).length;
  const ntaLayout = buildNtaLayout(testSession.questions);
  const isNta = /full syllabus|pyq/i.test(testSession.title || '') && ntaLayout.length > 1;
  const activeSubject = normalizeSubjectName((currentQuestion as any).subject) || 'General';
  const activeSection = ntaLayout.find((s) => s.subject === activeSubject)?.sections
    .find((sec) => sec.indices.includes(currentQuestionIndex))?.label;
  const sourcePaper=paperByHash(testSession.paperHash);
  const ntaMarking = sourcePaper?rules(sourcePaper,currentQuestionIndex):getSubjectMarking(testSession.examPattern, activeSubject);
  const ntaStatusOf = (i: number) => ntaStatus(userAnswers[testSession.questions[i].id]);
  if(testSession.pyq || testSession.paperHash || /· PYQ (Mock|Practice)$/.test(testSession.title)){
    return <>
      <PyqExam title={testSession.title} candidate={user?.user_metadata?.full_name||user?.user_metadata?.name||'Candidate'}
        index={currentQuestionIndex} questions={testSession.questions} answers={userAnswers}
        rows={media.rows} loading={media.status} optional={optionalPaper} remaining={timeRemaining}
        warning={storageWarning} marks={ntaMarking} unscored={sourcePaper?.key[currentQuestionIndex]==='U'}
        confirm={showSubmitConfirm||showExitDialog} ask={()=>setShowSubmitConfirm(true)}
        close={()=>{setShowSubmitConfirm(false);setShowExitDialog(false)}} submit={handleSubmitTest}
        report={reportsEnabled&&<ReportButton onClick={()=>setReportingQuestionId(currentQuestion.id)}/>}
        move={(target,response)=>{
          const id=currentQuestion.id;
          const elapsed=Math.max(0,Math.floor((Date.now()-questionStartTime)/1000));
          setUserAnswers(prev=>({...prev,[id]:{
            questionId:id,selectedOption:'',isMarkedForReview:false,...prev[id],...response,
            timeSpent:(prev[id]?.timeSpent||0)+elapsed
          }}));
          navigateQuestion(target);
        }}/>
      {reportingQuestionId&&<QuestionReportDialog questionId={reportingQuestionId}
        questionText={currentQuestion.question} onClose={()=>setReportingQuestionId(null)}/>}
    </>;
  }

  return (
    <div className="h-dvh overflow-hidden bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col">
      {storageWarning && <p role="alert">Storage unavailable. Keep this tab open to preserve your answers.</p>}
      {/* Header */}
      <div className="bg-white shadow-md border-b p-3 sm:p-4 shrink-0 dark:bg-slate-900 dark:border-slate-700">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExitDialog(true)}
              className="text-xs sm:text-sm"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              Exit
            </Button>
            <div className="hidden sm:block">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {testSession.questions.length}
              </p>
            </div>
          </div>

          {/* Center Branding */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center space-x-2">
            <img 
              src="/logo.png" 
              alt="JEEnie Logo" 
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg"
            />
            <div>
              <span className="text-lg sm:text-xl font-bold text-primary">JEEnie</span>
            </div>
          </div>

          {/* Timer & Mobile Palette Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="text-center">
              <div
                className={`text-base sm:text-xl font-bold transition-all ${
                  timeRemaining < 300 
                    ? "text-red-600 animate-pulse scale-110" 
                    : "text-primary"
                }`}
              >
                {formatTime(timeRemaining)}
              </div>
              <div className="text-xs text-muted-foreground hidden sm:block">Time Left</div>
            </div>

            {/* Mobile Palette Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMobilePalette(!showMobilePalette)}
              className="lg:hidden"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="container mx-auto px-3 sm:px-4 h-full py-2 sm:py-4">
          <div className="grid lg:grid-cols-4 gap-3 sm:gap-4 h-full">
            {/* Question Panel */}
            <div className="lg:col-span-3 flex flex-col min-h-0 min-w-0 overflow-hidden">
              {isNta && (
                <NtaSubjectTabs layout={ntaLayout} activeSubject={activeSubject} onPick={navigateQuestion} />
              )}
              {/* Question Card */}
              <Card key={currentQuestion.id} className="flex-1 overflow-y-auto min-h-0 mb-0 dark:bg-slate-900 dark:border-slate-700">
                <CardHeader className="pb-2 sm:pb-3 sticky top-0 bg-card z-5 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-base sm:text-lg">
                        Question {currentQuestionIndex + 1}
                      </CardTitle>
                      {isNta && (
                        <>
                          <Badge variant="secondary">{activeSubject} · {activeSection}</Badge>
                          <Badge variant="outline">{sourcePaper?.key[currentQuestionIndex]==="U" ? "Unscored · disputed key" : `+${ntaMarking.correctMarks} / ${ntaMarking.incorrectMarks}`}</Badge>
                        </>
                      )}
                    </div>
                    {frame && <Button size="sm" variant="outline" aria-pressed={zoomed} onClick={()=>setZoomed(!zoomed)}>{zoomed?"Fit":"Zoom"}</Button>}
                    {reportsEnabled && <ReportButton onClick={() => setReportingQuestionId(currentQuestion.id)} />}
                  </div>
                </CardHeader>
                <CardContent className={zoomed?"pt-3 min-w-[960px]":"pt-3"}>
                  <div className="text-sm sm:text-base leading-relaxed mb-4">
                    {frame?<PaperImage row={frame}/>:<MathDisplay text={currentQuestion.question_text || currentQuestion.question} />}
                  </div>

                  {currentQuestion.question_image_url && (
                    <div className="mb-4 flex justify-center">
                      <img
                        src={currentQuestion.question_image_url}
                        alt="Question diagram"
                        loading="lazy"
                        className="max-h-72 sm:max-h-96 rounded-lg border border-border object-contain bg-background"
                      />
                    </div>
                  )}

                  {(() => {
                    const qType = currentQuestion.question_type || 'single_correct';

                    // Numerical input
                    if (qType === 'numerical_int' || qType === 'numerical_decimal' || qType === 'numerical') {
                      const stored = userAnswer?.selectedOption || '';
                      const numVal = isNumericalSel(stored) ? stored.slice(4) : '';
                      return (
                        <div className="space-y-2">
                          <label className="text-xs text-muted-foreground font-medium">
                            Enter your numerical answer {optionalPaper && <span>· {sectionCount}/5 selected in this subject</span>}
                          </label>
                          <input
                            type="number"
                            inputMode="decimal"
                            step={qType === 'numerical_int' ? '1' : 'any'}
                            value={numVal}
                            onChange={(e) => handleNumericalChange(e.target.value)}
                            placeholder="e.g. 42"
                            className="w-full p-3 rounded-lg border-2 border-border bg-background text-base focus:border-primary focus:outline-none"
                          />
                        </div>
                      );
                    }

                    // Multi-correct or single-correct buttons
                    const isMulti = qType === 'multi_correct';
                    const selectedSet = new Set(
                      isMulti
                        ? (userAnswer?.selectedOption || '').split(',').filter(Boolean)
                        : userAnswer?.selectedOption
                          ? [userAnswer.selectedOption]
                          : []
                    );

                    return (
                      <>
                        {isMulti && (
                          <p className="text-xs text-muted-foreground mb-2">Select all correct options{sourcePaper?' · +1 per correct choice in a proper subset, −2 for any wrong choice':''}</p>
                        )}
                        <div className="space-y-2 sm:space-y-3">
                          {["A", "B", "C", "D"].map((option) => {
                            const optionText = currentQuestion[
                              `option_${option.toLowerCase()}` as keyof Question
                            ] as string;
                            if (!optionText) return null;
                            const isSelected = selectedSet.has(option);

                            return (
                              <button
                                key={option}
                                onClick={() => handleAnswerSelect(option)}
                                className={`w-full p-3 sm:p-4 text-left rounded-lg border-2 transition-all ${
                                  isSelected
                                    ? "border-primary bg-blue-50 text-primary dark:bg-blue-950/30 dark:text-blue-200"
                                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                                }`}
                              >
                                <div className="flex items-center space-x-3">
                                  <div
                                    className={`w-5 h-5 sm:w-6 sm:h-6 ${isMulti ? 'rounded' : 'rounded-full'} border-2 flex items-center justify-center text-xs sm:text-sm ${
                                      isSelected
                                        ? "border-primary bg-primary text-white"
                                        : "border-gray-400 dark:border-slate-500"
                                    }`}
                                  >
                                    {isSelected && isMulti ? '✓' : option}
                                  </div>
                                  <span className="text-sm sm:text-base min-w-0">
                                    {frame?<PaperImage row={frame} option={option}/>:<MathDisplay text={optionText} />}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* Navigation - fixed at bottom */}
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t bg-white px-3 py-2 sm:py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] dark:bg-slate-900 dark:border-slate-700 dark:shadow-[0_-2px_8px_rgba(0,0,0,0.3)]">
                <Button
                  variant="outline"
                  onClick={() => navigateQuestion("prev")}
                  disabled={currentQuestionIndex === 0}
                  size="sm"
                  className="text-xs sm:text-sm min-w-[90px]"
                >
                  <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  <span className="hidden sm:inline">Previous</span>
                  <span className="sm:hidden">Prev</span>
                </Button>

                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={userAnswer?.isMarkedForReview ? "default" : "outline"}
                    onClick={handleMarkForReview}
                    size="sm"
                    className="text-xs sm:text-sm min-w-[84px]"
                  >
                    <Flag className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-1" />
                    <span className="hidden sm:inline">
                      {userAnswer?.isMarkedForReview ? "Unmark" : "Mark"}
                    </span>
                  </Button>

                  <Button
                    onClick={() => handleAnswerSelect("")}
                    variant="outline"
                    size="sm"
                    className="text-xs sm:text-sm flex"
                  >
                    Clear
                  </Button>
                </div>

                {currentQuestionIndex === testSession.questions.length - 1 ? (
                  <Button
                    onClick={() => setShowSubmitConfirm(true)}
                    className="bg-green-600 hover:bg-green-700"
                    size="sm"
                    type="button"
                  >
                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    Submit
                  </Button>
                ) : (
                  <Button
                    onClick={() => navigateQuestion("next")}
                    className="bg-primary"
                    size="sm"
                    type="button"
                  >
                    Next
                    <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                  </Button>
                )}
              </div>
            </div>

            {/* Desktop Sidebar - Question Palette */}
            <div className="hidden lg:flex flex-col h-full">
              <Card className="flex-1 overflow-y-auto">
                <CardHeader>
                  <CardTitle className="text-base">Question Palette</CardTitle>
                </CardHeader>
                <CardContent>
                  {isNta ? (
                    <NtaPalette layout={ntaLayout} activeSubject={activeSubject} current={currentQuestionIndex} statusOf={ntaStatusOf} onPick={navigateQuestion} />
                  ) : (<>
                  <div className={`grid gap-1.5 mb-4 ${
                    testSession.questions.length > 50 ? 'grid-cols-10' : 'grid-cols-5'
                  }`}>
                    {testSession.questions.map((_, index) => {
                      const status = getQuestionStatus(index);
                      const isCurrent = index === currentQuestionIndex;

                      return (
                        <button
                          key={index}
                          onClick={() => navigateQuestion(index)}
                          className={`${
                            testSession.questions.length > 50 ? 'w-7 h-7 text-[10px]' : 'w-8 h-8 text-xs'
                          } rounded border-2 transition-all ${
                            isCurrent
                              ? "border-primary scale-110"
                              : "border-transparent"
                          } ${getStatusColor(status)}`}
                        >
                          {index + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span>Answered</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                      <span>Marked</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-red-500 rounded"></div>
                      <span>Not Answered</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-gray-200 rounded dark:bg-slate-700"></div>
                      <span>Not Visited</span>
                    </div>
                  </div>
                  </>)}

                  {/* Stats */}
                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div>
                        <div className="font-bold text-green-600">{answeredCount}</div>
                        <div className="text-xs">Done</div>
                      </div>
                      <div>
                        <div className={`font-bold ${isNta ? "text-violet-600" : "text-yellow-600"}`}>{markedCount}</div>
                        <div className="text-xs">Marked</div>
                      </div>
                      <div>
                        <div className="font-bold text-muted-foreground">
                          {(optionalPaper ? 75 : testSession.questions.length) - answeredCount}
                        </div>
                        <div className="text-xs">Left</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <Button
                onClick={() => setShowSubmitConfirm(true)}
                className="w-full bg-green-600 hover:bg-green-700 mt-3"
                size="lg"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Submit Test
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Question Palette Slider */}
      {showMobilePalette && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setShowMobilePalette(false)}
        >
          <div 
            className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out overflow-y-auto dark:bg-slate-900 dark:shadow-black/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Question Palette</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMobilePalette(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {isNta ? (
                <>
                  <NtaSubjectTabs layout={ntaLayout} activeSubject={activeSubject} onPick={navigateQuestion} />
                  <div className="border-b mb-4">
                    <NtaPalette big layout={ntaLayout} activeSubject={activeSubject} current={currentQuestionIndex} statusOf={ntaStatusOf}
                      onPick={(i) => { navigateQuestion(i); setShowMobilePalette(false); }} />
                  </div>
                </>
              ) : (<>
              {/* Question Grid */}
              <div className={`grid gap-2 mb-4 ${
                testSession.questions.length > 50 ? 'grid-cols-6' : 'grid-cols-5'
              }`}>
                {testSession.questions.map((_, index) => {
                  const status = getQuestionStatus(index);
                  const isCurrent = index === currentQuestionIndex;

                  return (
                    <button
                      key={index}
                      onClick={() => {
                        navigateQuestion(index);
                        setShowMobilePalette(false);
                      }}
                      className={`${
                        testSession.questions.length > 50 ? 'w-10 h-10 text-xs' : 'w-12 h-12 text-sm'
                      } rounded border-2 transition-all ${
                        isCurrent
                          ? "border-primary scale-110 ring-2 ring-primary"
                          : "border-transparent"
                      } ${getStatusColor(status)}`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-sm mb-4 pb-4 border-b">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-green-500 rounded"></div>
                  <span>Answered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-yellow-500 rounded"></div>
                  <span>Marked for Review</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-red-500 rounded"></div>
                  <span>Not Answered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-muted rounded"></div>
                  <span>Not Visited</span>
                </div>
              </div>
              </>)}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-lg">
                  <div className="font-bold text-xl text-green-600">{answeredCount}</div>
                  <div className="text-xs text-muted-foreground">Done</div>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-950/30 p-3 rounded-lg">
                  <div className="font-bold text-xl text-yellow-600">{markedCount}</div>
                  <div className="text-xs text-muted-foreground">Marked</div>
                </div>
                <div className="bg-muted/60 dark:bg-muted/30 p-3 rounded-lg">
                  <div className="font-bold text-xl text-muted-foreground">
                    {(optionalPaper ? 75 : testSession.questions.length) - answeredCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Left</div>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={() => {
                  setShowMobilePalette(false);
                  setShowSubmitConfirm(true);
                }}
                className="w-full bg-green-600 hover:bg-green-700 mt-4"
                size="lg"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Submit Test
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Dialog */}
      {showExitDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center text-base sm:text-lg">
                <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                Exit Test?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-2">
                Are you sure you want to exit? Your test will be <strong>auto-submitted</strong> with your current answers.
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Answered: {Object.values(userAnswers).filter(a => a.selectedOption).length} / {optionalPaper ? 75 : testSession?.questions.length || 0}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowExitDialog(false)}
                  className="flex-1 text-sm"
                >
                  Continue Test
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setShowExitDialog(false);
                    handleSubmitTest();
                  }}
                  className="flex-1 text-sm"
                >
                  Submit & Exit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Submit Confirmation Dialog */}
      {showSubmitConfirm && testSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center text-base sm:text-lg">
                <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                Submit Test?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Once submitted you can't change your answers. Please check the summary below.
              </p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-muted/60 dark:bg-muted/30 p-3 rounded-lg text-center">
                  <div className="font-bold text-xl">{testSession.questions.length}</div>
                  <div className="text-xs text-muted-foreground">Total Questions</div>
                </div>
                <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-lg text-center">
                  <div className="font-bold text-xl text-green-600">
                    {Object.values(userAnswers).filter(a => a.selectedOption).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Answered</div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-950/30 p-3 rounded-lg text-center">
                  <div className="font-bold text-xl text-orange-600">
                    {(optionalPaper ? 75 : testSession.questions.length) - Object.values(userAnswers).filter(a => a.selectedOption).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Unanswered</div>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-950/30 p-3 rounded-lg text-center">
                  <div className="font-bold text-xl text-yellow-600">
                    {Object.values(userAnswers).filter(a => a.isMarkedForReview).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Marked for Review</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 text-sm"
                >
                  Continue Test
                </Button>
                <Button
                  onClick={handleSubmitTest}
                  className="flex-1 text-sm bg-green-600 hover:bg-green-700"
                >
                  Confirm & Submit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}



      {/* Report Dialog */}
      {reportingQuestionId && (
        <QuestionReportDialog
          questionId={reportingQuestionId}
          questionText={currentQuestion?.question}
          onClose={() => setReportingQuestionId(null)}
        />
      )}
    </div>
  );
};

export default TestAttemptPage;
