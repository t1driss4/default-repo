import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { QuizResponse, QuizSubmission, QuizResult } from '@/types/quiz.types';

export const useQuiz = (quizId: string | undefined) => {
  return useQuery({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      if (!quizId) throw new Error('Quiz ID is required');
      const { data } = await api.get<QuizResponse>(`/quizzes/${quizId}`);
      return data.data;
    },
    enabled: !!quizId,
  });
};

export const useSubmitQuiz = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quizId,
      submission,
    }: {
      quizId: string;
      submission: QuizSubmission;
    }) => {
      const { data } = await api.post<QuizResult>(`/quizzes/${quizId}/submit`, submission);
      return data.data;
    },
    onSuccess: () => {
      // Invalidate dashboard
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};
