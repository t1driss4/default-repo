'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useChapter } from '@/hooks/useChapter';
import { useQuiz, useSubmitQuiz } from '@/hooks/useQuiz';
import { Navigation } from '@/components/Navigation';

export default function QuizPage() {
  const params = useParams();
  const courseId = params.id as string;
  const chapterId = params.chapterId as string;
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const { data: chapter, isLoading: chapterLoading } = useChapter(courseId, chapterId);
  const { data: quiz, isLoading: quizLoading } = useQuiz(chapter?.quizId);
  const { mutate: submitQuiz, isPending: isSubmitting } = useSubmitQuiz();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Redirection...</p>
      </div>
    );
  }

  if (chapterLoading || quizLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="animate-pulse space-y-4 p-8">
          <div className="h-64 bg-slate-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!chapter || !quiz) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-semibold">Quiz non trouvé</p>
          </div>
        </div>
      </div>
    );
  }

  const handleAnswer = (value: string | string[]) => {
    setAnswers({
      ...answers,
      [quiz.questions[currentQuestion].id]: value,
    });
  };

  const handleSubmit = () => {
    submitQuiz(
      { quizId: quiz.id, submission: { answers } },
      {
        onSuccess: (data) => {
          setSubmitted(true);
          setResult(data);
        },
      }
    );
  };

  if (submitted && result) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-4">Résultats du quiz</h1>
            <div className="mb-6">
              <div className="text-6xl font-bold text-indigo-600 mb-2">
                {result.score.toFixed(1)}%
              </div>
              <p className={`text-xl font-semibold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                {result.passed ? 'Réussi!' : 'Non réussi'}
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <p className="text-slate-600">
                {result.correctAnswers} / {result.totalQuestions} bonnes réponses
              </p>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() =>
                  router.push(`/cours/${courseId}/chapitres/${chapterId}`)
                }
                className="px-6 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300"
              >
                Retour au chapitre
              </button>
              <button
                onClick={() =>
                  router.push(`/cours/${courseId}`)
                }
                className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Retour au cours
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const answered = answers[question.id] !== undefined;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-semibold text-slate-700">
                Question {currentQuestion + 1} / {quiz.questions.length}
              </h2>
              <span className="text-sm text-slate-600">
                {Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{
                  width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Question */}
          <h3 className="text-2xl font-bold text-slate-900 mb-6">{question.text}</h3>

          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {question.type === 'MULTIPLE_CHOICE' && question.options && (
              <>
                {question.options.map((option, index) => (
                  <label
                    key={index}
                    className="flex items-center gap-3 p-4 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="answer"
                      value={option}
                      checked={answers[question.id] === option}
                      onChange={() => handleAnswer(option)}
                      className="w-4 h-4"
                    />
                    <span className="text-slate-900">{option}</span>
                  </label>
                ))}
              </>
            )}

            {question.type === 'TRUE_FALSE' && (
              <>
                {['Vrai', 'Faux'].map((option) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 p-4 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="answer"
                      value={option}
                      checked={answers[question.id] === option}
                      onChange={() => handleAnswer(option)}
                      className="w-4 h-4"
                    />
                    <span className="text-slate-900">{option}</span>
                  </label>
                ))}
              </>
            )}

            {question.type === 'SHORT_ANSWER' && (
              <input
                type="text"
                value={(answers[question.id] as string) || ''}
                onChange={(e) => handleAnswer(e.target.value)}
                placeholder="Votre réponse..."
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex gap-4">
            <button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="px-6 py-2 bg-slate-200 text-slate-900 rounded hover:bg-slate-300 disabled:opacity-50"
            >
              ← Précédent
            </button>

            {currentQuestion < quiz.questions.length - 1 ? (
              <button
                onClick={() => setCurrentQuestion(currentQuestion + 1)}
                className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 ml-auto"
              >
                Suivant →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 ml-auto"
              >
                {isSubmitting ? 'Soumission...' : 'Soumettre'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
