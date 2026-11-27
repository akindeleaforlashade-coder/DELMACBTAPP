import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle, MinusCircle, ArrowLeft } from 'lucide-react';
import type { ExamAttempt, Question } from '../types/cbt';

interface ResultViewProps {
  attempt: ExamAttempt;
  questions: Question[];
  onTakeAnotherTest: () => void;
  onRetrySameSubject: () => void;
}

type ReviewFilter = 'all' | 'correct' | 'incorrect';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function ResultView({
  attempt,
  questions,
  onTakeAnotherTest,
  onRetrySameSubject,
}: ResultViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const incorrectCount = attempt.totalQuestions - attempt.scoreCount;
  const spentMinutes = Math.floor(attempt.timeSpentSeconds / 60);
  const spentSeconds = attempt.timeSpentSeconds % 60;
  const formattedTimeSpent = `${String(spentMinutes).padStart(2, '0')}:${String(spentSeconds).padStart(2, '0')}`;

  const filteredItems = questions
    .map((q, index) => ({
      question: q,
      index,
      selectedAnswer: attempt.userAnswers[index],
      isCorrect: attempt.userAnswers[index] === q.answer,
    }))
    .filter((item) => {
      if (filter === 'correct') return item.isCorrect;
      if (filter === 'incorrect') return !item.isCorrect;
      return true;
    });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Score Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0b4f9c]">
              CBT Assessment Result
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {attempt.studentName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span>Class: <strong className="font-medium text-slate-900">{attempt.studentClass}</strong></span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Subject: <strong className="font-medium text-slate-900">{attempt.subject}</strong></span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono tabular-nums">Time Used: {formattedTimeSpent}</span>
            </div>
            {attempt.timedOut && (
              <p className="mt-2 text-xs font-medium text-amber-800">
                Submitted automatically when the 10:00 timer expired.
              </p>
            )}
          </div>

          <div className="flex flex-col items-start md:items-end">
            <div className="font-mono text-4xl font-bold tracking-tight tabular-nums text-[#0b4f9c] sm:text-5xl">
              {attempt.percentage}%
            </div>
            <p className="mt-1 font-mono text-sm tabular-nums text-slate-600">
              {attempt.scoreCount} of {attempt.totalQuestions} Correct
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {attempt.passed ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#159447]" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-800">
                  <span className="font-semibold text-[#159447]">Passed</span> — Congratulations! You passed.
                </p>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-800">
                  <span className="font-semibold text-red-700">Below Pass Mark</span> — Keep practicing. You can do better next time.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRetrySameSubject}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry {attempt.subject}</span>
            </button>

            <button
              type="button"
              onClick={onTakeAnotherTest}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0b4f9c] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#093f7d] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Take Another Test</span>
            </button>
          </div>
        </div>
      </section>

      {/* Answer Review Section */}
      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Question-by-Question Review
            </h2>
            <p className="text-sm text-slate-500">
              Review your responses alongside the correct answers and explanations.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter reviewed questions"
            className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-200/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({attempt.totalQuestions})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'correct'}
              onClick={() => setFilter('correct')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'correct'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Correct ({attempt.scoreCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'incorrect'}
              onClick={() => setFilter('incorrect')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'incorrect'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Incorrect ({incorrectCount})
            </button>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No questions match this filter.
          </div>
        ) : (
          <ol className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {filteredItems.map(({ question, index, selectedAnswer, isCorrect }) => {
              const isUnanswered = selectedAnswer === null;
              return (
                <li key={question.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
                      Question {index + 1}
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#159447]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Correct</span>
                      </span>
                    ) : isUnanswered ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <MinusCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Unanswered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Incorrect</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-base font-semibold text-slate-900">
                    {question.question}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                          : isUnanswered
                            ? 'border-slate-200 bg-slate-50 text-slate-600'
                            : 'border-red-200 bg-red-50/70 text-red-950'
                      }`}
                    >
                      <span className="block text-xs font-medium opacity-75">
                        Your Answer
                      </span>
                      <span className="mt-0.5 block font-medium">
                        {selectedAnswer !== null
                          ? `${OPTION_LABELS[selectedAnswer]}. ${question.options[selectedAnswer]}`
                          : 'No option selected'}
                      </span>
                    </div>

                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-emerald-950">
                      <span className="block text-xs font-medium text-emerald-800">
                        Correct Answer
                      </span>
                      <span className="mt-0.5 block font-medium">
                        {OPTION_LABELS[question.answer]}. {question.options[question.answer]}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <strong className="font-semibold text-slate-800">Explanation: </strong>
                    {question.explanation}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </main>
  );
}
