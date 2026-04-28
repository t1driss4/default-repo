'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useFormateurCourses, usePublishCourse, useDeleteCourse } from '@/hooks/useFormateurCourses';
import { Navigation } from '@/components/Navigation';
import type { CourseStatus } from '@/types/course.types';

export default function InstructorCoursesPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { data: courses, isLoading, isError } = useFormateurCourses();
  const { mutate: publishCourse } = usePublishCourse();
  const { mutate: deleteCourse } = useDeleteCourse();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isAuthenticated || user?.role !== 'FORMATEUR') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Accès réservé aux formateurs</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-slate-200 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Erreur lors du chargement des cours</p>
          </div>
        </div>
      </div>
    );
  }

  const handlePublish = (courseId: string) => {
    publishCourse(courseId);
  };

  const handleDelete = (courseId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce cours?')) {
      setDeletingId(courseId);
      deleteCourse(courseId, {
        onSuccess: () => {
          setDeletingId(null);
        },
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Mes cours</h1>
          <button
            onClick={() => router.push('/formateur/cours/nouveau')}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
          >
            Créer un cours
          </button>
        </div>

        {courses && courses.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Titre
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Statut
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Inscrits
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-900">{course.title}</p>
                        <p className="text-sm text-slate-600">{course.shortDescription}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          course.status === 'PUBLIE'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {course.status === 'PUBLIE' ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-900">{course._count.enrollments}</p>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => router.push(`/formateur/cours/${course.id}/edit`)}
                        className="px-4 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300 text-sm font-semibold"
                      >
                        Éditer
                      </button>
                      <button
                        onClick={() => handlePublish(course.id)}
                        className={`px-4 py-2 rounded text-sm font-semibold ${
                          course.status === 'PUBLIE'
                            ? 'bg-yellow-100 text-yellow-900 hover:bg-yellow-200'
                            : 'bg-green-100 text-green-900 hover:bg-green-200'
                        }`}
                      >
                        {course.status === 'PUBLIE' ? 'Dépublier' : 'Publier'}
                      </button>
                      <button
                        onClick={() => handleDelete(course.id)}
                        disabled={deletingId === course.id}
                        className="px-4 py-2 bg-red-100 text-red-900 rounded hover:bg-red-200 text-sm font-semibold disabled:opacity-50"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-slate-600 text-lg">Vous n'avez pas encore créé de cours</p>
            <button
              onClick={() => router.push('/formateur/cours/nouveau')}
              className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold"
            >
              Créer votre premier cours
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
