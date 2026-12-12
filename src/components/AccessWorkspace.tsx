import React, { useState } from 'react';
import {
  Table2,
  GitFork,
  FileSpreadsheet,
  Search,
  FileText,
  Save,
  Send,
  Sparkles,
  CheckCircle2,
  KeyRound,
  FileCheck2,
  LogOut,
  X,
} from 'lucide-react';
import {
  HOSPITAL_TABLES,
  SAMPLE_TABLES_DATA,
  computeCompletion,
} from '../data/hospitalSchema';
import {
  QueryConfig,
  RelationshipDef,
  ReportConfig,
  StudentSubmission,
  TableId,
  WorkspaceSection,
} from '../types/project';
import { TableDesignerView } from './TableDesignerView';
import { RelationshipsView } from './RelationshipsView';
import { FormWizardView } from './FormWizardView';
import { QueryBuilderView } from './QueryBuilderView';
import { ReportWizardView } from './ReportWizardView';

interface AccessWorkspaceProps {
  submission: StudentSubmission;
  isSaving: boolean;
  saveFeedback: { type: 'success' | 'error'; text: string } | null;
  onUpdateSubmission: (next: StudentSubmission) => void;
  onSaveToCloud: (submitFinal: boolean) => Promise<void>;
  onExitToGate: () => void;
}

