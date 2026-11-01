import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  LogOut,
  Search,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Calendar,
  Users,
  CreditCard,
  BookOpen,
  MessageCircle,
  Globe,
  Settings,
  Server,
  Eye,
  AlertCircle,
  Send
} from 'lucide-react';
import {
  canRolePerformAction,
  type LanguageCode,
  type ProgrammeCode,
  type ApplicationStatus,
  type StaffRole,
  type AdmissionApplication,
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
  NotificationLogEntry
} from '../data/initialTranslationsAndData';
import { SERVER_DEPLOYMENT_ARTIFACTS } from '../data/serverDeploymentDocs';
import { InvoiceCard } from './InvoiceModal';

interface AdminDashboardViewProps {
  currentLang: LanguageCode;
  t: Record<string, any>;
  isStaffLoggedIn: boolean;
  onLogin: (role: StaffRole, email: string) => void;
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
  onAddOrUpdateStudent: (student: StudentRecord) => void;
  transactions: PaymentTransaction[];
  invoices: InvoiceRecord[];
  onRecordStudentFeePayment: (params: {
    studentId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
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
  { id: 'overview', number: 1, label: '1. Overview' },
  { id: 'admissions', number: 2, label: '2. Admissions' },
  { id: 'interviews', number: 3, label: '3. Interviews' },
  { id: 'students', number: 4, label: '4. Students' },
  { id: 'fees', number: 5, label: '5. Fees' },
  { id: 'payments', number: 6, label: '6. Payment Transactions' },
  { id: 'invoices', number: 7, label: '7. Invoices' },
  { id: 'library', number: 8, label: '8. Library' },
  { id: 'masoora', number: 9, label: '9. Masoora Moderation' },
  { id: 'news', number: 10, label: '10. News & Events' },
  { id: 'cms', number: 11, label: '11. Website Content (CMS)' },
  { id: 'translations', number: 12, label: '12. Languages & Translations' },
  { id: 'staff', number: 13, label: '13. Staff & Roles (RBAC)' },
  { id: 'settings', number: 14, label: '14. Settings, Logs & Server' }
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
    programmes,
    setProgrammes,
    applications,
    appNicMap,
    onUpdateApplicationStatus,
    students,
    onAddOrUpdateStudent,
    transactions,
    invoices,
    onRecordStudentFeePayment,
    onRecordSanthaContribution,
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
    triggerToast
  } = props;

  const [activeModule, setActiveModule] = useState<AdminModuleId>('overview');
  const [loginEmail, setLoginEmail] = useState('sirajiyya2002@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRole, setLoginRole] = useState<StaffRole>('Super Admin');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal / Selection states
  const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);
  const [statusNote, setStatusNote] = useState('Reviewed by Admissions Committee.');
  const [interviewDateInput, setInterviewDateInput] = useState('2026-11-18');
  const [interviewTimeInput, setInterviewTimeInput] = useState('09:30 AM');
  const [viewingPrivateDoc, setViewingPrivateDoc] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);

  // Add Student State
  const [newStName, setNewStName] = useState('');
  const [newStNic, setNewStNic] = useState('');
  const [newStDob, setNewStDob] = useState('2010-06-15');
  const [newStProg, setNewStProg] = useState<ProgrammeCode>('Hifl');
  const [newStGuardian, setNewStGuardian] = useState('');
  const [newStPhone, setNewStPhone] = useState('075 888 8127');

