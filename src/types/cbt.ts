export type StudentClass =
  | 'JSS 1'
  | 'JSS 2'
  | 'JSS 3'
  | 'SS 1'
  | 'SS 2'
  | 'SS 3';

export type Subject =
  | 'Mathematics'
  | 'English Language'
  | 'Basic Science'
  | 'Computer Studies';

export type ExamStage = 'login' | 'exam' | 'result';

export interface Question {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: number; // 0-indexed into options
  explanation: string;
}

export interface StudentInfo {
  name: string;
  studentClass: StudentClass;
  subject: Subject;
}

export interface ExamAttempt {
  id: string;
  studentName: string;
  studentClass: StudentClass;
  subject: Subject;
  scoreCount: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  timeSpentSeconds: number;
  submittedAt: string;
  userAnswers: (number | null)[];
  timedOut: boolean;
}
