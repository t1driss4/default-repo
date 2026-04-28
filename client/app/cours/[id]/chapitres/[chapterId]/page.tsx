'use client';

import { useState, useMemo } from 'react';
import DOMPurify from 'dompurify';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useCourseDetail } from '@/hooks/useCourseDetail';
import { useChapter } from '@/hooks/useChapter';
import { useProgress } from '@/hooks/useProgress';
import { Navigation } from '@/components/Navigation';

export default function ChapterPage() {
  const params = useParams();
  const courseId = params.id as string;
  const chapterId = params.chapterId as string;
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [markedDone, setMarkedDone] = useState(false);

  const { data: course, isLoading: courseLoading } = useCourseDetail(courseId);
  const { data: chapter, isLoading: chapterLoading } = useChapter(courseId, chapterId);
  const { mutate: markProgress, isPending: isMarkingProgress } = useProgress();

  // Hooks must be called unconditionally before any early returns
  const safeContentHtml = useMemo(() => {
    if (!chapter?.contentHtml) return '';
    return DOMPurify.sanitize(chapter.contentHtml);
  }, [chapter?.contentHtml]);

  const safeVideoUrl = useMemo(() => {
    if (!chapter?.contentUrl) return '';
    try {
      const url = new URL(chapter.contentUrl);
      return url.protocol === 'https:' || url.protocol === 'http:'
        ? chapter.contentUrl
        : '';
    } catch {
      return '';
    }
  }, [chapter?.contentUrl]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Redirection...</p>
      </div>
    );
  }

  if (courseLoading || chapterLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="animate-pulse space-y-4 p-8">
          <div className="h-64 bg-slate-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!course || !chapter) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Chapitre non trouvé</p>
          </div>
        </div>
      </div>
    );
  }

  const chapters = course.chapters || [];
  const currentIndex = chapters.findIndex((c) => c.id === chapterId);
  const previousChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  const handleMarkDone = () => {
    markProgress(
      { chapterId, completed: true },
      {
        onSuccess: () => {
          setMarkedDone(true);
        },
      }
    );
  };

  const handleGoToQuiz = () => {
    if (chapter.quizId) {
      router.push(`/cours/${courseId}/chapitres/${chapterId}/quiz`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h3 className="font-bold text-slate-900 mb-4">{course.title}</h3>

              {course.progressPercent !== undefined && (
                <div className="mb-6">
                  <div className="text-sm text-slate-600 mb-2">
                    Progression: {course.progressPercent}%
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${course.progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2 mb-6">
                {chapters.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() =>
                      router.push(`/cours/${courseId}/chapitres/${ch.id}`)
                    }
                    className={`w-full text-left px-3 py-2 rounded transition ${
                      ch.id === chapterId
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {ch.title}
                  </button>
                ))}
              </div>

              <button
                onClick={() => router.push('/dashboard')}
                className="w-full px-3 py-2 bg-slate-100 text-slate-900 rounded hover:bg-slate-200"
              >
                Tableau de bord
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h1 className="text-3xl font-bold text-slate-900 mb-4">{chapter.title}</h1>
              <p className="text-slate-600 mb-6">{chapter.description}</p>

              {/* Content */}
              {chapter.type === 'VIDEO' && safeVideoUrl && (
                <div className="mb-8 rounded-lg overflow-hidden">
                  <video
                    controls
                    className="w-full bg-black"
                    src={safeVideoUrl}
                  >
                    Votre navigateur ne supporte pas la vidéo HTML5.
                  </video>
                </div>
              )}

              {chapter.type === 'TEXTE' && safeContentHtml && (
                <div
                  className="mb-8 prose prose-slate max-w-none"
                  dangerouslySetInnerHTML={{ __html: safeContentHtml }}
                />
              )}

              {chapter.type === 'TEXTE' && !chapter.contentHtml && (
                <div className="mb-8 text-slate-600">
                  Pas de contenu disponible pour ce chapitre
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-4 mb-8">
                <button
                  onClick={handleMarkDone}
                  disabled={isMarkingProgress || markedDone}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 font-semibold"
                >
                  {markedDone ? '✓ Marqué comme fait' : 'Marquer comme fait'}
                </button>

                {chapter.quizId && (
                  <button
                    onClick={handleGoToQuiz}
                    className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold"
                  >
                    Quiz du chapitre
                  </button>
                )}
              </div>

              {/* Navigation */}
              <div className="flex gap-4">
                {previousChapter ? (
                  <button
                    onClick={() =>
                      router.push(
                        `/cours/${courseId}/chapitres/${previousChapter.id}`
                      )
                    }
                    className="px-4 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300"
                  >
                    ← Chapitre précédent
                  </button>
                ) : (
                  <div />
                )}

                {nextChapter ? (
                  <button
                    onClick={() =>
                      router.push(
                        `/cours/${courseId}/chapitres/${nextChapter.id}`
                      )
                    }
                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                  >
                    Chapitre suivant →
                  </button>
                ) : (
                  <button
                    onClick={() => router.push(`/cours/${courseId}`)}
                    className="px-4 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300 ml-auto"
                  >
                    Retour au cours
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
