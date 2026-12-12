import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ShieldCheck,
  Search,
  Eye,
  Trash2,
  CheckCircle2,
  X,
  LogOut,
  Table2,
  GitFork,
  FileText,
} from 'lucide-react';
import {
  TEACHER_ADMIN_EMAIL,
  deleteStudentSubmission,
  signInTeacherWithGoogle,
  signOutTeacher,
  subscribeToAllSubmissions,
  updateTeacherReview,
} from '../firebase';
import { CLASS_ROOMS, HOSPITAL_TABLES } from '../data/hospitalSchema';
import {
  ClassRoom,
  StudentSubmission,
  SubmissionStatus,
  TableId,
} from '../types/project';
import { TableDesignerView } from './TableDesignerView';
import { RelationshipsView } from './RelationshipsView';
import { QueryBuilderView } from './QueryBuilderView';
import { ReportWizardView } from './ReportWizardView';

interface TeacherDashboardProps {
  user: User | null;
  authReady: boolean;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  user,
  authReady,
}) => {
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [classFilter, setClassFilter] = useState<'all' | ClassRoom>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SubmissionStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inspector state
  const [selected, setSelected] = useState<StudentSubmission | null>(null);
  const [inspectTab, setInspectTab] = useState<
    'overview' | TableId | 'relationships' | 'query' | 'report'
  >('overview');
  const [gradeInput, setGradeInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const isAuthorizedTeacher =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === TEACHER_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (!authReady || !isAuthorizedTeacher) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeToAllSubmissions(
      (items) => {
        setSubmissions(items);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [authReady, isAuthorizedTeacher]);

  const handleTeacherSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInTeacherWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تسجيل الدخول');
    }
  };

  const openInspector = (sub: StudentSubmission) => {
    setSelected(sub);
    setInspectTab('overview');
    setGradeInput(sub.teacherGrade || '');
    setNoteInput(sub.teacherNote || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSavingReview(true);
    try {
      await updateTeacherReview(
        selected.submissionId,
        gradeInput,
        noteInput,
        'reviewed'
      );
      setSelected({
        ...selected,
        teacherGrade: gradeInput,
        teacherNote: noteInput,
        status: 'reviewed',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء حفظ التقييم');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDelete = async (submissionId: string) => {
    try {
      await deleteStudentSubmission(submissionId);
      if (selected?.submissionId === submissionId) {
        setSelected(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر حذف السجل');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-5xl mx-auto py-16 px-4 text-center text-sm text-slate-500">
        جاري التحقق من جلسة المعلمة...
      </div>
    );
  }

  if (!user || !isAuthorizedTeacher) {
    return (
      <div className="min-h-[calc(100vh-65px)] bg-[#F6F7F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldCheck className="w-10 h-10 text-[#A4373A] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            لوحة متابعة المعلمة
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed mb-6">
            سجلي الدخول بحساب المعلمة المعتمد لعرض مشاريع طالبات الفصول (3م / أ، 3م / ب، 3م / ج)
            ومعاينة جداولهن وعلاقاتهن وتقييم أعمالهن.
          </p>

          {user && !isAuthorizedTeacher && (
            <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs">
              الحساب الحالي ({user.email}) غير مصرح له بالدخول كمعلمة. يرجى تسجيل الدخول بحساب المعلمة ({TEACHER_ADMIN_EMAIL}).
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleTeacherSignIn}
              className="w-full py-2.5 px-4 bg-[#A4373A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E2D30] transition-colors"
            >
              تسجيل دخول المعلمة بحساب Google
            </button>
            {user && (
              <button
                type="button"
                onClick={() => signOutTeacher()}
                className="w-full py-2 px-4 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                تسجيل الخروج من الحساب الحالي
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const filtered = submissions.filter((sub) => {
    if (classFilter !== 'all' && sub.classRoom !== classFilter) return false;
    if (statusFilter !== 'all' && sub.status !== statusFilter) return false;
    if (
      searchQuery.trim() &&
      !sub.studentName.toLowerCase().includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const submittedCount = submissions.filter(
    (s) => s.status === 'submitted' || s.status === 'reviewed'
  ).length;
  const reviewedCount = submissions.filter((s) => s.status === 'reviewed').length;
  const avgCompletion =
    submissions.length > 0
      ? Math.round(
          submissions.reduce((acc, s) => acc + (s.completionPercent || 0), 0) /
            submissions.length
        )
      : 0;

  const statusText: Record<SubmissionStatus, string> = {
    in_progress: 'قيد العمل',
    submitted: 'مُرسل للمراجعة',
    reviewed: 'تم التقييم',
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F7F9] py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1360px] mx-auto space-y-6">
        {/* Top Summary Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              لوحة المعلمة · متابعة مشاريع قاعدة بيانات المستشفى
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              الحساب النشط: {user.email} · الفصول: 3م / أ · 3م / ب · 3م / ج
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOutTeacher()}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
          <div className="p-5">
            <div className="text-xs text-slate-500">إجمالي الطالبات المسجلات</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {submissions.length}
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">المشاريع المرسلة</div>
            <div className="text-2xl font-bold text-[#A4373A] mt-1 tabular-nums">
              {submittedCount}
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">تم تقييمها</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {reviewedCount}
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">متوسط نسبة الإنجاز</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {avgCompletion}%
            </div>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Class Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setClassFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  classFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                جميع الفصول
              </button>
              {CLASS_ROOMS.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() => setClassFilter(room)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    classFilter === room
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {room}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | SubmissionStatus)
              }
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
            >
              <option value="all">جميع الحالات</option>
              <option value="submitted">مُرسل للمراجعة</option>
              <option value="in_progress">قيد العمل</option>
              <option value="reviewed">تم التقييم</option>
            </select>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي باسم الطالبة..."
              className="w-full pr-9 pl-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#A4373A]"
            />
          </div>
        </div>

        {/* Submissions Data Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-3">
              <div className="h-9 bg-slate-100 rounded animate-pulse" />
              <div className="h-9 bg-slate-100 rounded animate-pulse" />
              <div className="h-9 bg-slate-100 rounded animate-pulse" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              لا توجد مشاريع مطابقة للتصفية الحالية حتى الآن.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="px-4 py-3">اسم الطالبة</th>
                    <th className="px-4 py-3">الفصل</th>
                    <th className="px-4 py-3">نسبة الإنجاز</th>
                    <th className="px-4 py-3">المفاتيح الأساسية</th>
                    <th className="px-4 py-3">العلاقات</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3">الدرجة</th>
                    <th className="px-4 py-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filtered.map((sub) => {
                    const keysCount = Object.values(sub.primaryKeysVerified || {}).filter(
                      Boolean
                    ).length;
                    return (
                      <tr key={sub.submissionId} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {sub.studentName}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{sub.classRoom}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                          {sub.completionPercent}%
                        </td>
                        <td className="px-4 py-3 text-slate-700 tabular-nums">
                          {keysCount} / 5
                        </td>
                        <td className="px-4 py-3 text-slate-700 tabular-nums">
                          {(sub.relationships || []).length} / 6
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-medium ${
                              sub.status === 'reviewed'
                                ? 'text-emerald-700'
                                : sub.status === 'submitted'
                                ? 'text-[#A4373A]'
                                : 'text-slate-500'
                            }`}
                          >
                            {statusText[sub.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                          {sub.teacherGrade || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openInspector(sub)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#A4373A] text-white rounded-md hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>معاينة وتقييم</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(sub.submissionId)}
                              aria-label="حذف المشروع"
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Full Student Project Inspector Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-6xl w-full h-[90vh] flex flex-col overflow-hidden shadow-xl">
            {/* Inspector Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 bg-[#FAF9F8] border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  معاينة مشروع الطالبة: {selected.studentName} ({selected.classRoom})
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  نسبة الإنجاز: {selected.completionPercent}% · النماذج المنشأة: {(selected.formsCreated || []).length}/5
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Inspector Navigation Tabs */}
            <div className="px-6 py-2 bg-white border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => setInspectTab('overview')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  inspectTab === 'overview'
                    ? 'bg-[#A4373A] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                ملخص التقييم والدرجة
              </button>
              {HOSPITAL_TABLES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInspectTab(t.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                    inspectTab === t.id
                      ? 'bg-[#A4373A] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>{t.arabicName} ({selected.tablesData[t.id].length})</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setInspectTab('relationships')}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  inspectTab === 'relationships'
                    ? 'bg-[#A4373A] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <GitFork className="w-3.5 h-3.5" />
                <span>العلاقات ({selected.relationships.length}/6)</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectTab('query')}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  inspectTab === 'query'
                    ? 'bg-[#A4373A] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>الاستعلام</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectTab('report')}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  inspectTab === 'report'
                    ? 'bg-[#A4373A] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>التقرير</span>
              </button>
            </div>

            {/* Inspector Body */}
            <div className="flex-1 overflow-auto p-6 bg-[#F6F7F9]">
              {inspectTab === 'overview' && (
                <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Rubric Checklist */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">
                      تحقق متطلبات المشروع الخمسة
                    </h3>
                    {[
                      {
                        title: 'الجداول الخمسة والمفاتيح الأساسية',
                        ok: selected.completedSteps.tablesAndKeys,
                      },
                      {
                        title: 'إنشاء العلاقات الست بين الجداول',
                        ok: selected.completedSteps.relationships,
                      },
                      {
                        title: 'إنشاء النماذج وإدخال السجلات',
                        ok: selected.completedSteps.formsAndData,
                      },
                      {
                        title: 'إنشاء التقرير باستخدام معالج التقارير',
                        ok: selected.completedSteps.reportCreated,
                      },
                      {
                        title: 'تصميم وتنفيذ الاستعلام الأبجدي',
                        ok: selected.completedSteps.queryExecuted,
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between py-2 border-b border-slate-100 last:border-b-0 text-xs"
                      >
                        <span className="text-slate-700">{item.title}</span>
                        <span
                          className={`flex items-center gap-1 font-semibold ${
                            item.ok ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{item.ok ? 'مكتمل' : 'غير مكتمل'}</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Grading Form */}
                  <form
                    onSubmit={handleSaveReview}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <h3 className="text-sm font-bold text-slate-900">
                      اعتماد الدرجة وملاحظة المعلمة
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        الدرجة / التقدير
                      </label>
                      <input
                        type="text"
                        value={gradeInput}
                        onChange={(e) => setGradeInput(e.target.value)}
                        placeholder="مثال: 10 / 10 أو ممتاز"
                        maxLength={40}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#A4373A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        ملاحظة للطالبة
                      </label>
                      <textarea
                        rows={3}
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="أحسنتِ في تصميم الجداول والعلاقات..."
                        maxLength={400}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#A4373A]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingReview}
                      className="w-full py-2.5 px-4 bg-[#A4373A] text-white text-xs font-semibold rounded-lg hover:bg-[#8E2D30] disabled:opacity-50 transition-colors"
                    >
                      {savingReview ? 'جاري الحفظ...' : 'حفظ التقييم واعتماد المشروع'}
                    </button>
                  </form>
                </div>
              )}

              {(['patients', 'doctors', 'staff', 'diagnoses', 'invoices'] as TableId[]).includes(
                inspectTab as TableId
              ) && (
                <TableDesignerView
                  tableId={inspectTab as TableId}
                  tablesData={selected.tablesData}
                  primaryKeysVerified={selected.primaryKeysVerified}
                  readOnly
                  onVerifyPrimaryKey={() => {}}
                  onUpdateRows={() => {}}
                />
              )}

              {inspectTab === 'relationships' && (
                <RelationshipsView
                  relationships={selected.relationships}
                  readOnly
                  onChangeRelationships={() => {}}
                />
              )}

              {inspectTab === 'query' && (
                <QueryBuilderView
                  tablesData={selected.tablesData}
                  queryConfig={selected.queryConfig}
                  readOnly
                  onUpdateQueryConfig={() => {}}
                />
              )}

              {inspectTab === 'report' && (
                <ReportWizardView
                  studentName={selected.studentName}
                  classRoom={selected.classRoom}
                  tablesData={selected.tablesData}
                  reportConfig={selected.reportConfig}
                  readOnly
                  onUpdateReportConfig={() => {}}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
