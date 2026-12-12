import React, { useState } from 'react';
import { Play, SlidersHorizontal, Table2, CheckCircle2, AlertCircle } from 'lucide-react';
import { runHospitalAlphabeticalQuery } from '../data/hospitalSchema';
import { QueryConfig, TablesData } from '../types/project';

interface QueryBuilderViewProps {
  tablesData: TablesData;
  queryConfig: QueryConfig;
  readOnly?: boolean;
  onUpdateQueryConfig: (next: QueryConfig) => void;
}

export const QueryBuilderView: React.FC<QueryBuilderViewProps> = ({
  tablesData,
  queryConfig,
  readOnly = false,
  onUpdateQueryConfig,
}) => {
  const [viewMode, setViewMode] = useState<'design' | 'results'>(
    queryConfig.executed ? 'results' : 'design'
  );

  const results = runHospitalAlphabeticalQuery(tablesData, queryConfig.sortByPatientName);

  const handleRunQuery = () => {
    if (!readOnly) {
      onUpdateQueryConfig({
        ...queryConfig,
        executed: true,
        resultCount: results.length,
      });
    }
    setViewMode('results');
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Table2 className="w-5 h-5 text-[#A4373A]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              استعلام: عرض أسماء المرضى بالترتيب الأبجدي مع الطبيب والتشخيص والفاتورة
            </h2>
            <p className="text-xs text-slate-500">
              اضبطي الفرز التصاعدي لحقل المريض وشغّلي الاستعلام لعرض النتائج المدمجة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('design')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'design'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>طريقة عرض التصميم</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('results')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'results'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>ورقة البيانات</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleRunQuery}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>تشغيل الاستعلام</span>
          </button>
        </div>
      </div>

      {viewMode === 'design' ? (
        <div className="flex-1 overflow-auto p-5 space-y-5">
          {/* Top Join Canvas */}
          <div className="bg-[#F9FAFB] border border-slate-200 rounded-lg p-5">
            <div className="text-xs font-semibold text-slate-600 mb-3">
              الجداول المشاركة في الاستعلام والعلاقات بينها:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { title: 'المريض', keys: ['معرف_المريض (PK)', 'الاسم_الأول', 'اسم_العائلة'] },
                { title: 'الطبيب', keys: ['معرف_الطبيب (PK)', 'الاسم_الأول', 'التخصص'] },
                { title: 'التشخيص', keys: ['معرف_التشخيص (PK)', 'تاريخ_التشخيص', 'تفاصيل_التشخيص'] },
                { title: 'جدول الفاتورة', keys: ['معرف_الفاتورة (PK)', 'تاريخ_الفاتورة', 'القيمة'] },
              ].map((box) => (
                <div key={box.title} className="bg-white border border-slate-300 rounded overflow-hidden">
                  <div className="px-3 py-1.5 bg-[#FAF9F8] border-b border-slate-200 text-xs font-bold text-slate-900">
                    {box.title}
                  </div>
                  <ul className="px-3 py-2 space-y-1 text-[11px] text-slate-600">
                    {box.keys.map((k) => (
                      <li key={k}>{k}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* QBE Grid */}
          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="w-28 px-4 py-2.5 border-l border-slate-200">الصف / الخاصية</th>
                  <th className="px-4 py-2.5 border-l border-slate-200">العمود 1</th>
                  <th className="px-4 py-2.5 border-l border-slate-200">العمود 2</th>
                  <th className="px-4 py-2.5 border-l border-slate-200">العمود 3</th>
                  <th className="px-4 py-2.5">العمود 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                <tr>
                  <td className="px-4 py-2.5 font-semibold bg-slate-50 border-l border-slate-200">الحقل</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 border-l border-slate-200">اسم المريض الكامل</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 border-l border-slate-200">اسم الطبيب والتخصص</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 border-l border-slate-200">تفاصيل التشخيص</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">القيمة (الفاتورة)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold bg-slate-50 border-l border-slate-200">الجدول</td>
                  <td className="px-4 py-2.5 text-slate-600 border-l border-slate-200">المريض</td>
                  <td className="px-4 py-2.5 text-slate-600 border-l border-slate-200">الطبيب</td>
                  <td className="px-4 py-2.5 text-slate-600 border-l border-slate-200">التشخيص</td>
                  <td className="px-4 py-2.5 text-slate-600">جدول الفاتورة</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold bg-slate-50 border-l border-slate-200">الفرز</td>
                  <td className="px-4 py-2 border-l border-slate-200">
                    <select
                      disabled={readOnly}
                      value={queryConfig.sortByPatientName}
                      onChange={(e) =>
                        onUpdateQueryConfig({
                          ...queryConfig,
                          sortByPatientName: e.target.value as 'asc' | 'desc' | 'none',
                        })
                      }
                      className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                    >
                      <option value="asc">تصاعدي (أبجدي أ ← ي)</option>
                      <option value="desc">تنازلي (ي ← أ)</option>
                      <option value="none">(غير مفروز)</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-slate-400 border-l border-slate-200">(غير مفروز)</td>
                  <td className="px-4 py-2.5 text-slate-400 border-l border-slate-200">(غير مفروز)</td>
                  <td className="px-4 py-2.5 text-slate-400">(غير مفروز)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold bg-slate-50 border-l border-slate-200">إظهار</td>
                  <td className="px-4 py-2.5 border-l border-slate-200">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={queryConfig.showPatientName}
                      onChange={(e) =>
                        onUpdateQueryConfig({ ...queryConfig, showPatientName: e.target.checked })
                      }
                      className="rounded border-slate-300 text-[#A4373A]"
                    />
                  </td>
                  <td className="px-4 py-2.5 border-l border-slate-200">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={queryConfig.showDoctorName}
                      onChange={(e) =>
                        onUpdateQueryConfig({ ...queryConfig, showDoctorName: e.target.checked })
                      }
                      className="rounded border-slate-300 text-[#A4373A]"
                    />
                  </td>
                  <td className="px-4 py-2.5 border-l border-slate-200">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={queryConfig.showDiagnosis}
                      onChange={(e) =>
                        onUpdateQueryConfig({ ...queryConfig, showDiagnosis: e.target.checked })
                      }
                      className="rounded border-slate-300 text-[#A4373A]"
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={queryConfig.showInvoiceAmount}
                      onChange={(e) =>
                        onUpdateQueryConfig({ ...queryConfig, showInvoiceAmount: e.target.checked })
                      }
                      className="rounded border-slate-300 text-[#A4373A]"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-5 space-y-4">
          {queryConfig.sortByPatientName !== 'asc' && (
            <div className="px-4 py-2.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                تذكير بمطلوب المشروع: يجب فرز أسماء المرضى بالترتيب الأبجدي التصاعدي (أ ← ي).
              </span>
            </div>
          )}

          {queryConfig.executed && queryConfig.sortByPatientName === 'asc' && (
            <div className="px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                تم تنفيذ الاستعلام بنجاح وترتيب أسماء المرضى أبجدياً ({results.length} نتيجة).
              </span>
            </div>
          )}

          {results.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-lg p-10 text-center text-xs text-slate-500">
              لا توجد بيانات مرضى بعد لتنفيذ الاستعلام عليها. أدخلي سجلات في النماذج ثم أعيدي تشغيل الاستعلام.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="w-12 px-3 py-2.5 text-center border-l border-slate-200">#</th>
                    {queryConfig.showPatientName && (
                      <th className="px-4 py-2.5 border-l border-slate-200">اسم المريض (أبجدياً)</th>
                    )}
                    {queryConfig.showDoctorName && (
                      <th className="px-4 py-2.5 border-l border-slate-200">الطبيب والتخصص</th>
                    )}
                    {queryConfig.showDiagnosis && (
                      <th className="px-4 py-2.5 border-l border-slate-200">التشخيص والتاريخ</th>
                    )}
                    {queryConfig.showInvoiceAmount && (
                      <th className="px-4 py-2.5">قيمة الفاتورة (ر.س)</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {results.map((row, idx) => (
                    <tr key={`${row.patientId}-${idx}`} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-center text-slate-400 border-l border-slate-200 tabular-nums">
                        {idx + 1}
                      </td>
                      {queryConfig.showPatientName && (
                        <td className="px-4 py-2.5 font-semibold text-slate-900 border-l border-slate-200">
                          {row.patientFullName}
                        </td>
                      )}
                      {queryConfig.showDoctorName && (
                        <td className="px-4 py-2.5 text-slate-700 border-l border-slate-200">
                          {row.doctorName}{' '}
                          {row.doctorSpecialty !== '—' && (
                            <span className="text-slate-400">· {row.doctorSpecialty}</span>
                          )}
                        </td>
                      )}
                      {queryConfig.showDiagnosis && (
                        <td className="px-4 py-2.5 text-slate-700 border-l border-slate-200">
                          <div>{row.diagnosisDetails}</div>
                          <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                            {row.diagnosisDate}
                          </div>
                        </td>
                      )}
                      {queryConfig.showInvoiceAmount && (
                        <td className="px-4 py-2.5 font-semibold text-slate-900 tabular-nums">
                          {row.invoiceAmount.toLocaleString('ar-SA')} ر.س
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
