'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/auth.store';
import { useCourseDetail } from '@/hooks/useCourseDetail';
import { useUpdateCourse, useAddChapter, useDeleteChapter } from '@/hooks/useFormateurCourses';
import { Navigation } from '@/components/Navigation';
import type { CourseLevel } from '@/types/course.types';

const courseSchema = z.object({
  title: z.string().min(1, 'Titre requis'),
  shortDescription: z.string().min(1, 'Description courte requise'),
  description: z.string().min(1, 'Description requise'),
  category: z.string().min(1, 'Catégorie requise'),
  level: z.enum(['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE']),
  objectives: z.string(),
  prerequisites: z.string(),
});

type CourseFormData = z.infer<typeof courseSchema>;

const chapterSchema = z.object({
  title: z.string().min(1, 'Titre du chapitre requis'),
  description: z.string(),
  type: z.enum(['VIDEO', 'TEXTE']),
  contentUrl: z.string().optional(),
  contentHtml: z.string().optional(),
  durationMinutes: z.coerce.number().optional(),
});

type ChapterFormData = z.infer<typeof chapterSchema>;

export default function CourseEditPage() {
  const params = useParams();
  const courseId = params.id as string;
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'info' | 'chapitres' | 'quiz'>('info');
  const [addingChapter, setAddingChapter] = useState(false);

  const { data: course, isLoading } = useCourseDetail(courseId);
  const { mutate: updateCourse, isPending: isUpdating } = useUpdateCourse();
  const { mutate: addChapter, isPending: isAddingChapter } = useAddChapter();
  const { mutate: deleteChapter, isPending: isDeletingChapter } = useDeleteChapter();

  const courseForm = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    values: course
      ? {
          title: course.title,
          shortDescription: course.shortDescription,
          description: course.description,
          category: course.category,
          level: course.level,
          objectives: course.objectives.join('\n'),
          prerequisites: course.prerequisites.join('\n'),
        }
      : undefined,
  });

  const chapterForm = useForm<any>({
    resolver: zodResolver(chapterSchema) as any,
  });

  if (!isAuthenticated || user?.role !== 'FORMATEUR') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Accès réservé aux formateurs</p>
      </div>
    );
  }

  if (isLoading || !course) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="animate-pulse space-y-4 p-8">
          <div className="h-96 bg-slate-200 rounded-lg" />
        </div>
      </div>
    );
  }

  const onCourseSubmit = (data: CourseFormData) => {
    updateCourse(
      {
        courseId,
        payload: {
          ...data,
          objectives: data.objectives.split('\n').filter(Boolean),
          prerequisites: data.prerequisites.split('\n').filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          alert('Cours mis à jour');
        },
      }
    );
  };

  const onChapterSubmit = (data: ChapterFormData) => {
    addChapter(
      {
        courseId,
        payload: {
          ...data,
          order: (course.chapters?.length || 0) + 1,
        },
      },
      {
        onSuccess: () => {
          chapterForm.reset();
          setAddingChapter(false);
          alert('Chapitre ajouté');
        },
      }
    );
  };

  const handleDeleteChapter = (chapterId: string) => {
    if (confirm('Êtes-vous sûr?')) {
      deleteChapter({ courseId, chapterId });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-indigo-600 hover:text-indigo-700 font-semibold mb-4"
          >
            ← Retour
          </button>
          <h1 className="text-4xl font-bold text-slate-900">Éditer: {course.title}</h1>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex gap-4 border-b border-slate-200 mb-8">
            {(['info', 'chapitres', 'quiz'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-4 font-semibold border-b-2 transition ${
                  activeTab === tab
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'info' && 'Infos'}
                {tab === 'chapitres' && 'Chapitres'}
                {tab === 'quiz' && 'Quiz'}
              </button>
            ))}
          </div>

          {/* Info Tab */}
          {activeTab === 'info' && (
            <form onSubmit={courseForm.handleSubmit(onCourseSubmit)} className="space-y-6 bg-white rounded-lg shadow-md p-8">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Titre
                </label>
                <input
                  {...courseForm.register('title')}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                {courseForm.formState.errors.title && (
                  <p className="text-red-600 text-sm mt-1">
                    {courseForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description courte
                </label>
                <textarea
                  {...courseForm.register('shortDescription')}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                {courseForm.formState.errors.shortDescription && (
                  <p className="text-red-600 text-sm mt-1">
                    {courseForm.formState.errors.shortDescription.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  {...courseForm.register('description')}
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                {courseForm.formState.errors.description && (
                  <p className="text-red-600 text-sm mt-1">
                    {courseForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Catégorie
                  </label>
                  <input
                    {...courseForm.register('category')}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Niveau
                  </label>
                  <select
                    {...courseForm.register('level')}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="DEBUTANT">Débutant</option>
                    <option value="INTERMEDIAIRE">Intermédiaire</option>
                    <option value="AVANCE">Avancé</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Objectifs (un par ligne)
                </label>
                <textarea
                  {...courseForm.register('objectives')}
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Prérequis (un par ligne)
                </label>
                <textarea
                  {...courseForm.register('prerequisites')}
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-semibold"
              >
                {isUpdating ? 'Mise à jour...' : 'Mettre à jour'}
              </button>
            </form>
          )}

          {/* Chapitres Tab */}
          {activeTab === 'chapitres' && (
            <div>
              <div className="mb-6">
                <button
                  onClick={() => setAddingChapter(!addingChapter)}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                >
                  {addingChapter ? 'Annuler' : 'Ajouter un chapitre'}
                </button>
              </div>

              {addingChapter && (
                <form
                  onSubmit={chapterForm.handleSubmit(onChapterSubmit)}
                  className="space-y-6 bg-white rounded-lg shadow-md p-8 mb-8"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Titre du chapitre
                    </label>
                    <input
                      {...chapterForm.register('title')}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Description
                    </label>
                    <textarea
                      {...chapterForm.register('description')}
                      rows={3}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Type
                    </label>
                    <select
                      {...chapterForm.register('type')}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="VIDEO">Vidéo</option>
                      <option value="TEXTE">Texte HTML</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      URL du contenu (vidéo) ou HTML (texte)
                    </label>
                    <textarea
                      {...chapterForm.register(chapterForm.watch('type') === 'VIDEO' ? 'contentUrl' : 'contentHtml')}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Durée (minutes)
                    </label>
                    <input
                      {...chapterForm.register('durationMinutes')}
                      type="number"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isAddingChapter}
                    className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
                  >
                    {isAddingChapter ? 'Ajout...' : 'Ajouter'}
                  </button>
                </form>
              )}

              {course.chapters && course.chapters.length > 0 && (
                <div className="space-y-3">
                  {course.chapters
                    .sort((a, b) => a.order - b.order)
                    .map((ch) => (
                      <div
                        key={ch.id}
                        className="bg-white rounded-lg shadow-md p-6 flex items-start justify-between"
                      >
                        <div>
                          <h4 className="font-semibold text-slate-900">{ch.title}</h4>
                          <p className="text-sm text-slate-600">{ch.description}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {ch.type} {ch.durationMinutes ? `- ${ch.durationMinutes} min` : ''}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteChapter(ch.id)}
                          disabled={isDeletingChapter}
                          className="px-4 py-2 bg-red-100 text-red-900 rounded hover:bg-red-200 text-sm font-semibold disabled:opacity-50"
                        >
                          Supprimer
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === 'quiz' && (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-slate-600">Édition des quiz à venir</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
