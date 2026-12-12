import {
  ClassRoom,
  CompletedSteps,
  PrimaryKeysVerified,
  QueryConfig,
  RelationshipDef,
  ReportConfig,
  StudentSubmission,
  TableId,
  TableSchemaDef,
  TablesData,
} from '../types/project';

export const CLASS_ROOMS: ClassRoom[] = ['3م / أ', '3م / ب', '3م / ج'];

export const HOSPITAL_TABLES: TableSchemaDef[] = [
  {
    id: 'patients',
    arabicName: 'المريض',
    description: 'جدول بيانات المرضى المسجلين في المستشفى',
    primaryKeyField: 'معرف_المريض',
    fields: [
      { name: 'معرف_المريض', label: 'معرف_المريض', dataType: 'رقم', isPrimaryKey: true, required: true, placeholder: 'P-101' },
      { name: 'اسم_العائلة', label: 'اسم_العائلة', dataType: 'نص مختصر', required: true, placeholder: 'القحطاني' },
      { name: 'الاسم_الأول', label: 'الاسم_الأول', dataType: 'نص مختصر', required: true, placeholder: 'سارة' },
      { name: 'تاريخ_الميلاد', label: 'تاريخ_الميلاد', dataType: 'تاريخ / وقت', required: true, placeholder: '2008-05-14' },
      { name: 'العنوان_الوطني', label: 'العنوان_الوطني', dataType: 'نص مختصر', required: false, placeholder: 'الرياض - حي النرجس' },
      { name: 'رقم_الهاتف', label: 'رقم_الهاتف', dataType: 'نص مختصر', required: true, placeholder: '0501234567' },
      { name: 'البريد_الإلكتروني', label: 'البريد_الإلكتروني', dataType: 'نص مختصر', required: false, placeholder: 'sara@example.com' },
    ],
  },
  {
    id: 'doctors',
    arabicName: 'الطبيب',
    description: 'جدول بيانات الأطباء وتخصصاتهم الطبية',
    primaryKeyField: 'معرف_الطبيب',
    fields: [
      { name: 'معرف_الطبيب', label: 'معرف_الطبيب', dataType: 'رقم', isPrimaryKey: true, required: true, placeholder: 'D-201' },
      { name: 'الاسم_الأول', label: 'الاسم_الأول', dataType: 'نص مختصر', required: true, placeholder: 'خالد' },
      { name: 'اسم_العائلة', label: 'اسم_العائلة', dataType: 'نص مختصر', required: true, placeholder: 'الشهري' },
      { name: 'التخصص', label: 'التخصص', dataType: 'نص مختصر', required: true, placeholder: 'طب الأطفال' },
      { name: 'رقم_الهاتف', label: 'رقم_الهاتف', dataType: 'نص مختصر', required: true, placeholder: '0559876543' },
      { name: 'البريد_الإلكتروني', label: 'البريد_الإلكتروني', dataType: 'نص مختصر', required: false, placeholder: 'k.alshahri@hospital.sa' },
    ],
  },
  {
    id: 'staff',
    arabicName: 'طاقم العمل',
    description: 'جدول بيانات الطاقم التمريضي والإداري بالمستشفى',
    primaryKeyField: 'معرف_طاقم_العمل',
    fields: [
      { name: 'معرف_طاقم_العمل', label: 'معرف_طاقم_العمل', dataType: 'رقم', isPrimaryKey: true, required: true, placeholder: 'S-301' },
      { name: 'الاسم_الأول', label: 'الاسم_الأول', dataType: 'نص مختصر', required: true, placeholder: 'نورة' },
      { name: 'اسم_العائلة', label: 'اسم_العائلة', dataType: 'نص مختصر', required: true, placeholder: 'المطيري' },
      { name: 'المسمى_الوظيفي', label: 'المسمى_الوظيفي', dataType: 'نص مختصر', required: true, placeholder: 'ممرضة أولى' },
      { name: 'رقم_الهاتف', label: 'رقم_الهاتف', dataType: 'نص مختصر', required: true, placeholder: '0541122334' },
      { name: 'البريد_الإلكتروني', label: 'البريد_الإلكتروني', dataType: 'نص مختصر', required: false, placeholder: 'noura@hospital.sa' },
    ],
  },
  {
    id: 'diagnoses',
    arabicName: 'التشخيص',
    description: 'جدول بيانات تشخيص حالة كل مريض وربطها بالطبيب وطاقم العمل',
    primaryKeyField: 'معرف_التشخيص',
    fields: [
      { name: 'معرف_التشخيص', label: 'معرف_التشخيص', dataType: 'رقم', isPrimaryKey: true, required: true, placeholder: 'DX-401' },
      {
        name: 'معرف_المريض',
        label: 'معرف_المريض',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'patients', field: 'معرف_المريض', displayFormat: 'patient' },
      },
      {
        name: 'معرف_الطبيب',
        label: 'معرف_الطبيب',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'doctors', field: 'معرف_الطبيب', displayFormat: 'doctor' },
      },
      {
        name: 'معرف_طاقم_العمل',
        label: 'معرف_طاقم_العمل',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'staff', field: 'معرف_طاقم_العمل', displayFormat: 'staff' },
      },
      { name: 'تاريخ_التشخيص', label: 'تاريخ_التشخيص', dataType: 'تاريخ / وقت', required: true, placeholder: '2026-10-12' },
      { name: 'تفاصيل_التشخيص', label: 'تفاصيل_التشخيص', dataType: 'نص طويل', required: true, placeholder: 'فحص شامل ومتابعة الحالة العامة' },
    ],
  },
  {
    id: 'invoices',
    arabicName: 'جدول الفاتورة',
    description: 'جدول الفواتير الطبية المرتبطة بالمريض والطبيب وطاقم العمل',
    primaryKeyField: 'معرف_الفاتورة',
    fields: [
      { name: 'معرف_الفاتورة', label: 'معرف_الفاتورة', dataType: 'رقم', isPrimaryKey: true, required: true, placeholder: 'INV-501' },
      {
        name: 'معرف_المريض',
        label: 'معرف_المريض',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'patients', field: 'معرف_المريض', displayFormat: 'patient' },
      },
      {
        name: 'معرف_الطبيب',
        label: 'معرف_الطبيب',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'doctors', field: 'معرف_الطبيب', displayFormat: 'doctor' },
      },
      {
        name: 'معرف_طاقم_العمل',
        label: 'معرف_طاقم_العمل',
        dataType: 'رقم',
        required: true,
        foreignKey: { tableId: 'staff', field: 'معرف_طاقم_العمل', displayFormat: 'staff' },
      },
      { name: 'تاريخ_الفاتورة', label: 'تاريخ_الفاتورة', dataType: 'تاريخ / وقت', required: true, placeholder: '2026-10-12' },
      { name: 'القيمة', label: 'القيمة', dataType: 'عملة', required: true, placeholder: '350' },
    ],
  },
];

