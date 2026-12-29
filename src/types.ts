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

export interface QuestionResult {
  question: string;
  user_answer: string | null;
  correct_answer: string;
  point: number;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  timeTaken: number;
  questionsAndAnswers: QuestionResult[];
}
