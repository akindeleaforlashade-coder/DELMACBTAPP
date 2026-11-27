import type { ExamStage, StudentInfo } from '../types/cbt';

interface HeaderProps {
  stage: ExamStage;
  studentInfo: StudentInfo | null;
  onStartNewTest: () => void;
  onRequestSubmitExam?: () => void;
  onScrollToSection?: (sectionId: string) => void;
}

export function Header({
  stage,
  studentInfo,
  onStartNewTest,
  onRequestSubmitExam,
  onScrollToSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (stage !== 'exam') {
              onStartNewTest();
            }
          }}
          className="text-lg font-bold tracking-tight text-[#0b4f9c] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0b4f9c]"
        >
          My School CBT
        </a>

        {/* Zone 2: Single-line navigation / session context */}
        {stage === 'login' ? (
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => onScrollToSection?.('candidate-form')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Registration
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection?.('exam-briefing')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Exam Rules
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection?.('recent-scores')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Recent Scores
            </button>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 min-w-0">
            <span className="font-medium text-slate-900 truncate max-w-[180px]">
              {studentInfo?.name}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="whitespace-nowrap shrink-0">
              {studentInfo?.studentClass}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="whitespace-nowrap shrink-0">
              {studentInfo?.subject}
            </span>
          </div>
        )}

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {stage === 'login' && (
            <button
              type="button"
              onClick={() => {
                const input = document.getElementById('studentName');
                input?.focus();
              }}
              className="rounded-lg bg-[#0b4f9c] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#093f7d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Candidate Sign In
            </button>
          )}
          {stage === 'exam' && (
            <button
              type="button"
              onClick={onRequestSubmitExam}
              className="rounded-lg bg-[#159447] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#117a3b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#159447] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Submit Exam
            </button>
          )}
          {stage === 'result' && (
            <button
              type="button"
              onClick={onStartNewTest}
              className="rounded-lg bg-[#0b4f9c] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#093f7d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b4f9c] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Take Another Test
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
