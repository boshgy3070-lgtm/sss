import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { createInitialSubmission } from './data/hospitalSchema';
import {
  loadStudentSubmission,
  saveStudentSubmission,
  subscribeAuth,
} from './firebase';
import { ClassRoom, StudentSubmission } from './types/project';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudentGate } from './components/StudentGate';
import { AccessWorkspace } from './components/AccessWorkspace';
import { TeacherDashboard } from './components/TeacherDashboard';

const LOCAL_SUBMISSION_KEY = 'hospital_access_active_submission_v1';

export default function App() {
  const [route, setRoute] = useState<'student_gate' | 'workspace' | 'teacher'>(
    'student_gate'
  );
  const [activeSubmission, setActiveSubmission] =
    useState<StudentSubmission | null>(() => {
      try {
        const raw = localStorage.getItem(LOCAL_SUBMISSION_KEY);
        return raw ? (JSON.parse(raw) as StudentSubmission) : null;
      } catch {
        return null;
      }
    });
  const [hasCreatedInCloud, setHasCreatedInCloud] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = subscribeAuth((u) => {
      setAuthUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Sync latest status (e.g. teacherGrade/status) from Firestore if submission exists
  useEffect(() => {
    if (!activeSubmission?.submissionId) return;
    let cancelled = false;
    loadStudentSubmission(activeSubmission.submissionId)
      .then((cloudSub) => {
        if (!cancelled && cloudSub) {
          setHasCreatedInCloud(true);
          if (
            cloudSub.status === 'reviewed' ||
            cloudSub.teacherGrade ||
            cloudSub.teacherNote
          ) {
            setActiveSubmission((prev) =>
              prev
                ? {
                    ...prev,
                    status: cloudSub.status,
                    teacherGrade: cloudSub.teacherGrade,
                    teacherNote: cloudSub.teacherNote,
                  }
                : cloudSub
            );
          }
        }
      })
      .catch(() => {
        // Not created in cloud yet
      });
    return () => {
      cancelled = true;
    };
  }, [activeSubmission?.submissionId]);

  const persistLocal = (sub: StudentSubmission) => {
    setActiveSubmission(sub);
    try {
      localStorage.setItem(LOCAL_SUBMISSION_KEY, JSON.stringify(sub));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleStartNewStudent = async (
    studentName: string,
    classRoom: ClassRoom
  ) => {
    const fresh = createInitialSubmission(studentName, classRoom);
    persistLocal(fresh);
    setHasCreatedInCloud(false);
    setSaveFeedback(null);
    setRoute('workspace');

    // Create initial in_progress record in Firestore right away so teacher sees active work
    try {
      await saveStudentSubmission(fresh, true);
      setHasCreatedInCloud(true);
    } catch {
      // Will retry on explicit save/submit
    }
  };

  const handleResumeExisting = () => {
    if (!activeSubmission) return;
    setSaveFeedback(null);
    setRoute('workspace');
  };

  const handleUpdateSubmission = (next: StudentSubmission) => {
    persistLocal(next);
    setSaveFeedback(null);
  };

  const handleSaveToCloud = async (submitFinal: boolean) => {
    if (!activeSubmission) return;
    setIsSaving(true);
    setSaveFeedback(null);

    const payload: StudentSubmission = {
      ...activeSubmission,
      status: submitFinal ? 'submitted' : 'in_progress',
    };

    try {
      await saveStudentSubmission(payload, !hasCreatedInCloud);
      setHasCreatedInCloud(true);
      persistLocal(payload);
      setSaveFeedback({
        type: 'success',
        text: submitFinal
          ? `تم إرسال مشروعك (${payload.studentName} - ${payload.classRoom}) بنجاح ليظهر في صفحة المعلمة.`
          : 'تم حفظ المسودة في قاعدة البيانات بنجاح.',
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? `تعذر الحفظ: ${err.message}`
            : 'حدث خطأ أثناء الحفظ، يرجى المحاولة مرة أخرى.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
        {/* Strict 3-Zone Top Bar */}
        <header className="no-print bg-white border-b border-slate-200 px-6 py-3.5">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={() => setRoute('student_gate')}
              className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#A4373A] transition-colors"
            >
              مشروع قاعدة بيانات المستشفى
            </button>

            {/* Zone 2: Clean single-line navigation links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => setRoute('student_gate')}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  route === 'student_gate'
                    ? 'text-[#A4373A] font-semibold'
                    : 'hover:text-slate-900'
                }`}
              >
                بوابة الطالبة
              </button>
              <button
                type="button"
                disabled={!activeSubmission}
                onClick={() => activeSubmission && setRoute('workspace')}
                className={`whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 ${
                  route === 'workspace'
                    ? 'text-[#A4373A] font-semibold'
                    : 'hover:text-slate-900'
                }`}
              >
                محاكي أكسس
              </button>
              <button
                type="button"
                onClick={() => setRoute('teacher')}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  route === 'teacher'
                    ? 'text-[#A4373A] font-semibold'
                    : 'hover:text-slate-900'
                }`}
              >
                صفحة المعلمة
              </button>
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setRoute(route === 'teacher' ? 'student_gate' : 'teacher')
                }
                className="px-4 py-2 text-xs font-semibold text-white bg-[#A4373A] rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
              >
                {route === 'teacher' ? 'العودة لصفحة الطالبات' : 'صفحة المعلمة'}
              </button>
            </div>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1">
          {route === 'student_gate' && (
            <StudentGate
              existingSubmission={activeSubmission}
              onStartNew={handleStartNewStudent}
              onResumeExisting={handleResumeExisting}
              onOpenTeacherView={() => setRoute('teacher')}
            />
          )}

          {route === 'workspace' && activeSubmission && (
            <AccessWorkspace
              submission={activeSubmission}
              isSaving={isSaving}
              saveFeedback={saveFeedback}
              onUpdateSubmission={handleUpdateSubmission}
              onSaveToCloud={handleSaveToCloud}
              onExitToGate={() => setRoute('student_gate')}
            />
          )}

          {route === 'teacher' && (
            <TeacherDashboard user={authUser} authReady={authReady} />
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
}
