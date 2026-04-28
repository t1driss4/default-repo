export type CourseLevel = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';
export type CourseStatus = 'BROUILLON' | 'PUBLIE';
export type EnrollmentStatus = 'inscrit' | 'en_cours' | 'termine';

export interface User {
  id: string;
  email: string;
  role: 'APPRENANT' | 'FORMATEUR' | 'ADMIN';
}

export interface Instructor {
  id: string;
  email: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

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

export interface Course {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  level: CourseLevel;
  thumbnailUrl?: string;
  status: CourseStatus;
  objectives: string[];
  prerequisites: string[];
  instructor: Instructor;
  _count: {
    enrollments: number;
  };
  avgRating?: number;
  totalMinutes?: number;
  enrollmentStatus?: EnrollmentStatus | null;
  progressPercent?: number;
  chapters?: Chapter[];
  reviews?: Review[];
  quiz?: {
    id: string;
    title: string;
  };
}

export interface CoursesResponse {
  success: boolean;
  data: Course[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface CourseDetailResponse {
  success: boolean;
  data: Course;
}

export interface EnrollmentRequest {
  courseId: string;
}

export interface EnrollmentResponse {
  success: boolean;
  data: {
    id: string;
    status: EnrollmentStatus;
  };
}