export const AccessWorkspace: React.FC<AccessWorkspaceProps> = ({
  submission,
  isSaving,
  saveFeedback,
  onUpdateSubmission,
  onSaveToCloud,
  onExitToGate,
}) => {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>({
    kind: 'table',
    tableId: 'patients',
  });
  const [showPdfModal, setShowPdfModal] = useState(false);

  const isLockedReviewed = submission.status === 'reviewed';

  const applyPatch = (partial: Partial<StudentSubmission>) => {
    const merged: StudentSubmission = {
      ...submission,
      ...partial,
    };
    const { completedSteps, completionPercent } = computeCompletion(merged);
    onUpdateSubmission({
      ...merged,
      completedSteps,
      completionPercent,
    });
  };

  const handleVerifyPrimaryKey = (tableId: TableId) => {
    applyPatch({
      primaryKeysVerified: {
        ...submission.primaryKeysVerified,
        [tableId]: true,
      },
    });
  };

  const handleUpdateRows = (tableId: TableId, rows: Record<string, string>[]) => {
    applyPatch({
      tablesData: {
        ...submission.tablesData,
        [tableId]: rows,
      },
    });
  };

  const handleChangeRelationships = (relationships: RelationshipDef[]) => {
    applyPatch({ relationships });
  };

  const handleCreateForm = (tableId: TableId) => {
    if (submission.formsCreated.includes(tableId)) return;
    applyPatch({
      formsCreated: [...submission.formsCreated, tableId],
    });
  };

  const handleUpdateQueryConfig = (queryConfig: QueryConfig) => {
    applyPatch({ queryConfig });
  };

  const handleUpdateReportConfig = (reportConfig: ReportConfig) => {
    applyPatch({ reportConfig });
  };

  const handleLoadSampleData = () => {
    applyPatch({
      tablesData: {
        patients: [...SAMPLE_TABLES_DATA.patients],
        doctors: [...SAMPLE_TABLES_DATA.doctors],
        staff: [...SAMPLE_TABLES_DATA.staff],
        diagnoses: [...SAMPLE_TABLES_DATA.diagnoses],
        invoices: [...SAMPLE_TABLES_DATA.invoices],
      },
    });
  };

  const milestonePills = [
    { label: 'الجداول والمفاتيح', done: submission.completedSteps.tablesAndKeys },
    { label: 'العلاقات (6)', done: submission.completedSteps.relationships },
    { label: 'النماذج والبيانات', done: submission.completedSteps.formsAndData },
    { label: 'التقرير', done: submission.completedSteps.reportCreated },
    { label: 'الاستعلام', done: submission.completedSteps.queryExecuted },
  ];

  return (
    <div className="min-h-[calc(100vh-65px)] flex flex-col bg-[#F3F2F1]">
      {/* Access Ribbon & Student Toolbar */}
      <div className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Student Identity & Completion */}
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <div className="text-xs text-slate-500">
                الطالبة: <span className="font-bold text-slate-900">{submission.studentName}</span>
                <span className="mx-1.5 text-slate-300">·</span>
                <span>الفصل: {submission.classRoom}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px]">
                {milestonePills.map((m) => (
                  <span
                    key={m.label}
                    className={`flex items-center gap-1 ${
                      m.done ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{m.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold text-slate-800 tabular-nums whitespace-nowrap shrink-0">
              الإنجاز: {submission.completionPercent}%
            </div>

            {!isLockedReviewed && (
              <button
                type="button"
                onClick={handleLoadSampleData}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#A4373A]" />
                <span>إدراج عينة بيانات مساعدة</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowPdfModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5 text-[#A4373A]" />
              <span>ورقة المشروع</span>
            </button>

            {!isLockedReviewed && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSaveToCloud(false)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>حفظ المسودة</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSaveToCloud(true)}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#A4373A] text-white rounded-lg hover:bg-[#8E2D30] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'جاري الإرسال...' : 'إرسال المشروع للمعلمة'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onExitToGate}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              title="تبديل الطالبة"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Feedback / Teacher Review Notice */}
        {saveFeedback && (
          <div
            className={`max-w-[1440px] mx-auto mt-2.5 px-4 py-2 rounded-lg border text-xs flex items-center gap-2 ${
              saveFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveFeedback.text}</span>
          </div>
        )}

        {isLockedReviewed && (
          <div className="max-w-[1440px] mx-auto mt-2.5 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>
                تم تقييم مشروعك من قبل المعلمة — الدرجة:{' '}
                <strong>{submission.teacherGrade || 'ممتاز'}</strong>
                {submission.teacherNote && ` · ملاحظة المعلمة: ${submission.teacherNote}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Access IDE Body (Navigation Pane + Active Tab View) */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Access Navigation Pane (Right Side in RTL) */}
        <aside className="no-print lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#FAF9F8] border-b border-slate-200 text-xs font-bold text-slate-800">
            كائنات قاعدة البيانات (Navigation Pane)
          </div>

          <div className="p-2.5 space-y-4 overflow-y-auto flex-1">
            {/* Group 1: Tables */}
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-500">
                الجداول (Tables)
              </div>
              <div className="space-y-0.5 mt-1">
                {HOSPITAL_TABLES.map((t) => {
                  const active =
                    activeSection.kind === 'table' && activeSection.tableId === t.id;
                  const pkOk = submission.primaryKeysVerified[t.id];
                  const rowCount = submission.tablesData[t.id].length;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveSection({ kind: 'table', tableId: t.id })}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                        active
                          ? 'bg-[#A4373A]/10 text-[#A4373A] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Table2 className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t.arabicName}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 tabular-nums text-[11px]">
                        {pkOk && (
                          <span title="تم تعيين المفتاح الأساسي">
                            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                          </span>
                        )}
                        <span className="text-slate-400">({rowCount})</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 2: Relationships */}
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-500">
                أدوات قاعدة البيانات
              </div>
              <button
                type="button"
                onClick={() => setActiveSection({ kind: 'relationships' })}
                className={`w-full mt-1 flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                  activeSection.kind === 'relationships'
                    ? 'bg-[#A4373A]/10 text-[#A4373A] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <GitFork className="w-4 h-4 shrink-0" />
                  <span>علاقات الجداول</span>
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {submission.relationships.length}/6
                </span>
              </button>
            </div>

            {/* Group 3: Forms */}
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-500">
                النماذج (معالج النماذج)
              </div>
              <div className="space-y-0.5 mt-1">
                {HOSPITAL_TABLES.map((t) => {
                  const active =
                    activeSection.kind === 'form' && activeSection.tableId === t.id;
                  const created = submission.formsCreated.includes(t.id);
                  return (
                    <button
                      key={`form-${t.id}`}
                      type="button"
                      onClick={() => setActiveSection({ kind: 'form', tableId: t.id })}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                        active
                          ? 'bg-[#A4373A]/10 text-[#A4373A] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileSpreadsheet className="w-4 h-4 shrink-0" />
                        <span className="truncate">نموذج {t.arabicName}</span>
                      </span>
                      {created && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 4: Queries */}
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-500">
                الاستعلامات (Queries)
              </div>
              <button
                type="button"
                onClick={() => setActiveSection({ kind: 'query' })}
                className={`w-full mt-1 flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                  activeSection.kind === 'query'
                    ? 'bg-[#A4373A]/10 text-[#A4373A] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="w-4 h-4 shrink-0" />
                  <span className="truncate">استعلام المرضى الأبجدي</span>
                </span>
                {submission.queryConfig.executed && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                )}
              </button>
            </div>

            {/* Group 5: Reports */}
            <div>
              <div className="px-2 py-1 text-[11px] font-bold text-slate-500">
                التقارير (معالج التقارير)
              </div>
              <button
                type="button"
                onClick={() => setActiveSection({ kind: 'report' })}
                className={`w-full mt-1 flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                  activeSection.kind === 'report'
                    ? 'bg-[#A4373A]/10 text-[#A4373A] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="truncate">تقرير المستشفى</span>
                </span>
                {submission.reportConfig.created && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Active Access Document Viewport */}
        <section className="lg:col-span-9 min-h-[600px] flex flex-col">
          {activeSection.kind === 'table' && (
            <TableDesignerView
              tableId={activeSection.tableId}
              tablesData={submission.tablesData}
              primaryKeysVerified={submission.primaryKeysVerified}
              readOnly={isLockedReviewed}
              onVerifyPrimaryKey={handleVerifyPrimaryKey}
              onUpdateRows={handleUpdateRows}
              onOpenFormForTable={(tid) =>
                setActiveSection({ kind: 'form', tableId: tid })
              }
            />
          )}

          {activeSection.kind === 'relationships' && (
            <RelationshipsView
              relationships={submission.relationships}
              readOnly={isLockedReviewed}
              onChangeRelationships={handleChangeRelationships}
            />
          )}

          {activeSection.kind === 'form' && (
            <FormWizardView
              tableId={activeSection.tableId}
              tablesData={submission.tablesData}
              formsCreated={submission.formsCreated}
              readOnly={isLockedReviewed}
              onCreateForm={handleCreateForm}
              onUpdateRows={handleUpdateRows}
              onLoadSampleData={handleLoadSampleData}
              onNavigateToForm={(tid) =>
                setActiveSection({ kind: 'form', tableId: tid })
              }
            />
          )}

          {activeSection.kind === 'query' && (
            <QueryBuilderView
              tablesData={submission.tablesData}
              queryConfig={submission.queryConfig}
              readOnly={isLockedReviewed}
              onUpdateQueryConfig={handleUpdateQueryConfig}
            />
          )}

          {activeSection.kind === 'report' && (
            <ReportWizardView
              studentName={submission.studentName}
              classRoom={submission.classRoom}
              tablesData={submission.tablesData}
              reportConfig={submission.reportConfig}
              readOnly={isLockedReviewed}
              onUpdateReportConfig={handleUpdateReportConfig}
            />
          )}
        </section>
      </div>

      {/* PDF Modal */}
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
