'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useDashboard } from '@/hooks/useDashboard';
import { Navigation } from '@/components/Navigation';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { data: dashboard, isLoading, isError, error } = useDashboard();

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
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-lg" />
              ))}
            </div>
            <div className="h-96 bg-slate-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Erreur lors du chargement du tableau de bord</p>
            <p className="text-sm">{error instanceof Error ? error.message : 'Erreur inconnue'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Tableau de bord</h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-slate-600 text-sm font-semibold mb-2">Inscrit à</div>
            <div className="text-4xl font-bold text-indigo-600">{dashboard.stats.totalEnrolled}</div>
            <p className="text-xs text-slate-500 mt-2">cours</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-slate-600 text-sm font-semibold mb-2">Terminé</div>
            <div className="text-4xl font-bold text-green-600">{dashboard.stats.totalCompleted}</div>
            <p className="text-xs text-slate-500 mt-2">cours</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-slate-600 text-sm font-semibold mb-2">Heures</div>
            <div className="text-4xl font-bold text-blue-600">{dashboard.stats.totalHours}</div>
            <p className="text-xs text-slate-500 mt-2">d\'apprentissage</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-slate-600 text-sm font-semibold mb-2">Quiz réussis</div>
            <div className="text-4xl font-bold text-purple-600">{dashboard.stats.quizzesPassed}</div>
            <p className="text-xs text-slate-500 mt-2">validés</p>
          </div>
        </div>

        {/* In Progress Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">En cours</h2>
          {dashboard.inProgress.length > 0 ? (
            <div className="space-y-4">
              {dashboard.inProgress.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        {enrollment.course.title}
                      </h3>
                      <p className="text-slate-600 text-sm mb-3">
                        Formateur: {enrollment.course.instructor.email}
                      </p>

                      <div className="mb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-slate-600">Progression</span>
                          <span className="text-sm font-semibold text-slate-900">
                            {enrollment.progressPercent}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-indigo-600 h-2 rounded-full transition-all"
                            style={{ width: `${enrollment.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        router.push(
                          `/cours/${enrollment.course.id}/chapitres/${enrollment.course.chapters?.[0]?.id}`
                        )
                      }
                      className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold whitespace-nowrap"
                    >
                      Continuer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-md">
              <p className="text-slate-600">Aucun cours en cours</p>
              <button
                onClick={() => router.push('/catalogue')}
                className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold"
              >
                Voir le catalogue
              </button>
            </div>
          )}
        </div>

        {/* Completed Section */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Terminés</h2>
          {dashboard.completed.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboard.completed.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="text-2xl">✓</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{enrollment.course.title}</h3>
                      <p className="text-xs text-slate-600 mt-1">
                        {new Date(enrollment.completedAt || '').toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/cours/${enrollment.course.id}`)}
                    className="w-full mt-4 px-3 py-2 bg-slate-100 text-slate-900 rounded hover:bg-slate-200 text-sm font-semibold"
                  >
                    Revoir
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-md">
              <p className="text-slate-600">Aucun cours terminé</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        {dashboard.recentActivity && dashboard.recentActivity.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Activité récente</h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="space-y-4">
                {dashboard.recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-4 pb-4 border-b border-slate-200 last:border-0"
                  >
                    <div className="text-xl">
                      {activity.type === 'enrollment' && '📝'}
                      {activity.type === 'progress' && '⚡'}
                      {activity.type === 'completion' && '✓'}
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-900 font-semibold">
                        {activity.type === 'enrollment' && 'Inscrit à'}
                        {activity.type === 'progress' && 'Progression sur'}
                        {activity.type === 'completion' && 'Terminé'}
                        {' '}
                        {activity.courseTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(activity.timestamp).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
