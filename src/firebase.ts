import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { StudentSubmission, SubmissionStatus } from './types/project';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const TEACHER_ADMIN_EMAIL = 'asab333asab@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInTeacherWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutTeacher(): Promise<void> {
  await signOut(auth);
}

function sanitizeSubmissionForFirestore(submission: StudentSubmission) {
  return {
    submissionId: submission.submissionId.slice(0, 64),
    studentName: submission.studentName.trim().slice(0, 80),
    classRoom: submission.classRoom,
    editToken: submission.editToken.slice(0, 64),
    status: submission.status === 'reviewed' ? 'submitted' : submission.status,
    completionPercent: Math.max(0, Math.min(100, Math.round(submission.completionPercent))),
    completedSteps: submission.completedSteps,
    primaryKeysVerified: submission.primaryKeysVerified,
    relationships: submission.relationships.slice(0, 10),
    tablesData: {
      patients: submission.tablesData.patients.slice(0, 30),
      doctors: submission.tablesData.doctors.slice(0, 30),
      staff: submission.tablesData.staff.slice(0, 30),
      diagnoses: submission.tablesData.diagnoses.slice(0, 40),
      invoices: submission.tablesData.invoices.slice(0, 40),
    },
    formsCreated: submission.formsCreated.slice(0, 5),
    reportConfig: submission.reportConfig,
    queryConfig: submission.queryConfig,
    teacherGrade: (submission.teacherGrade || '').slice(0, 40),
    teacherNote: (submission.teacherNote || '').slice(0, 400),
  };
}

export async function saveStudentSubmission(
  submission: StudentSubmission,
  isNew: boolean
): Promise<void> {
  const path = `submissions/${submission.submissionId}`;
  const clean = sanitizeSubmissionForFirestore(submission);
  try {
    const ref = doc(db, 'submissions', submission.submissionId);
    if (isNew) {
      await setDoc(ref, {
        ...clean,
        teacherGrade: '',
        teacherNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(ref);
      if (!existingSnap.exists()) {
        await setDoc(ref, {
          ...clean,
          teacherGrade: '',
          teacherNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          studentName: clean.studentName,
          classRoom: clean.classRoom,
          status: clean.status,
          completionPercent: clean.completionPercent,
          completedSteps: clean.completedSteps,
          primaryKeysVerified: clean.primaryKeysVerified,
          relationships: clean.relationships,
          tablesData: clean.tablesData,
          formsCreated: clean.formsCreated,
          reportConfig: clean.reportConfig,
          queryConfig: clean.queryConfig,
          editToken: clean.editToken,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadStudentSubmission(
  submissionId: string
): Promise<StudentSubmission | null> {
  const path = `submissions/${submissionId}`;
  try {
    const snap = await getDoc(doc(db, 'submissions', submissionId));
    if (!snap.exists()) return null;
    return snap.data() as StudentSubmission;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToAllSubmissions(
  onData: (submissions: StudentSubmission[]) => void,
  onError: (err: Error) => void
) {
  const path = 'submissions';
  const q = query(
    collection(db, path),
    orderBy('updatedAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentSubmission[] = snapshot.docs.map(
        (d) => d.data() as StudentSubmission
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateTeacherReview(
  submissionId: string,
  teacherGrade: string,
  teacherNote: string,
  status: SubmissionStatus
): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'submissions', submissionId), {
      teacherGrade: teacherGrade.trim().slice(0, 40),
      teacherNote: teacherNote.trim().slice(0, 400),
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentSubmission(submissionId: string): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await deleteDoc(doc(db, 'submissions', submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
