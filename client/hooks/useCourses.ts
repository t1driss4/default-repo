import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { CoursesResponse } from '@/types/course.types';

interface UseCoursesParams {
  search?: string;
  category?: string;
  level?: string;
  page?: number;
  limit?: number;
}

export const useCourses = ({
  search = '',
  category = '',
  level = '',
  page = 1,
  limit = 12,
}: UseCoursesParams = {}) => {
  return useQuery({
    queryKey: ['courses', { search, category, level, page, limit }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (level) params.append('level', level);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const { data } = await api.get<CoursesResponse>(`/courses?${params.toString()}`);
      return data;
    },
  });
};
