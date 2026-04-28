import { Course } from './course.types';

export interface DashboardStats {
  totalEnrolled: number;
  totalCompleted: number;
  totalHours: number;
  quizzesPassed: number;
}

export interface EnrolledCourse {
  id: string;
  title: string;
  course: Course;
  progressPercent: number;
  status: 'en_cours' | 'termine';
  enrolledAt: string;
  completedAt?: string;
}

export interface Dashboard {
  stats: DashboardStats;
  inProgress: EnrolledCourse[];
  completed: EnrolledCourse[];
  recentActivity?: {
    id: string;
    type: 'enrollment' | 'progress' | 'completion';
    courseTitle: string;
    timestamp: string;
  }[];
}

export interface DashboardResponse {
  success: boolean;
  data: Dashboard;
}