export const REQUIRED_RELATIONSHIPS: RelationshipDef[] = [
  { id: 'patients_diagnoses', fromTable: 'patients', fromField: 'معرف_المريض', toTable: 'diagnoses', toField: 'معرف_المريض', enforceIntegrity: true },
  { id: 'doctors_diagnoses', fromTable: 'doctors', fromField: 'معرف_الطبيب', toTable: 'diagnoses', toField: 'معرف_الطبيب', enforceIntegrity: true },
  { id: 'staff_diagnoses', fromTable: 'staff', fromField: 'معرف_طاقم_العمل', toTable: 'diagnoses', toField: 'معرف_طاقم_العمل', enforceIntegrity: true },
  { id: 'patients_invoices', fromTable: 'patients', fromField: 'معرف_المريض', toTable: 'invoices', toField: 'معرف_المريض', enforceIntegrity: true },
  { id: 'doctors_invoices', fromTable: 'doctors', fromField: 'معرف_الطبيب', toTable: 'invoices', toField: 'معرف_الطبيب', enforceIntegrity: true },
  { id: 'staff_invoices', fromTable: 'staff', fromField: 'معرف_طاقم_العمل', toTable: 'invoices', toField: 'معرف_طاقم_العمل', enforceIntegrity: true },
];

export const SAMPLE_TABLES_DATA: TablesData = {
  patients: [
    {
      معرف_المريض: 'P-101',
      اسم_العائلة: 'الغامدي',
      الاسم_الأول: 'ليان',
      تاريخ_الميلاد: '2011-04-12',
      العنوان_الوطني: 'الرياض - حي الياسمين',
      رقم_الهاتف: '0504411223',
      البريد_الإلكتروني: 'layan.g@example.sa',
    },
    {
      معرف_المريض: 'P-102',
      اسم_العائلة: 'العتيبي',
      الاسم_الأول: 'أمل',
      تاريخ_الميلاد: '2010-09-23',
      العنوان_الوطني: 'جدة - حي الشاطئ',
      رقم_الهاتف: '0552233445',
      البريد_الإلكتروني: 'amal.o@example.sa',
    },
    {
      معرف_المريض: 'P-103',
      اسم_العائلة: 'الدوسري',
      الاسم_الأول: 'جود',
      تاريخ_الميلاد: '2012-01-19',
      العنوان_الوطني: 'الدمام - حي الفيصلية',
      رقم_الهاتف: '0548877665',
      البريد_الإلكتروني: 'joud.d@example.sa',
    },
  ],
  doctors: [
    {
      معرف_الطبيب: 'D-201',
      الاسم_الأول: 'ريم',
      اسم_العائلة: 'الحربي',
      التخصص: 'طب الأسرة',
      رقم_الهاتف: '0509988771',
      البريد_الإلكتروني: 'dr.reem@hospital.sa',
    },
    {
      معرف_الطبيب: 'D-202',
      الاسم_الأول: 'أحمد',
      اسم_العائلة: 'الزهراني',
      التخصص: 'الأنف والأذن والحنجرة',
      رقم_الهاتف: '0557766552',
      البريد_الإلكتروني: 'dr.ahmad@hospital.sa',
    },
    {
      معرف_الطبيب: 'D-203',
      الاسم_الأول: 'منى',
      اسم_العائلة: 'السبيعي',
      التخصص: 'الباطنية',
      رقم_الهاتف: '0563344559',
      البريد_الإلكتروني: 'dr.mona@hospital.sa',
    },
  ],
  staff: [
    {
      معرف_طاقم_العمل: 'S-301',
      الاسم_الأول: 'هدى',
      اسم_العائلة: 'المالكي',
      المسمى_الوظيفي: 'ممرضة عيادة',
      رقم_الهاتف: '0531122998',
      البريد_الإلكتروني: 'huda.s@hospital.sa',
    },
    {
      معرف_طاقم_العمل: 'S-302',
      الاسم_الأول: 'عبير',
      اسم_العائلة: 'العنزي',
      المسمى_الوظيفي: 'منسقة استقبال وفواتير',
      رقم_الهاتف: '0546655441',
      البريد_الإلكتروني: 'abeer.s@hospital.sa',
    },
  ],
  diagnoses: [
    {
      معرف_التشخيص: 'DX-401',
      معرف_المريض: 'P-101',
      معرف_الطبيب: 'D-201',
      معرف_طاقم_العمل: 'S-301',
      تاريخ_التشخيص: '2026-11-05',
      تفاصيل_التشخيص: 'فحص دوري عام مع قياس العلامات الحيوية',
    },
    {
      معرف_التشخيص: 'DX-402',
      معرف_المريض: 'P-102',
      معرف_الطبيب: 'D-202',
      معرف_طاقم_العمل: 'S-301',
      تاريخ_التشخيص: '2026-11-06',
      تفاصيل_التشخيص: 'التهاب موسمي خفيف بالحلق ووصف علاج دوائي',
    },
    {
      معرف_التشخيص: 'DX-403',
      معرف_المريض: 'P-103',
      معرف_الطبيب: 'D-203',
      معرف_طاقم_العمل: 'S-302',
      تاريخ_التشخيص: '2026-11-07',
      تفاصيل_التشخيص: 'إجراء تحاليل مخبرية ومتابعة التغذية',
    },
  ],
  invoices: [
    {
      معرف_الفاتورة: 'INV-501',
      معرف_المريض: 'P-101',
      معرف_الطبيب: 'D-201',
      معرف_طاقم_العمل: 'S-302',
      تاريخ_الفاتورة: '2026-11-05',
      القيمة: '250',
    },
    {
      معرف_الفاتورة: 'INV-502',
      معرف_المريض: 'P-102',
      معرف_الطبيب: 'D-202',
      معرف_طاقم_العمل: 'S-302',
      تاريخ_الفاتورة: '2026-11-06',
      القيمة: '420',
    },
    {
      معرف_الفاتورة: 'INV-503',
      معرف_المريض: 'P-103',
      معرف_الطبيب: 'D-203',
      معرف_طاقم_العمل: 'S-302',
      تاريخ_الفاتورة: '2026-11-07',
      القيمة: '380',
    },
  ],
};

