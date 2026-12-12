import React, { useState } from 'react';
import {
  Database,
  FileText,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  X,
} from 'lucide-react';
import { CLASS_ROOMS } from '../data/hospitalSchema';
import { ClassRoom, StudentSubmission } from '../types/project';

interface StudentGateProps {
  existingSubmission: StudentSubmission | null;
  onStartNew: (studentName: string, classRoom: ClassRoom) => void;
  onResumeExisting: () => void;
  onOpenTeacherView: () => void;
}

export const StudentGate: React.FC<StudentGateProps> = ({
  existingSubmission,
  onStartNew,
  onResumeExisting,
  onOpenTeacherView,
}) => {
  const [studentName, setStudentName] = useState('');
  const [classRoom, setClassRoom] = useState<ClassRoom>('3م / أ');
  const [error, setError] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = studentName.trim();
    if (cleaned.length < 2) {
      setError('يرجى كتابة اسمك الثلاثي أو الثنائي بشكل واضح.');
      return;
    }
    setError(null);
    onStartNew(cleaned, classRoom);
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F7F9] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Right Column (RTL Primary): Student Entry Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-[#A4373A] mb-2">
              مشروع الوحدة · الصف الثالث متوسط
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3 text-balance leading-snug">
              محاكاة قاعدة بيانات المستشفى في مايكروسوفت أكسس
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              أكملي خطوات المشروع الخمس داخل بيئة محاكاة تفاعلية تشبه برنامج مايكروسوفت أكسس:
              إنشاء الجداول الخمسة وتعيين المفاتيح الأساسية، وبناء العلاقات، وتصميم نماذج الإدخال،
              وإعداد التقرير، وتنفيذ الاستعلام الأبجدي، ثم إرسال عملكِ للمعلمة.
            </p>

            {existingSubmission && (
              <div className="mb-6 p-4 bg-[#FAF9F8] border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 mb-0.5">يوجد مشروع محفوظ على هذا الجهاز</div>
                  <div className="text-sm font-bold text-slate-900">
                    {existingSubmission.studentName} · {existingSubmission.classRoom}
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-[#A4373A] tabular-nums">
                      الإنجاز {existingSubmission.completionPercent}%
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResumeExisting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>استكمال مشروعي</span>
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold text-slate-800 mb-2"
                >
                  اسم الطالبة
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="اكتبي اسمكِ الكامل هنا (مثال: سارة محمد القحطاني)"
                  maxLength={80}
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-[#A4373A]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-800 mb-2">
                  اختيار الفصل الدراسي
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {CLASS_ROOMS.map((room) => {
                    const active = classRoom === room;
                    return (
                      <button
                        key={room}
                        type="button"
                        onClick={() => setClassRoom(room)}
                        className={`py-3 px-4 rounded-lg border text-sm font-bold transition-colors ${
                          active
                            ? 'border-[#A4373A] bg-[#A4373A] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {room}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {error}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>بدء العمل في أكسس</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowPdfModal(true)}
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileText className="w-4 h-4 text-[#A4373A]" />
                  <span>عرض ورقة المشروع (PDF)</span>
                </button>
              </div>
            </form>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>يتم حفظ عملكِ وإرساله مباشرة إلى صفحة المعلمة</span>
            <button
              type="button"
              onClick={onOpenTeacherView}
              className="font-semibold text-[#A4373A] hover:underline whitespace-nowrap shrink-0"
            >
              الانتقال إلى صفحة المعلمة
            </button>
          </div>
        </div>

        {/* Left Column: Project Requirements Summary Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <Database className="w-5 h-5 text-[#A4373A]" />
              <h2 className="text-base font-bold text-slate-900">
                متطلبات مشروع قاعدة بيانات المستشفى
              </h2>
            </div>

            <ol className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A4373A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">1. إنشاء خمسة جداول وتعيين المفاتيح الأساسية</div>
                  <div className="text-slate-500 mt-0.5">
                    المريض، الطبيب، طاقم العمل، التشخيص، وجدول الفاتورة مع تحديد المفتاح الأساسي لكل جدول.
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A4373A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">2. إنشاء العلاقات بين الجداول</div>
                  <div className="text-slate-500 mt-0.5">
                    ربط جداول المريض والطبيب وطاقم العمل بجدولي التشخيص والفاتورة بعلاقات رأس بأطراف (1 : ∞).
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A4373A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">3. إنشاء نماذج الإدخال وتعبئة البيانات</div>
                  <div className="text-slate-500 mt-0.5">
                    إنشاء نموذج لكل جدول عبر معالج النماذج وإدخال السجلات (أو الاستعانة بعينة البيانات).
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A4373A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">4. إنشاء تقرير باستخدام معالج التقارير</div>
                  <div className="text-slate-500 mt-0.5">
                    توليد تقرير منسق يعرض ملخص المرضى والتشخيصات والفواتير.
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#A4373A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">5. تصميم وتنفيذ الاستعلام الأبجدي</div>
                  <div className="text-slate-500 mt-0.5">
                    عرض أسماء المرضى بالترتيب الأبجدي مع تضمين الطبيب والتشخيص والفاتورة.
                  </div>
                </div>
              </li>
            </ol>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
            مرجع الكتاب المدرسي: صفحة 95 · مشروع الوحدة
          </div>
        </div>
      </div>

      {/* Embedded PDF Viewer Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-[#FAF9F8]">
              <div className="text-sm font-bold text-slate-900">
                ورقة مشروع الوحدة (ملف PDF المرفق)
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe
              src="/assets/aistudio/3___1-95_b17296d8.pdf"
              title="ورقة مشروع الوحدة PDF"
              className="flex-1 w-full bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
