import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ProgressRequest, ProgressResponse } from '@/types/chapter.types';

export const useProgress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProgressRequest) => {
      const { data } = await api.post<ProgressResponse>('/progress', payload);
      return data.data;
    },
    onSuccess: () => {
      // Invalidate dashboard and course queries
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};
