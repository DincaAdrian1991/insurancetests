export interface AnswerOption {
  id: string;
  text: string;
}

export interface Question {
  id: number;
  question: string;
  options: AnswerOption[];
  answers: AnswerOption[];
}

export interface QuizSettings {
  questions: Question[];
  seconds: number;
  /** Forward only: no going back to an earlier question. */
  linear: boolean;
}

export interface QuestionResult {
  question: Question;
  /** Position of the chosen option, or null when the question was left blank. */
  selected: number | null;
  flagged: boolean;
}

export interface QuizResult {
  answers: QuestionResult[];
  /** In milliseconds. */
  timeTaken: number;
  timedOut: boolean;
}
