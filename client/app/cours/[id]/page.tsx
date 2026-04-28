'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useCourseDetail } from '@/hooks/useCourseDetail';
import { useEnrollment } from '@/hooks/useEnrollment';
import { Navigation } from '@/components/Navigation';
import type { CourseLevel } from '@/types/course.types';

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

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'about' | 'syllabus' | 'reviews'>('about');

  const { data: course, isLoading, isError, error } = useCourseDetail(courseId);
  const { mutate: enroll, isPending: isEnrolling } = useEnrollment();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Redirection...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-96 bg-slate-200 rounded-lg" />
            <div className="h-40 bg-slate-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !course) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Erreur lors du chargement du cours</p>
            <p className="text-sm">{error instanceof Error ? error.message : 'Erreur inconnue'}</p>
          </div>
        </div>
      </div>
    );
  }

  const handleEnroll = () => {
    enroll(courseId, {
      onSuccess: () => {
        // Re-fetch course to get updated enrollment status
        window.location.reload();
      },
    });
  };

  const handleStart = () => {
    if (course.chapters && course.chapters.length > 0) {
      router.push(`/cours/${courseId}/chapitres/${course.chapters[0].id}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <main>
        {/* Hero Section */}
        {course.thumbnailUrl && (
          <div
            className="w-full h-96 bg-cover bg-center"
            style={{ backgroundImage: `url(${course.thumbnailUrl})` }}
          />
        )}

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Title & Meta */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">{course.title}</h1>
            <div className="flex flex-wrap gap-4 items-center mb-4">
              <span className="text-slate-600">Formateur: {course.instructor.email}</span>
              {course.avgRating && (
                <span className="text-slate-600">⭐ {course.avgRating.toFixed(1)}</span>
              )}
              <span className={`px-2 py-1 text-xs font-semibold rounded ${getLevelBadgeColor(course.level)}`}>
                {course.level}
              </span>
            </div>

            {course.totalMinutes && (
              <p className="text-slate-600">Durée: {course.totalMinutes} minutes</p>
            )}
            <p className="text-slate-600">{course._count.enrollments} inscrits</p>
          </div>

          {/* CTA Button */}
          <div className="mb-8">
            {course.enrollmentStatus ? (
              <button
                onClick={handleStart}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
              >
                Reprendre le cours
              </button>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={isEnrolling}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-semibold"
              >
                {isEnrolling ? 'Inscription en cours...' : 'S\'inscrire'}
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="flex gap-4 border-b border-slate-200 mb-8">
              {(['about', 'syllabus', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-4 font-semibold border-b-2 transition ${
                    activeTab === tab
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'about' && 'À propos'}
                  {tab === 'syllabus' && 'Syllabus'}
                  {tab === 'reviews' && 'Avis'}
                </button>
              ))}
            </div>

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Description</h3>
                  <p className="text-slate-700 whitespace-pre-wrap">{course.description}</p>
                </div>

                {course.objectives.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Objectifs</h3>
                    <ul className="list-disc list-inside space-y-2">
                      {course.objectives.map((obj, i) => (
                        <li key={i} className="text-slate-700">
                          {obj}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {course.prerequisites.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Prérequis</h3>
                    <ul className="list-disc list-inside space-y-2">
                      {course.prerequisites.map((prereq, i) => (
                        <li key={i} className="text-slate-700">
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Syllabus Tab */}
            {activeTab === 'syllabus' && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Chapitres</h3>
                {course.chapters && course.chapters.length > 0 ? (
                  <div className="space-y-3">
                    {course.chapters
                      .sort((a, b) => a.order - b.order)
                      .map((chapter) => (
                        <div
                          key={chapter.id}
                          className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex items-start gap-3">
                            <div className="text-2xl">
                              {course.enrollmentStatus === 'termine' ? '✓' : '📖'}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-slate-900">{chapter.title}</h4>
                              <p className="text-sm text-slate-600">{chapter.description}</p>
                              {chapter.durationMinutes && (
                                <p className="text-xs text-slate-500 mt-1">
                                  {chapter.durationMinutes} minutes
                                </p>
                              )}
                            </div>
                            {course.enrollmentStatus && (
                              <button
                                onClick={() =>
                                  router.push(`/cours/${courseId}/chapitres/${chapter.id}`)
                                }
                                className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                              >
                                Ouvrir
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-slate-600">Aucun chapitre pour le moment</p>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Avis</h3>
                {course.reviews && course.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {course.reviews.map((review) => (
                      <div key={review.id} className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-slate-900">⭐ {review.rating}</span>
                          <span className="text-xs text-slate-500">
                            {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-slate-700">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-600">Aucun avis pour le moment</p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