export function createEmptyTablesData(): TablesData {
  return {
    patients: [],
    doctors: [],
    staff: [],
    diagnoses: [],
    invoices: [],
  };
}

export function createDefaultPrimaryKeys(): PrimaryKeysVerified {
  return {
    patients: false,
    doctors: false,
    staff: false,
    diagnoses: false,
    invoices: false,
  };
}

export function createDefaultReportConfig(): ReportConfig {
  return {
    title: 'تقرير قاعدة بيانات المستشفى',
    groupBy: 'patient',
    includeDoctor: true,
    includeDiagnosis: true,
    includeInvoice: true,
    layout: 'جدولي',
    created: false,
  };
}

export function createDefaultQueryConfig(): QueryConfig {
  return {
    sortByPatientName: 'asc',
    showPatientName: true,
    showDoctorName: true,
    showDiagnosis: true,
    showInvoiceAmount: true,
    executed: false,
    resultCount: 0,
  };
}

export function computeCompletion(submission: {
  primaryKeysVerified: PrimaryKeysVerified;
  relationships: RelationshipDef[];
  formsCreated: TableId[];
  tablesData: TablesData;
  reportConfig: ReportConfig;
  queryConfig: QueryConfig;
}): { completedSteps: CompletedSteps; completionPercent: number } {
  const allKeysVerified = (['patients', 'doctors', 'staff', 'diagnoses', 'invoices'] as TableId[]).every(
    (id) => submission.primaryKeysVerified[id] === true
  );

  const requiredIds = new Set(REQUIRED_RELATIONSHIPS.map((r) => `${r.fromTable}:${r.fromField}->${r.toTable}:${r.toField}`));
  const currentIds = new Set(submission.relationships.map((r) => `${r.fromTable}:${r.fromField}->${r.toTable}:${r.toField}`));
  const allRelationshipsDone = Array.from(requiredIds).every((key) => currentIds.has(key));

  const allFormsCreated = (['patients', 'doctors', 'staff', 'diagnoses', 'invoices'] as TableId[]).every(
    (id) => submission.formsCreated.includes(id)
  );
  const hasRecordsInAllTables =
    submission.tablesData.patients.length > 0 &&
    submission.tablesData.doctors.length > 0 &&
    submission.tablesData.staff.length > 0 &&
    submission.tablesData.diagnoses.length > 0 &&
    submission.tablesData.invoices.length > 0;

  const completedSteps: CompletedSteps = {
    tablesAndKeys: allKeysVerified,
    relationships: allRelationshipsDone,
    formsAndData: allFormsCreated && hasRecordsInAllTables,
    reportCreated: submission.reportConfig.created,
    queryExecuted: submission.queryConfig.executed,
  };

  const count = Object.values(completedSteps).filter(Boolean).length;
  return {
    completedSteps,
    completionPercent: count * 20,
  };
}

