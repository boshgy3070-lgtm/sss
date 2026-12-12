import React, { useState } from 'react';
import {
  KeyRound,
  Table2,
  SlidersHorizontal,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { HOSPITAL_TABLES } from '../data/hospitalSchema';
import { PrimaryKeysVerified, TableId, TablesData } from '../types/project';

interface TableDesignerViewProps {
  tableId: TableId;
  tablesData: TablesData;
  primaryKeysVerified: PrimaryKeysVerified;
  readOnly?: boolean;
  onVerifyPrimaryKey: (tableId: TableId) => void;
  onUpdateRows: (tableId: TableId, rows: Record<string, string>[]) => void;
  onOpenFormForTable?: (tableId: TableId) => void;
}

export const TableDesignerView: React.FC<TableDesignerViewProps> = ({
  tableId,
  tablesData,
  primaryKeysVerified,
  readOnly = false,
  onVerifyPrimaryKey,
  onUpdateRows,
  onOpenFormForTable,
}) => {
  const schema = HOSPITAL_TABLES.find((t) => t.id === tableId)!;
  const [viewMode, setViewMode] = useState<'design' | 'datasheet'>('design');
  const [selectedField, setSelectedField] = useState<string>(schema.fields[0].name);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isPkVerified = primaryKeysVerified[tableId];
  const rows = tablesData[tableId] as unknown as Record<string, string>[];

  const handleAssignPrimaryKey = () => {
    if (readOnly) return;
    if (selectedField === schema.primaryKeyField) {
      onVerifyPrimaryKey(tableId);
      setFeedback({
        type: 'success',
        text: `تم تعيين الحقل (${selectedField}) كمفتاح أساسي لجدول ${schema.arabicName} بنجاح.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: `تنبيه: الحقل المناسب ليكون مفتاحاً أساسياً في هذا الجدول هو (${schema.primaryKeyField}) لأنه فريد ولا يتكرر.`,
      });
    }
  };

  const handleCellChange = (rowIdx: number, fieldName: string, value: string) => {
    if (readOnly) return;
    const updated = rows.map((row, i) => (i === rowIdx ? { ...row, [fieldName]: value } : row));
    onUpdateRows(tableId, updated);
  };

  const handleAddEmptyRow = () => {
    if (readOnly) return;
    const maxLimit = tableId === 'diagnoses' || tableId === 'invoices' ? 40 : 30;
    if (rows.length >= maxLimit) return;
    const emptyRow: Record<string, string> = {};
    schema.fields.forEach((f) => {
      emptyRow[f.name] = '';
    });
    // Suggest sequential ID
    const prefixMap: Record<TableId, string> = {
      patients: 'P',
      doctors: 'D',
      staff: 'S',
      diagnoses: 'DX',
      invoices: 'INV',
    };
    const baseNum = { patients: 101, doctors: 201, staff: 301, diagnoses: 401, invoices: 501 }[tableId];
    emptyRow[schema.primaryKeyField] = `${prefixMap[tableId]}-${baseNum + rows.length}`;
    onUpdateRows(tableId, [...rows, emptyRow]);
  };

  const handleDeleteRow = (rowIdx: number) => {
    if (readOnly) return;
    onUpdateRows(
      tableId,
      rows.filter((_, i) => i !== rowIdx)
    );
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Access Object Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Table2 className="w-5 h-5 text-[#A4373A] shrink-0" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              جدول: {schema.arabicName}
            </h2>
            <p className="text-xs text-slate-500">{schema.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Segmented Switch (Design vs Datasheet) */}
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
              <span>عرض التصميم</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('datasheet')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'datasheet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span className="tabular-nums">ورقة البيانات ({rows.length})</span>
            </button>
          </div>

          {onOpenFormForTable && !readOnly && (
            <button
              type="button"
              onClick={() => onOpenFormForTable(tableId)}
              className="px-3 py-1.5 text-xs font-medium text-[#A4373A] border border-[#A4373A]/30 rounded-lg hover:bg-[#A4373A]/5 transition-colors whitespace-nowrap shrink-0"
            >
              فتح نموذج الإدخال
            </button>
          )}
        </div>
      </div>

      {/* Design View Ribbon Action Bar */}
      {viewMode === 'design' && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 bg-white border-b border-slate-200">
          <div className="flex items-center gap-3">
            {!readOnly && (
              <button
                type="button"
                onClick={handleAssignPrimaryKey}
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-4 h-4" />
                <span>تعيين ({selectedField}) كمفتاح أساسي</span>
              </button>
            )}
            <div className="flex items-center gap-1.5 text-xs">
              {isPkVerified ? (
                <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>المفتاح الأساسي مُعيّن ({schema.primaryKeyField})</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-amber-700 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>حددي حقل المفتاح الأساسي ثم اضغطي زر التعيين</span>
                </span>
              )}
            </div>
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            عدد الحقول: {schema.fields.length}
          </span>
        </div>
      )}

      {feedback && viewMode === 'design' && (
        <div
          className={`mx-5 mt-3 px-4 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Design View Table */}
      {viewMode === 'design' ? (
        <div className="flex-1 overflow-auto p-5">
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="w-12 px-3 py-2.5 text-center border-l border-slate-200">المفتاح</th>
                  <th className="px-4 py-2.5 border-l border-slate-200">اسم الحقل</th>
                  <th className="px-4 py-2.5 border-l border-slate-200">نوع البيانات</th>
                  <th className="px-4 py-2.5">الخصائص والوصف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {schema.fields.map((field) => {
                  const isSelected = selectedField === field.name;
                  const showKeyIcon = isPkVerified && field.name === schema.primaryKeyField;
                  return (
                    <tr
                      key={field.name}
                      onClick={() => {
                        setSelectedField(field.name);
                        setFeedback(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#A4373A]/8' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-3 py-2.5 text-center border-l border-slate-200">
                        {showKeyIcon ? (
                          <KeyRound
                            className="w-4 h-4 text-amber-600 mx-auto"
                            aria-label="مفتاح أساسي"
                          />
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900 border-l border-slate-200">
                        {field.label}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 border-l border-slate-200 text-xs">
                        {field.dataType}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">
                        {field.isPrimaryKey
                          ? 'مفتاح أساسي فريد (لا يقبل التكرار)'
                          : field.foreignKey
                          ? 'مفتاح أجنبي مرتبط بجدول رئيسي'
                          : field.required
                          ? 'حقل مطلوب'
                          : 'حقل اختياري'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Datasheet View */
        <div className="flex-1 flex flex-col overflow-hidden">
          {!readOnly && (
            <div className="flex items-center justify-between px-5 py-2.5 bg-white border-b border-slate-200">
              <button
                type="button"
                onClick={handleAddEmptyRow}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سجل جديد</span>
              </button>
              <span className="text-xs text-slate-500">
                يمكنك التعديل مباشرة في الخلايا أو استخدام نموذج الإدخال
              </span>
            </div>
          )}

          <div className="flex-1 overflow-auto p-5">
            {rows.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-lg p-10 text-center">
                <p className="text-sm font-medium text-slate-700 mb-2">
                  لا توجد سجلات في جدول {schema.arabicName} حتى الآن
                </p>
                <p className="text-xs text-slate-500 mb-4">
                  أضيفي بيانات باستخدام نموذج الإدخال أو أضيفي سطراً جديداً مباشرة في ورقة البيانات.
                </p>
                {!readOnly && (
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleAddEmptyRow}
                      className="px-4 py-2 text-xs font-medium bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors"
                    >
                      إضافة أول سجل
                    </button>
                    {onOpenFormForTable && (
                      <button
                        type="button"
                        onClick={() => onOpenFormForTable(tableId)}
                        className="px-4 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        استخدام نموذج الإدخال
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[720px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                      <th className="w-10 px-2 py-2.5 text-center border-l border-slate-200">#</th>
                      {schema.fields.map((f) => (
                        <th key={f.name} className="px-3 py-2.5 border-l border-slate-200 whitespace-nowrap">
                          {f.label}
                        </th>
                      ))}
                      {!readOnly && <th className="w-12 px-2 py-2.5 text-center">حذف</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="px-2 py-2 text-center text-slate-400 border-l border-slate-200 tabular-nums">
                          {idx + 1}
                        </td>
                        {schema.fields.map((f) => (
                          <td key={f.name} className="p-0 border-l border-slate-200">
                            {readOnly ? (
                              <div className="px-3 py-2 text-slate-800 tabular-nums">
                                {row[f.name] || '—'}
                              </div>
                            ) : (
                              <input
                                type="text"
                                value={row[f.name] || ''}
                                onChange={(e) => handleCellChange(idx, f.name, e.target.value)}
                                placeholder={f.placeholder}
                                className="w-full px-3 py-2 bg-transparent text-slate-900 focus:outline-none focus:bg-[#A4373A]/5 tabular-nums"
                              />
                            )}
                          </td>
                        ))}
                        {!readOnly && (
                          <td className="px-2 py-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(idx)}
                              aria-label="حذف السجل"
                              className="p-1.5 text-slate-400 hover:text-red-600 transition-colors rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
