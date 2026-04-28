import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ChapterResponse } from '@/types/chapter.types';

export const useChapter = (courseId: string | undefined, chapterId: string | undefined) => {
  return useQuery({
    queryKey: ['chapter', courseId, chapterId],
    queryFn: async () => {
      if (!courseId || !chapterId) throw new Error('Course ID and Chapter ID are required');
      const { data } = await api.get<ChapterResponse>(`/courses/${courseId}/chapters/${chapterId}`);
      return data.data;
    },
    enabled: !!courseId && !!chapterId,
  });
};
