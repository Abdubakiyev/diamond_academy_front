import type { AttemptStatus, ExamType, Paginated, Skill } from './common';

/** TIMED: mock (vaqt chegarali), PRACTICE: bitta ko'nikma, vaqt chegarasiz */
export type AttemptMode = 'TIMED' | 'PRACTICE';

export interface ExamAttemptListItem {
  id: string;
  mode: AttemptMode;
  status: AttemptStatus;
  startedAt: string;
  finishedAt: string | null;
  /** Practice'da null */
  totalScore: number | null;
  cefrLevel: string | null;
  listeningScore: number | null;
  readingScore: number | null;
  writingScore: number | null;
  speakingScore: number | null;
  exam: { id: string; title: string; type: ExamType; practiceSkill?: Skill | null };
}

export type ExamAttemptList = Paginated<ExamAttemptListItem>;

export interface AttemptListQuery {
  page?: number;
  limit?: number;
  status?: AttemptStatus;
  examId?: string;
}
