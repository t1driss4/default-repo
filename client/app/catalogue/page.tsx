'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useCourses } from '@/hooks/useCourses';
import { useEnrollment } from '@/hooks/useEnrollment';
import { Navigation } from '@/components/Navigation';
import type { Course, CourseLevel } from '@/types/course.types';

const LEVELS: CourseLevel[] = ['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE'];

function getLevelBadgeColor(level: CourseLevel): string {
  switch (level) {
    case 'DEBUTANT':
      return 'bg-green-100 text-green-800';
    case 'INTERMEDIAIRE':
      return 'bg-yellow-100 text-yellow-800';
    case 'AVANCE':
      return 'bg-red-100 text-red-800';
  }
}

function getStatusBadge(status: string | undefined | null): { text: string; color: string } {
  if (status === 'en_cours') return { text: 'En cours', color: 'bg-blue-100 text-blue-800' };
  if (status === 'termine') return { text: 'Terminé', color: 'bg-green-100 text-green-800' };
  return { text: 'Non inscrit', color: 'bg-gray-100 text-gray-800' };
}

function CourseCard({ course }: { course: Course }) {
  const { mutate: enroll, isPending } = useEnrollment();
  const router = useRouter();
  const status = getStatusBadge(course.enrollmentStatus);

  const handleEnroll = async () => {
    enroll(course.id, {
      onSuccess: () => {
        router.push(`/cours/${course.id}`);
      },
    });
  };

  const handleStart = () => {
    router.push(`/cours/${course.id}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      {course.thumbnailUrl && (
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-4">
        <h3 className="font-bold text-lg text-slate-900 mb-2">{course.title}</h3>
        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{course.shortDescription}</p>

        <div className="flex items-center gap-2 mb-3">
          <span className={`px-2 py-1 text-xs font-semibold rounded ${getLevelBadgeColor(course.level)}`}>
            {course.level}
          </span>
          {course.avgRating && (
            <span className="text-sm text-slate-600">⭐ {course.avgRating.toFixed(1)}</span>
          )}
        </div>

        <div className="text-xs text-slate-500 mb-3 space-y-1">
          <div>Formateur: {course.instructor.email}</div>
          {course.totalMinutes && <div>{course.totalMinutes} minutes</div>}
          <div>{course._count.enrollments} inscrits</div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className={`px-2 py-1 text-xs font-semibold rounded ${status.color}`}>
            {status.text}
          </span>
          {course.progressPercent !== undefined && course.enrollmentStatus !== null && (
            <span className="text-xs text-slate-600">
              {course.progressPercent}% complété
            </span>
          )}
        </div>

        <button
          onClick={course.enrollmentStatus ? handleStart : handleEnroll}
          disabled={isPending}
          className="w-full py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 transition font-semibold"
        >
          {course.enrollmentStatus ? 'Reprendre' : 'S\'inscrire'}
        </button>
      </div>
    </div>
  );
}

export default function CataloguePage() {
  const { isAuthenticated } = useAuthStore();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<CourseLevel | ''>('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useCourses({
    search,
    category,
    level: level as any,
    page,
    limit: 12,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Redirection...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Catalogue des cours</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Recherche</label>
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher un cours..."
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Niveau</label>
              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value as any);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">Tous les niveaux</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Catégorie</label>
              <input
                type="text"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                placeholder="Ex: Programmation"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-md h-96 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Erreur lors du chargement des cours</p>
            <p className="text-sm">{error instanceof Error ? error.message : 'Erreur inconnue'}</p>
          </div>
        )}

        {/* Courses Grid */}
        {data && data.data.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
              {data.data.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300 disabled:opacity-50"
              >
                Précédent
              </button>
              <span className="px-4 py-2 text-slate-700">
                Page {data.meta.page} sur {Math.ceil(data.meta.total / 12)}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * 12 >= data.meta.total}
                className="px-4 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300 disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          </>
        )}

        {/* Empty State */}
        {data && data.data.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-600 text-lg">Aucun cours trouvé</p>
          </div>
        )}
      </main>
    </div>
  );
}
