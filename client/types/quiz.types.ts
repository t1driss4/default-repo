export interface QuizQuestion {
  id: string;
  text: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';
  options?: string[];
  correctAnswer?: string | string[];
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
}

export interface QuizResponse {
  success: boolean;
  data: Quiz;
}

export interface QuizSubmission {
  answers: Record<string, string | string[]>;
}

export interface QuizResult {
  success: boolean;
  data: {
    score: number;
    passed: boolean;
    totalQuestions: number;
    correctAnswers: number;
  };
}
