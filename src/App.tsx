import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { LoginView } from './components/LoginView';
import { ExamView } from './components/ExamView';
import { ResultView } from './components/ResultView';
import { PASS_PERCENTAGE, QUESTION_BANK } from './data/questions';
import type { ExamAttempt, ExamStage, StudentInfo } from './types/cbt';

const STORAGE_KEY = 'my_school_cbt_recent_attempts_v1';

function loadRecentAttempts(): ExamAttempt[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [stage, setStage] = useState<ExamStage>('login');
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  const [currentAttempt, setCurrentAttempt] = useState<ExamAttempt | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<ExamAttempt[]>(loadRecentAttempts);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recentAttempts));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [recentAttempts]);

  const handleStartExam = useCallback((info: StudentInfo) => {
    setStudentInfo(info);
    setAttemptKey((prev) => prev + 1);
    setShowSubmitModal(false);
    setStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmitExam = useCallback(
    (userAnswers: (number | null)[], timeSpentSeconds: number, timedOut: boolean) => {
      if (!studentInfo) return;
      const questions = QUESTION_BANK[studentInfo.subject];
      let scoreCount = 0;
      questions.forEach((q, idx) => {
        if (userAnswers[idx] === q.answer) {
          scoreCount += 1;
        }
      });

      const percentage = Math.round((scoreCount / questions.length) * 100);
      const attempt: ExamAttempt = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        studentName: studentInfo.name,
        studentClass: studentInfo.studentClass,
        subject: studentInfo.subject,
        scoreCount,
        totalQuestions: questions.length,
        percentage,
        passed: percentage >= PASS_PERCENTAGE,
        timeSpentSeconds,
        submittedAt: new Date().toISOString(),
        userAnswers,
        timedOut,
      };

      setShowSubmitModal(false);
      setCurrentAttempt(attempt);
      setRecentAttempts((prev) => [attempt, ...prev].slice(0, 10));
      setStage('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [studentInfo]
  );

  const handleTakeAnotherTest = useCallback(() => {
    setShowSubmitModal(false);
    setStage('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRetrySameSubject = useCallback(() => {
    if (!studentInfo) return;
    setAttemptKey((prev) => prev + 1);
    setShowSubmitModal(false);
    setStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [studentInfo]);

  const handleClearHistory = useCallback(() => {
    setRecentAttempts([]);
  }, []);

  const handleScrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const activeQuestions = studentInfo ? QUESTION_BANK[studentInfo.subject] : [];

  return (
    <div id="top" className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        stage={stage}
        studentInfo={studentInfo}
        onStartNewTest={handleTakeAnotherTest}
        onRequestSubmitExam={() => setShowSubmitModal(true)}
        onScrollToSection={handleScrollToSection}
      />

      <div className="flex-1">
        {stage === 'login' && (
          <LoginView
            initialStudentInfo={studentInfo}
            recentAttempts={recentAttempts}
            onStartExam={handleStartExam}
            onClearHistory={handleClearHistory}
          />
        )}

        {stage === 'exam' && studentInfo && (
          <ExamView
            key={attemptKey}
            studentInfo={studentInfo}
            questions={activeQuestions}
            onSubmitExam={handleSubmitExam}
            showSubmitModal={showSubmitModal}
            onSetShowSubmitModal={setShowSubmitModal}
          />
        )}

        {stage === 'result' && currentAttempt && (
          <ResultView
            attempt={currentAttempt}
            questions={QUESTION_BANK[currentAttempt.subject]}
            onTakeAnotherTest={handleTakeAnotherTest}
            onRetrySameSubject={handleRetrySameSubject}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>My School CBT · Computer Based Test Application</span>
          <span>JSS 1–3 &amp; SS 1–3 Assessment Portal</span>
        </div>
      </footer>
    </div>
  );
}