export function getTableLabel(tableId: TableId): string {
  return HOSPITAL_TABLES.find((t) => t.id === tableId)?.arabicName ?? tableId;
}

export interface JoinedQueryRow {
  patientId: string;
  patientFullName: string;
  doctorName: string;
  doctorSpecialty: string;
  diagnosisDate: string;
  diagnosisDetails: string;
  invoiceAmount: number;
  invoiceDate: string;
}

export function runHospitalAlphabeticalQuery(
  tablesData: TablesData,
  sortOrder: 'asc' | 'desc' | 'none'
): JoinedQueryRow[] {
  const patientMap = new Map(tablesData.patients.map((p) => [p.معرف_المريض, p]));
  const doctorMap = new Map(tablesData.doctors.map((d) => [d.معرف_الطبيب, d]));

  const rows: JoinedQueryRow[] = [];

  // Build joined rows starting from patients + matching diagnoses + invoices
  for (const patient of tablesData.patients) {
    const patientFullName = `${patient.الاسم_الأول} ${patient.اسم_العائلة}`.trim();
    const patientDiagnoses = tablesData.diagnoses.filter((d) => d.معرف_المريض === patient.معرف_المريض);
    const patientInvoices = tablesData.invoices.filter((inv) => inv.معرف_المريض === patient.معرف_المريض);

    if (patientDiagnoses.length === 0 && patientInvoices.length === 0) {
      rows.push({
        patientId: patient.معرف_المريض,
        patientFullName,
        doctorName: '—',
        doctorSpecialty: '—',
        diagnosisDate: '—',
        diagnosisDetails: 'لا يوجد تشخيص مسجل',
        invoiceAmount: 0,
        invoiceDate: '—',
      });
    } else {
      const maxLen = Math.max(patientDiagnoses.length, patientInvoices.length);
      for (let i = 0; i < maxLen; i++) {
        const diag = patientDiagnoses[i];
        const inv = patientInvoices[i] ?? patientInvoices[0];
        const docId = diag?.معرف_الطبيب ?? inv?.معرف_الطبيب ?? '';
        const doctor = doctorMap.get(docId);
        rows.push({
          patientId: patient.معرف_المريض,
          patientFullName,
          doctorName: doctor ? `د. ${doctor.الاسم_الأول} ${doctor.اسم_العائلة}` : 'غير محدد',
          doctorSpecialty: doctor?.التخصص ?? '—',
          diagnosisDate: diag?.تاريخ_التشخيص ?? '—',
          diagnosisDetails: diag?.تفاصيل_التشخيص ?? '—',
          invoiceAmount: inv ? Number(inv.القيمة) || 0 : 0,
          invoiceDate: inv?.تاريخ_الفاتورة ?? '—',
        });
      }
    }
  }

  // Also include orphan diagnoses if patient ID exists only in diagnosis
  for (const diag of tablesData.diagnoses) {
    if (!patientMap.has(diag.معرف_المريض)) {
      const doctor = doctorMap.get(diag.معرف_الطبيب);
      const matchingInv = tablesData.invoices.find((inv) => inv.معرف_المريض === diag.معرف_المريض);
      rows.push({
        patientId: diag.معرف_المريض,
        patientFullName: diag.معرف_المريض,
        doctorName: doctor ? `د. ${doctor.الاسم_الأول} ${doctor.اسم_العائلة}` : 'غير محدد',
        doctorSpecialty: doctor?.التخصص ?? '—',
        diagnosisDate: diag.تاريخ_التشخيص,
        diagnosisDetails: diag.تفاصيل_التشخيص,
        invoiceAmount: matchingInv ? Number(matchingInv.القيمة) || 0 : 0,
        invoiceDate: matchingInv?.تاريخ_الفاتورة ?? '—',
      });
    }
  }

  if (sortOrder === 'asc') {
    rows.sort((a, b) => a.patientFullName.localeCompare(b.patientFullName, 'ar'));
  } else if (sortOrder === 'desc') {
    rows.sort((a, b) => b.patientFullName.localeCompare(a.patientFullName, 'ar'));
  }

  return rows;
}

export function generateRandomId(prefix: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = `${prefix}_`;
  for (let i = 0; i < 24; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function createInitialSubmission(studentName: string, classRoom: ClassRoom): StudentSubmission {
  const tablesData = createEmptyTablesData();
  const primaryKeysVerified = createDefaultPrimaryKeys();
  const reportConfig = createDefaultReportConfig();
  const queryConfig = createDefaultQueryConfig();
  const relationships: RelationshipDef[] = [];
  const formsCreated: TableId[] = [];
  const { completedSteps, completionPercent } = computeCompletion({
    primaryKeysVerified,
    relationships,
    formsCreated,
    tablesData,
    reportConfig,
    queryConfig,
  });

  return {
    submissionId: generateRandomId('sub'),
    studentName: studentName.trim(),
    classRoom,
    editToken: generateRandomId('tok'),
    status: 'in_progress',
    completionPercent,
    completedSteps,
    primaryKeysVerified,
    relationships,
    tablesData,
    formsCreated,
    reportConfig,
    queryConfig,
    teacherGrade: '',
    teacherNote: '',
  };
}
