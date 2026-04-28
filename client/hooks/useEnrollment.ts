import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { EnrollmentResponse } from '@/types/course.types';

export const useEnrollment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      const { data } = await api.post<EnrollmentResponse>('/enrollments', { courseId });
      return data.data;
    },
    onSuccess: () => {
      // Invalidate courses and dashboard queries
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};
