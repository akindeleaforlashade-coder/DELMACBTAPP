import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Send,
} from 'lucide-react';
import { EXAM_DURATION_SECONDS } from '../data/questions';
import type { Question, StudentInfo } from '../types/cbt';

interface ExamViewProps {
  studentInfo: StudentInfo;
  questions: Question[];
  onSubmitExam: (
    userAnswers: (number | null)[],
    timeSpentSeconds: number,
    timedOut: boolean
  ) => void;
  showSubmitModal: boolean;
  onSetShowSubmitModal: (open: boolean) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function ExamView({
  studentInfo,
  questions,
  onSubmitExam,
  showSubmitModal,
  onSetShowSubmitModal,
}: ExamViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(() =>
    Array(questions.length).fill(null)
  );
  const [flagged, setFlagged] = useState<boolean[]>(() =>
    Array(questions.length).fill(false)
  );
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);

  const answersRef = useRef(userAnswers);
  answersRef.current = userAnswers;
  const submittedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!submittedRef.current) {
            submittedRef.current = true;
            onSubmitExam(answersRef.current, EXAM_DURATION_SECONDS, true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [onSubmitExam]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal) {
        if (e.key === 'Escape') {
          onSetShowSubmitModal(false);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const optionIdx = Number(e.key) - 1;
        setUserAnswers((prev) => {
          const next = [...prev];
          next[currentIndex] = optionIdx;
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, questions.length, showSubmitModal, onSetShowSubmitModal]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = flagged.filter(Boolean).length;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isLowTime = timeLeft <= 120;
  const isCriticalTime = timeLeft <= 60;

  const handleSelectOption = (optionIndex: number) => {
    setUserAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = [...prev];
      next[currentIndex] = !next[currentIndex];
      return next;
    });
  };

  const confirmFinalSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsed = Math.max(1, EXAM_DURATION_SECONDS - timeLeft);
    onSubmitExam(userAnswers, elapsed, false);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Mobile / Narrow-Screen Candidate Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 md:hidden">
        <span>
          <strong className="font-semibold text-slate-900">{studentInfo.name}</strong> · {studentInfo.studentClass} · {studentInfo.subject}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left/Main Stage: Question Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{studentInfo.subject}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="tabular-nums">
                {answeredCount} Answered
              </span>
            </div>

            <button
              type="button"
              onClick={toggleFlag}
              aria-pressed={flagged[currentIndex]}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] ${
                flagged[currentIndex]
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{flagged[currentIndex] ? 'Flagged' : 'Flag for Review'}</span>
            </button>
          </div>

          <div className="mt-6">
            <h1 className="text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
              {currentQuestion.question}
            </h1>

            <div
              role="radiogroup"
              aria-label={`Options for question ${currentIndex + 1}`}
              className="mt-6 space-y-3"
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = userAnswers[currentIndex] === idx;
                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(idx)}
                    className={`group flex w-full min-h-[52px] items-center gap-3.5 rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] ${
                      isSelected
                        ? 'border-[#0b4f9c] bg-[#0b4f9c]/5 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-[#0b4f9c] bg-[#0b4f9c] text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-700 group-hover:border-slate-400'
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className="text-sm font-medium leading-relaxed sm:text-base">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
                }
                disabled={currentIndex === questions.length - 1}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0b4f9c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#093f7d] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSetShowSubmitModal(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#159447] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#117a3b] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Exam</span>
            </button>
          </div>
        </section>

        {/* Right Sidebar: Timer & Question Navigator */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Timer Box */}
          <div
            className={`rounded-xl border p-5 transition-colors ${
              isCriticalTime
                ? 'border-red-300 bg-red-50'
                : isLowTime
                  ? 'border-amber-300 bg-amber-50'
                  : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>Time Remaining</span>
              </span>
              <span
                className={`text-xs font-semibold ${
                  isCriticalTime
                    ? 'text-red-700'
                    : isLowTime
                      ? 'text-amber-800'
                      : 'text-slate-500'
                }`}
              >
                {isCriticalTime
                  ? 'Final Minute'
                  : isLowTime
                    ? 'Under 2 Min'
                    : 'Active'}
              </span>
            </div>
            <div
              aria-live="off"
              className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                isCriticalTime
                  ? 'text-red-700'
                  : isLowTime
                    ? 'text-amber-900'
                    : 'text-slate-900'
              }`}
            >
              {formattedTime}
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Question Palette
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = userAnswers[idx] !== null;
                const isFlagged = flagged[idx];

                let cellStyle =
                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                if (isCurrent) {
                  cellStyle =
                    'border-[#0b4f9c] bg-[#0b4f9c] text-white font-semibold';
                } else if (isFlagged) {
                  cellStyle =
                    'border-amber-300 bg-amber-50 text-amber-900 font-semibold';
                } else if (isAnswered) {
                  cellStyle =
                    'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${idx + 1}${isCurrent ? ', current' : ''}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
                    className={`relative flex min-h-[40px] items-center justify-center rounded-lg border font-mono text-sm tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] ${cellStyle}`}
                  >
                    {idx + 1}
                    {isFlagged && !isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-600"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-y-2 gap-x-3 border-t border-slate-200 pt-3.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-[#0b4f9c] bg-[#0b4f9c]" aria-hidden="true" />
                <span>Current</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-50" aria-hidden="true" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-amber-300 bg-amber-50" aria-hidden="true" />
                <span>Flagged</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-slate-200 bg-white" aria-hidden="true" />
                <span>Unanswered</span>
              </div>
            </div>

            <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500">
              Shortcuts: press <span className="font-mono text-slate-700">1–4</span> to select an option, <span className="font-mono text-slate-700">← / →</span> to switch questions.
            </p>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Dialog */}
      {showSubmitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="submit-dialog-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Submit Examination?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Once submitted, your answers are graded immediately and cannot be changed.
                </p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-slate-200 py-3.5 text-center">
              <div>
                <dt className="text-xs text-slate-500">Answered</dt>
                <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-700">
                  {answeredCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Unanswered</dt>
                <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {unansweredCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Flagged</dt>
                <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-amber-700">
                  {flaggedCount}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onSetShowSubmitModal(false)}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={confirmFinalSubmit}
                className="min-h-[40px] rounded-lg bg-[#159447] px-4 py-2 text-sm font-semibold text-white hover:bg-[#117a3b] cursor-pointer whitespace-nowrap shrink-0"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
