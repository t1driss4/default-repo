import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { CoursesResponse, CourseDetailResponse, Course } from '@/types/course.types';

export const useFormateurCourses = () => {
  return useQuery({
    queryKey: ['formateur-courses'],
    queryFn: async () => {
      const { data } = await api.get<CoursesResponse>('/formateur/courses');
      return data.data;
    },
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<Course>) => {
      const { data } = await api.post<CourseDetailResponse>('/formateur/courses', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
    },
  });
};

export const useUpdateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId: string;
      payload: Partial<Course>;
    }) => {
      const { data } = await api.put<CourseDetailResponse>(`/formateur/courses/${courseId}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};

export const usePublishCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      const { data } = await api.patch<CourseDetailResponse>(
        `/formateur/courses/${courseId}/publish`
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      await api.delete(`/formateur/courses/${courseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
    },
  });
};

export const useAddChapter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId: string;
      payload: any;
    }) => {
      const { data } = await api.post<CourseDetailResponse>(
        `/formateur/courses/${courseId}/chapters`,
        payload
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};

export const useUpdateChapter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      chapterId,
      payload,
    }: {
      courseId: string;
      chapterId: string;
      payload: any;
    }) => {
      const { data } = await api.put<CourseDetailResponse>(
        `/formateur/courses/${courseId}/chapters/${chapterId}`,
        payload
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};

export const useDeleteChapter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      chapterId,
    }: {
      courseId: string;
      chapterId: string;
    }) => {
      await api.delete(`/formateur/courses/${courseId}/chapters/${chapterId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};

export const useReorderChapters = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      order,
    }: {
      courseId: string;
      order: string[];
    }) => {
      const { data } = await api.patch<CourseDetailResponse>(
        `/formateur/courses/${courseId}/chapters/reorder`,
        { order }
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formateur-courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
    },
  });
};
