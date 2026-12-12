import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  GitFork,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  HOSPITAL_TABLES,
  REQUIRED_RELATIONSHIPS,
  getTableLabel,
} from '../data/hospitalSchema';
import { RelationshipDef, TableId } from '../types/project';

interface RelationshipsViewProps {
  relationships: RelationshipDef[];
  readOnly?: boolean;
  onChangeRelationships: (next: RelationshipDef[]) => void;
}

interface LineCoord {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const RelationshipsView: React.FC<RelationshipsViewProps> = ({
  relationships,
  readOnly = false,
  onChangeRelationships,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedSource, setSelectedSource] = useState<{
    tableId: TableId;
    field: string;
  } | null>(null);
  const [pendingLink, setPendingLink] = useState<{
    fromTable: TableId;
    fromField: string;
    toTable: TableId;
    toField: string;
  } | null>(null);
  const [enforceIntegrity, setEnforceIntegrity] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [lines, setLines] = useState<LineCoord[]>([]);

  const computeLines = () => {
    const container = canvasRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const nextLines: LineCoord[] = [];

    for (const rel of relationships) {
      const fromEl = container.querySelector(
        `[data-rel-anchor="${rel.fromTable}:${rel.fromField}"]`
      );
      const toEl = container.querySelector(
        `[data-rel-anchor="${rel.toTable}:${rel.toField}"]`
      );
      if (fromEl && toEl) {
        const fRect = fromEl.getBoundingClientRect();
        const tRect = toEl.getBoundingClientRect();
        // Connect left edge of source (in RTL, source is on right/center) to right edge of target
        const x1 = fRect.left - cRect.left;
        const y1 = fRect.top - cRect.top + fRect.height / 2;
        const x2 = tRect.right - cRect.left;
        const y2 = tRect.top - cRect.top + tRect.height / 2;
        nextLines.push({ id: rel.id, x1, y1, x2, y2 });
      }
    }
    setLines(nextLines);
  };

  useLayoutEffect(() => {
    computeLines();
    const handleResize = () => computeLines();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [relationships]);

  const handleFieldClick = (tableId: TableId, fieldName: string, isPrimaryKey?: boolean) => {
    if (readOnly) return;
    setFeedback(null);

    const isParentTable = tableId === 'patients' || tableId === 'doctors' || tableId === 'staff';
    const isChildTable = tableId === 'diagnoses' || tableId === 'invoices';

    if (isParentTable && isPrimaryKey) {
      setSelectedSource({ tableId, field: fieldName });
      return;
    }

    if (selectedSource && isChildTable) {
      // Check if matching field name
      if (selectedSource.field === fieldName) {
        const exists = relationships.some(
          (r) =>
            r.fromTable === selectedSource.tableId &&
            r.fromField === selectedSource.field &&
            r.toTable === tableId &&
            r.toField === fieldName
        );
        if (exists) {
          setFeedback('هذه العلاقة منشأة مسبقاً.');
          setSelectedSource(null);
          return;
        }
        setPendingLink({
          fromTable: selectedSource.tableId,
          fromField: selectedSource.field,
          toTable: tableId,
          toField: fieldName,
        });
        setEnforceIntegrity(true);
      } else {
        setFeedback(
          `لا يمكن ربط (${selectedSource.field}) مع (${fieldName}). اختاري الحقل المطابق له في جدول ${getTableLabel(tableId)}.`
        );
      }
    } else if (isChildTable && !selectedSource) {
      setFeedback('ابدئي باختيار حقل المفتاح الأساسي من جدول (المريض أو الطبيب أو طاقم العمل) أولاً.');
    } else {
      setFeedback('اختاري حقل المفتاح الأساسي (المميز برمز المفتاح) للبدء بإنشاء العلاقة.');
    }
  };

  const confirmCreateRelationship = () => {
    if (!pendingLink) return;
    const newRel: RelationshipDef = {
      id: `${pendingLink.fromTable}_${pendingLink.toTable}`,
      fromTable: pendingLink.fromTable,
      fromField: pendingLink.fromField,
      toTable: pendingLink.toTable,
      toField: pendingLink.toField,
      enforceIntegrity,
    };
    onChangeRelationships([...relationships, newRel]);
    setPendingLink(null);
    setSelectedSource(null);
    setFeedback(null);
  };

  const handleAutoComplete = () => {
    if (readOnly) return;
    onChangeRelationships(REQUIRED_RELATIONSHIPS);
    setSelectedSource(null);
    setFeedback(null);
  };

  const handleRemoveRel = (id: string) => {
    if (readOnly) return;
    onChangeRelationships(relationships.filter((r) => r.id !== id));
  };

  const renderTableBox = (tableId: TableId) => {
    const schema = HOSPITAL_TABLES.find((t) => t.id === tableId)!;
    const isParent = tableId === 'patients' || tableId === 'doctors' || tableId === 'staff';
    return (
      <div className="bg-white border border-slate-300 rounded-md overflow-hidden shadow-xs">
        <div className="px-3 py-2 bg-[#FAF9F8] border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900">{schema.arabicName}</span>
          <span className="text-[11px] text-slate-500">
            {isParent ? 'طرف (1)' : 'طرف (∞)'}
          </span>
        </div>
        <ul className="divide-y divide-slate-100 text-xs">
          {schema.fields.map((f) => {
            const isSelected =
              selectedSource?.tableId === tableId && selectedSource.field === f.name;
            const isTargetCandidate =
              selectedSource &&
              !isParent &&
              f.name === selectedSource.field;
            const isLinked = relationships.some(
              (r) =>
                (r.fromTable === tableId && r.fromField === f.name) ||
                (r.toTable === tableId && r.toField === f.name)
            );
            return (
              <li
                key={f.name}
                data-rel-anchor={`${tableId}:${f.name}`}
                onClick={() => handleFieldClick(tableId, f.name, f.isPrimaryKey)}
                className={`px-3 py-1.5 flex items-center justify-between gap-2 transition-colors ${
                  readOnly ? '' : 'cursor-pointer'
                } ${
                  isSelected
                    ? 'bg-[#A4373A] text-white font-semibold'
                    : isTargetCandidate
                    ? 'bg-amber-50 text-amber-900 font-semibold ring-1 ring-inset ring-amber-300'
                    : isLinked
                    ? 'bg-slate-50 text-slate-900 font-medium'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  {f.isPrimaryKey && (
                    <KeyRound
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-white' : 'text-amber-600'
                      }`}
                    />
                  )}
                  <span className="truncate">{f.label}</span>
                </span>
                {f.foreignKey && (
                  <span className="text-[10px] text-slate-400 shrink-0">FK</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const completedCount = REQUIRED_RELATIONSHIPS.filter((req) =>
    relationships.some(
      (r) => r.fromTable === req.fromTable && r.toTable === req.toTable
    )
  ).length;

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-[#FAF9F8] border-b border-slate-200">
        <div className="flex items-center gap-3">
          <GitFork className="w-5 h-5 text-[#A4373A] shrink-0" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              علاقات قاعدة البيانات (Relationships)
            </h2>
            <p className="text-xs text-slate-500">
              اضغطي على المفتاح الأساسي في (المريض / الطبيب / طاقم العمل) ثم اضغطي على الحقل المطابق في (التشخيص / الفاتورة)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-700 tabular-nums">
            العلاقات المكتملة: {completedCount} / 6
          </span>
          {!readOnly && completedCount < 6 && (
            <button
              type="button"
              onClick={handleAutoComplete}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#A4373A]/30 text-[#A4373A] rounded-lg hover:bg-[#A4373A]/5 transition-colors whitespace-nowrap shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>ربط إرشادي سريع</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="mx-5 mt-3 px-4 py-2 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Visual ER Canvas mirroring PDF Diagram */}
      <div className="flex-1 overflow-auto p-5">
        <div
          ref={canvasRef}
          className="relative bg-[#F9FAFB] border border-slate-200 rounded-lg p-6 min-w-[760px]"
        >
          {/* SVG Relationship Connector Layer */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            {lines.map((line) => {
              const midX = (line.x1 + line.x2) / 2;
              const d = `M ${line.x1} ${line.y1} L ${midX} ${line.y1} L ${midX} ${line.y2} L ${line.x2} ${line.y2}`;
              return (
                <g key={line.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke="#475569"
                    strokeWidth={1.75}
                  />
                  <text
                    x={line.x1 - 12}
                    y={line.y1 - 5}
                    className="fill-slate-800 text-[11px] font-bold"
                  >
                    1
                  </text>
                  <text
                    x={line.x2 + 8}
                    y={line.y2 - 5}
                    className="fill-[#A4373A] text-[13px] font-bold"
                  >
                    ∞
                  </text>
                </g>
              );
            })}
          </svg>

          {/* 3-Column ER Layout matching the textbook diagram */}
          <div className="relative z-20 grid grid-cols-3 gap-14 items-start">
            {/* Right side in RTL (Column 1): Parent Tables (المريض + الطبيب + طاقم العمل) */}
            <div className="space-y-5">
              {renderTableBox('patients')}
              {renderTableBox('doctors')}
            </div>

            {/* Middle Column: طاقم العمل */}
            <div className="pt-20">
              {renderTableBox('staff')}
            </div>

            {/* Left side in RTL (Column 3): Child Tables (التشخيص + جدول الفاتورة) */}
            <div className="space-y-6">
              {renderTableBox('diagnoses')}
              {renderTableBox('invoices')}
            </div>
          </div>
        </div>

        {/* Checklist of the 6 Required Relationships */}
        <div className="mt-5 border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
            قائمة العلاقات المطلوبة في المشروع (رأس بأطراف 1 : ∞)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200">
            {REQUIRED_RELATIONSHIPS.map((req) => {
              const linked = relationships.find(
                (r) => r.fromTable === req.fromTable && r.toTable === req.toTable
              );
              return (
                <div
                  key={req.id}
                  className="bg-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    {linked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    )}
                    <span className={linked ? 'text-slate-900 font-medium' : 'text-slate-500'}>
                      {getTableLabel(req.fromTable)} (1) ← {getTableLabel(req.toTable)} (∞)
                      <span className="text-slate-400 mx-1">·</span>
                      <span className="text-slate-500">{req.fromField}</span>
                    </span>
                  </div>
                  {linked && !readOnly && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRel(linked.id)}
                      aria-label="حذف العلاقة"
                      className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edit Relationship Modal (Access Style) */}
      {pendingLink && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              تحرير العلاقات (Edit Relationships)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              تأكيد الربط بين الجدول الرئيسي والجدول المرتبط
            </p>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs mb-4">
              <div>
                <div className="text-slate-500 mb-1">الجدول الرئيسي (1)</div>
                <div className="font-bold text-slate-900">
                  {getTableLabel(pendingLink.fromTable)}
                </div>
                <div className="text-slate-700 mt-0.5">{pendingLink.fromField}</div>
              </div>
              <div>
                <div className="text-slate-500 mb-1">الجدول المرتبط (∞)</div>
                <div className="font-bold text-slate-900">
                  {getTableLabel(pendingLink.toTable)}
                </div>
                <div className="text-slate-700 mt-0.5">{pendingLink.toField}</div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 mb-5 cursor-pointer">
              <input
                type="checkbox"
                checked={enforceIntegrity}
                onChange={(e) => setEnforceIntegrity(e.target.checked)}
                className="rounded border-slate-300 text-[#A4373A] focus:ring-[#A4373A]"
              />
              <span>فرض التكامل المرجعي (Enforce Referential Integrity)</span>
            </label>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingLink(null);
                  setSelectedSource(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmCreateRelationship}
                className="px-4 py-2 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] transition-colors"
              >
                إنشاء العلاقة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
