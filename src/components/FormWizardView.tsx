import React, { useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  Save,
  Trash2,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { HOSPITAL_TABLES } from '../data/hospitalSchema';
import { TableId, TablesData } from '../types/project';

interface FormWizardViewProps {
  tableId: TableId;
  tablesData: TablesData;
  formsCreated: TableId[];
  readOnly?: boolean;
  onCreateForm: (tableId: TableId) => void;
  onUpdateRows: (tableId: TableId, rows: Record<string, string>[]) => void;
  onLoadSampleData?: () => void;
  onNavigateToForm?: (tableId: TableId) => void;
}

export const FormWizardView: React.FC<FormWizardViewProps> = ({
  tableId,
  tablesData,
  formsCreated,
  readOnly = false,
  onCreateForm,
  onUpdateRows,
  onLoadSampleData,
  onNavigateToForm,
}) => {
  const schema = HOSPITAL_TABLES.find((t) => t.id === tableId)!;
  const isFormCreated = formsCreated.includes(tableId);
  const rows = tablesData[tableId] as unknown as Record<string, string>[];

  const [wizardLayout, setWizardLayout] = useState<'عمودي' | 'جدولي'>('عمودي');
  const [selectedWizardFields, setSelectedWizardFields] = useState<string[]>(
    schema.fields.map((f) => f.name)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const suggestNextId = (len: number) => {
    const prefixMap: Record<TableId, string> = {
      patients: 'P',
      doctors: 'D',
      staff: 'S',
      diagnoses: 'DX',
      invoices: 'INV',
    };
    const baseNum = { patients: 101, doctors: 201, staff: 301, diagnoses: 401, invoices: 501 }[tableId];
    return `${prefixMap[tableId]}-${baseNum + len}`;
  };

  const buildEmptyDraft = (len: number) => {
    const obj: Record<string, string> = {};
    schema.fields.forEach((f) => {
      obj[f.name] = f.name === schema.primaryKeyField ? suggestNextId(len) : '';
    });
    return obj;
  };

  useEffect(() => {
    setSelectedWizardFields(schema.fields.map((f) => f.name));
    setMessage(null);
    if (rows.length > 0) {
      setCurrentIndex(0);
      setDraft({ ...rows[0] });
      setIsAddingNew(false);
    } else {
      setCurrentIndex(0);
      setDraft(buildEmptyDraft(0));
      setIsAddingNew(true);
    }
  }, [tableId]);

  useEffect(() => {
    if (!isAddingNew && rows[currentIndex]) {
      setDraft({ ...rows[currentIndex] });
    }
  }, [currentIndex, rows.length]);

  const handleStartNewRecord = () => {
    if (readOnly) return;
    setIsAddingNew(true);
    setDraft(buildEmptyDraft(rows.length));
    setMessage(null);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;

    const pkVal = (draft[schema.primaryKeyField] || '').trim();
    if (!pkVal) {
      setMessage({ type: 'error', text: `يرجى إدخال قيمة للحقل (${schema.primaryKeyField}).` });
      return;
    }

    for (const f of schema.fields) {
      if (f.required && !(draft[f.name] || '').trim()) {
        setMessage({ type: 'error', text: `يرجى إكمال الحقل المطلوب: ${f.label}` });
        return;
      }
    }

    if (isAddingNew) {
      const maxLimit = tableId === 'diagnoses' || tableId === 'invoices' ? 40 : 30;
      if (rows.length >= maxLimit) {
        setMessage({ type: 'error', text: 'تم الوصول للحد الأقصى للسجلات في هذا الجدول.' });
        return;
      }
      const duplicate = rows.some((r) => r[schema.primaryKeyField] === pkVal);
      if (duplicate) {
        setMessage({
          type: 'error',
          text: `قيمة المفتاح الأساسي (${pkVal}) موجودة مسبقاً، يرجى اختيار رمز غير مكرر.`,
        });
        return;
      }
      const nextRows = [...rows, draft];
      onUpdateRows(tableId, nextRows);
      setIsAddingNew(false);
      setCurrentIndex(nextRows.length - 1);
      setMessage({ type: 'success', text: 'تم حفظ السجل الجديد في الجدول بنجاح.' });
    } else {
      const nextRows = rows.map((r, i) => (i === currentIndex ? draft : r));
      onUpdateRows(tableId, nextRows);
      setMessage({ type: 'success', text: 'تم تحديث بيانات السجل بنجاح.' });
    }
  };

  const handleDeleteCurrent = () => {
    if (readOnly || isAddingNew || rows.length === 0) return;
    const nextRows = rows.filter((_, i) => i !== currentIndex);
    onUpdateRows(tableId, nextRows);
    if (nextRows.length === 0) {
      setIsAddingNew(true);
      setDraft(buildEmptyDraft(0));
      setCurrentIndex(0);
    } else {
      const nextIdx = Math.min(currentIndex, nextRows.length - 1);
      setCurrentIndex(nextIdx);
      setDraft({ ...nextRows[nextIdx] });
    }
    setMessage({ type: 'success', text: 'تم حذف السجل.' });
  };

  const getForeignOptions = (fkTableId: TableId) => {
    if (fkTableId === 'patients') {
      return tablesData.patients.map((p) => ({
        value: p.معرف_المريض,
        label: `${p.معرف_المريض} — ${p.الاسم_الأول} ${p.اسم_العائلة}`,
      }));
    }
    if (fkTableId === 'doctors') {
      return tablesData.doctors.map((d) => ({
        value: d.معرف_الطبيب,
        label: `${d.معرف_الطبيب} — د. ${d.الاسم_الأول} ${d.اسم_العائلة} (${d.التخصص})`,
      }));
    }
    if (fkTableId === 'staff') {
      return tablesData.staff.map((s) => ({
        value: s.معرف_طاقم_العمل,
        label: `${s.معرف_طاقم_العمل} — ${s.الاسم_الأول} ${s.اسم_العائلة} (${s.المسمى_الوظيفي})`,
      }));
    }
    return [];
  };

  // Wizard Screen when form is not created yet
  if (!isFormCreated) {
    return (
      <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-[#A4373A]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                معالج النماذج — نموذج إدخال {schema.arabicName}
              </h2>
              <p className="text-xs text-slate-500">
                اختاري حقول الجدول وتخطيط النموذج لإنشاء نموذج إدخال البيانات
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 max-w-2xl">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                1. الحقول المحددة من جدول ({schema.arabicName})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 border border-slate-200 rounded-lg p-4 bg-slate-50">
                {schema.fields.map((f) => {
                  const checked = selectedWizardFields.includes(f.name);
                  return (
                    <label
                      key={f.name}
                      className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={readOnly}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedWizardFields([...selectedWizardFields, f.name]);
                          } else if (selectedWizardFields.length > 1) {
                            setSelectedWizardFields(
                              selectedWizardFields.filter((x) => x !== f.name)
                            );
                          }
                        }}
                        className="rounded border-slate-300 text-[#A4373A] focus:ring-[#A4373A]"
                      />
                      <span>{f.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                2. تخطيط النموذج
              </h3>
              <div className="flex items-center gap-3">
                {(['عمودي', 'جدولي'] as const).map((layoutOpt) => (
                  <button
                    key={layoutOpt}
                    type="button"
                    disabled={readOnly}
                    onClick={() => setWizardLayout(layoutOpt)}
                    className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      wizardLayout === layoutOpt
                        ? 'border-[#A4373A] bg-[#A4373A]/10 text-[#A4373A]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    تخطيط {layoutOpt}
                  </button>
                ))}
              </div>
            </div>

            {!readOnly && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onCreateForm(tableId)}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors"
                >
                  إنهاء وإنشاء نموذج ({schema.arabicName})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="w-5 h-5 text-[#A4373A]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              نموذج إدخال بيانات: {schema.arabicName}
            </h2>
            <p className="text-xs text-slate-500">
              أدخلي السجلات باستخدام النموذج لتتخزن مباشرة في جدول {schema.arabicName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!readOnly && onLoadSampleData && (
            <button
              type="button"
              onClick={onLoadSampleData}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A4373A]" />
              <span>تعبئة عينة بيانات مساعدة</span>
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={handleStartNewRecord}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>سجل جديد</span>
            </button>
          )}
        </div>
      </div>

      {/* Form Body */}
      <div className="flex-1 overflow-auto p-6 bg-[#F9FAFB]">
        <form
          onSubmit={handleSaveRecord}
          className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          {/* Form Banner */}
          <div className="px-6 py-4 bg-[#A4373A] text-white flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">نموذج {schema.arabicName}</div>
              <div className="text-xs text-white/80">
                {isAddingNew
                  ? 'إدخال سجل جديد'
                  : `تعديل السجل رقم ${currentIndex + 1} من ${rows.length}`}
              </div>
            </div>
            <span className="text-xs font-mono-tabular bg-white/15 px-2.5 py-1 rounded">
              {draft[schema.primaryKeyField] || 'جديد'}
            </span>
          </div>

          {message && (
            <div
              className={`mx-6 mt-4 px-4 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <div className="p-6 space-y-4">
            {schema.fields.map((field) => {
              const fk = field.foreignKey;
              const fkOptions = fk ? getForeignOptions(fk.tableId) : [];
              return (
                <div
                  key={field.name}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center"
                >
                  <label className="text-xs font-semibold text-slate-700">
                    {field.label}
                    {field.required && <span className="text-[#A4373A] mr-1">*</span>}
                  </label>
                  <div className="sm:col-span-2">
                    {fk ? (
                      fkOptions.length > 0 ? (
                        <select
                          disabled={readOnly}
                          value={draft[field.name] || ''}
                          onChange={(e) =>
                            setDraft({ ...draft, [field.name]: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-[#A4373A]"
                        >
                          <option value="">-- اختاري من جدول {HOSPITAL_TABLES.find((t) => t.id === fk.tableId)?.arabicName} --</option>
                          {fkOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
                          <span>
                            أضيفي سجلاً في جدول{' '}
                            {HOSPITAL_TABLES.find((t) => t.id === fk.tableId)?.arabicName} أولاً
                          </span>
                          {onNavigateToForm && !readOnly && (
                            <button
                              type="button"
                              onClick={() => onNavigateToForm(fk.tableId)}
                              className="font-semibold underline shrink-0"
                            >
                              الانتقال للنموذج
                            </button>
                          )}
                        </div>
                      )
                    ) : field.dataType === 'نص طويل' ? (
                      <textarea
                        rows={3}
                        disabled={readOnly}
                        value={draft[field.name] || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, [field.name]: e.target.value })
                        }
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-[#A4373A]"
                      />
                    ) : (
                      <input
                        type={
                          field.dataType === 'تاريخ / وقت'
                            ? 'date'
                            : field.dataType === 'عملة'
                            ? 'number'
                            : 'text'
                        }
                        disabled={readOnly}
                        value={draft[field.name] || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, [field.name]: e.target.value })
                        }
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-[#A4373A] tabular-nums"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Form Action Footer */}
          {!readOnly && (
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isAddingNew ? 'حفظ وإضافة للجدول' : 'حفظ التعديلات'}</span>
                </button>
                {!isAddingNew && rows.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteCurrent}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف السجل</span>
                  </button>
                )}
              </div>

              {/* Access-style Record Navigation Bar */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <button
                  type="button"
                  disabled={rows.length === 0 || (!isAddingNew && currentIndex <= 0)}
                  onClick={() => {
                    setIsAddingNew(false);
                    setCurrentIndex((prev) => Math.max(0, prev - 1));
                  }}
                  aria-label="السجل السابق"
                  className="p-1.5 border border-slate-300 rounded bg-white disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 tabular-nums">
                  {isAddingNew
                    ? `جديد (${rows.length} محفوظ)`
                    : `${currentIndex + 1} من ${rows.length}`}
                </span>
                <button
                  type="button"
                  disabled={rows.length === 0 || isAddingNew || currentIndex >= rows.length - 1}
                  onClick={() => {
                    setIsAddingNew(false);
                    setCurrentIndex((prev) => Math.min(rows.length - 1, prev + 1));
                  }}
                  aria-label="السجل التالي"
                  className="p-1.5 border border-slate-300 rounded bg-white disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
