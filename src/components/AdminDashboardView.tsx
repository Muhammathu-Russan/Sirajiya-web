import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  LogOut,
  Download,
  Trash2,
  Eye,
  Send,
  Server,
  Edit3,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Wallet,
  FileText,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react';
import {
  canRolePerformAction,
  validateUploadedFileSafety,
  type LanguageCode,
  type ProgrammeCode,
  type ApplicationStatus,
  type StaffRole,
  type AdmissionApplication,
  type UploadedDocumentMeta,
  type StudentRecord,
  type PaymentTransaction,
  type InvoiceRecord
} from '../logic/collegeRules';
import type {
  CollegeSettings,
  ProgrammeInfo,
  LibraryBook,
  MasooraItem,
  NewsArticle,
  StaffAccount,
  AuditLogEntry,
  NotificationLogEntry,
  FinanceLedgerEntry
} from '../data/initialTranslationsAndData';
import { SERVER_DEPLOYMENT_ARTIFACTS } from '../data/serverDeploymentDocs';
import { InvoiceCard } from './InvoiceModal';

interface AdminDashboardViewProps {
  currentLang: LanguageCode;
  t: Record<string, any>;
  isStaffLoggedIn: boolean;
  onLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onLogout: () => void;
  activeRole: StaffRole;
  setActiveRole: (role: StaffRole) => void;
  settings: CollegeSettings;
  setSettings: React.Dispatch<React.SetStateAction<CollegeSettings>>;
  programmes: ProgrammeInfo[];
  setProgrammes: React.Dispatch<React.SetStateAction<ProgrammeInfo[]>>;
  applications: AdmissionApplication[];
  appNicMap: Record<string, string>;
  onUpdateApplicationStatus: (
    appId: string,
    newStatus: ApplicationStatus,
    note: string,
    interviewDate?: string,
    interviewTime?: string
  ) => void;
  students: StudentRecord[];
  onSaveStudent: (student: StudentRecord) => void;
  onDeleteStudent: (studentId: string) => void;
  onBillMonthlyFeeToAllActive: (billingMonth: string) => void;
  transactions: PaymentTransaction[];
  invoices: InvoiceRecord[];
  financeEntries: FinanceLedgerEntry[];
  onAddFinanceEntry: (entry: FinanceLedgerEntry) => void;
  onDeleteFinanceEntry: (id: string) => void;
  onRecordStudentFeePayment: (params: {
    studentId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
    manualStudentName?: string;
    manualNicOrPostalId?: string;
    manualProgramme?: ProgrammeCode;
    transferRef?: string;
  }) => InvoiceRecord | null;
  onRecordSanthaContribution: (params: {
    fullName: string;
    nicOrPostalId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
  }) => InvoiceRecord | null;
  books: LibraryBook[];
  setBooks: React.Dispatch<React.SetStateAction<LibraryBook[]>>;
  masooraItems: MasooraItem[];
  setMasooraItems: React.Dispatch<React.SetStateAction<MasooraItem[]>>;
  news: NewsArticle[];
  setNews: React.Dispatch<React.SetStateAction<NewsArticle[]>>;
  translationsState: Record<LanguageCode, Record<string, any>>;
  setTranslationsState: React.Dispatch<React.SetStateAction<Record<LanguageCode, Record<string, any>>>>;
  staffAccounts: StaffAccount[];
  setStaffAccounts: React.Dispatch<React.SetStateAction<StaffAccount[]>>;
  auditLogs: AuditLogEntry[];
  notificationLogs: NotificationLogEntry[];
  logAdminAction: (action: string, target: string) => void;
  dispatchNotification: (recipient: string, subject: string) => void;
  triggerToast: (msg: string) => void;
  onForceSyncDatabase?: () => void;
  initialModule?: AdminModuleId;
  initialSyllabusGrade?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

type AdminModuleId =
  | 'overview'
  | 'admissions'
  | 'interviews'
  | 'students'
  | 'fees'
  | 'payments'
  | 'invoices'
  | 'library'
  | 'masoora'
  | 'news'
  | 'cms'
  | 'translations'
  | 'staff'
  | 'settings';

const ADMIN_MODULES: { id: AdminModuleId; number: number; label: string }[] = [
  { id: 'overview', number: 1, label: '1. Overview & Summary' },
  { id: 'admissions', number: 2, label: '2. Admissions Workflow' },
  { id: 'interviews', number: 3, label: '3. Interviews & Notices' },
  { id: 'students', number: 4, label: '4. Student Records (CRM)' },
  { id: 'fees', number: 5, label: '5. Student Fees & Arrears' },
  { id: 'payments', number: 6, label: '6. Finance, Income & Expenses' },
  { id: 'invoices', number: 7, label: '7. Official Invoices' },
  { id: 'library', number: 8, label: '8. Digital Library' },
  { id: 'masoora', number: 9, label: '9. Masoora Moderation' },
  { id: 'news', number: 10, label: '10. News & Events' },
  { id: 'cms', number: 11, label: '11. Website Content (CMS)' },
  { id: 'translations', number: 12, label: '12. Languages & Translations' },
  { id: 'staff', number: 13, label: '13. Staff & Roles (RBAC)' },
  { id: 'settings', number: 14, label: '14. Settings & Server' }
];

const ALL_ROLES: StaffRole[] = [
  'Super Admin',
  'Admin',
  'Admission Officer',
  'Accountant',
  'Librarian',
  'Moderator'
];

export function AdminDashboardView(props: AdminDashboardViewProps) {
  const {
    currentLang,
    isStaffLoggedIn,
    onLogin,
    onLogout,
    activeRole,
    setActiveRole,
    settings,
    setSettings,
    applications,
    appNicMap,
    onUpdateApplicationStatus,
    students,
    onSaveStudent,
    onDeleteStudent,
    onBillMonthlyFeeToAllActive,
    transactions,
    invoices,
    financeEntries,
    onAddFinanceEntry,
    onDeleteFinanceEntry,
    onRecordStudentFeePayment,
    books,
    setBooks,
    masooraItems,
    setMasooraItems,
    news,
    setNews,
    translationsState,
    setTranslationsState,
    staffAccounts,
    setStaffAccounts,
    auditLogs,
    notificationLogs,
    logAdminAction,
    dispatchNotification,
    triggerToast,
    onForceSyncDatabase,
    initialModule,
    initialSyllabusGrade
  } = props;

  const [activeModule, setActiveModule] = useState<AdminModuleId>(initialModule || 'overview');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Modal / Selection states
  const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);
  const [statusNote, setStatusNote] = useState('Reviewed by Admissions Committee.');
  const [interviewDateInput, setInterviewDateInput] = useState('2026-11-18');
  const [interviewTimeInput, setInterviewTimeInput] = useState('09:30 AM');
  const [viewingPrivateDoc, setViewingPrivateDoc] = useState<string | null>(null);
  const [viewingDocObject, setViewingDocObject] = useState<{
    doc: UploadedDocumentMeta;
    studentName: string;
    studentRef: string;
  } | null>(null);
  const [docViewerFullScreen, setDocViewerFullScreen] = useState<boolean>(true);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);

  const getStudentDocuments = (st: StudentRecord): UploadedDocumentMeta[] => {
    const directDocs = Array.isArray(st.documents) ? st.documents : [];
    const matchedApp = applications.find(
      (a) =>
        a.createdStudentId === st.studentId ||
        a.fullName.trim().toLowerCase() === st.fullName.trim().toLowerCase()
    );
    const appDocs = Array.isArray(matchedApp?.documents) ? matchedApp!.documents : [];
    const merged: UploadedDocumentMeta[] = [...directDocs];
    for (const d of appDocs) {
      if (!merged.some((m) => m.id === d.id || m.originalName === d.originalName)) {
        merged.push(d);
      }
    }
    return merged;
  };

  const handleDownloadStudentDoc = (doc: UploadedDocumentMeta, studentName: string) => {
    if (doc.fileDataUrl) {
      const a = document.createElement('a');
      a.href = doc.fileDataUrl;
      a.download = doc.originalName || `${doc.category.replace(/[^a-z0-9]/gi, '_')}.pdf`;
      a.click();
      triggerToast(`Downloaded ${doc.originalName}`);
      return;
    }
    const summary = `SIRAJIYYA ARABIC COLLEGE (MRCA/13/1/AC/135)\nSTUDENT DOCUMENT RECORD\n\nStudent / Applicant: ${studentName}\nCategory: ${doc.category}\nOriginal File Name: ${doc.originalName}\nStored Reference: ${doc.storedPrivateName}\nMIME Type: ${doc.mimeType}\nSize: ${(doc.sizeBytes / 1024).toFixed(1)} KB\n`;
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.originalName || 'student-document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded record for ${doc.originalName}`);
  };

  const formatDocCategory = (cat: string) => {
    if (cat === 'nic_postal_id') return 'NIC / Postal ID';
    if (cat === 'educational_certificate') return 'Educational Certificate';
    if (cat === 'other_document') return 'Other Document';
    return cat;
  };

  const handleStaffAttachDocToStudent = (
    e: React.ChangeEvent<HTMLInputElement>,
    category: UploadedDocumentMeta['category'],
    student: StudentRecord
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateUploadedFileSafety({
      originalName: file.name,
      mimeType: file.type || 'application/pdf',
      sizeBytes: file.size
    });
    if (!validation.valid || !validation.sanitizedPrivateFilename) {
      triggerToast(validation.error || 'Invalid document file.');
      return;
    }
    const sanitizedPrivateName = validation.sanitizedPrivateFilename;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      const metaWithFile: UploadedDocumentMeta = {
        id: `doc-${Date.now()}`,
        originalName: file.name,
        storedPrivateName: sanitizedPrivateName,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
        category,
        uploadedAt: new Date().toISOString(),
        fileDataUrl: dataUrl
      };
      const existingDocs = getStudentDocuments(student).filter((d) => d.category !== category);
      const updatedStudent: StudentRecord = {
        ...student,
        documents: [...existingDocs, metaWithFile]
      };
      onSaveStudent(updatedStudent);
      setEditingStudent(updatedStudent);
      logAdminAction(
        'Attached Student Document',
        `${student.studentId} (${formatDocCategory(category)}: ${file.name})`
      );
      triggerToast(`Attached ${formatDocCategory(category)} (${file.name}) to ${student.fullName} ✓`);
    };
    reader.readAsDataURL(file);
  };

  // Student Management State (Add / Edit / Search / Filter)
  const [studentSearch, setStudentSearch] = useState('');
  const [studentSectionFilter, setStudentSectionFilter] = useState<'ALL' | ProgrammeCode>('ALL');
  const [studentArrearsFilter, setStudentArrearsFilter] = useState<'ALL' | 'ARREARS' | 'CLEAR'>('ALL');
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);

  const [newStId, setNewStId] = useState('');
  const [newStName, setNewStName] = useState('');
  const [newStNic, setNewStNic] = useState('');
  const [newStDob, setNewStDob] = useState('2010-06-15');
  const [newStAddress, setNewStAddress] = useState('Thampalakamam, Trincomalee');
  const [newStProg, setNewStProg] = useState<ProgrammeCode>('Hifl');
  const [newStGuardian, setNewStGuardian] = useState('');
  const [newStRel, setNewStRel] = useState('Father');
  const [newStProf, setNewStProf] = useState('');
  const [newStPhone, setNewStPhone] = useState('');
  const [newStWhatsapp, setNewStWhatsapp] = useState('');
  const [newStFee, setNewStFee] = useState('4500');
  const [newStOpeningDue, setNewStOpeningDue] = useState('0');
  const [newStPaidMonth, setNewStPaidMonth] = useState('2026-11');

  // Admin Fee Recording & Billing State
  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeManualMode, setFeeManualMode] = useState(false);
  const [feeManualName, setFeeManualName] = useState('');
  const [feeManualNic, setFeeManualNic] = useState('');
  const [feeManualProg, setFeeManualProg] = useState<ProgrammeCode>('Hifl');
  const [feeAmount, setFeeAmount] = useState('4500');
  const [feeMethod, setFeeMethod] = useState<PaymentTransaction['method']>('Manual Cash Receipt');
  const [billingMonthInput, setBillingMonthInput] = useState('2026-11');

  // Finance Ledger (Income & Expense) State
  const [finFilter, setFinFilter] = useState<'ALL' | 'income' | 'expense'>('ALL');
  const [finDate, setFinDate] = useState(new Date().toISOString().slice(0, 10));
  const [finType, setFinType] = useState<'income' | 'expense'>('expense');
  const [finCategory, setFinCategory] = useState<FinanceLedgerEntry['category']>('Food & Hostel Dining');
  const [finTitle, setFinTitle] = useState('');
  const [finParty, setFinParty] = useState('');
  const [finRef, setFinRef] = useState('');
  const [finMethod, setFinMethod] = useState('Cash Voucher');
  const [finAmount, setFinAmount] = useState('');

  // Library Add Book State (Includes Syllabus Books Grade 1-7, Details, Online Content & PDF Upload)
  const [bookTitleEn, setBookTitleEn] = useState('');
  const [bookTitleTa, setBookTitleTa] = useState('');
  const [bookTitleAr, setBookTitleAr] = useState('');
  const [bookAuthorEn, setBookAuthorEn] = useState('');
  const [bookCat, setBookCat] = useState<LibraryBook['category']>(
    initialSyllabusGrade ? 'Syllabus Books' : 'Syllabus Books'
  );
  const [bookSyllabusGrade, setBookSyllabusGrade] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(
    initialSyllabusGrade || 1
  );
  const [bookDescriptionEn, setBookDescriptionEn] = useState('');
  const [bookOnlineContent, setBookOnlineContent] = useState('');
  const [bookPages, setBookPages] = useState('120');
  const [bookCoverUrl, setBookCoverUrl] = useState<string>('');
  const [bookPdfDataUrl, setBookPdfDataUrl] = useState<string>('');
  const [bookPdfFileName, setBookPdfFileName] = useState<string>('');
  const [adminBookFilterGrade, setAdminBookFilterGrade] = useState<number | 'ALL'>('ALL');
  const [adminModuleMenuOpen, setAdminModuleMenuOpen] = useState<boolean>(true);

  // Diagnostic Server Sync Test State
  const [syncTestTitle, setSyncTestTitle] = useState<string>(
    'Diagnostic Test Kitab — Cross-Browser Verification'
  );
  const [syncTestGrade, setSyncTestGrade] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);
  const [syncTestKeepRecord, setSyncTestKeepRecord] = useState<boolean>(true);
  const [syncTestBusy, setSyncTestBusy] = useState<boolean>(false);
  const [syncTestResult, setSyncTestResult] = useState<{
    ok: boolean;
    status: number;
    latencyMs: number;
    recordId: string;
    recordTitle: string;
    serverUpdatedAt: number;
    serverBooksCount: number;
    message: string;
    testedAt: string;
  } | null>(null);

  const handleRunServerSyncTest = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTitle = syncTestTitle.trim() || `Sync Test Kitab ${new Date().toLocaleTimeString()}`;
    const testRecordId = `book-synctest-${Date.now()}`;
    const dummyBook: LibraryBook = {
      id: testRecordId,
      title: {
        en: cleanTitle,
        ta: `${cleanTitle} (சோதனை)`,
        ar: `${cleanTitle} (اختبار)`
      },
      author: {
        en: 'Sirajiyya Server Sync Diagnostic',
        ta: 'ஸிராஜிய்யா சர்வர் சோதனை',
        ar: 'اختبار خادم الكلية'
      },
      category: 'Syllabus Books',
      syllabusGrade: syncTestGrade,
      description: {
        en: `Diagnostic test record created at ${new Date().toLocaleString()} to verify cross-browser server database persistence.`,
        ta: 'சர்வர் தரவுத்தள சேமிப்பைச் சரிபார்க்க உருவாக்கப்பட்ட சோதனைப் பதிவு.',
        ar: 'سجل اختبار للتحقق من حفظ قاعدة البيانات عبر المتصفحات.'
      },
      onlineContent: `Bismillahir Rahmanir Raheem.\n\nServer Sync Diagnostic Record ID: ${testRecordId}\nCreated By: ${activeRole}\nVerified Grade: Grade ${syncTestGrade}\n\nIf you can read this book in another browser or incognito window, cross-browser server persistence is 100% operational.`,
      languageLabel: 'Arabic / Tamil / English',
      pages: 40,
      downloadAllowed: true,
      fileUrl: '/api/library/download/custom',
      addedAt: new Date().toISOString().slice(0, 10)
    };

    setSyncTestBusy(true);
    const startTime = performance.now();
    try {
      const nextBooks = [dummyBook, ...books.filter((b) => b.id !== testRecordId)];
      const nowTs = Date.now();

      // 1. Save to server via both /api/admin/books and /api/admin/sync
      await fetch(`/api/admin/books?_t=${nowTs}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ action: 'add', book: dummyBook })
      }).catch(() => {});

      const syncResponse = await fetch(`/api/admin/sync?_t=${nowTs}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          updatedAt: nowTs,
          settings,
          programmes: props.programmes,
          books: nextBooks,
          masooraItems,
          news,
          applications,
          appNicMap,
          students,
          transactions,
          invoices,
          financeEntries,
          staffAccounts,
          auditLogs,
          translationsState
        })
      });

      // 2. Immediately fetch fresh server state via /api/public/bootstrap (simulating Browser #2)
      const verifyResponse = await fetch(`/api/public/bootstrap?_t=${Date.now()}`, {
        method: 'GET',
        headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
        cache: 'no-store'
      });

      const latencyMs = Math.round(performance.now() - startTime);

      if (!syncResponse.ok || !verifyResponse.ok) {
        const errStatus = !syncResponse.ok ? syncResponse.status : verifyResponse.status;
        const failMsg = `Server API returned HTTP ${errStatus}. Please run "sudo bash ~/design/deploy-ubuntu-server.sh" on your Ubuntu server to start the backend API service.`;
        setSyncTestResult({
          ok: false,
          status: errStatus,
          latencyMs,
          recordId: testRecordId,
          recordTitle: cleanTitle,
          serverUpdatedAt: 0,
          serverBooksCount: books.length,
          message: failMsg,
          testedAt: new Date().toLocaleTimeString()
        });
        triggerToast(`⚠️ Sync Test Failed (HTTP ${errStatus})`);
        return;
      }

      const serverState = await verifyResponse.json();
      const serverBooks: LibraryBook[] = Array.isArray(serverState?.books) ? serverState.books : [];
      const foundInServerDb = serverBooks.some((b) => b.id === testRecordId);

      if (foundInServerDb) {
        if (syncTestKeepRecord) {
          setBooks(nextBooks);
        } else {
          // Clean up temporary diagnostic record on server if user unchecked "Keep record"
          const restoredBooks = books.filter((b) => !b.id.startsWith('book-synctest-'));
          await fetch(`/api/admin/books?_t=${Date.now()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ action: 'delete', bookId: testRecordId })
          }).catch(() => {});
          setBooks(restoredBooks);
        }

        const passMsg = syncTestKeepRecord
          ? `VERIFIED! Record "${cleanTitle}" (${testRecordId}) was saved and confirmed in the Server Database (${latencyMs} ms). Open another browser and check Digital Library -> Syllabus Books -> Grade ${syncTestGrade}!`
          : `VERIFIED! Record "${cleanTitle}" (${testRecordId}) was saved, confirmed in the Server Database (${latencyMs} ms), and auto-cleaned.`;

        setSyncTestResult({
          ok: true,
          status: 200,
          latencyMs,
          recordId: testRecordId,
          recordTitle: cleanTitle,
          serverUpdatedAt: Number(serverState.updatedAt) || nowTs,
          serverBooksCount: serverBooks.length,
          message: passMsg,
          testedAt: new Date().toLocaleTimeString()
        });
        logAdminAction('Server Sync Diagnostic Verified', `${testRecordId} (${latencyMs}ms)`);
        triggerToast(`✅ Server Sync Verified (${latencyMs} ms) — Saved in Server Database!`);
      } else {
        setSyncTestResult({
          ok: false,
          status: verifyResponse.status,
          latencyMs,
          recordId: testRecordId,
          recordTitle: cleanTitle,
          serverUpdatedAt: Number(serverState?.updatedAt) || 0,
          serverBooksCount: serverBooks.length,
          message:
            'Server responded 200 OK, but the test record was not found in /api/public/bootstrap. Please run deploy-ubuntu-server.sh on your server.',
          testedAt: new Date().toLocaleTimeString()
        });
        triggerToast('⚠️ Record not found in server bootstrap response.');
      }
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      setSyncTestResult({
        ok: false,
        status: 0,
        latencyMs,
        recordId: testRecordId,
        recordTitle: cleanTitle,
        serverUpdatedAt: 0,
        serverBooksCount: books.length,
        message: `Network or JSON error communicating with /api/admin/sync: ${err?.message || 'Unknown error'}. Run deploy-ubuntu-server.sh on your Ubuntu server.`,
        testedAt: new Date().toLocaleTimeString()
      });
      triggerToast('⚠️ Sync Test Network Error');
    } finally {
      setSyncTestBusy(false);
    }
  };

  React.useEffect(() => {
    if (initialModule) {
      setActiveModule(initialModule);
    }
    if (initialSyllabusGrade) {
      setBookCat('Syllabus Books');
      setBookSyllabusGrade(initialSyllabusGrade);
      setAdminBookFilterGrade(initialSyllabusGrade);
    }
  }, [initialModule, initialSyllabusGrade]);

  const handleBookCoverFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Cover image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
        triggerToast(`Cover photo "${file.name}" attached ✓`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBookPdfFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string, fileName: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      triggerToast('Book PDF/Document must be under 15 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result, file.name);
        triggerToast(`Book file "${file.name}" attached for online reading & download ✓`);
      }
    };
    reader.readAsDataURL(file);
  };

  // Masoora Answer State
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  // News Add State
  const [newsTitleEn, setNewsTitleEn] = useState('');
  const [newsTitleTa, setNewsTitleTa] = useState('');
  const [newsTitleAr, setNewsTitleAr] = useState('');
  const [newsSummaryEn, setNewsSummaryEn] = useState('');

  // Staff Add & Manage State
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRoleNew, setStaffRoleNew] = useState<StaffRole>('Admission Officer');
  const [resettingStaffId, setResettingStaffId] = useState<string | null>(null);
  const [resetStaffPasswordInput, setResetStaffPasswordInput] = useState('');

  // Server Artifact Viewer State
  const [selectedArtifactIndex, setSelectedArtifactIndex] = useState(0);

  const exportCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    logAdminAction('Exported CSV', filename);
    triggerToast(`Exported ${filename}`);
  };

  if (!isStaffLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white dark:bg-[#152E26] rounded-3xl p-8 sm:p-10 shadow-2xl border-2 border-[#123C32]/20 text-center space-y-6">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Arabic College Logo"
            referrerPolicy="no-referrer"
            className="w-20 h-20 object-contain mx-auto"
          />
          <div>
            <div className="text-xs font-mono text-[#B8A16A] font-extrabold">
              {settings.registrationNumber}
            </div>
            <h1 className="text-2xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
              Staff & Administration Login
            </h1>
            <p className="text-xs font-bold text-[#171917]/75 dark:text-white/75 mt-1">
              Authorised College Personnel Only
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-extrabold">
              {loginError}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginError('');
              setLoginBusy(true);
              try {
                const res = await onLogin(loginEmail.trim(), loginPassword);
                if (!res.ok) {
                  setLoginError(res.error || 'Invalid email or password.');
                }
              } finally {
                setLoginBusy(false);
              }
            }}
            className="space-y-4 text-left rtl:text-right text-xs sm:text-sm"
          >
            <div>
              <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                Official Staff Email *
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="email@sirajiyya-ac.lk"
                className="w-full px-4 py-3 rounded-xl border border-black/25 font-mono font-bold bg-[#F7F5EF]/60 dark:bg-black/20"
              />
            </div>

            <div>
              <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-black/25 font-bold bg-[#F7F5EF]/60 dark:bg-black/20"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold shadow-lg transition-colors"
            >
              {loginBusy ? 'Verifying Credentials...' : 'Sign In to Administration Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const permittedModules = ADMIN_MODULES.filter((m) =>
    canRolePerformAction(activeRole, m.id)
  );

  // Financial Calculations
  const totalFeesCollected = transactions
    .filter((tx) => tx.type === 'student_fee')
    .reduce((acc, tx) => acc + tx.amountLkr, 0);
  const totalSanthaCollected = transactions
    .filter((tx) => tx.type === 'old_student_santha')
    .reduce((acc, tx) => acc + tx.amountLkr, 0);
  const totalOtherIncome = financeEntries
    .filter((e) => e.entryType === 'income')
    .reduce((acc, e) => acc + e.amountLkr, 0);
  const totalExpenses = financeEntries
    .filter((e) => e.entryType === 'expense')
    .reduce((acc, e) => acc + e.amountLkr, 0);
  const totalGrossIncome = totalFeesCollected + totalSanthaCollected + totalOtherIncome;
  const netTreasuryBalance = totalGrossIncome - totalExpenses;
  const totalOutstanding = students.reduce((acc, s) => acc + s.outstandingBalanceLkr, 0);
  const totalAdvanceCredit = students.reduce((acc, s) => acc + s.advanceCreditLkr, 0);

  // Filtered Students
  const filteredStudents = students.filter((st) => {
    if (studentSectionFilter !== 'ALL' && st.programme !== studentSectionFilter) return false;
    if (studentArrearsFilter === 'ARREARS' && st.outstandingBalanceLkr <= 0) return false;
    if (studentArrearsFilter === 'CLEAR' && st.outstandingBalanceLkr > 0) return false;
    const q = studentSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      st.studentId.toLowerCase().includes(q) ||
      st.fullName.toLowerCase().includes(q) ||
      st.nicOrPostalId.toLowerCase().includes(q) ||
      st.telephone.toLowerCase().includes(q)
    );
  });

  // Filtered Finance Ledger
  const filteredFinanceEntries = financeEntries.filter((fe) => {
    if (finFilter === 'ALL') return true;
    return fe.entryType === finFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Status Bar */}
      <div className="bg-white dark:bg-[#152E26] p-5 rounded-3xl border-2 border-[#123C32]/15 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Logo"
            referrerPolicy="no-referrer"
            className="w-12 h-12 object-contain"
          />
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-400 font-extrabold">
              <ShieldCheck className="w-4 h-4" />
              <span>Authenticated Role: {activeRole}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Sirajiyya Arabic College — Administration & Finance System
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="font-extrabold text-[#171917] dark:text-white/80">Role View:</label>
          <select
            value={activeRole}
            onChange={(e) => {
              const nextRole = e.target.value as StaffRole;
              setActiveRole(nextRole);
              setActiveModule('overview');
              triggerToast(`Switched active RBAC role to ${nextRole}`);
            }}
            aria-label="Switch active staff role"
            className="px-3 py-1.5 rounded-xl border border-black/25 bg-[#F7F5EF] dark:bg-black/30 font-extrabold text-[#123C32] dark:text-[#B8A16A]"
          >
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              onForceSyncDatabase?.();
              triggerToast('All website changes saved & synced to database ✓');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Save & Sync Database</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveModule('overview');
              handleRunServerSyncTest();
            }}
            disabled={syncTestBusy}
            className="px-3.5 py-1.5 rounded-xl bg-[#B8A16A] hover:bg-[#c8b27b] text-[#123C32] font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Server className="w-3.5 h-3.5" />
            <span>{syncTestBusy ? 'Testing Sync...' : 'Run Sync Test'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-1.5 rounded-xl bg-red-50 text-red-800 border border-red-200 font-extrabold flex items-center gap-1.5 hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Layout Grid: Left 14-Module Sidebar + Right Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <aside className="bg-white dark:bg-[#152E26] p-4 rounded-3xl border-2 border-[#123C32]/15 h-fit space-y-1">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[11px] font-mono uppercase text-[#123C32] dark:text-[#B8A16A] font-extrabold">
              Modules ({permittedModules.length}/14)
            </span>
            <button
              type="button"
              onClick={() => setAdminModuleMenuOpen((prev) => !prev)}
              className="lg:hidden px-2.5 py-1 rounded-lg bg-[#123C32] text-[#F7F5EF] text-[11px] font-extrabold cursor-pointer"
            >
              {adminModuleMenuOpen ? 'Hide Menu' : 'Show Menu'}
            </button>
          </div>
          <div className={`${adminModuleMenuOpen ? 'block' : 'hidden lg:block'} space-y-1`}>
            {ADMIN_MODULES.map((mod) => {
              const allowed = canRolePerformAction(activeRole, mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  disabled={!allowed}
                  onClick={() => {
                    setActiveModule(mod.id);
                    setAdminModuleMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left rtl:text-right px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between cursor-pointer ${
                    activeModule === mod.id
                      ? 'bg-[#123C32] text-[#F7F5EF] shadow-sm'
                      : allowed
                      ? 'text-[#171917] dark:text-[#F7F5EF] hover:bg-[#123C32]/10'
                      : 'text-black/25 dark:text-white/25 cursor-not-allowed'
                  }`}
                >
                  <span className="truncate">{mod.label}</span>
                  {!allowed && <Lock className="w-3 h-3 shrink-0" />}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Admin Module Workspace */}
        <div className="lg:col-span-3 space-y-6">
          {/* MODULE 1: OVERVIEW */}
          {activeModule === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#123C32]/15">
                  <div className="text-xs text-[#171917]/75 dark:text-white/75 font-extrabold">
                    Enrolled Students (Hifl & Kitab)
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {students.length} Students
                  </div>
                  <div className="text-xs font-bold text-[#123C32] dark:text-[#B8A16A] mt-1">
                    Hifl: {students.filter((s) => s.programme === 'Hifl').length} • Kitab: {students.filter((s) => s.programme === 'Shareeah').length}
                  </div>
                </div>

                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#123C32]/15">
                  <div className="text-xs text-[#171917]/75 dark:text-white/75 font-extrabold">
                    Total Gross Income (Fees & Donations)
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-emerald-800 dark:text-emerald-400 mt-1">
                    LKR {totalGrossIncome.toLocaleString()}
                  </div>
                  <div className="text-xs font-bold text-[#171917]/70 dark:text-white/70 mt-1">
                    Fees: LKR {totalFeesCollected.toLocaleString()} • Donations: LKR {totalSanthaCollected.toLocaleString()}
                  </div>
                </div>

                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#123C32]/15">
                  <div className="text-xs text-[#171917]/75 dark:text-white/75 font-extrabold">
                    Net Treasury Balance & Student Arrears
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A] mt-1">
                    LKR {netTreasuryBalance.toLocaleString()}
                  </div>
                  <div className="text-xs font-bold text-amber-800 dark:text-amber-400 mt-1">
                    Student Arrears Due: LKR {totalOutstanding.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Quick Actions Strip */}
              <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#123C32]/15 space-y-4">
                <h2 className="text-base font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  Quick Management Shortcuts
                </h2>
                <div className="flex flex-wrap gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveModule('students')}
                    className="px-4 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                  >
                    Manage Student Records ({students.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('fees')}
                    className="px-4 py-2.5 rounded-xl bg-[#1B4D3E] text-[#F7F5EF] font-extrabold"
                  >
                    Record Student Fee / Monthly Billing
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('payments')}
                    className="px-4 py-2.5 rounded-xl bg-[#B8A16A] text-[#123C32] font-extrabold"
                  >
                    College Income & Expense Ledger
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('admissions')}
                    className="px-4 py-2.5 rounded-xl border-2 border-[#123C32]/25 font-extrabold text-[#123C32] dark:text-[#F7F5EF]"
                  >
                    Admission Applications ({applications.length})
                  </button>
                </div>
              </div>

              {/* Diagnostic Server Database Sync Test Card */}
              <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#B8A16A] space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[#123C32] dark:text-[#B8A16A] font-extrabold text-sm">
                      <Server className="w-4 h-4 text-[#B8A16A]" />
                      <span>Server Database Sync Test & Cross-Browser Verification</span>
                    </div>
                    <p className="font-bold text-[#171917]/75 dark:text-white/75 mt-0.5">
                      Input a dummy record below, save it to the server database, and immediately verify that it appears in the server-side `/api/public/bootstrap` state for all browsers.
                    </p>
                  </div>
                  {books.some((b) => b.id.startsWith('book-synctest-')) && (
                    <button
                      type="button"
                      onClick={() => {
                        const testBooks = books.filter((b) => b.id.startsWith('book-synctest-'));
                        testBooks.forEach((tb) => {
                          fetch('/api/admin/books', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'delete', bookId: tb.id })
                          }).catch(() => {});
                        });
                        setBooks((prev) => prev.filter((b) => !b.id.startsWith('book-synctest-')));
                        setSyncTestResult(null);
                        triggerToast('Removed diagnostic test books from database ✓');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-red-50 text-red-800 border border-red-200 font-extrabold cursor-pointer"
                    >
                      Clean Up Test Records
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleRunServerSyncTest}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-[#F7F5EF] dark:bg-black/25 p-4 rounded-2xl border border-black/10"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Dummy Test Record Title (Syllabus Book) *
                    </label>
                    <input
                      type="text"
                      required
                      value={syncTestTitle}
                      onChange={(e) => setSyncTestTitle(e.target.value)}
                      placeholder="Enter dummy record title to test saving..."
                      className="w-full px-3.5 py-2 rounded-xl border border-black/25 bg-white font-bold text-[#123C32]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Target Syllabus Grade
                    </label>
                    <select
                      value={syncTestGrade}
                      onChange={(e) =>
                        setSyncTestGrade(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold text-[#123C32]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((g) => (
                        <option key={g} value={g}>
                          Grade {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={syncTestBusy}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold shadow-sm cursor-pointer"
                    >
                      {syncTestBusy ? 'Saving & Verifying...' : 'Save & Verify on Server'}
                    </button>
                  </div>

                  <div className="sm:col-span-4 flex items-center gap-2 pt-1">
                    <input
                      id="keep-sync-test-record"
                      type="checkbox"
                      checked={syncTestKeepRecord}
                      onChange={(e) => setSyncTestKeepRecord(e.target.checked)}
                      className="rounded border-black/30"
                    />
                    <label
                      htmlFor="keep-sync-test-record"
                      className="text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] cursor-pointer"
                    >
                      Keep dummy book in Digital Library after verification (so you can open a second browser and see it live in Grade {syncTestGrade})
                    </label>
                  </div>
                </form>

                {syncTestResult && (
                  <div
                    role="status"
                    className={`p-4 rounded-2xl border-2 font-bold space-y-1.5 ${
                      syncTestResult.ok
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : 'bg-red-50 border-red-600 text-red-950'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-sm">
                        {syncTestResult.ok
                          ? '✅ SERVER SYNC TEST PASSED — RECORD CONFIRMED IN SERVER DATABASE'
                          : `❌ SERVER SYNC TEST FAILED (HTTP ${syncTestResult.status})`}
                      </span>
                      <span className="font-mono text-[11px] font-extrabold">
                        Checked at {syncTestResult.testedAt} • Round-trip: {syncTestResult.latencyMs} ms
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">{syncTestResult.message}</p>
                    <div className="font-mono text-[11px] pt-1 opacity-85">
                      Record ID: {syncTestResult.recordId} | Server Timestamp: {syncTestResult.serverUpdatedAt} | Total Server Books: {syncTestResult.serverBooksCount}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 2: ADMISSIONS WORKFLOW */}
          {activeModule === 'admissions' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    2. Admissions Workflow & Intake Configuration
                  </h2>
                  <p className="text-xs font-bold text-[#171917]/75 dark:text-white/75">
                    Open or close admissions intake, configure the Intake Year & Programme target, and manage student applications.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextOpen = !settings.intakeOpen;
                    setSettings((s) => ({ ...s, intakeOpen: nextOpen }));
                    logAdminAction('Toggled Admissions Intake', nextOpen ? 'OPEN' : 'CLOSED');
                    triggerToast(
                      nextOpen
                        ? `Admissions Intake OPENED for ${settings.intakeYear || '2026 / 2027'} (${settings.intakeTargetNote?.en || 'Hifl & Kitab'})`
                        : 'Admissions Intake CLOSED — Home page intake banner & badge are now hidden.'
                    );
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer shadow-sm transition-colors ${
                    settings.intakeOpen
                      ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                      : 'bg-amber-800 hover:bg-amber-900 text-white'
                  }`}
                >
                  Intake Status: {settings.intakeOpen ? 'OPEN (Click to Close Intake)' : 'CLOSED (Click to Open Intake)'}
                </button>
              </div>

              {/* Intake Year & "What the Intake Is For" Configuration Box */}
              <div className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border-2 border-[#B8A16A]/50 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-sm text-[#123C32] dark:text-[#B8A16A]">
                    Configure Intake Year & Programme Details (Shown on Home Page when Intake is Open; Hidden when Closed)
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full font-extrabold text-[11px] ${
                      settings.intakeOpen
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-red-100 text-red-900'
                    }`}
                  >
                    {settings.intakeOpen
                      ? 'Visible on Home Page'
                      : 'Hidden on Home Page (Intake Closed)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake Academic Year *
                    </label>
                    <input
                      type="text"
                      value={settings.intakeYear || ''}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, intakeYear: e.target.value }))
                      }
                      placeholder="e.g. 2026 / 2027"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-extrabold text-[#123C32]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake Open Date
                    </label>
                    <input
                      type="date"
                      value={settings.intakeOpenDate}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, intakeOpenDate: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake Close Date
                    </label>
                    <input
                      type="date"
                      value={settings.intakeCloseDate}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, intakeCloseDate: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake For / Programme Details (English) *
                    </label>
                    <input
                      type="text"
                      value={settings.intakeTargetNote?.en || ''}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          intakeTargetNote: {
                            ...(s.intakeTargetNote || { en: '', ta: '', ar: '' }),
                            en: e.target.value
                          }
                        }))
                      }
                      placeholder="e.g. Hifl (Hifz) & Kitab (Shareeah)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake For / Programme Details (Tamil / தமிழ்)
                    </label>
                    <input
                      type="text"
                      value={settings.intakeTargetNote?.ta || ''}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          intakeTargetNote: {
                            ...(s.intakeTargetNote || { en: '', ta: '', ar: '' }),
                            ta: e.target.value
                          }
                        }))
                      }
                      placeholder="எ.கா: ஹிப்ழ் (Hifl) & கிதாப் (Shareeah)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                      Intake For / Programme Details (Arabic)
                    </label>
                    <input
                      type="text"
                      value={settings.intakeTargetNote?.ar || ''}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          intakeTargetNote: {
                            ...(s.intakeTargetNote || { en: '', ta: '', ar: '' }),
                            ar: e.target.value
                          }
                        }))
                      }
                      placeholder="قسم الحفظ وقسم الشريعة (الكتاب)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>
                </div>
              </div>

              {applications.length === 0 ? (
                <div className="p-8 text-center text-xs font-bold text-[#171917]/60 dark:text-white/60 bg-[#F7F5EF]/60 rounded-2xl">
                  No admission applications submitted yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right text-xs">
                    <thead className="bg-[#123C32]/10 text-[#123C32] dark:text-[#B8A16A] font-extrabold border-b border-black/15">
                      <tr>
                        <th className="py-3 px-3">Ref No.</th>
                        <th className="py-3 px-3">Applicant Name</th>
                        <th className="py-3 px-3">Section</th>
                        <th className="py-3 px-3">Age</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Documents</th>
                        <th className="py-3 px-3">Student ID</th>
                        <th className="py-3 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10 font-bold">
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td className="py-3 px-3 font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                            {app.referenceNumber}
                          </td>
                          <td className="py-3 px-3 font-extrabold">{app.fullName}</td>
                          <td className="py-3 px-3">{app.preferredSection}</td>
                          <td className="py-3 px-3 font-mono">{app.age}</td>
                          <td className="py-3 px-3 font-extrabold text-emerald-800 dark:text-emerald-400">
                            {app.status}
                          </td>
                          <td className="py-3 px-3">
                            {app.documents && app.documents.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {app.documents.map((doc) => (
                                  <button
                                    key={doc.id}
                                    type="button"
                                    onClick={() => {
                                      setDocViewerFullScreen(true);
                                      setViewingDocObject({
                                        doc,
                                        studentName: app.fullName,
                                        studentRef: app.referenceNumber
                                      });
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-[#F7F5EF] hover:bg-[#123C32] hover:text-[#F7F5EF] text-[#123C32] border border-[#123C32]/25 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer transition-colors"
                                    title={`View ${doc.category}: ${doc.originalName}`}
                                  >
                                    <Eye className="w-3 h-3 text-[#B8A16A]" />
                                    <span>{doc.category}</span>
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-black/45">No files</span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono">
                            {app.createdStudentId || '—'}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => setSelectedApp(app)}
                              className="px-3 py-1.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold cursor-pointer"
                            >
                              Manage & View Docs
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Dossier & Status Transition Modal */}
              {selectedApp && (
                <div className="p-6 rounded-2xl bg-[#F7F5EF] dark:bg-black/30 border-2 border-[#B8A16A] space-y-4 text-xs font-bold">
                  <div className="flex justify-between items-start border-b border-black/15 pb-3">
                    <div>
                      <div className="font-mono text-[#B8A16A] font-extrabold">
                        {selectedApp.referenceNumber} • NIC/Postal: {appNicMap[selectedApp.id] || selectedApp.referenceNumber}
                      </div>
                      <h3 className="text-lg font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                        {selectedApp.fullName} ({selectedApp.preferredSection})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(null)}
                      className="px-3 py-1 rounded-lg border border-black/20 font-extrabold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div><strong>DOB & Age:</strong> {selectedApp.dob} ({selectedApp.age} yrs)</div>
                    <div><strong>Address:</strong> {selectedApp.permanentAddress}</div>
                    <div><strong>Education:</strong> {selectedApp.educationalQualifications}</div>
                    <div><strong>Previous Madrasa:</strong> {selectedApp.previousArabicCollege.collegeName || 'None'} ({selectedApp.previousArabicCollege.juzMemorised} Juz)</div>
                    <div><strong>Guardian:</strong> {selectedApp.guardianName} ({selectedApp.relationship} — {selectedApp.guardianProfession})</div>
                    <div><strong>Phone / WhatsApp:</strong> {selectedApp.telephone} / {selectedApp.whatsapp}</div>
                  </div>

                  <div className="space-y-3 p-4 rounded-2xl bg-white dark:bg-[#152E26] border border-[#123C32]/20">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#B8A16A]" />
                        <span>Applicant Uploaded Documents ({selectedApp.documents.length})</span>
                      </div>
                      <span className="text-[11px] font-bold text-[#171917]/65 dark:text-white/65">
                        Click "View Full Screen" to inspect or "Download" to save
                      </span>
                    </div>

                    {selectedApp.documents.length === 0 ? (
                      <div className="p-3 rounded-xl bg-[#F7F5EF] text-black/60 font-bold">
                        No documents uploaded with this application yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {selectedApp.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3.5 rounded-xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/50 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-[#123C32] text-[#B8A16A] font-extrabold text-[10px] uppercase">
                                  {doc.category}
                                </span>
                                <span className="font-mono text-[10px] text-black/60 dark:text-white/60">
                                  {(doc.sizeBytes / 1024).toFixed(1)} KB
                                </span>
                              </div>
                              <div className="font-mono font-extrabold text-xs text-[#123C32] dark:text-[#F7F5EF] truncate">
                                {doc.originalName}
                              </div>
                              {doc.fileDataUrl && doc.fileDataUrl.startsWith('data:image/') && (
                                <img
                                  src={doc.fileDataUrl}
                                  alt={doc.originalName}
                                  onClick={() => {
                                    setDocViewerFullScreen(true);
                                    setViewingDocObject({
                                      doc,
                                      studentName: selectedApp.fullName,
                                      studentRef: selectedApp.referenceNumber
                                    });
                                  }}
                                  className="w-full h-28 object-cover rounded-lg border border-black/15 cursor-pointer hover:opacity-90"
                                />
                              )}
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  logAdminAction('Viewed Private Document', doc.storedPrivateName);
                                  setViewingPrivateDoc(
                                    `Verified Document: ${doc.originalName} (${doc.mimeType}, ${(doc.sizeBytes / 1024).toFixed(1)} KB)`
                                  );
                                  setDocViewerFullScreen(true);
                                  setViewingDocObject({
                                    doc,
                                    studentName: selectedApp.fullName,
                                    studentRef: selectedApp.referenceNumber
                                  });
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#123C32] text-[#F7F5EF] hover:bg-[#1B4D3E] text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#B8A16A]" />
                                <span>View Full Screen</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadStudentDoc(doc, selectedApp.fullName)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#123C32]/30 text-[#123C32] dark:text-[#F7F5EF] hover:bg-[#123C32]/10 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                                title="Download Document"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {viewingPrivateDoc && (
                      <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 font-mono text-[11px]">
                        {viewingPrivateDoc}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-black/15">
                    <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                      Update Application Status (Automatically creates Student Record when marked "Selected"):
                    </label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Enter committee review note..."
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white dark:bg-black/20"
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(
                        [
                          'New application',
                          'Under review',
                          'Interview scheduled',
                          'Interviewed',
                          'Selected',
                          'Not selected',
                          'Waitlisted'
                        ] as ApplicationStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            onUpdateApplicationStatus(
                              selectedApp.id,
                              st,
                              statusNote,
                              interviewDateInput,
                              interviewTimeInput
                            );
                            setSelectedApp((prev) => (prev ? { ...prev, status: st } : null));
                          }}
                          className={`px-3.5 py-2 rounded-xl font-extrabold transition-colors ${
                            selectedApp.status === st
                              ? 'bg-[#123C32] text-[#F7F5EF]'
                              : st === 'Selected'
                              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                              : 'bg-white dark:bg-[#152E26] border border-black/20'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: INTERVIEWS */}
          {activeModule === 'interviews' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs font-bold">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                3. Interview Scheduling & Applicant Notification Dispatch
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20">
                <div>
                  <label className="block font-extrabold mb-1">Interview Date</label>
                  <input
                    type="date"
                    value={interviewDateInput}
                    onChange={(e) => setInterviewDateInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-extrabold mb-1">Interview Time</label>
                  <input
                    type="text"
                    value={interviewTimeInput}
                    onChange={(e) => setInterviewTimeInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono"
                  />
                </div>
              </div>

              {applications.length === 0 ? (
                <p className="text-black/60">No applications available to schedule.</p>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 rounded-2xl border border-black/15 flex flex-wrap justify-between items-center gap-3"
                    >
                      <div>
                        <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                          {app.fullName} ({app.referenceNumber})
                        </div>
                        <div className="text-black/75 dark:text-white/75">
                          Section: {app.preferredSection} • Status: <strong>{app.status}</strong> • WhatsApp: {app.whatsapp}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateApplicationStatus(
                            app.id,
                            'Interview scheduled',
                            `Interview scheduled for ${interviewDateInput} at ${interviewTimeInput}`,
                            interviewDateInput,
                            interviewTimeInput
                          );
                          dispatchNotification(
                            `${app.fullName} (${app.whatsapp})`,
                            `Interview Scheduled on ${interviewDateInput} at ${interviewTimeInput}`
                          );
                        }}
                        className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5 text-[#B8A16A]" />
                        <span>Schedule & Notify</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE 4: COMPLETE STUDENT RECORDS MANAGEMENT (CRM) */}
          {activeModule === 'students' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-6 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    4. Permanent Student Registry & Records ({students.length})
                  </h2>
                  <p className="font-bold text-[#171917]/75 dark:text-white/75">
                    Maintain complete student profiles, guardian contacts, programme section, monthly fee, and balance history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'sirajiyya-students.csv',
                      ['Student ID', 'Full Name', 'NIC/Postal ID', 'DOB', 'Programme', 'Guardian', 'Phone', 'WhatsApp', 'Monthly Fee LKR', 'Outstanding LKR', 'Advance Credit LKR', 'Paid Through', 'Status'],
                      students.map((s) => [
                        s.studentId,
                        s.fullName,
                        s.nicOrPostalId,
                        s.dob,
                        s.programme,
                        s.guardianName,
                        s.telephone,
                        s.whatsapp,
                        s.monthlyFeeLkr,
                        s.outstandingBalanceLkr,
                        s.advanceCreditLkr,
                        s.paidThroughMonth,
                        s.status
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-xl border-2 border-[#123C32]/25 font-extrabold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Students CSV</span>
                </button>
              </div>

              {/* Complete Add Student Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newStName.trim() || !newStNic.trim()) {
                    triggerToast('Student Full Name and NIC/Postal ID are required.');
                    return;
                  }
                  const secCode = newStProg === 'Hifl' ? 'HIFL' : 'KITAB';
                  const seq = String(students.length + 101).padStart(4, '0');
                  const customId = newStId.trim().toUpperCase() || `SAC-${secCode}-2026-${seq}`;
                  const fee = Number(newStFee) || settings.programmeFees[newStProg];
                  const openingDue = Number(newStOpeningDue) || 0;
                  const st: StudentRecord = {
                    studentId: customId,
                    fullName: newStName.trim(),
                    nicOrPostalId: newStNic.trim(),
                    dob: newStDob,
                    permanentAddress: newStAddress.trim() || 'Thampalakamam, Trincomalee',
                    programme: newStProg,
                    guardianName: newStGuardian.trim() || 'Guardian',
                    relationship: newStRel.trim() || 'Father',
                    guardianProfession: newStProf.trim() || 'Self-Employed',
                    telephone: newStPhone.trim() || settings.phone,
                    whatsapp: newStWhatsapp.trim() || newStPhone.trim() || settings.whatsapp,
                    monthlyFeeLkr: fee,
                    outstandingBalanceLkr: openingDue,
                    advanceCreditLkr: 0,
                    totalPaidLkr: 0,
                    paidThroughMonth: newStPaidMonth || '2026-11',
                    enrolledAt: new Date().toISOString().slice(0, 10),
                    status: 'Active'
                  };
                  onSaveStudent(st);
                  setNewStId('');
                  setNewStName('');
                  setNewStNic('');
                  setNewStGuardian('');
                  setNewStPhone('');
                  setNewStWhatsapp('');
                }}
                className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/15 space-y-3"
              >
                <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF] flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-[#B8A16A]" />
                  <span>Enrol / Add Student Record</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={newStName}
                      onChange={(e) => setNewStName(e.target.value)}
                      placeholder="Student Full Name"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">NIC or Postal ID *</label>
                    <input
                      type="text"
                      required
                      value={newStNic}
                      onChange={(e) => setNewStNic(e.target.value)}
                      placeholder="NIC / Postal ID"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Student ID (Optional Auto)</label>
                    <input
                      type="text"
                      value={newStId}
                      onChange={(e) => setNewStId(e.target.value)}
                      placeholder="Auto: SAC-HIFL-..."
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Section *</label>
                    <select
                      value={newStProg}
                      onChange={(e) => {
                        const p = e.target.value as ProgrammeCode;
                        setNewStProg(p);
                        setNewStFee(String(settings.programmeFees[p]));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                    >
                      <option value="Hifl">Hifl (Hifz)</option>
                      <option value="Shareeah">Kitab (Shareeah)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={newStDob}
                      onChange={(e) => setNewStDob(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Permanent Address</label>
                    <input
                      type="text"
                      value={newStAddress}
                      onChange={(e) => setNewStAddress(e.target.value)}
                      placeholder="Address"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Guardian Name</label>
                    <input
                      type="text"
                      value={newStGuardian}
                      onChange={(e) => setNewStGuardian(e.target.value)}
                      placeholder="Father / Guardian Name"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={newStPhone}
                      onChange={(e) => {
                        setNewStPhone(e.target.value);
                        setNewStWhatsapp(e.target.value);
                      }}
                      placeholder="075 888 8127"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Monthly Fee (LKR)</label>
                    <input
                      type="number"
                      value={newStFee}
                      onChange={(e) => setNewStFee(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Opening Arrears Due (LKR)</label>
                    <input
                      type="number"
                      value={newStOpeningDue}
                      onChange={(e) => setNewStOpeningDue(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Paid Through Month</label>
                    <input
                      type="month"
                      value={newStPaidMonth}
                      onChange={(e) => setNewStPaidMonth(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                    >
                      + Save Student Record
                    </button>
                  </div>
                </div>
              </form>

              {/* Search & Filter Bar */}
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search by Student ID, Name, NIC, or Phone..."
                  className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-black/25 bg-[#F7F5EF]/60 font-bold"
                />
                <select
                  value={studentSectionFilter}
                  onChange={(e) => setStudentSectionFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                >
                  <option value="ALL">All Sections</option>
                  <option value="Hifl">Hifl (Hifz)</option>
                  <option value="Shareeah">Kitab (Shareeah)</option>
                </select>
                <select
                  value={studentArrearsFilter}
                  onChange={(e) => setStudentArrearsFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                >
                  <option value="ALL">All Fee Statuses</option>
                  <option value="ARREARS">Has Arrears (Due &gt; 0)</option>
                  <option value="CLEAR">No Arrears / Advance Paid</option>
                </select>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="p-8 text-center font-bold text-black/60 bg-[#F7F5EF]/40 rounded-2xl">
                  No student records match the current filter. Enrol a student above or mark an applicant as "Selected" in Module 2.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right">
                    <thead className="bg-[#123C32]/10 text-[#123C32] font-extrabold border-b border-black/15">
                      <tr>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Full Name</th>
                        <th className="py-2.5 px-3">NIC / Postal</th>
                        <th className="py-2.5 px-3">Section</th>
                        <th className="py-2.5 px-3">Guardian & Phone</th>
                        <th className="py-2.5 px-3">Monthly Fee</th>
                        <th className="py-2.5 px-3">Arrears Due</th>
                        <th className="py-2.5 px-3">Documents</th>
                        <th className="py-2.5 px-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10 font-bold">
                      {filteredStudents.map((st) => {
                        const stDocs = getStudentDocuments(st);
                        return (
                          <tr key={st.studentId}>
                            <td className="py-2.5 px-3 font-mono font-extrabold text-[#123C32]">{st.studentId}</td>
                            <td className="py-2.5 px-3 font-extrabold">{st.fullName}</td>
                            <td className="py-2.5 px-3 font-mono">{st.nicOrPostalId}</td>
                            <td className="py-2.5 px-3">{st.programme}</td>
                            <td className="py-2.5 px-3">
                              <div>{st.guardianName}</div>
                              <div className="font-mono text-[11px] text-black/65">{st.telephone}</div>
                            </td>
                            <td className="py-2.5 px-3 font-mono">LKR {st.monthlyFeeLkr.toLocaleString()}</td>
                            <td className="py-2.5 px-3 font-mono font-extrabold text-amber-800">
                              LKR {st.outstandingBalanceLkr.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3">
                              {stDocs.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {stDocs.map((doc) => (
                                    <button
                                      key={doc.id}
                                      type="button"
                                      onClick={() => {
                                        setDocViewerFullScreen(true);
                                        setViewingDocObject({
                                          doc,
                                          studentName: st.fullName,
                                          studentRef: st.studentId
                                        });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-[#F7F5EF] hover:bg-[#123C32] hover:text-[#F7F5EF] text-[#123C32] border border-[#123C32]/25 text-[10px] font-extrabold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3 text-[#B8A16A]" />
                                      <span>{doc.category}</span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setEditingStudent({ ...st })}
                                  className="text-[11px] font-bold text-[#123C32] underline cursor-pointer"
                                >
                                  + Attach Docs
                                </button>
                              )}
                            </td>
                            <td className="py-2.5 px-3 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingStudent({ ...st })}
                                className="px-2.5 py-1.5 rounded-lg bg-[#123C32] text-[#F7F5EF] font-extrabold flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit / Docs</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteStudent(st.studentId)}
                                className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                                title="Remove Student"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Edit Student & Individual Ledger Modal */}
              {editingStudent && (
                <div className="p-6 rounded-2xl bg-[#F7F5EF] dark:bg-black/30 border-2 border-[#B8A16A] space-y-4">
                  <div className="flex justify-between items-center border-b border-black/15 pb-3">
                    <div>
                      <div className="font-mono text-xs text-[#B8A16A] font-extrabold">
                        Editing Student Record: {editingStudent.studentId}
                      </div>
                      <h3 className="text-lg font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                        {editingStudent.fullName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingStudent(null)}
                      className="px-3 py-1 rounded-lg border border-black/20 font-extrabold"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Full Name</label>
                      <input
                        type="text"
                        value={editingStudent.fullName}
                        onChange={(e) =>
                          setEditingStudent({ ...editingStudent, fullName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">NIC / Postal ID</label>
                      <input
                        type="text"
                        value={editingStudent.nicOrPostalId}
                        onChange={(e) =>
                          setEditingStudent({ ...editingStudent, nicOrPostalId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Programme Section</label>
                      <select
                        value={editingStudent.programme}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            programme: e.target.value as ProgrammeCode
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                      >
                        <option value="Hifl">Hifl (Hifz)</option>
                        <option value="Shareeah">Kitab (Shareeah)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Guardian Name</label>
                      <input
                        type="text"
                        value={editingStudent.guardianName}
                        onChange={(e) =>
                          setEditingStudent({ ...editingStudent, guardianName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Telephone / WhatsApp</label>
                      <input
                        type="text"
                        value={editingStudent.telephone}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            telephone: e.target.value,
                            whatsapp: e.target.value
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Status</label>
                      <select
                        value={editingStudent.status}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            status: e.target.value as any
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                      >
                        <option value="Active">Active</option>
                        <option value="Graduated">Graduated</option>
                        <option value="Suspended">On Leave / Suspended</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Monthly Fee (LKR)</label>
                      <input
                        type="number"
                        value={editingStudent.monthlyFeeLkr}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            monthlyFeeLkr: Number(e.target.value) || 0
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Outstanding Arrears (LKR)</label>
                      <input
                        type="number"
                        value={editingStudent.outstandingBalanceLkr}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            outstandingBalanceLkr: Number(e.target.value) || 0
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Advance Credit (LKR)</label>
                      <input
                        type="number"
                        value={editingStudent.advanceCreditLkr}
                        onChange={(e) =>
                          setEditingStudent({
                            ...editingStudent,
                            advanceCreditLkr: Number(e.target.value) || 0
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                      />
                    </div>
                  </div>

                  {/* Student Uploaded Documents & Staff Attachment Section */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#152E26] border border-[#123C32]/20 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#B8A16A]" />
                        <span>
                          Student Documents (NIC / Postal ID, Educational Certificates & Files)
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-black/60 dark:text-white/60">
                        Accessible for Full-Screen Viewing & Download
                      </span>
                    </div>

                    {(() => {
                      const docs = getStudentDocuments(editingStudent);
                      return docs.length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#F7F5EF] text-black/60 font-bold">
                          No documents attached to this student yet. Use the upload boxes below to attach NIC, Educational Certificate, or Other Document.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {docs.map((doc) => (
                            <div
                              key={doc.id}
                              className="p-3 rounded-xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/50 flex flex-col justify-between gap-2.5"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="px-2 py-0.5 rounded bg-[#123C32] text-[#B8A16A] text-[10px] font-extrabold">
                                    {doc.category}
                                  </span>
                                  <span className="font-mono text-[10px] text-black/60">
                                    {(doc.sizeBytes / 1024).toFixed(1)} KB
                                  </span>
                                </div>
                                <div className="font-mono font-extrabold text-xs text-[#123C32] dark:text-[#F7F5EF] truncate">
                                  {doc.originalName}
                                </div>
                                {doc.fileDataUrl && doc.fileDataUrl.startsWith('data:image/') && (
                                  <img
                                    src={doc.fileDataUrl}
                                    alt={doc.originalName}
                                    onClick={() => {
                                      setDocViewerFullScreen(true);
                                      setViewingDocObject({
                                        doc,
                                        studentName: editingStudent.fullName,
                                        studentRef: editingStudent.studentId
                                      });
                                    }}
                                    className="w-full h-24 object-cover rounded-lg border border-black/15 cursor-pointer"
                                  />
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDocViewerFullScreen(true);
                                    setViewingDocObject({
                                      doc,
                                      studentName: editingStudent.fullName,
                                      studentRef: editingStudent.studentId
                                    });
                                  }}
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#123C32] text-[#F7F5EF] text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[#B8A16A]" />
                                  <span>View Full Screen</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadStudentDoc(doc, editingStudent.fullName)}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#123C32]/30 text-[#123C32] dark:text-[#F7F5EF] text-[11px] font-extrabold cursor-pointer"
                                  title="Download"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-black/10">
                      {(
                        [
                          'nic_postal_id',
                          'educational_certificate',
                          'other_document'
                        ] as UploadedDocumentMeta['category'][]
                      ).map((cat) => (
                        <div key={cat} className="p-2.5 rounded-xl bg-[#F7F5EF] border border-black/15">
                          <label className="block text-[11px] font-extrabold text-[#123C32] mb-1">
                            Upload / Replace {formatDocCategory(cat)}
                          </label>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*"
                            onChange={(e) => handleStaffAttachDocToStudent(e, cat, editingStudent)}
                            className="text-[11px] font-bold w-full"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSaveStudent(editingStudent);
                        setEditingStudent(null);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold cursor-pointer"
                    >
                      Save Updated Student Record
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 5: STUDENT FEES, MONTHLY BILLING & ARREARS */}
          {activeModule === 'fees' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-6 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                5. Student Fee Structure, Monthly Billing & Payment Recording
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2 border border-black/10">
                  <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    Default Hifl (Hifz) Monthly Fee (LKR)
                  </label>
                  <input
                    type="number"
                    value={settings.programmeFees.Hifl}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        programmeFees: { ...s.programmeFees, Hifl: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2 border border-black/10">
                  <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    Default Kitab (Shareeah) Monthly Fee (LKR)
                  </label>
                  <input
                    type="number"
                    value={settings.programmeFees.Shareeah}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        programmeFees: { ...s.programmeFees, Shareeah: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2 border border-black/10">
                  <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    Monthly Fee Billing Cycle
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="month"
                      value={billingMonthInput}
                      onChange={(e) => setBillingMonthInput(e.target.value)}
                      className="flex-1 px-2.5 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => onBillMonthlyFeeToAllActive(billingMonthInput)}
                      className="px-3 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold whitespace-nowrap"
                    >
                      Bill Month
                    </button>
                  </div>
                </div>
              </div>

              {/* Record Manual Cash / Bank Transfer Payment (Supports both Enrolled Dropdown & Manual Input) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (feeManualMode) {
                    if (!feeManualName.trim()) {
                      triggerToast('Please enter the Student Full Name for manual payment.');
                      return;
                    }
                    const inv = onRecordStudentFeePayment({
                      studentId: feeManualNic.trim(),
                      amountLkr: Number(feeAmount) || 0,
                      method: feeMethod,
                      manualStudentName: feeManualName.trim(),
                      manualNicOrPostalId: feeManualNic.trim(),
                      manualProgramme: feeManualProg
                    });
                    if (inv) {
                      setSelectedInvoice(inv);
                      setFeeManualName('');
                      setFeeManualNic('');
                    }
                    return;
                  }

                  const targetId = feeStudentId || students[0]?.studentId;
                  if (!targetId) {
                    triggerToast('Please select a student or switch to Manual Student Input.');
                    return;
                  }
                  const inv = onRecordStudentFeePayment({
                    studentId: targetId,
                    amountLkr: Number(feeAmount) || 0,
                    method: feeMethod
                  });
                  if (inv) {
                    setSelectedInvoice(inv);
                  }
                }}
                className="p-5 rounded-2xl border-2 border-[#123C32]/15 bg-[#F7F5EF]/50 space-y-4"
              >
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h3 className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    Record Student Fee Payment (Cash / Bank Transfer) & Issue Official Invoice
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFeeManualMode((prev) => !prev)}
                    className="px-3 py-1.5 rounded-xl bg-[#123C32]/10 text-[#123C32] dark:text-[#B8A16A] font-extrabold text-xs cursor-pointer"
                  >
                    {feeManualMode ? '← Select From Enrolled Students' : '+ Manual Student Input'}
                  </button>
                </div>

                {feeManualMode ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={feeManualName}
                      onChange={(e) => setFeeManualName(e.target.value)}
                      placeholder="Student Full Name *"
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    />
                    <input
                      type="text"
                      required
                      value={feeManualNic}
                      onChange={(e) => setFeeManualNic(e.target.value)}
                      placeholder="Student ID or NIC *"
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                    <select
                      value={feeManualProg}
                      onChange={(e) => {
                        const p = e.target.value as ProgrammeCode;
                        setFeeManualProg(p);
                        setFeeAmount(String(settings.programmeFees[p] || 4500));
                      }}
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-extrabold"
                    >
                      <option value="Hifl">Hifl (Hifz)</option>
                      <option value="Shareeah">Kitab (Shareeah)</option>
                    </select>
                    <input
                      type="number"
                      min={100}
                      value={feeAmount}
                      onChange={(e) => setFeeAmount(e.target.value)}
                      placeholder="Amount (LKR)"
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                    />
                    <select
                      value={feeMethod}
                      onChange={(e) => setFeeMethod(e.target.value as any)}
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    >
                      <option value="Manual Cash Receipt">Manual Cash Receipt</option>
                      <option value="Bank Transfer Verified">Bank Transfer Verified</option>
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={feeStudentId}
                      onChange={(e) => {
                        setFeeStudentId(e.target.value);
                        const st = students.find((s) => s.studentId === e.target.value);
                        if (st) setFeeAmount(String(st.outstandingBalanceLkr || st.monthlyFeeLkr));
                      }}
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    >
                      <option value="">Select Enrolled Student</option>
                      {students.map((s) => (
                        <option key={s.studentId} value={s.studentId}>
                          {s.studentId} — {s.fullName} (Arrears: LKR {s.outstandingBalanceLkr})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min={100}
                      value={feeAmount}
                      onChange={(e) => setFeeAmount(e.target.value)}
                      placeholder="Amount (LKR)"
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                    />

                    <select
                      value={feeMethod}
                      onChange={(e) => setFeeMethod(e.target.value as any)}
                      className="px-3 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                    >
                      <option value="Manual Cash Receipt">Manual Cash Receipt</option>
                      <option value="Bank Transfer Verified">Bank Transfer Verified</option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#123C32] text-[#F7F5EF] font-extrabold"
                >
                  Record Verified Fee Payment & Generate Invoice
                </button>
              </form>

              {/* Student Fee Arrears & Balances Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    Student Fee Balances & Arrears Summary (Total Due: LKR {totalOutstanding.toLocaleString()} • Total Advance: LKR {totalAdvanceCredit.toLocaleString()})
                  </h3>
                </div>
                {students.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left rtl:text-right">
                      <thead className="bg-[#123C32]/10 text-[#123C32] font-extrabold border-b border-black/15">
                        <tr>
                          <th className="py-2 px-3">Student ID</th>
                          <th className="py-2 px-3">Student Name</th>
                          <th className="py-2 px-3">Monthly Fee</th>
                          <th className="py-2 px-3">Arrears Due</th>
                          <th className="py-2 px-3">Advance Credit</th>
                          <th className="py-2 px-3">Paid Through</th>
                          <th className="py-2 px-3">Total Paid</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10 font-bold">
                        {students.map((s) => (
                          <tr key={s.studentId}>
                            <td className="py-2 px-3 font-mono font-extrabold text-[#123C32]">{s.studentId}</td>
                            <td className="py-2 px-3">{s.fullName}</td>
                            <td className="py-2 px-3 font-mono">LKR {s.monthlyFeeLkr.toLocaleString()}</td>
                            <td className="py-2 px-3 font-mono font-extrabold text-amber-800">
                              LKR {s.outstandingBalanceLkr.toLocaleString()}
                            </td>
                            <td className="py-2 px-3 font-mono font-extrabold text-emerald-800">
                              LKR {s.advanceCreditLkr.toLocaleString()}
                            </td>
                            <td className="py-2 px-3 font-mono">{s.paidThroughMonth}</td>
                            <td className="py-2 px-3 font-mono">LKR {s.totalPaidLkr.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 6: COMPLETE COLLEGE FINANCE, INCOME & EXPENSE LEDGER */}
          {activeModule === 'payments' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-6 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    6. College Finance, Income & Expense Ledger
                  </h2>
                  <p className="font-bold text-[#171917]/75 dark:text-white/75">
                    Complete financial tracking for Student Fees, General Donations, and College Operating Expenses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'sirajiyya-finance-ledger.csv',
                      ['Entry Code', 'Date', 'Type', 'Category', 'Title', 'Party', 'Reference', 'Method', 'Amount LKR'],
                      financeEntries.map((fe) => [
                        fe.entryCode,
                        fe.date,
                        fe.entryType.toUpperCase(),
                        fe.category,
                        fe.title,
                        fe.partyName,
                        fe.referenceNumber,
                        fe.method,
                        fe.amountLkr
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-xl border-2 border-[#123C32]/25 font-extrabold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Full Finance CSV</span>
                </button>
              </div>

              {/* Financial Summary KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200">
                  <div className="flex items-center gap-1.5 text-emerald-900 dark:text-emerald-300 font-extrabold">
                    <TrendingUp className="w-4 h-4" />
                    <span>Total Gross Income</span>
                  </div>
                  <div className="text-xl font-mono font-extrabold text-emerald-900 dark:text-emerald-300 mt-1">
                    LKR {totalGrossIncome.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-800/80 mt-0.5">
                    Fees: {totalFeesCollected.toLocaleString()} | Donations: {totalSanthaCollected.toLocaleString()} | Other: {totalOtherIncome.toLocaleString()}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200">
                  <div className="flex items-center gap-1.5 text-red-900 dark:text-red-300 font-extrabold">
                    <TrendingDown className="w-4 h-4" />
                    <span>Total College Expenses</span>
                  </div>
                  <div className="text-xl font-mono font-extrabold text-red-900 dark:text-red-300 mt-1">
                    LKR {totalExpenses.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-bold text-red-800/80 mt-0.5">
                    Hostel, Utilities, Maintenance & Honorariums
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border-2 border-[#B8A16A]">
                  <div className="flex items-center gap-1.5 text-[#123C32] dark:text-[#B8A16A] font-extrabold">
                    <Wallet className="w-4 h-4" />
                    <span>Net Treasury Balance</span>
                  </div>
                  <div className="text-xl font-mono font-extrabold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    LKR {netTreasuryBalance.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-bold text-[#171917]/75 mt-0.5">
                    Student Arrears Receivable: LKR {totalOutstanding.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Record Income or Expense Voucher Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(finAmount);
                  if (!finTitle.trim() || !amt || amt <= 0) {
                    triggerToast('Please enter a description and valid amount.');
                    return;
                  }
                  const seq = String(financeEntries.length + 101).padStart(4, '0');
                  const newEntry: FinanceLedgerEntry = {
                    id: `fin-${Date.now()}`,
                    entryCode: `FIN-2026-${seq}`,
                    date: finDate,
                    entryType: finType,
                    category: finCategory,
                    title: finTitle.trim(),
                    partyName: finParty.trim() || 'General',
                    referenceNumber: finRef.trim() || `VCH-${seq}`,
                    method: finMethod,
                    amountLkr: amt,
                    recordedBy: activeRole
                  };
                  onAddFinanceEntry(newEntry);
                  setFinTitle('');
                  setFinParty('');
                  setFinRef('');
                  setFinAmount('');
                }}
                className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/15 space-y-3"
              >
                <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                  + Record College Income or Expense Voucher
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Entry Type *</label>
                    <select
                      value={finType}
                      onChange={(e) => {
                        const tp = e.target.value as 'income' | 'expense';
                        setFinType(tp);
                        setFinCategory(
                          tp === 'income' ? 'General Donation / Sadaqah' : 'Food & Hostel Dining'
                        );
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-extrabold"
                    >
                      <option value="expense">Expense (செலவு)</option>
                      <option value="income">Income / Donation (வரவு)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Category *</label>
                    <select
                      value={finCategory}
                      onChange={(e) => setFinCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    >
                      {finType === 'income' ? (
                        <>
                          <option value="General Donation / Sadaqah">General Donation / Sadaqah</option>
                          <option value="Lillah / Waqf Fund">Lillah / Waqf Fund</option>
                          <option value="Student Fee">Student Fee</option>
                          <option value="Other">Other Income</option>
                        </>
                      ) : (
                        <>
                          <option value="Food & Hostel Dining">Food & Hostel Dining</option>
                          <option value="Electricity & Water Utilities">Electricity & Water Utilities</option>
                          <option value="Campus & Mosque Maintenance">Campus & Mosque Maintenance</option>
                          <option value="Kitab & Library Purchases">Kitab & Library Purchases</option>
                          <option value="Teacher & Staff Honorarium">Teacher & Staff Honorarium</option>
                          <option value="Office & Printing">Office & Printing</option>
                          <option value="Other">Other Expense</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Date *</label>
                    <input
                      type="date"
                      value={finDate}
                      onChange={(e) => setFinDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Amount (LKR) *</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={finAmount}
                      onChange={(e) => setFinAmount(e.target.value)}
                      placeholder="Amount in LKR"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-mono font-extrabold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-extrabold mb-1">Description / Particulars *</label>
                    <input
                      type="text"
                      required
                      value={finTitle}
                      onChange={(e) => setFinTitle(e.target.value)}
                      placeholder="e.g. Monthly Hostel Rice & Provisions / Mosque Electricity Bill"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Payer / Vendor Name</label>
                    <input
                      type="text"
                      value={finParty}
                      onChange={(e) => setFinParty(e.target.value)}
                      placeholder="Donor or Supplier Name"
                      className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                    >
                      + Save Finance Entry
                    </button>
                  </div>
                </div>
              </form>

              {/* Filter & Ledger Table */}
              <div className="space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h3 className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    General Income & Expense Vouchers ({filteredFinanceEntries.length})
                  </h3>
                  <div className="flex gap-1.5">
                    {(['ALL', 'income', 'expense'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFinFilter(f)}
                        className={`px-3 py-1.5 rounded-xl font-extrabold uppercase ${
                          finFilter === f
                            ? 'bg-[#123C32] text-[#F7F5EF]'
                            : 'bg-[#F7F5EF] text-[#123C32]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredFinanceEntries.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left rtl:text-right">
                      <thead className="bg-[#123C32]/10 text-[#123C32] font-extrabold border-b border-black/15">
                        <tr>
                          <th className="py-2 px-3">Code & Date</th>
                          <th className="py-2 px-3">Type</th>
                          <th className="py-2 px-3">Category</th>
                          <th className="py-2 px-3">Description & Party</th>
                          <th className="py-2 px-3">Amount (LKR)</th>
                          <th className="py-2 px-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10 font-bold">
                        {filteredFinanceEntries.map((fe) => (
                          <tr key={fe.id}>
                            <td className="py-2 px-3 font-mono">
                              <div className="font-extrabold text-[#123C32]">{fe.entryCode}</div>
                              <div className="text-[11px] text-black/60">{fe.date}</div>
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                                  fe.entryType === 'income'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-red-100 text-red-900'
                                }`}
                              >
                                {fe.entryType}
                              </span>
                            </td>
                            <td className="py-2 px-3">{fe.category}</td>
                            <td className="py-2 px-3">
                              <div className="font-extrabold">{fe.title}</div>
                              <div className="text-[11px] text-black/60">{fe.partyName} ({fe.referenceNumber})</div>
                            </td>
                            <td
                              className={`py-2 px-3 font-mono font-extrabold ${
                                fe.entryType === 'income' ? 'text-emerald-800' : 'text-red-800'
                              }`}
                            >
                              {fe.entryType === 'income' ? '+' : '-'} LKR {fe.amountLkr.toLocaleString()}
                            </td>
                            <td className="py-2 px-3">
                              <button
                                type="button"
                                onClick={() => onDeleteFinanceEntry(fe.id)}
                                className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Student Fee & Donation Transactions Table */}
              <div className="space-y-2 pt-4 border-t border-black/15">
                <h3 className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                  Student Fee & Donation Receipts ({transactions.length})
                </h3>
                {transactions.length === 0 ? (
                  <div className="p-6 text-center font-bold text-black/55 bg-[#F7F5EF]/40 rounded-2xl">
                    No fee or donation receipts recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left rtl:text-right">
                      <thead className="bg-[#123C32]/10 text-[#123C32] font-extrabold border-b border-black/15">
                        <tr>
                          <th className="py-2.5 px-3">Txn Ref</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">Payer Name</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3">Method</th>
                          <th className="py-2.5 px-3">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10 font-bold">
                        {transactions.map((tx) => (
                          <tr key={tx.txnId}>
                            <td className="py-2.5 px-3 font-mono font-extrabold text-[#123C32]">{tx.txnId}</td>
                            <td className="py-2.5 px-3">{tx.type}</td>
                            <td className="py-2.5 px-3 font-extrabold">{tx.payerName}</td>
                            <td className="py-2.5 px-3 font-mono font-extrabold text-emerald-800">
                              LKR {tx.amountLkr.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3">{tx.method}</td>
                            <td className="py-2.5 px-3 font-mono text-xs">{tx.invoiceNumber}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 7: INVOICES */}
          {activeModule === 'invoices' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                7. Official Invoices & Receipts ({invoices.length})
              </h2>
              {invoices.length === 0 ? (
                <div className="p-8 text-center font-bold text-black/55 bg-[#F7F5EF]/40 rounded-2xl">
                  No invoices generated yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {invoices.map((inv) => (
                    <div
                      key={inv.invoiceNumber}
                      className="p-4 rounded-2xl border border-black/15 flex flex-wrap justify-between items-center gap-3 font-bold"
                    >
                      <div>
                        <div className="font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                          {inv.invoiceNumber} ({inv.txnId})
                        </div>
                        <div className="font-extrabold">
                          {inv.studentOrContributorName} — LKR {inv.amountLkr.toLocaleString()}
                        </div>
                        <div className="text-black/70">{inv.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                      >
                        Open A4 / Receipt Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE 8: DIGITAL LIBRARY MANAGEMENT (INCLUDING SYLLABUS BOOKS GRADE 1–7) */}
          {activeModule === 'library' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    8. Digital Library & Syllabus Books (Grade 1–7) Management ({books.length} Books)
                  </h2>
                  <p className="text-xs font-bold text-[#171917]/75 dark:text-white/75 mt-0.5">
                    Staff-only upload portal: Add unlimited Syllabus Books for Grade 1 to Grade 7 or general library books with cover page, details, online reading content, and downloadable PDF/file.
                  </p>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!bookTitleEn.trim() || !bookAuthorEn.trim()) {
                    triggerToast('Book Title (English) and Author Name are required.');
                    return;
                  }
                  const summaryText =
                    bookDescriptionEn.trim() ||
                    (bookCat === 'Syllabus Books'
                      ? `Official Grade ${bookSyllabusGrade} syllabus textbook for Sirajiyya Arabic College students.`
                      : 'Added via Digital Library Administration.');

                  const newBook: LibraryBook = {
                    id: `book-${Date.now()}`,
                    title: {
                      en: bookTitleEn.trim(),
                      ta: bookTitleTa.trim() || bookTitleEn.trim(),
                      ar: bookTitleAr.trim() || bookTitleEn.trim()
                    },
                    author: {
                      en: bookAuthorEn.trim(),
                      ta: bookAuthorEn.trim(),
                      ar: bookAuthorEn.trim()
                    },
                    category: bookCat,
                    syllabusGrade: bookCat === 'Syllabus Books' ? bookSyllabusGrade : undefined,
                    description: {
                      en: summaryText,
                      ta: summaryText,
                      ar: summaryText
                    },
                    onlineContent:
                      bookOnlineContent.trim() ||
                      summaryText,
                    pdfDataUrl: bookPdfDataUrl || undefined,
                    languageLabel: 'அரபு / தமிழ் / ஆங்கிலம்',
                    pages: Number(bookPages) || 120,
                    downloadAllowed: true,
                    fileUrl: '/api/library/download/custom',
                    coverImageUrl: bookCoverUrl || undefined,
                    addedAt: new Date().toISOString().slice(0, 10)
                  };
                  setBooks((prev) => [newBook, ...prev]);
                  fetch(`/api/admin/books?_t=${Date.now()}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    cache: 'no-store',
                    body: JSON.stringify({ action: 'add', book: newBook })
                  }).catch(() => {});
                  logAdminAction(
                    'Added Library Book',
                    `${newBook.title.en} (${newBook.category}${newBook.syllabusGrade ? ` - Grade ${newBook.syllabusGrade}` : ''})`
                  );
                  setBookTitleEn('');
                  setBookTitleTa('');
                  setBookTitleAr('');
                  setBookAuthorEn('');
                  setBookDescriptionEn('');
                  setBookOnlineContent('');
                  setBookCoverUrl('');
                  setBookPdfDataUrl('');
                  setBookPdfFileName('');
                  triggerToast(
                    newBook.category === 'Syllabus Books'
                      ? `Added "${newBook.title.en}" to Syllabus Books — Grade ${newBook.syllabusGrade} (Saved to Server) ✓`
                      : `Added "${newBook.title.en}" to Digital Library (Saved to Server) ✓`
                  );
                }}
                className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-2 border-[#B8A16A]/45"
              >
                <div className="sm:col-span-2 font-extrabold text-sm text-[#123C32] dark:text-[#B8A16A] flex items-center justify-between">
                  <span>+ Upload New Syllabus Book (Grade 1–7) or Library Kitab (Staff Only)</span>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Book Category *</label>
                  <select
                    value={bookCat}
                    onChange={(e) => setBookCat(e.target.value as LibraryBook['category'])}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-extrabold text-[#123C32]"
                  >
                    <option value="Syllabus Books">Syllabus Books (Grade 1 – Grade 7)</option>
                    <option value="Quranic Sciences">Quranic Sciences</option>
                    <option value="Hadith & Sunnah">Hadith & Sunnah</option>
                    <option value="Fiqh & Usul">Fiqh & Usul</option>
                    <option value="Arabic Language">Arabic Language</option>
                    <option value="Islamic Heritage">Islamic Heritage</option>
                  </select>
                </div>

                {bookCat === 'Syllabus Books' ? (
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">
                      Select Syllabus Grade (Grade 1 – Grade 7) *
                    </label>
                    <select
                      value={bookSyllabusGrade}
                      onChange={(e) =>
                        setBookSyllabusGrade(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#B8A16A] bg-white font-extrabold text-[#123C32]"
                    >
                      <option value={1}>Grade 1</option>
                      <option value={2}>Grade 2</option>
                      <option value={3}>Grade 3</option>
                      <option value={4}>Grade 4</option>
                      <option value={5}>Grade 5</option>
                      <option value={6}>Grade 6</option>
                      <option value={7}>Grade 7</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Total Pages</label>
                    <input
                      type="number"
                      min={1}
                      value={bookPages}
                      onChange={(e) => setBookPages(e.target.value)}
                      placeholder="120"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Book Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={bookTitleEn}
                    onChange={(e) => setBookTitleEn(e.target.value)}
                    placeholder="e.g. Matn al-Ajurrumiyyah / Tajweed Primer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Book Title (Tamil / தமிழ்)</label>
                  <input
                    type="text"
                    value={bookTitleTa}
                    onChange={(e) => setBookTitleTa(e.target.value)}
                    placeholder="நூலின் பெயர் (தமிழ்)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Book Title (Arabic / العربية)</label>
                  <input
                    type="text"
                    value={bookTitleAr}
                    onChange={(e) => setBookTitleAr(e.target.value)}
                    placeholder="اسم الكتاب بالعربية"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Author / Scholar Name *</label>
                  <input
                    type="text"
                    required
                    value={bookAuthorEn}
                    onChange={(e) => setBookAuthorEn(e.target.value)}
                    placeholder="Author Name *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-extrabold mb-1">
                    Book Details & Curriculum Description *
                  </label>
                  <textarea
                    rows={2}
                    value={bookDescriptionEn}
                    onChange={(e) => setBookDescriptionEn(e.target.value)}
                    placeholder="Enter book overview, syllabus topics covered, and learning outcomes..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-extrabold mb-1">
                    Online Readable Text / Chapters / Study Notes (Displayed in Online Reader)
                  </label>
                  <textarea
                    rows={4}
                    value={bookOnlineContent}
                    onChange={(e) => setBookOnlineContent(e.target.value)}
                    placeholder="Paste or type the book chapters, Arabic matn, Tamil/English explanation, or study notes here so students can read it directly online..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>

                {/* Book Cover Photo Upload */}
                <div className="p-3 rounded-xl bg-white border border-black/25 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="book-cover-upload"
                      className="block text-[11px] font-extrabold text-[#123C32] mb-1"
                    >
                      1. Upload Book Cover Page (JPG/PNG/WebP)
                    </label>
                    <input
                      id="book-cover-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleBookCoverFileChange(e, (dataUrl) => setBookCoverUrl(dataUrl))
                      }
                      className="text-[11px] font-bold w-full"
                    />
                  </div>
                  {bookCoverUrl && (
                    <div className="flex items-center gap-2 shrink-0">
                      <img
                        src={bookCoverUrl}
                        alt="Cover Preview"
                        className="w-10 h-14 object-cover rounded-lg border border-[#B8A16A]"
                      />
                      <button
                        type="button"
                        onClick={() => setBookCoverUrl('')}
                        className="px-2 py-1 rounded bg-red-100 text-red-800 text-[10px] font-extrabold"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {/* Book PDF / Document File Upload for Online Reading & Download */}
                <div className="p-3 rounded-xl bg-white border border-black/25 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="book-pdf-upload"
                      className="block text-[11px] font-extrabold text-[#123C32] mb-1"
                    >
                      2. Upload Book File (PDF / TXT for Online Read & Download)
                    </label>
                    <input
                      id="book-pdf-upload"
                      type="file"
                      accept=".pdf,.txt,application/pdf,text/plain"
                      onChange={(e) =>
                        handleBookPdfFileChange(e, (dataUrl, name) => {
                          setBookPdfDataUrl(dataUrl);
                          setBookPdfFileName(name);
                        })
                      }
                      className="text-[11px] font-bold w-full"
                    />
                  </div>
                  {bookPdfDataUrl && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900 text-[10px] font-mono font-extrabold truncate max-w-[110px]">
                        {bookPdfFileName || 'PDF Attached'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setBookPdfDataUrl('');
                          setBookPdfFileName('');
                        }}
                        className="px-2 py-1 rounded bg-red-100 text-red-800 text-[10px] font-extrabold"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="sm:col-span-2 py-3 px-4 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold shadow-sm cursor-pointer"
                >
                  {bookCat === 'Syllabus Books'
                    ? `+ Upload Book to Syllabus Grade ${bookSyllabusGrade}`
                    : '+ Add Book to Digital Library'}
                </button>
              </form>

              {/* Quick Filter by Syllabus Grade 1–7 in Admin List */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                  Filter Library List:
                </span>
                <button
                  type="button"
                  onClick={() => setAdminBookFilterGrade('ALL')}
                  className={`px-3 py-1.5 rounded-xl font-extrabold cursor-pointer ${
                    adminBookFilterGrade === 'ALL'
                      ? 'bg-[#123C32] text-[#F7F5EF]'
                      : 'bg-[#F7F5EF] text-[#123C32]'
                  }`}
                >
                  All Books ({books.length})
                </button>
                {([1, 2, 3, 4, 5, 6, 7] as const).map((g) => {
                  const count = books.filter(
                    (b) => b.category === 'Syllabus Books' && b.syllabusGrade === g
                  ).length;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setAdminBookFilterGrade(g);
                        setBookCat('Syllabus Books');
                        setBookSyllabusGrade(g);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-mono font-extrabold cursor-pointer ${
                        adminBookFilterGrade === g
                          ? 'bg-[#B8A16A] text-[#123C32]'
                          : 'bg-[#F7F5EF] text-[#123C32]'
                      }`}
                    >
                      Grade {g} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {books
                  .filter(
                    (b) =>
                      adminBookFilterGrade === 'ALL' ||
                      (b.category === 'Syllabus Books' && b.syllabusGrade === adminBookFilterGrade)
                  )
                  .map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl border border-black/15 flex flex-wrap justify-between items-center gap-3 font-bold"
                    >
                      <div className="flex items-center gap-3">
                        {b.coverImageUrl ? (
                          <img
                            src={b.coverImageUrl}
                            alt={b.title.en}
                            className="w-12 h-16 object-cover rounded-lg border border-[#B8A16A] shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-16 rounded-lg bg-[#123C32] text-[#B8A16A] flex items-center justify-center text-[10px] font-mono text-center p-1 shrink-0">
                            No Cover
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                              {b.title.en} / {b.title.ta}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#123C32]/10 text-[#123C32] dark:text-[#B8A16A] text-[10px] font-extrabold">
                              {b.category}
                              {b.syllabusGrade ? ` • Grade ${b.syllabusGrade}` : ''}
                            </span>
                          </div>
                          <div className="text-black/70 dark:text-white/70">{b.author.en}</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="px-3 py-1.5 rounded-lg bg-[#F7F5EF] text-[#123C32] border border-black/20 font-extrabold cursor-pointer hover:bg-[#123C32]/10">
                          <span>{b.coverImageUrl ? 'Change Cover' : 'Upload Cover'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleBookCoverFileChange(e, (dataUrl) => {
                                setBooks((prev) =>
                                  prev.map((item) =>
                                    item.id === b.id ? { ...item, coverImageUrl: dataUrl } : item
                                  )
                                );
                              })
                            }
                            className="hidden"
                          />
                        </label>
                        <label className="px-3 py-1.5 rounded-lg bg-[#F7F5EF] text-[#123C32] border border-black/20 font-extrabold cursor-pointer hover:bg-[#123C32]/10">
                          <span>{b.pdfDataUrl ? 'Replace PDF' : 'Attach PDF'}</span>
                          <input
                            type="file"
                            accept=".pdf,.txt,application/pdf,text/plain"
                            onChange={(e) =>
                              handleBookPdfFileChange(e, (dataUrl) => {
                                setBooks((prev) =>
                                  prev.map((item) =>
                                    item.id === b.id ? { ...item, pdfDataUrl: dataUrl } : item
                                  )
                                );
                              })
                            }
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setBooks((prev) =>
                              prev.map((item) =>
                                item.id === b.id
                                  ? { ...item, downloadAllowed: !item.downloadAllowed }
                                  : item
                              )
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-black/20 font-extrabold"
                        >
                          Download: {b.downloadAllowed ? 'Allowed' : 'Disabled'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBooks((prev) => prev.filter((item) => item.id !== b.id));
                            fetch(`/api/admin/books?_t=${Date.now()}`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                              cache: 'no-store',
                              body: JSON.stringify({ action: 'delete', bookId: b.id })
                            }).catch(() => {});
                            triggerToast(`Deleted book "${b.title.en}" from server database`);
                          }}
                          className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${b.title.en}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* MODULE 9: MASOORA MODERATION */}
          {activeModule === 'masoora' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                9. Masoora Community Moderation Queue
              </h2>
              <div className="space-y-4">
                {masooraItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-black/15 space-y-3 bg-[#F7F5EF]/50 dark:bg-black/20 font-bold"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span className="font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                        [{item.status.toUpperCase()}] {item.type} • by {item.authorName}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMasooraItems((prev) =>
                              prev.map((m) => (m.id === item.id ? { ...m, status: 'approved' } : m))
                            );
                            logAdminAction('Approved Masoora Post', item.title);
                            triggerToast('Masoora post approved.');
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-extrabold"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMasooraItems((prev) =>
                              prev.map((m) => (m.id === item.id ? { ...m, status: 'hidden' } : m))
                            );
                            triggerToast('Masoora post hidden.');
                          }}
                          className="px-3 py-1 rounded-lg bg-amber-700 text-white font-extrabold"
                        >
                          Hide
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMasooraItems((prev) => prev.filter((m) => m.id !== item.id))
                          }
                          className="px-3 py-1 rounded-lg bg-red-700 text-white font-extrabold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="font-extrabold text-sm">{item.title}</div>
                    <p className="text-black/80 dark:text-white/80">{item.body}</p>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={answerDrafts[item.id] ?? item.answer ?? ''}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Write or update official scholarly/admin answer..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-black/25 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const ans = answerDrafts[item.id];
                          if (!ans) return;
                          setMasooraItems((prev) =>
                            prev.map((m) =>
                              m.id === item.id
                                ? {
                                    ...m,
                                    answer: ans,
                                    answeredBy: `${activeRole} — Sirajiyya Arabic College`,
                                    status: 'approved'
                                  }
                                : m
                            )
                          );
                          triggerToast('Official answer published.');
                        }}
                        className="px-4 py-1.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                      >
                        Publish Answer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 10: NEWS & ANNOUNCEMENTS */}
          {activeModule === 'news' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                10. News & Announcements Management
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newsTitleEn.trim()) return;
                  const item: NewsArticle = {
                    id: `news-${Date.now()}`,
                    title: {
                      en: newsTitleEn.trim(),
                      ta: newsTitleTa.trim() || newsTitleEn.trim(),
                      ar: newsTitleAr.trim() || newsTitleEn.trim()
                    },
                    summary: {
                      en: newsSummaryEn.trim() || newsTitleEn.trim(),
                      ta: newsSummaryEn.trim() || newsTitleTa.trim() || newsTitleEn.trim(),
                      ar: newsSummaryEn.trim() || newsTitleAr.trim() || newsTitleEn.trim()
                    },
                    category: 'Announcement',
                    publishedAt: new Date().toISOString().slice(0, 10),
                    published: true
                  };
                  setNews((prev) => [item, ...prev]);
                  setNewsTitleEn('');
                  setNewsTitleTa('');
                  setNewsTitleAr('');
                  setNewsSummaryEn('');
                  triggerToast('News announcement published.');
                }}
                className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  value={newsTitleEn}
                  onChange={(e) => setNewsTitleEn(e.target.value)}
                  placeholder="Headline (English) *"
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                />
                <input
                  type="text"
                  value={newsTitleTa}
                  onChange={(e) => setNewsTitleTa(e.target.value)}
                  placeholder="Headline (Tamil / தமிழ்)"
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                />
                <input
                  type="text"
                  value={newsTitleAr}
                  onChange={(e) => setNewsTitleAr(e.target.value)}
                  placeholder="Headline (Arabic)"
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                />
                <input
                  type="text"
                  value={newsSummaryEn}
                  onChange={(e) => setNewsSummaryEn(e.target.value)}
                  placeholder="Summary *"
                  className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-extrabold"
                >
                  + Publish Trilingual Announcement
                </button>
              </form>
            </div>
          )}

          {/* MODULE 11: WEBSITE CONTENT (CMS) */}
          {activeModule === 'cms' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                11. Website Content (CMS)
              </h2>

              <div className="space-y-3 font-bold">
                <label className="block font-extrabold">
                  Admission Closed Message (English)
                </label>
                <textarea
                  rows={2}
                  value={settings.intakeClosedMessage.en}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      intakeClosedMessage: { ...s.intakeClosedMessage, en: e.target.value }
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-black/25 bg-[#F7F5EF]/50"
                />

                <label className="block font-extrabold">
                  Admission Closed Message (Tamil / தமிழ்)
                </label>
                <textarea
                  rows={2}
                  value={settings.intakeClosedMessage.ta}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      intakeClosedMessage: { ...s.intakeClosedMessage, ta: e.target.value }
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-black/25 bg-[#F7F5EF]/50"
                />

                <label className="block font-extrabold">
                  Admission Closed Message (Arabic / العربية)
                </label>
                <textarea
                  rows={2}
                  value={settings.intakeClosedMessage.ar}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      intakeClosedMessage: { ...s.intakeClosedMessage, ar: e.target.value }
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-black/25 bg-[#F7F5EF]/50"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-3">
                <label className="flex items-center gap-2 font-extrabold">
                  <input
                    type="checkbox"
                    checked={settings.optionalStatsEnabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, optionalStatsEnabled: e.target.checked }))
                    }
                  />
                  <span>Display Verified Institutional Statistics on Homepage</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={settings.optionalStats.foundedYear}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        optionalStats: { ...s.optionalStats, foundedYear: e.target.value }
                      }))
                    }
                    placeholder="Founded Year"
                    className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                  />
                  <input
                    type="text"
                    value={settings.optionalStats.studentCount}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        optionalStats: { ...s.optionalStats, studentCount: e.target.value }
                      }))
                    }
                    placeholder="Verified Student Count"
                    className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                  />
                  <input
                    type="text"
                    value={settings.optionalStats.staffCount}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        optionalStats: { ...s.optionalStats, staffCount: e.target.value }
                      }))
                    }
                    placeholder="Verified Staff Count"
                    className="px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MODULE 12: LANGUAGES & TRANSLATIONS */}
          {activeModule === 'translations' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                12. Trilingual Dictionary Editor (English, Tamil, Arabic RTL)
              </h2>
              {(['en', 'ta', 'ar'] as LanguageCode[]).map((lng) => (
                <div key={lng} className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2">
                  <div className="font-extrabold uppercase text-[#123C32] dark:text-[#B8A16A]">
                    Language: {lng.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Hero Title</label>
                      <input
                        type="text"
                        value={translationsState[lng].hero.title}
                        onChange={(e) =>
                          setTranslationsState((prev) => ({
                            ...prev,
                            [lng]: {
                              ...prev[lng],
                              hero: { ...prev[lng].hero, title: e.target.value }
                            }
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Tagline</label>
                      <input
                        type="text"
                        value={translationsState[lng].tagline}
                        onChange={(e) =>
                          setTranslationsState((prev) => ({
                            ...prev,
                            [lng]: {
                              ...prev[lng],
                              tagline: e.target.value
                            }
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-black/25 bg-white font-bold"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MODULE 13: STAFF & USERS WITH ROLES (RBAC) */}
          {activeModule === 'staff' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    13. Staff Accounts & Role-Based Access Control (RBAC)
                  </h2>
                  <p className="text-xs font-bold text-[#171917]/70 dark:text-white/70 mt-0.5">
                    Super Admin can create staff login accounts, assign roles, reset passwords, and manage access permissions.
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-[#123C32] text-[#F7F5EF] font-extrabold text-[11px]">
                  Your Role: {activeRole}
                </span>
              </div>

              {activeRole === 'Super Admin' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanName = staffName.trim();
                    const cleanEmail = staffEmail.trim().toLowerCase();
                    const cleanPass = staffPassword.trim();
                    if (!cleanName || !cleanEmail || cleanPass.length < 6) {
                      triggerToast('Please enter Name, Email, and a Password (minimum 6 characters).');
                      return;
                    }
                    if (staffAccounts.some((s) => s.email.toLowerCase() === cleanEmail)) {
                      triggerToast('A staff account with this email already exists.');
                      return;
                    }
                    const acc: StaffAccount = {
                      id: `staff-${Date.now()}`,
                      name: cleanName,
                      email: cleanEmail,
                      role: staffRoleNew,
                      password: cleanPass,
                      twoFactorEnabled: true,
                      active: true,
                      createdAt: new Date().toISOString().slice(0, 10)
                    };
                    setStaffAccounts((prev) => [...prev, acc]);
                    fetch('/api/admin/staff', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                      body: JSON.stringify({
                        action: 'upsert',
                        account: acc,
                        password: cleanPass
                      })
                    }).catch(() => {});
                    logAdminAction('Created Staff Account', `${acc.email} (${acc.role})`);
                    setStaffName('');
                    setStaffEmail('');
                    setStaffPassword('');
                    triggerToast(`Staff account ${acc.email} (${acc.role}) created and saved!`);
                  }}
                  className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-[#123C32]/15 space-y-4"
                >
                  <div className="font-extrabold text-sm text-[#123C32] dark:text-[#B8A16A]">
                    + Create New Staff Account (Super Admin Only)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Staff Full Name *</label>
                      <input
                        type="text"
                        required
                        value={staffName}
                        onChange={(e) => setStaffName(e.target.value)}
                        placeholder="e.g. Ustadh M. Farook"
                        className="w-full px-3 py-2.5 rounded-xl border border-black/25 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Staff Login Email *</label>
                      <input
                        type="email"
                        required
                        value={staffEmail}
                        onChange={(e) => setStaffEmail(e.target.value)}
                        placeholder="staff@sirajiyya-ac.lk"
                        className="w-full px-3 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Login Password *</label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={staffPassword}
                        onChange={(e) => setStaffPassword(e.target.value)}
                        placeholder="Set login password (min 6 chars)"
                        className="w-full px-3 py-2.5 rounded-xl border border-black/25 bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold mb-1">Assigned Role *</label>
                      <select
                        value={staffRoleNew}
                        onChange={(e) => setStaffRoleNew(e.target.value as StaffRole)}
                        className="w-full px-3 py-2.5 rounded-xl border border-black/25 bg-white font-extrabold"
                      >
                        {ALL_ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold shadow-md"
                    >
                      + Create Staff Login Account
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold">
                  Only a Super Admin can create or modify staff accounts.
                </div>
              )}

              <div className="space-y-3">
                <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                  Active & Registered Staff Accounts ({staffAccounts.length})
                </div>
                {staffAccounts.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-2xl border border-black/15 bg-[#F7F5EF]/50 dark:bg-black/15 flex flex-col sm:flex-row justify-between sm:items-center gap-4 font-bold"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                          {st.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#123C32]/10 text-[#123C32] dark:text-[#B8A16A] font-extrabold text-[11px]">
                          {st.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            st.active
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-red-100 text-red-900'
                          }`}
                        >
                          {st.active ? 'Active' : 'Suspended'}
                        </span>
                      </div>
                      <div className="font-mono text-xs text-black/80 dark:text-white/80">
                        Email: {st.email} • Created: {st.createdAt}
                      </div>
                    </div>

                    {activeRole === 'Super Admin' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Change role for ${st.email}`}
                          value={st.role}
                          onChange={(e) => {
                            const updatedRole = e.target.value as StaffRole;
                            const updatedAcc = { ...st, role: updatedRole };
                            setStaffAccounts((prev) =>
                              prev.map((item) => (item.id === st.id ? updatedAcc : item))
                            );
                            fetch('/api/admin/staff', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                              body: JSON.stringify({ action: 'upsert', account: updatedAcc })
                            }).catch(() => {});
                            logAdminAction('Updated Staff Role', `${st.email} -> ${updatedRole}`);
                            triggerToast(`Updated role for ${st.email} to ${updatedRole}`);
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-black/20 bg-white text-xs font-extrabold"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setResettingStaffId(resettingStaffId === st.id ? null : st.id);
                            setResetStaffPasswordInput('');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#B8A16A]/25 hover:bg-[#B8A16A]/40 text-[#123C32] dark:text-[#F7F5EF] font-extrabold text-xs"
                        >
                          Reset Password
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const updatedAcc = { ...st, active: !st.active };
                            setStaffAccounts((prev) =>
                              prev.map((item) => (item.id === st.id ? updatedAcc : item))
                            );
                            fetch('/api/admin/staff', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                              body: JSON.stringify({ action: 'upsert', account: updatedAcc })
                            }).catch(() => {});
                            triggerToast(
                              `${st.email} ${updatedAcc.active ? 'activated' : 'suspended'}.`
                            );
                          }}
                          className="px-3 py-1.5 rounded-xl border border-black/20 bg-white hover:bg-black/5 text-xs font-extrabold"
                        >
                          {st.active ? 'Suspend' : 'Activate'}
                        </button>

                        {st.email.toLowerCase() !== 'muhammathu.russan@gmail.com' && (
                          <button
                            type="button"
                            onClick={() => {
                              setStaffAccounts((prev) => prev.filter((item) => item.id !== st.id));
                              fetch('/api/admin/staff', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                                body: JSON.stringify({ action: 'delete', email: st.email })
                              }).catch(() => {});
                              logAdminAction('Deleted Staff Account', st.email);
                              triggerToast(`Removed staff account ${st.email}.`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold"
                          >
                            Delete
                          </button>
                        )}

                        {resettingStaffId === st.id && (
                          <div className="w-full flex items-center gap-2 mt-2 pt-2 border-t border-black/10">
                            <input
                              type="text"
                              value={resetStaffPasswordInput}
                              onChange={(e) => setResetStaffPasswordInput(e.target.value)}
                              placeholder="Enter new password (min 6 chars)"
                              className="flex-1 px-3 py-1.5 rounded-xl border border-black/25 bg-white font-mono font-bold text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (resetStaffPasswordInput.trim().length < 6) {
                                  triggerToast('Password must be at least 6 characters.');
                                  return;
                                }
                                const updatedAcc = {
                                  ...st,
                                  password: resetStaffPasswordInput.trim()
                                };
                                setStaffAccounts((prev) =>
                                  prev.map((item) => (item.id === st.id ? updatedAcc : item))
                                );
                                fetch('/api/admin/staff', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                                  body: JSON.stringify({
                                    action: 'upsert',
                                    account: updatedAcc,
                                    password: resetStaffPasswordInput.trim()
                                  })
                                }).catch(() => {});
                                setResettingStaffId(null);
                                setResetStaffPasswordInput('');
                                logAdminAction('Reset Staff Password', st.email);
                                triggerToast(`Password updated for ${st.email}!`);
                              }}
                              className="px-4 py-1.5 rounded-xl bg-emerald-700 text-white font-extrabold text-xs"
                            >
                              Save New Password
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 14: WEBSITE SETTINGS, AUDIT LOG & SERVER CONFIGS */}
          {activeModule === 'settings' && (
            <div className="space-y-6 text-xs">
              <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-4">
                <h2 className="text-xl font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  14. Website Settings, Notification Log & Security Audit Log
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-extrabold mb-1">Official Phone</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Official WhatsApp</label>
                    <input
                      type="text"
                      value={settings.whatsapp}
                      onChange={(e) => setSettings((s) => ({ ...s, whatsapp: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Official Email</label>
                    <input
                      type="text"
                      value={settings.email}
                      onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Intake Open Date</label>
                    <input
                      type="date"
                      value={settings.intakeOpenDate}
                      onChange={(e) => setSettings((s) => ({ ...s, intakeOpenDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Intake Close Date</label>
                    <input
                      type="date"
                      value={settings.intakeCloseDate}
                      onChange={(e) => setSettings((s) => ({ ...s, intakeCloseDate: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={settings.bankDetails.bankName}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          bankDetails: { ...s.bankDetails, bankName: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Bank Account Name</label>
                    <input
                      type="text"
                      value={settings.bankDetails.accountName}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          bankDetails: { ...s.bankDetails, accountName: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Account Number / Treasury Contact</label>
                    <input
                      type="text"
                      value={settings.bankDetails.accountNumber}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          bankDetails: { ...s.bankDetails, accountNumber: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-extrabold mb-1">Bank Branch</label>
                    <input
                      type="text"
                      value={settings.bankDetails.branch}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          bankDetails: { ...s.bankDetails, branch: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/25 font-bold"
                    />
                  </div>
                </div>

                {/* Notification Delivery Log */}
                <div className="pt-4 border-t border-black/15 space-y-2">
                  <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    Notification Log
                  </div>
                  {notificationLogs.slice(0, 6).map((nl) => (
                    <div
                      key={nl.id}
                      className="p-3 rounded-xl bg-[#F7F5EF] dark:bg-black/20 font-mono text-[11px] flex flex-wrap justify-between gap-2"
                    >
                      <span>
                        [{nl.timestamp}] <strong>{nl.channel}</strong> → {nl.recipient}: {nl.subject}
                      </span>
                      <span className="text-amber-800 dark:text-amber-400 font-extrabold">
                        {nl.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Security Audit Log */}
                <div className="pt-4 border-t border-black/15 space-y-2">
                  <div className="font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    Security & Admin Action Audit Log
                  </div>
                  {auditLogs.slice(0, 8).map((al) => (
                    <div
                      key={al.id}
                      className="p-2.5 rounded-xl bg-[#F7F5EF]/60 dark:bg-black/20 font-mono text-[11px]"
                    >
                      [{al.timestamp}] {al.actor} ({al.role}) — <strong>{al.action}</strong> → {al.target}
                    </div>
                  ))}
                </div>
              </div>

              {/* Production Server Configurations Explorer */}
              <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border-2 border-[#123C32]/15 space-y-4">
                <div className="flex items-center gap-2">
                  <Server className="w-5 h-5 text-[#B8A16A]" />
                  <h3 className="text-lg font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    Production Server Configs & Scripts (`sirajiyya-ac.lk`)
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SERVER_DEPLOYMENT_ARTIFACTS.map((art, idx) => (
                    <button
                      key={art.path}
                      type="button"
                      onClick={() => setSelectedArtifactIndex(idx)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-extrabold ${
                        selectedArtifactIndex === idx
                          ? 'bg-[#123C32] text-[#F7F5EF]'
                          : 'bg-[#F7F5EF] dark:bg-white/10 text-[#123C32] dark:text-white'
                      }`}
                    >
                      {art.path}
                    </button>
                  ))}
                </div>

                {SERVER_DEPLOYMENT_ARTIFACTS[selectedArtifactIndex] && (
                  <div className="space-y-2">
                    <div className="font-extrabold text-sm text-[#123C32] dark:text-[#B8A16A]">
                      {SERVER_DEPLOYMENT_ARTIFACTS[selectedArtifactIndex].title}
                    </div>
                    <p className="font-bold text-black/75 dark:text-white/75">
                      {SERVER_DEPLOYMENT_ARTIFACTS[selectedArtifactIndex].description}
                    </p>
                    <pre className="p-4 rounded-2xl bg-[#171917] text-[#F7F5EF] font-mono text-[11px] overflow-x-auto max-h-80">
                      {SERVER_DEPLOYMENT_ARTIFACTS[selectedArtifactIndex].content}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedInvoice && (
        <InvoiceCard
          invoice={selectedInvoice}
          language={currentLang}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* Full-Screen Accessible Student Document Viewer Modal */}
      {viewingDocObject && (
        <div
          className={`fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center overflow-hidden ${
            docViewerFullScreen ? 'p-0' : 'p-4 sm:p-6'
          }`}
        >
          <div
            className={`bg-white dark:bg-[#152E26] border-2 border-[#B8A16A] shadow-2xl flex flex-col ${
              docViewerFullScreen
                ? 'w-screen h-screen rounded-none p-4 sm:p-6 space-y-3'
                : 'max-w-4xl w-full max-h-[90vh] rounded-3xl p-6 space-y-4'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/15 pb-3 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#123C32] text-[#B8A16A] font-extrabold text-xs">
                    {viewingDocObject.doc.category}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                    {viewingDocObject.studentRef} — {viewingDocObject.studentName}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
                  {viewingDocObject.doc.originalName} ({(viewingDocObject.doc.sizeBytes / 1024).toFixed(1)} KB)
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDocViewerFullScreen((p) => !p)}
                  className="px-3 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  {docViewerFullScreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#B8A16A]" />
                      <span>Windowed View</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#B8A16A]" />
                      <span>Full Screen</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadStudentDoc(viewingDocObject.doc, viewingDocObject.studentName)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#B8A16A] text-[#123C32] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDocObject(null)}
                  className="p-2 rounded-xl bg-[#F7F5EF] hover:bg-black/10 text-[#123C32] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#F7F5EF] dark:bg-black/30 rounded-2xl border border-black/15 p-4 flex items-center justify-center">
              {viewingDocObject.doc.fileDataUrl ? (
                viewingDocObject.doc.fileDataUrl.startsWith('data:image/') ? (
                  <img
                    src={viewingDocObject.doc.fileDataUrl}
                    alt={viewingDocObject.doc.originalName}
                    className="max-w-full max-h-full object-contain rounded-xl shadow-md"
                  />
                ) : (
                  <iframe
                    title={viewingDocObject.doc.originalName}
                    src={viewingDocObject.doc.fileDataUrl}
                    className="w-full h-full min-h-[70vh] rounded-xl border-0 bg-white"
                  />
                )
              ) : (
                <div className="max-w-lg w-full p-6 rounded-2xl bg-white dark:bg-[#152E26] border-2 border-[#B8A16A] space-y-3 text-xs font-bold">
                  <div className="text-sm font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                    Verified Student Document Record
                  </div>
                  <div className="space-y-1.5 font-mono">
                    <div><strong>Student / Applicant:</strong> {viewingDocObject.studentName} ({viewingDocObject.studentRef})</div>
                    <div><strong>Document Category:</strong> {viewingDocObject.doc.category}</div>
                    <div><strong>Original Filename:</strong> {viewingDocObject.doc.originalName}</div>
                    <div><strong>MIME Type:</strong> {viewingDocObject.doc.mimeType}</div>
                    <div><strong>File Size:</strong> {(viewingDocObject.doc.sizeBytes / 1024).toFixed(1)} KB</div>
                    <div><strong>Private Vault ID:</strong> {viewingDocObject.doc.storedPrivateName}</div>
                  </div>
                  <p className="text-black/70 dark:text-white/70">
                    This document metadata was verified at submission. Any newly uploaded JPG/PNG/PDF documents include full inline visual preview here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
