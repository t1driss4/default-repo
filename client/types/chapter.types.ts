export interface Chapter {
  id: string;
  title: string;
  description: string;
  type: 'VIDEO' | 'TEXTE';
  contentUrl?: string;
  contentHtml?: string;
  durationMinutes?: number;
  order: number;
  quizId?: string;
}

export interface ChapterResponse {
  success: boolean;
  data: Chapter;
}

export interface ProgressRequest {
  chapterId: string;
  completed: boolean;
}

export interface ProgressResponse {
  success: boolean;
  data: {
    progressPercent: number;
  };
}
