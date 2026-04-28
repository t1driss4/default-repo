import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { CourseDetailResponse } from '@/types/course.types';

export const useCourseDetail = (courseId: string | undefined) => {
  return useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) throw new Error('Course ID is required');
      const { data } = await api.get<CourseDetailResponse>(`/courses/${courseId}`);
      return data.data;
    },
    enabled: !!courseId,
  });
};
