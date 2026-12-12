export type ClassRoom = '3م / أ' | '3م / ب' | '3م / ج';

export type TableId = 'patients' | 'doctors' | 'staff' | 'diagnoses' | 'invoices';

export type SubmissionStatus = 'in_progress' | 'submitted' | 'reviewed';

export type WorkspaceSection =
  | { kind: 'table'; tableId: TableId }
  | { kind: 'relationships' }
  | { kind: 'form'; tableId: TableId }
  | { kind: 'query' }
  | { kind: 'report' };

export interface FieldDef {
  name: string;
  label: string;
  dataType: 'ترقيم تلقائي' | 'نص مختصر' | 'نص طويل' | 'تاريخ / وقت' | 'رقم' | 'عملة';
  isPrimaryKey?: boolean;
  foreignKey?: {
    tableId: TableId;
    field: string;
    displayFormat: 'patient' | 'doctor' | 'staff';
  };
  required?: boolean;
  placeholder?: string;
}

export interface TableSchemaDef {
  id: TableId;
  arabicName: string;
  description: string;
  primaryKeyField: string;
  fields: FieldDef[];
}

export interface PatientRecord {
  معرف_المريض: string;
  اسم_العائلة: string;
  الاسم_الأول: string;
  تاريخ_الميلاد: string;
  العنوان_الوطني: string;
  رقم_الهاتف: string;
  البريد_الإلكتروني: string;
}

export interface DoctorRecord {
  معرف_الطبيب: string;
  الاسم_الأول: string;
  اسم_العائلة: string;
  التخصص: string;
  رقم_الهاتف: string;
  البريد_الإلكتروني: string;
}

export interface StaffRecord {
  معرف_طاقم_العمل: string;
  الاسم_الأول: string;
  اسم_العائلة: string;
  المسمى_الوظيفي: string;
  رقم_الهاتف: string;
  البريد_الإلكتروني: string;
}

export interface DiagnosisRecord {
  معرف_التشخيص: string;
  معرف_المريض: string;
  معرف_الطبيب: string;
  معرف_طاقم_العمل: string;
  تاريخ_التشخيص: string;
  تفاصيل_التشخيص: string;
}

export interface InvoiceRecord {
  معرف_الفاتورة: string;
  معرف_المريض: string;
  معرف_الطبيب: string;
  معرف_طاقم_العمل: string;
  تاريخ_الفاتورة: string;
  القيمة: string;
}

export interface TablesData {
  patients: PatientRecord[];
  doctors: DoctorRecord[];
  staff: StaffRecord[];
  diagnoses: DiagnosisRecord[];
  invoices: InvoiceRecord[];
}

export interface RelationshipDef {
  id: string;
  fromTable: TableId;
  fromField: string;
  toTable: TableId;
  toField: string;
  enforceIntegrity: boolean;
}

export interface ReportConfig {
  title: string;
  groupBy: 'patient' | 'doctor' | 'none';
  includeDoctor: boolean;
  includeDiagnosis: boolean;
  includeInvoice: boolean;
  layout: 'عمودي' | 'جدولي';
  created: boolean;
}

export interface QueryConfig {
  sortByPatientName: 'asc' | 'desc' | 'none';
  showPatientName: boolean;
  showDoctorName: boolean;
  showDiagnosis: boolean;
  showInvoiceAmount: boolean;
  executed: boolean;
  resultCount: number;
}

export interface CompletedSteps {
  tablesAndKeys: boolean;
  relationships: boolean;
  formsAndData: boolean;
  reportCreated: boolean;
  queryExecuted: boolean;
}

export type PrimaryKeysVerified = Record<TableId, boolean>;

export interface StudentSubmission {
  submissionId: string;
  studentName: string;
  classRoom: ClassRoom;
  editToken: string;
  status: SubmissionStatus;
  completionPercent: number;
  completedSteps: CompletedSteps;
  primaryKeysVerified: PrimaryKeysVerified;
  relationships: RelationshipDef[];
  tablesData: TablesData;
  formsCreated: TableId[];
  reportConfig: ReportConfig;
  queryConfig: QueryConfig;
  teacherGrade: string;
  teacherNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