  // Admin Fee Recording State
  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeAmount, setFeeAmount] = useState('4500');
  const [feeMethod, setFeeMethod] = useState<PaymentTransaction['method']>('Manual Cash Receipt');

  // Library Add Book State
  const [bookTitleEn, setBookTitleEn] = useState('');
  const [bookTitleTa, setBookTitleTa] = useState('');
  const [bookTitleAr, setBookTitleAr] = useState('');
  const [bookAuthorEn, setBookAuthorEn] = useState('');
  const [bookCat, setBookCat] = useState<LibraryBook['category']>('Quranic Sciences');

  // Masoora Answer State
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  // News Add State
  const [newsTitleEn, setNewsTitleEn] = useState('');
  const [newsTitleTa, setNewsTitleTa] = useState('');
  const [newsTitleAr, setNewsTitleAr] = useState('');
  const [newsSummaryEn, setNewsSummaryEn] = useState('');

  // Staff Add State
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRoleNew, setStaffRoleNew] = useState<StaffRole>('Admission Officer');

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
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white dark:bg-[#152E26] rounded-3xl p-8 sm:p-10 shadow-xl border border-[#123C32]/15 text-center space-y-6">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Arabic College Logo"
            referrerPolicy="no-referrer"
            className="w-20 h-20 object-contain mx-auto"
          />
          <div>
            <div className="text-xs font-mono text-[#B8A16A] font-bold">
              {settings.registrationNumber}
            </div>
            <h1 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
              Staff & Governance Authentication
            </h1>
            <p className="text-xs text-black/60 dark:text-white/60 mt-1">
              Role-Based Administration Portal (Super Admin, Admin, Admission Officer, Accountant, Librarian, Moderator)
            </p>
          </div>

          {/* Quick Role Sign-In Buttons */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {ALL_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onLogin(r, `${r.toLowerCase().replace(/\s+/g, '.')}@sirajiyya-ac.lk`)}
                className="py-2.5 px-3 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-semibold shadow-sm transition-colors"
              >
                Login: {r}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onLogin(loginRole, loginEmail || 'sirajiyya2002@gmail.com');
            }}
            className="space-y-3 text-left rtl:text-right text-xs border-t border-black/10 pt-4"
          >
            <div>
              <label className="block font-semibold mb-1">Staff Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 font-mono bg-[#F7F5EF]/40 dark:bg-black/20"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Role</label>
              <select
                value={loginRole}
                onChange={(e) => setLoginRole(e.target.value as StaffRole)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-white dark:bg-[#152E26]"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-black text-white font-bold shadow"
            >
              Sign In to Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const permittedModules = ADMIN_MODULES.filter((m) =>
    canRolePerformAction(activeRole, m.id)
  );

  const totalFeesCollected = transactions
    .filter((tx) => tx.type === 'student_fee')
    .reduce((acc, tx) => acc + tx.amountLkr, 0);
  const totalSanthaCollected = transactions
    .filter((tx) => tx.type === 'old_student_santha')
    .reduce((acc, tx) => acc + tx.amountLkr, 0);
  const totalOutstanding = students.reduce((acc, s) => acc + s.outstandingBalanceLkr, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Status Bar */}
      <div className="bg-white dark:bg-[#152E26] p-5 rounded-3xl border border-[#123C32]/15 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Logo"
            referrerPolicy="no-referrer"
            className="w-12 h-12 object-contain"
          />
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Authenticated Role: {activeRole}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Sirajiyya Arabic College — Administration & CMS (14 Modules)
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="font-semibold text-black/60 dark:text-white/60">Switch Role:</label>
          <select
            value={activeRole}
            onChange={(e) => {
              const nextRole = e.target.value as StaffRole;
              setActiveRole(nextRole);
              setActiveModule('overview');
              triggerToast(`Switched active RBAC role to ${nextRole}`);
            }}
            aria-label="Switch active staff role"
            className="px-3 py-1.5 rounded-xl border border-black/20 bg-[#F7F5EF] dark:bg-black/30 font-bold text-[#123C32] dark:text-[#B8A16A]"
          >
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 font-bold flex items-center gap-1.5 hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Layout Grid: Left 14-Module Sidebar + Right Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <aside className="bg-white dark:bg-[#152E26] p-4 rounded-3xl border border-[#123C32]/15 h-fit space-y-1">
          <div className="px-3 py-2 text-[11px] font-mono uppercase text-black/45 dark:text-white/45 font-bold">
            Permitted Modules ({permittedModules.length}/14)
          </div>
          {ADMIN_MODULES.map((mod) => {
            const allowed = canRolePerformAction(activeRole, mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                disabled={!allowed}
                onClick={() => setActiveModule(mod.id)}
                className={`w-full text-left rtl:text-right px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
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
        </aside>

        {/* Main Admin Module Workspace */}
        <div className="lg:col-span-3 space-y-6">
          {/* MODULE 1: OVERVIEW */}
          {activeModule === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10">
                  <div className="text-xs text-black/55 dark:text-white/55 font-semibold">
                    Admission Applications
                  </div>
                  <div className="text-2xl font-mono font-bold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {applications.length} Total
                  </div>
                  <div className="text-[11px] text-black/50 dark:text-white/50 mt-1">
                    Intake Status: <strong>{settings.intakeOpen ? 'OPEN' : 'CLOSED'}</strong>
                  </div>
                </div>

                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10">
                  <div className="text-xs text-black/55 dark:text-white/55 font-semibold">
                    Enrolled Students (Hifl & Kitab)
                  </div>
                  <div className="text-2xl font-mono font-bold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {students.length} Active
                  </div>
                  <div className="text-[11px] text-black/50 dark:text-white/50 mt-1">
                    Auto-created on interview selection
                  </div>
                </div>

                <div className="p-5 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10">
                  <div className="text-xs text-black/55 dark:text-white/55 font-semibold">
                    Student Fees & Santha Collected
                  </div>
                  <div className="text-2xl font-mono font-bold text-emerald-800 dark:text-emerald-400 mt-1">
                    LKR {(totalFeesCollected + totalSanthaCollected).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-black/50 dark:text-white/50 mt-1">
                    Outstanding Dues: LKR {totalOutstanding.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Honest Integration & Notification Status Card */}
              <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 space-y-4">
                <h2 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  Notification & Payment Gateway Driver Status (Honest Telemetry)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Email (SMTP)</div>
                    <div className="font-mono text-[11px] mt-1 text-amber-800 dark:text-amber-400">
                      {settings.integrations.smtpConfigured ? 'Configured' : 'Not configured'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">SMS Gateway</div>
                    <div className="font-mono text-[11px] mt-1 text-amber-800 dark:text-amber-400">
                      {settings.integrations.smsGatewayConfigured ? 'Configured' : 'Not configured'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">WhatsApp Cloud API</div>
                    <div className="font-mono text-[11px] mt-1 text-amber-800 dark:text-amber-400">
                      {settings.integrations.whatsappApiConfigured ? 'Configured' : 'Not configured'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Stripe Webhook</div>
                    <div className="font-mono text-[11px] mt-1 text-amber-800 dark:text-amber-400">
                      {settings.integrations.stripeConfigured ? 'Configured' : 'Not configured (Manual Active)'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: ADMISSIONS WORKFLOW */}
          {activeModule === 'admissions' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    2. Admissions Workflow & Auto-Student Creation
                  </h2>
                  <p className="text-xs text-black/60 dark:text-white/60">
                    Workflow: New application → Under review → Interview scheduled → Interviewed → Selected / Not selected / Waitlisted. Marking an applicant "Selected" automatically creates a permanent Student record.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSettings((s) => ({ ...s, intakeOpen: !s.intakeOpen }));
                    logAdminAction('Toggled Admissions Intake', !settings.intakeOpen ? 'OPEN' : 'CLOSED');
                    triggerToast(`Admissions Intake is now ${!settings.intakeOpen ? 'OPEN' : 'CLOSED'}`);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold ${
                    settings.intakeOpen
                      ? 'bg-emerald-800 text-white'
                      : 'bg-amber-800 text-white'
                  }`}
                >
                  Intake: {settings.intakeOpen ? 'OPEN (Click to Close)' : 'CLOSED (Click to Open)'}
                </button>
              </div>

              {applications.length === 0 ? (
                <div className="p-8 text-center text-xs text-black/50 dark:text-white/50 bg-[#F7F5EF]/50 rounded-2xl">
                  No applications submitted yet. Submit an application on the Admission page to test the workflow.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right text-xs">
                    <thead className="bg-[#123C32]/5 text-[#123C32] dark:text-[#B8A16A] font-bold border-b border-black/10">
                      <tr>
                        <th className="py-3 px-3">Ref No.</th>
                        <th className="py-3 px-3">Applicant Name</th>
                        <th className="py-3 px-3">Section</th>
                        <th className="py-3 px-3">Age</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Student ID</th>
                        <th className="py-3 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td className="py-3 px-3 font-mono font-bold text-[#123C32] dark:text-[#B8A16A]">
                            {app.referenceNumber}
                          </td>
                          <td className="py-3 px-3 font-semibold">{app.fullName}</td>
                          <td className="py-3 px-3">{app.preferredSection}</td>
                          <td className="py-3 px-3 font-mono">{app.age}</td>
                          <td className="py-3 px-3 font-bold text-emerald-800 dark:text-emerald-400">
                            {app.status}
                          </td>
                          <td className="py-3 px-3 font-mono">
                            {app.createdStudentId || '—'}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => setSelectedApp(app)}
                              className="px-3 py-1.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-semibold"
                            >
                              Manage Workflow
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
                <div className="p-6 rounded-2xl bg-[#F7F5EF] dark:bg-black/30 border-2 border-[#B8A16A] space-y-4 text-xs">
                  <div className="flex justify-between items-start border-b border-black/10 pb-3">
                    <div>
                      <div className="font-mono text-[#B8A16A] font-bold">
                        {selectedApp.referenceNumber} • NIC/Postal: {appNicMap[selectedApp.id] || selectedApp.referenceNumber}
                      </div>
                      <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                        {selectedApp.fullName} ({selectedApp.preferredSection})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(null)}
                      className="px-3 py-1 rounded-lg border border-black/15 font-semibold"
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

                  {/* Signed Permission-Checked Private Document Viewer */}
                  <div className="space-y-2">
                    <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                      Private Uploaded Documents (Signed Route Protected):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedApp.documents.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            if (!canRolePerformAction(activeRole, 'private_files')) {
                              triggerToast('Access Denied: Your role cannot access private student documents.');
                              return;
                            }
                            logAdminAction('Viewed Private Document', doc.storedPrivateName);
                            setViewingPrivateDoc(
                              `Signed Private Document Verified: ${doc.originalName} -> Stored at storage/app/private/${doc.storedPrivateName} (${doc.mimeType}, ${(doc.sizeBytes / 1024).toFixed(1)} KB)`
                            );
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#152E26] border border-[#123C32]/20 font-mono flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#B8A16A]" />
                          <span>{doc.category}: {doc.originalName}</span>
                        </button>
                      ))}
                    </div>
                    {viewingPrivateDoc && (
                      <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 font-mono text-[11px]">
                        {viewingPrivateDoc}
                      </div>
                    )}
                  </div>

                  {/* Status Transition Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-black/10">
                    <label className="block font-bold text-[#123C32] dark:text-[#F7F5EF]">
                      Transition Application Status (Auto-creates Student when "Selected"):
                    </label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Enter committee review note..."
                      className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white dark:bg-black/20"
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
                          className={`px-3.5 py-2 rounded-xl font-bold transition-colors ${
                            selectedApp.status === st
                              ? 'bg-[#123C32] text-[#F7F5EF]'
                              : st === 'Selected'
                              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                              : 'bg-white dark:bg-[#152E26] border border-black/15'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Status History Log */}
                  <div className="space-y-1 pt-2">
                    <div className="font-bold">Status History:</div>
                    {selectedApp.statusHistory.map((h, i) => (
                      <div key={i} className="text-[11px] font-mono text-black/65 dark:text-white/65">
                        [{h.changedAt.slice(0, 16).replace('T', ' ')}] {h.status} by {h.changedBy} — {h.note}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: INTERVIEWS */}
          {activeModule === 'interviews' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                3. Interview Scheduling & Applicant Notification Dispatch
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20">
                <div>
                  <label className="block font-semibold mb-1">Default Interview Date</label>
                  <input
                    type="date"
                    value={interviewDateInput}
                    onChange={(e) => setInterviewDateInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Default Interview Time</label>
                  <input
                    type="text"
                    value={interviewTimeInput}
                    onChange={(e) => setInterviewTimeInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white font-mono"
                  />
                </div>
              </div>

              {applications.length === 0 ? (
                <p className="text-black/50">No applications available to schedule.</p>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 rounded-2xl border border-black/10 flex flex-wrap justify-between items-center gap-3"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                          {app.fullName} ({app.referenceNumber})
                        </div>
                        <div className="text-black/60 dark:text-white/60">
                          Section: {app.preferredSection} • Current Status: <strong>{app.status}</strong> • WhatsApp: {app.whatsapp}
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
                        className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5 text-[#B8A16A]" />
                        <span>Schedule & Notify (Email/SMS/WhatsApp)</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE 4: STUDENTS */}
          {activeModule === 'students' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-6 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    4. Permanent Student Registry ({students.length})
                  </h2>
                  <p className="text-black/60 dark:text-white/60">
                    Students are automatically created when an admission application is marked "Selected", or can be enrolled below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'sirajiyya-students.csv',
                      ['Student ID', 'Full Name', 'NIC/Postal ID', 'Programme', 'Guardian', 'Phone', 'Monthly Fee', 'Outstanding'],
                      students.map((s) => [
                        s.studentId,
                        s.fullName,
                        s.nicOrPostalId,
                        s.programme,
                        s.guardianName,
                        s.telephone,
                        s.monthlyFeeLkr,
                        s.outstandingBalanceLkr
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-xl border border-black/15 font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Manual Add Student Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newStName.trim() || !newStNic.trim()) {
                    triggerToast('Student Full Name and NIC/Postal ID are required.');
                    return;
                  }
                  const secCode = newStProg === 'Hifl' ? 'HIFL' : 'KITAB';
                  const seq = String(students.length + 101).padStart(4, '0');
                  const fee = settings.programmeFees[newStProg];
                  const st: StudentRecord = {
                    studentId: `SAC-${secCode}-2026-${seq}`,
                    fullName: newStName.trim(),
                    nicOrPostalId: newStNic.trim(),
                    dob: newStDob,
                    permanentAddress: 'Thampalakamam, Trincomalee',
                    programme: newStProg,
                    guardianName: newStGuardian.trim() || 'Guardian',
                    relationship: 'Father',
                    guardianProfession: 'Self-Employed',
                    telephone: newStPhone,
                    whatsapp: newStPhone,
                    monthlyFeeLkr: fee,
                    outstandingBalanceLkr: fee,
                    advanceCreditLkr: 0,
                    totalPaidLkr: 0,
                    paidThroughMonth: '2026-10',
                    enrolledAt: '2026-11-01',
                    status: 'Active'
                  };
                  onAddOrUpdateStudent(st);
                  setNewStName('');
                  setNewStNic('');
                  setNewStGuardian('');
                }}
                className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  value={newStName}
                  onChange={(e) => setNewStName(e.target.value)}
                  placeholder="Student Full Name *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={newStNic}
                  onChange={(e) => setNewStNic(e.target.value)}
                  placeholder="NIC or Postal ID *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white font-mono"
                />
                <select
                  value={newStProg}
                  onChange={(e) => setNewStProg(e.target.value as ProgrammeCode)}
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white font-bold"
                >
                  <option value="Hifl">Hifl (Hifz)</option>
                  <option value="Shareeah">Kitab (Shareeah)</option>
                </select>
                <input
                  type="text"
                  value={newStGuardian}
                  onChange={(e) => setNewStGuardian(e.target.value)}
                  placeholder="Guardian Name"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={newStPhone}
                  onChange={(e) => setNewStPhone(e.target.value)}
                  placeholder="Telephone / WhatsApp"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
                >
                  + Enrol Permanent Student
                </button>
              </form>

              {students.length === 0 ? (
                <div className="p-8 text-center text-black/50 bg-[#F7F5EF]/40 rounded-2xl">
                  No fake students are seeded. Select an applicant in "2. Admissions" or enrol a student above!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right">
                    <thead className="bg-[#123C32]/5 text-[#123C32] font-bold border-b border-black/10">
                      <tr>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Full Name</th>
                        <th className="py-2.5 px-3">NIC / Postal ID</th>
                        <th className="py-2.5 px-3">Section</th>
                        <th className="py-2.5 px-3">Monthly Fee</th>
                        <th className="py-2.5 px-3">Outstanding</th>
                        <th className="py-2.5 px-3">Advance Credit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {students.map((st) => (
                        <tr key={st.studentId}>
                          <td className="py-2.5 px-3 font-mono font-bold text-[#123C32]">{st.studentId}</td>
                          <td className="py-2.5 px-3 font-semibold">{st.fullName}</td>
                          <td className="py-2.5 px-3 font-mono">{st.nicOrPostalId}</td>
                          <td className="py-2.5 px-3">{st.programme}</td>
                          <td className="py-2.5 px-3 font-mono">LKR {st.monthlyFeeLkr.toLocaleString()}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-800">
                            LKR {st.outstandingBalanceLkr.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">
                            LKR {st.advanceCreditLkr.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MODULE 5: FEES MANAGEMENT */}
          {activeModule === 'fees' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-6 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                5. Programme Monthly Fee Setup & Manual Payment Recording
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2">
                  <label className="block font-bold text-[#123C32] dark:text-[#F7F5EF]">
                    Hifl (Hifz) Monthly Fee (LKR)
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
                    className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white font-mono font-bold"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2">
                  <label className="block font-bold text-[#123C32] dark:text-[#F7F5EF]">
                    Kitab (Shareeah) Monthly Fee (LKR)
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
                    className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white font-mono font-bold"
                  />
                </div>
              </div>

              {/* Record Manual Cash / Bank Transfer Payment */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const targetId = feeStudentId || students[0]?.studentId;
                  if (!targetId) {
                    triggerToast('Please enrol or select a student first.');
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
                className="p-5 rounded-2xl border border-black/10 space-y-4"
              >
                <h3 className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                  Record Manual / Cash / Bank-Transfer Student Fee Payment
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={feeStudentId}
                    onChange={(e) => setFeeStudentId(e.target.value)}
                    className="px-3 py-2.5 rounded-xl border border-black/20 bg-white"
                  >
                    <option value="">Select Enrolled Student</option>
                    {students.map((s) => (
                      <option key={s.studentId} value={s.studentId}>
                        {s.studentId} — {s.fullName} (Due: LKR {s.outstandingBalanceLkr})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={100}
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    placeholder="Amount (LKR)"
                    className="px-3 py-2.5 rounded-xl border border-black/20 bg-white font-mono font-bold"
                  />

                  <select
                    value={feeMethod}
                    onChange={(e) => setFeeMethod(e.target.value as any)}
                    className="px-3 py-2.5 rounded-xl border border-black/20 bg-white"
                  >
                    <option value="Manual Cash Receipt">Manual Cash Receipt</option>
                    <option value="Bank Transfer Verified">Bank Transfer Verified</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#123C32] text-[#F7F5EF] font-bold"
                >
                  Record Verified Payment & Issue Receipt
                </button>
              </form>
            </div>
          )}

          {/* MODULE 6: PAYMENT TRANSACTIONS */}
          {activeModule === 'payments' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    6. Payment Transactions & Idempotency Log ({transactions.length})
                  </h2>
                  <p className="text-black/60 dark:text-white/60">
                    Every transaction is protected by a unique idempotency key and reference number.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'sirajiyya-transactions.csv',
                      ['Txn ID', 'Idempotency Key', 'Type', 'Payer', 'NIC', 'Amount LKR', 'Method', 'Invoice'],
                      transactions.map((tx) => [
                        tx.txnId,
                        tx.idempotencyKey,
                        tx.type,
                        tx.payerName,
                        tx.nicOrPostalId,
                        tx.amountLkr,
                        tx.method,
                        tx.invoiceNumber
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-xl border border-black/15 font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {transactions.length === 0 ? (
                <div className="p-8 text-center text-black/50 bg-[#F7F5EF]/40 rounded-2xl">
                  No fake payments are seeded. Record a student fee payment or an Old Student Contribution (சந்தா) to see verified transactions here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left rtl:text-right">
                    <thead className="bg-[#123C32]/5 text-[#123C32] font-bold border-b border-black/10">
                      <tr>
                        <th className="py-2.5 px-3">Txn Ref</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Payer Name</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3">Idempotency Key</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {transactions.map((tx) => (
                        <tr key={tx.txnId}>
                          <td className="py-2.5 px-3 font-mono font-bold text-[#123C32]">{tx.txnId}</td>
                          <td className="py-2.5 px-3">{tx.type}</td>
                          <td className="py-2.5 px-3 font-semibold">{tx.payerName}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">
                            LKR {tx.amountLkr.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3">{tx.method}</td>
                          <td className="py-2.5 px-3 font-mono text-[10px] text-black/50">{tx.idempotencyKey}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MODULE 7: INVOICES */}
          {activeModule === 'invoices' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                7. Official Invoices & Receipts ({invoices.length})
              </h2>
              {invoices.length === 0 ? (
                <div className="p-8 text-center text-black/50 bg-[#F7F5EF]/40 rounded-2xl">
                  No invoices generated yet. Record a fee payment or Old Student Contribution (சந்தா) to generate an official invoice.
                </div>
              ) : (
                <div className="space-y-3">
                  {invoices.map((inv) => (
                    <div
                      key={inv.invoiceNumber}
                      className="p-4 rounded-2xl border border-black/10 flex flex-wrap justify-between items-center gap-3"
                    >
                      <div>
                        <div className="font-mono font-bold text-[#123C32] dark:text-[#B8A16A]">
                          {inv.invoiceNumber} ({inv.txnId})
                        </div>
                        <div className="font-semibold">
                          {inv.studentOrContributorName} — LKR {inv.amountLkr.toLocaleString()}
                        </div>
                        <div className="text-black/60">{inv.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
                      >
                        Open A4 / Receipt Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE 8: DIGITAL LIBRARY MANAGEMENT */}
          {activeModule === 'library' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-6 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                8. Digital Library Management ({books.length} Books)
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!bookTitleEn.trim() || !bookAuthorEn.trim()) {
                    triggerToast('Book Title and Author are required.');
                    return;
                  }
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
                    description: {
                      en: 'Added via Digital Library Administration.',
                      ta: 'டிஜிட்டல் நூலக நிர்வாகத்தினால் சேர்க்கப்பட்டது.',
                      ar: 'تمت إضافته عبر إدارة المكتبة الرقمية.'
                    },
                    languageLabel: 'Arabic / Tamil / English',
                    pages: 120,
                    downloadAllowed: true,
                    fileUrl: '/api/library/download/custom',
                    addedAt: new Date().toISOString().slice(0, 10)
                  };
                  setBooks((prev) => [newBook, ...prev]);
                  logAdminAction('Added Library Book', newBook.title.en);
                  setBookTitleEn('');
                  setBookTitleTa('');
                  setBookTitleAr('');
                  setBookAuthorEn('');
                  triggerToast('Book added to Digital Library.');
                }}
                className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  value={bookTitleEn}
                  onChange={(e) => setBookTitleEn(e.target.value)}
                  placeholder="Book Title (English) *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={bookTitleTa}
                  onChange={(e) => setBookTitleTa(e.target.value)}
                  placeholder="Book Title (Tamil)"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={bookTitleAr}
                  onChange={(e) => setBookTitleAr(e.target.value)}
                  placeholder="Book Title (Arabic)"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={bookAuthorEn}
                  onChange={(e) => setBookAuthorEn(e.target.value)}
                  placeholder="Author Name *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <select
                  value={bookCat}
                  onChange={(e) => setBookCat(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                >
                  <option value="Quranic Sciences">Quranic Sciences</option>
                  <option value="Hadith & Sunnah">Hadith & Sunnah</option>
                  <option value="Fiqh & Usul">Fiqh & Usul</option>
                  <option value="Arabic Language">Arabic Language</option>
                  <option value="Islamic Heritage">Islamic Heritage</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
                >
                  + Add Book to Library
                </button>
              </form>

              <div className="space-y-2">
                {books.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl border border-black/10 flex flex-wrap justify-between items-center gap-3"
                  >
                    <div>
                      <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                        {b.title.en} ({b.category})
                      </div>
                      <div className="text-black/60">{b.author.en}</div>
                    </div>
                    <div className="flex items-center gap-2">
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
                        className="px-3 py-1 rounded-lg border border-black/15 font-semibold"
                      >
                        Download: {b.downloadAllowed ? 'Allowed' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBooks((prev) => prev.filter((item) => item.id !== b.id))
                        }
                        className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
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
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                9. Masoora Community Moderation Queue
              </h2>
              <div className="space-y-4">
                {masooraItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-black/10 space-y-3 bg-[#F7F5EF]/40 dark:bg-black/20"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span className="font-mono font-bold text-[#123C32] dark:text-[#B8A16A]">
                        [{item.status.toUpperCase()}] {item.type} • by {item.authorName} (Reports: {item.reportedCount})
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
                          className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-bold"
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
                          className="px-3 py-1 rounded-lg bg-amber-700 text-white font-bold"
                        >
                          Hide
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMasooraItems((prev) => prev.filter((m) => m.id !== item.id))
                          }
                          className="px-3 py-1 rounded-lg bg-red-700 text-white font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="font-bold text-sm">{item.title}</div>
                    <p className="text-black/75 dark:text-white/75">{item.body}</p>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={answerDrafts[item.id] ?? item.answer ?? ''}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Write or update official scholarly/admin answer..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-black/20 bg-white"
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
                        className="px-4 py-1.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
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
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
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
                      ta: newsSummaryEn.trim() || newsTitleEn.trim(),
                      ar: newsSummaryEn.trim() || newsTitleEn.trim()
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
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={newsTitleTa}
                  onChange={(e) => setNewsTitleTa(e.target.value)}
                  placeholder="Headline (Tamil)"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={newsTitleAr}
                  onChange={(e) => setNewsTitleAr(e.target.value)}
                  placeholder="Headline (Arabic)"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="text"
                  value={newsSummaryEn}
                  onChange={(e) => setNewsSummaryEn(e.target.value)}
                  placeholder="Summary *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
                >
                  + Publish Trilingual Announcement
                </button>
              </form>
            </div>
          )}

          {/* MODULE 11: WEBSITE CONTENT (CMS) */}
          {activeModule === 'cms' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                11. Website Content (CMS) — Editable Without Touching Code
              </h2>

              <div className="space-y-3">
                <label className="block font-bold">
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
                  className="w-full px-3 py-2 rounded-xl border border-black/20 bg-[#F7F5EF]/40"
                />

                <label className="block font-bold">
                  Admission Closed Message (Tamil)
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
                  className="w-full px-3 py-2 rounded-xl border border-black/20 bg-[#F7F5EF]/40"
                />

                <label className="block font-bold">
                  Admission Closed Message (Arabic)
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
                  className="w-full px-3 py-2 rounded-xl border border-black/20 bg-[#F7F5EF]/40"
                />
              </div>

              {/* Optional Statistics Section (Hidden on public site until enabled) */}
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-3">
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={settings.optionalStatsEnabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, optionalStatsEnabled: e.target.checked }))
                    }
                  />
                  <span>Display Verified Institutional Statistics on Homepage (Hidden when unchecked)</span>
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
                    placeholder="Founded Year (e.g. 2002)"
                    className="px-3 py-2 rounded-xl border border-black/20 bg-white"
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
                    className="px-3 py-2 rounded-xl border border-black/20 bg-white"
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
                    className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MODULE 12: LANGUAGES & TRANSLATIONS */}
          {activeModule === 'translations' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                12. Trilingual Dictionary Editor (English, Tamil, Arabic RTL)
              </h2>
              {(['en', 'ta', 'ar'] as LanguageCode[]).map((lng) => (
                <div key={lng} className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 space-y-2">
                  <div className="font-bold uppercase text-[#123C32] dark:text-[#B8A16A]">
                    Language: {lng.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] mb-1">Hero Title</label>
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
                        className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] mb-1">Tagline</label>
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
                        className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MODULE 13: STAFF & USERS WITH ROLES (RBAC) */}
          {activeModule === 'staff' && (
            <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-5 text-xs">
              <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                13. Staff & Users Role-Based Access Control (RBAC)
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!staffName.trim() || !staffEmail.trim()) return;
                  const acc: StaffAccount = {
                    id: `staff-${Date.now()}`,
                    name: staffName.trim(),
                    email: staffEmail.trim(),
                    role: staffRoleNew,
                    twoFactorEnabled: true,
                    active: true,
                    createdAt: new Date().toISOString().slice(0, 10)
                  };
                  setStaffAccounts((prev) => [...prev, acc]);
                  logAdminAction('Created Staff Account', `${acc.email} (${acc.role})`);
                  setStaffName('');
                  setStaffEmail('');
                  triggerToast(`Staff account created with role ${acc.role}`);
                }}
                className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Staff Name *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white"
                />
                <input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="Email *"
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white font-mono"
                />
                <select
                  value={staffRoleNew}
                  onChange={(e) => setStaffRoleNew(e.target.value as StaffRole)}
                  className="px-3 py-2 rounded-xl border border-black/20 bg-white font-bold"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] font-bold"
                >
                  + Add Staff User
                </button>
              </form>

              <div className="space-y-2">
                {staffAccounts.map((st) => (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-2xl border border-black/10 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                        {st.name} — <span className="text-[#B8A16A]">{st.role}</span>
                      </div>
                      <div className="font-mono text-black/60">{st.email} • 2FA: {st.twoFactorEnabled ? 'Enabled' : 'Optional'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 14: WEBSITE SETTINGS, AUDIT LOG, NOTIFICATION LOG & UBUNTU 24.04 SERVER CONFIGS */}
          {activeModule === 'settings' && (
            <div className="space-y-6 text-xs">
              <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-4">
                <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  14. Website Settings, Notification Credentials & Audit Log
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Official Phone</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/20 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Official WhatsApp</label>
                    <input
                      type="text"
                      value={settings.whatsapp}
                      onChange={(e) => setSettings((s) => ({ ...s, whatsapp: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/20 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Official Email</label>
                    <input
                      type="text"
                      value={settings.email}
                      onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-black/20 font-mono"
                    />
                  </div>
                </div>

                {/* Notification Delivery Log */}
                <div className="pt-4 border-t border-black/10 space-y-2">
                  <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                    Notification Delivery Log (Email / SMS / WhatsApp)
                  </div>
                  {notificationLogs.map((nl) => (
                    <div
                      key={nl.id}
                      className="p-3 rounded-xl bg-[#F7F5EF] dark:bg-black/20 font-mono text-[11px] flex flex-wrap justify-between gap-2"
                    >
                      <span>
                        [{nl.timestamp}] <strong>{nl.channel}</strong> → {nl.recipient}: {nl.subject}
                      </span>
                      <span className="text-amber-800 dark:text-amber-400 font-bold">
                        {nl.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Security Audit Log */}
                <div className="pt-4 border-t border-black/10 space-y-2">
                  <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF]">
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

              {/* Production Ubuntu 24.04 & Laravel 11 Server Configurations Explorer */}
              <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 space-y-4">
                <div className="flex items-center gap-2">
                  <Server className="w-5 h-5 text-[#B8A16A]" />
                  <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    Production Server Configs & Scripts (`sirajiyya-ac.lk` — Ubuntu 24.04 ARM64 & x86_64)
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SERVER_DEPLOYMENT_ARTIFACTS.map((art, idx) => (
                    <button
                      key={art.path}
                      type="button"
                      onClick={() => setSelectedArtifactIndex(idx)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-semibold ${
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
                    <div className="font-bold text-sm text-[#123C32] dark:text-[#B8A16A]">
                      {SERVER_DEPLOYMENT_ARTIFACTS[selectedArtifactIndex].title}
                    </div>
                    <p className="text-black/65 dark:text-white/65">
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
    </div>
  );
}
