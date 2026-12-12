import React, { useState } from 'react';
import { FileText, Printer, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { runHospitalAlphabeticalQuery } from '../data/hospitalSchema';
import { ReportConfig, TablesData } from '../types/project';

interface ReportWizardViewProps {
  studentName: string;
  classRoom: string;
  tablesData: TablesData;
  reportConfig: ReportConfig;
  readOnly?: boolean;
  onUpdateReportConfig: (next: ReportConfig) => void;
}

export const ReportWizardView: React.FC<ReportWizardViewProps> = ({
  studentName,
  classRoom,
  tablesData,
  reportConfig,
  readOnly = false,
  onUpdateReportConfig,
}) => {
  const [stepMode, setStepMode] = useState<'wizard' | 'preview'>(
    reportConfig.created ? 'preview' : 'wizard'
  );

  const joinedRows = runHospitalAlphabeticalQuery(tablesData, 'asc');
  const totalInvoices = joinedRows.reduce((acc, r) => acc + r.invoiceAmount, 0);

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!readOnly) {
      onUpdateReportConfig({ ...reportConfig, created: true });
    }
    setStepMode('preview');
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-[#A4373A]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              معالج التقارير — {reportConfig.title || 'تقرير قاعدة بيانات المستشفى'}
            </h2>
            <p className="text-xs text-slate-500">
              صمّمي التقرير باستخدام معالج التقارير وعايني النتيجة جاهزة للطباعة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={() => setStepMode(stepMode === 'wizard' ? 'preview' : 'wizard')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{stepMode === 'wizard' ? 'معاينة التقرير' : 'تعديل خيارات المعالج'}</span>
            </button>
          )}
          {stepMode === 'preview' && (
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة التقرير</span>
            </button>
          )}
        </div>
      </div>

      {stepMode === 'wizard' && !readOnly ? (
        <div className="flex-1 overflow-auto p-6">
          <form onSubmit={handleGenerateReport} className="max-w-xl space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                عنوان التقرير
              </label>
              <input
                type="text"
                value={reportConfig.title}
                onChange={(e) =>
                  onUpdateReportConfig({ ...reportConfig, title: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#A4373A]"
                placeholder="تقرير قاعدة بيانات المستشفى"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                مستوى التجميع (Grouping)
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'patient', label: 'تجميع حسب المريض' },
                  { id: 'doctor', label: 'تجميع حسب الطبيب' },
                  { id: 'none', label: 'عرض جدولي موحد' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateReportConfig({
                        ...reportConfig,
                        groupBy: opt.id as ReportConfig['groupBy'],
                      })
                    }
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      reportConfig.groupBy === opt.id
                        ? 'border-[#A4373A] bg-[#A4373A]/10 text-[#A4373A]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                الحقول المضمنة في التقرير
              </label>
              <div className="space-y-2 border border-slate-200 rounded-lg p-4 bg-slate-50 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeDoctor}
                    onChange={(e) =>
                      onUpdateReportConfig({
                        ...reportConfig,
                        includeDoctor: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-[#A4373A]"
                  />
                  <span>بيانات الطبيب والتخصص</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeDiagnosis}
                    onChange={(e) =>
                      onUpdateReportConfig({
                        ...reportConfig,
                        includeDiagnosis: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-[#A4373A]"
                  />
                  <span>بيانات التشخيص وتاريخه</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeInvoice}
                    onChange={(e) =>
                      onUpdateReportConfig({
                        ...reportConfig,
                        includeInvoice: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-[#A4373A]"
                  />
                  <span>قيمة الفاتورة والإجمالي المالي</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors"
            >
              إنهاء وإنشاء التقرير
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-6 bg-slate-100 print-only-area">
          {reportConfig.created && (
            <div className="no-print max-w-4xl mx-auto mb-4 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>تم إنشاء التقرير عبر معالج التقارير بنجاح.</span>
            </div>
          )}

          {/* Printable Report Sheet */}
          <div className="max-w-4xl mx-auto bg-white border border-slate-300 rounded-md p-8 shadow-xs">
            <div className="border-b-2 border-[#A4373A] pb-4 mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">
                  تقرير قاعدة بيانات المستشفى · مايكروسوفت أكسس
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  {reportConfig.title || 'تقرير قاعدة بيانات المستشفى'}
                </h3>
              </div>
              <div className="text-xs text-slate-600 text-left space-y-0.5">
                <div>إعداد الطالبة: {studentName}</div>
                <div>الفصل: {classRoom}</div>
                <div className="tabular-nums">
                  إجمالي السجلات: {joinedRows.length}
                </div>
              </div>
            </div>

            {joinedRows.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                لا توجد سجلات مدخلة لعرضها في التقرير بعد.
              </div>
            ) : (
              <>
                <table className="w-full text-right border-collapse text-xs mb-6">
                  <thead>
                    <tr className="bg-slate-100 border-y border-slate-300 font-bold text-slate-800">
                      <th className="px-3 py-2.5">المريض</th>
                      {reportConfig.includeDoctor && (
                        <th className="px-3 py-2.5">الطبيب المعالج</th>
                      )}
                      {reportConfig.includeDiagnosis && (
                        <th className="px-3 py-2.5">التشخيص الطبي</th>
                      )}
                      {reportConfig.includeInvoice && (
                        <th className="px-3 py-2.5">الفاتورة (ر.س)</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {joinedRows.map((row, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">
                          {row.patientFullName}
                        </td>
                        {reportConfig.includeDoctor && (
                          <td className="px-3 py-2.5 text-slate-700">
                            {row.doctorName}{' '}
                            {row.doctorSpecialty !== '—' && (
                              <span className="text-slate-400">({row.doctorSpecialty})</span>
                            )}
                          </td>
                        )}
                        {reportConfig.includeDiagnosis && (
                          <td className="px-3 py-2.5 text-slate-700">
                            {row.diagnosisDetails}
                          </td>
                        )}
                        {reportConfig.includeInvoice && (
                          <td className="px-3 py-2.5 font-semibold text-slate-900 tabular-nums">
                            {row.invoiceAmount.toLocaleString('ar-SA')}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {reportConfig.includeInvoice && (
                  <div className="flex items-center justify-between pt-4 border-t border-slate-300 text-sm font-bold text-slate-900">
                    <span>إجمالي قيمة الفواتير في التقرير</span>
                    <span className="tabular-nums text-[#A4373A]">
                      {totalInvoices.toLocaleString('ar-SA')} ريال سعودي
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
