import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Clock, FileText, Award } from 'lucide-react';
import {
  EXAM_DURATION_SECONDS,
  PASS_PERCENTAGE,
  QUESTION_BANK,
  STUDENT_CLASSES,
  SUBJECTS,
  SUBJECT_DESCRIPTIONS,
} from '../data/questions';
import type { ExamAttempt, StudentClass, StudentInfo, Subject } from '../types/cbt';

interface LoginViewProps {
  initialStudentInfo: StudentInfo | null;
  recentAttempts: ExamAttempt[];
  onStartExam: (info: StudentInfo) => void;
  onClearHistory: () => void;
}

export function LoginView({
  initialStudentInfo,
  recentAttempts,
  onStartExam,
  onClearHistory,
}: LoginViewProps) {
  const [name, setName] = useState(initialStudentInfo?.name ?? '');
  const [studentClass, setStudentClass] = useState<StudentClass | ''>(
    initialStudentInfo?.studentClass ?? ''
  );
  const [subject, setSubject] = useState<Subject>(
    initialStudentInfo?.subject ?? 'Mathematics'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !studentClass) {
      setErrorMessage('Please enter your full name and select your class before starting.');
      return;
    }
    setErrorMessage(null);
    onStartExam({
      name: trimmedName,
      studentClass,
      subject,
    });
  };

  const durationMinutes = Math.floor(EXAM_DURATION_SECONDS / 60);
  const questionCount = QUESTION_BANK[subject].length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#0b4f9c]">
          Computer Based Test Portal
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Student Assessment Registration
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Verify your candidate details, select your examination subject, and begin your timed test session.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Candidate Form */}
        <section
          id="candidate-form"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Student Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            All fields are required to record your test score accurately.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="studentName"
                className="block text-sm font-medium text-slate-800"
              >
                Student Name
              </label>
              <input
                id="studentName"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Enter your full name"
                autoComplete="name"
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0b4f9c] focus:outline-none focus:ring-2 focus:ring-[#0b4f9c]/20"
              />
            </div>

            <div>
              <label
                htmlFor="studentClass"
                className="block text-sm font-medium text-slate-800"
              >
                Class
              </label>
              <select
                id="studentClass"
                value={studentClass}
                onChange={(e) => {
                  setStudentClass(e.target.value as StudentClass | '');
                  if (errorMessage) setErrorMessage(null);
                }}
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#0b4f9c] focus:outline-none focus:ring-2 focus:ring-[#0b4f9c]/20"
              >
                <option value="">Select Class</option>
                {STUDENT_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                Subject
              </span>
              <div
                role="radiogroup"
                aria-label="Select examination subject"
                className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {SUBJECTS.map((subj) => {
                  const isSelected = subject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSubject(subj)}
                      className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] ${
                        isSelected
                          ? 'border-[#0b4f9c] bg-[#0b4f9c]/5'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            isSelected ? 'text-[#0b4f9c]' : 'text-slate-900'
                          }`}
                        >
                          {subj}
                        </span>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? 'border-[#0b4f9c] bg-[#0b4f9c] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                      </div>
                      <span className="mt-1 text-xs leading-relaxed text-slate-500">
                        {SUBJECT_DESCRIPTIONS[subj]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#0b4f9c] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#093f7d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] cursor-pointer"
              >
                <span>Start CBT</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>

        {/* Right Column: Exam Briefing & Recent Scores */}
        <aside className="space-y-8 lg:col-span-5">
          <section id="exam-briefing" className="border-b border-slate-200 pb-6">
            <h2 className="text-base font-semibold text-slate-900">
              Examination Overview
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {subject} · Standard CBT Format
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-slate-200 py-4">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Duration</span>
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {durationMinutes}:00
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-slate-500">
                  <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Questions</span>
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {questionCount}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Award className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Pass Mark</span>
                </dt>
                <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {PASS_PERCENTAGE}%
                </dd>
              </div>
            </dl>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                <span>
                  The countdown timer begins immediately when you click <strong className="font-medium text-slate-800">Start CBT</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                <span>
                  Move freely between questions with Next, Previous, or the question palette, and flag items for review.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                <span>
                  If time reaches <span className="font-mono tabular-nums">00:00</span>, your answers are submitted automatically.
                </span>
              </li>
            </ul>
          </section>

          <section id="recent-scores">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Test Attempts
              </h2>
              {recentAttempts.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear History
                </button>
              )}
            </div>

            {recentAttempts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No completed tests in this browser yet. Your results will appear here after submission.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
                {recentAttempts.slice(0, 4).map((attempt) => (
                  <li
                    key={attempt.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {attempt.studentName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {attempt.studentClass} · {attempt.subject}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                        {attempt.percentage}%
                      </p>
                      <p
                        className={`text-xs font-medium ${
                          attempt.passed ? 'text-[#159447]' : 'text-red-700'
                        }`}
                      >
                        {attempt.passed ? 'Passed' : 'Practice'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
