/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Lock,
  Menu,
  X,
  MessageCircle,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import {
  transitionApplicationStatus,
  processStudentFeePayment,
  processSanthaContribution,
  type LanguageCode,
  type ProgrammeCode,
  type ApplicationStatus,
  type StaffRole,
  type AdmissionApplication,
  type StudentRecord,
  type PaymentTransaction,
  type InvoiceRecord
} from './logic/collegeRules';
import {
  INITIAL_SETTINGS,
  AUTHENTIC_PROGRAMMES,
  INITIAL_BOOKS,
  INITIAL_MASOORA_ITEMS,
  INITIAL_NEWS,
  UI_TRANSLATIONS,
  type CollegeSettings,
  type ProgrammeInfo,
  type LibraryBook,
  type MasooraItem,
  type NewsArticle,
  type StaffAccount,
  type AuditLogEntry,
  type NotificationLogEntry
} from './data/initialTranslationsAndData';
import { PublicViews } from './components/PublicViews';
import { AdmissionsView, FeeAndSanthaView } from './components/AdmissionsAndFeesViews';
import { AdminDashboardView } from './components/AdminDashboardView';

export default function App() {
  // Navigation & Language State (Persisted)
  const [activeTab, setActiveTab] = useState<string>('home');
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('sirajiyya_lang');
    return saved === 'ta' || saved === 'ar' || saved === 'en' ? saved : 'en';
  });
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [defaultAdmissionSection, setDefaultAdmissionSection] = useState<ProgrammeCode>('Hifl');

  // CMS & Institutional State (Editable from Admin without touching code)
  const [settings, setSettings] = useState<CollegeSettings>(INITIAL_SETTINGS);
  const [programmes, setProgrammes] = useState<ProgrammeInfo[]>(AUTHENTIC_PROGRAMMES);
  const [translationsState, setTranslationsState] = useState(UI_TRANSLATIONS);
  const [books, setBooks] = useState<LibraryBook[]>(INITIAL_BOOKS);
  const [masooraItems, setMasooraItems] = useState<MasooraItem[]>(INITIAL_MASOORA_ITEMS);
  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);

  // Clean Seeder State: Only Super Admin, fee settings & translations seeded initially.
  // No fake students or fake payments!
  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [appNicMap, setAppNicMap] = useState<Record<string, string>>({});
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);

  // Staff & RBAC State (Seeded with only the initial Super Admin from .env)
  const [isStaffLoggedIn, setIsStaffLoggedIn] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<StaffRole>('Super Admin');
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([
    {
      id: 'staff-super-admin-1',
      name: 'Sirajiyya Super Admin',
      email: 'sirajiyya2002@gmail.com',
      role: 'Super Admin',
      twoFactorEnabled: true,
      active: true,
      createdAt: '2026-11-01'
    }
  ]);

  // Security Audit Log & Notification Delivery Log
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'audit-init',
      actor: 'System Seeder',
      role: 'Super Admin',
      action: 'Seeded Initial Super Admin, Fee Settings & Trilingual Dictionary',
      target: 'sirajiyya-ac.lk',
      timestamp: '2026-11-01 07:00',
      ip: '127.0.0.1'
    }
  ]);

  const [notificationLogs, setNotificationLogs] = useState<NotificationLogEntry[]>([
    {
      id: 'notif-init',
      channel: 'Email (SMTP)',
      recipient: 'sirajiyya2002@gmail.com',
      subject: 'Notification Driver Readiness Check',
      status: 'Not configured — logged honestly',
      detail: 'Set MAIL_HOST and credentials in .env or Admin Settings to enable live dispatch.',
      timestamp: '2026-11-01 07:00'
    }
  ]);

  const t = useMemo(
    () => translationsState[currentLang] || translationsState.en,
    [translationsState, currentLang]
  );
  const isRtl = currentLang === 'ar';

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    localStorage.setItem('sirajiyya_lang', currentLang);
  }, [currentLang, isRtl]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const logAdminAction = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor: 'Authenticated Staff',
        role: activeRole,
        action,
        target,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        ip: '127.0.0.1'
      },
      ...prev
    ]);
  };

  const dispatchNotification = (recipient: string, subject: string) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const entries: NotificationLogEntry[] = [
      {
        id: `notif-email-${Date.now()}`,
        channel: 'Email (SMTP)',
        recipient,
        subject,
        status: settings.integrations.smtpConfigured
          ? 'Queued'
          : 'Not configured — logged honestly',
        detail: settings.integrations.smtpConfigured
          ? 'Dispatched to Laravel pgsql queue'
          : 'SMTP credentials not set in .env',
        timestamp: nowStr
      },
      {
        id: `notif-sms-${Date.now() + 1}`,
        channel: 'SMS Gateway',
        recipient,
        subject,
        status: settings.integrations.smsGatewayConfigured
          ? 'Queued'
          : 'Not configured — logged honestly',
        detail: settings.integrations.smsGatewayConfigured
          ? 'Dispatched to SMS driver'
          : 'SMS_GATEWAY_API_KEY not set in .env',
        timestamp: nowStr
      },
      {
        id: `notif-wa-${Date.now() + 2}`,
        channel: 'WhatsApp Cloud API',
        recipient,
        subject,
        status: settings.integrations.whatsappApiConfigured
          ? 'Queued'
          : 'Not configured — logged honestly',
        detail: settings.integrations.whatsappApiConfigured
          ? 'Dispatched to WhatsApp Cloud API'
          : 'WHATSAPP_CLOUD_API_TOKEN not set in .env',
        timestamp: nowStr
      }
    ];
    setNotificationLogs((prev) => [...entries, ...prev]);
    triggerToast(
      settings.integrations.smtpConfigured
        ? `Notifications queued for ${recipient}.`
        : `Notification logged honestly ("Not configured" until credentials are added in Settings).`
    );
  };

  // Admission Submission Handler
  const handleNewApplication = (app: AdmissionApplication, nicNumber: string) => {
    setApplications((prev) => [app, ...prev]);
    setAppNicMap((prev) => ({ ...prev, [app.id]: nicNumber }));
    dispatchNotification(
      `${app.fullName} (${app.whatsapp})`,
      `Admission Application Received (${app.referenceNumber})`
    );
    triggerToast(`Application ${app.referenceNumber} submitted successfully!`);
  };

  // Admission Status Transition & Automatic Student Creation Handler
  const handleUpdateApplicationStatus = (
    appId: string,
    newStatus: ApplicationStatus,
    note: string,
    interviewDate?: string,
    interviewTime?: string
  ) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return;

    const nicFromDossier = appNicMap[appId] || targetApp.referenceNumber;
    const result = transitionApplicationStatus({
      application: {
        ...targetApp,
        interviewDate: interviewDate || targetApp.interviewDate,
        interviewTime: interviewTime || targetApp.interviewTime
      },
      newStatus,
      actorName: activeRole,
      note,
      nicOrPostalIdFromDossier: nicFromDossier,
      existingStudents: students,
      programmeFees: settings.programmeFees
    });

    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? result.updatedApplication : a))
    );
    setStudents(result.updatedStudents);

    logAdminAction(
      `Updated Application ${targetApp.referenceNumber} to ${newStatus}`,
      result.createdNewStudent
        ? `Auto-created Student ${result.studentRecord?.studentId}`
        : targetApp.fullName
    );

    if (newStatus === 'Selected') {
      dispatchNotification(
        `${targetApp.fullName} (${targetApp.whatsapp})`,
        `Selected for Admission — Student ID: ${result.studentRecord?.studentId}`
      );
      if (result.createdNewStudent) {
        triggerToast(
          `Applicant Selected! Permanent Student Record ${result.studentRecord?.studentId} automatically created.`
        );
      } else {
        triggerToast(
          `Applicant Selected! Linked to existing Student Record ${result.studentRecord?.studentId} (duplicate prevented).`
        );
      }
    } else {
      triggerToast(`Application status updated to "${newStatus}".`);
    }
  };

  // Student Fee Payment Handler
  const handleRecordStudentFeePayment = (params: {
    studentId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
  }): InvoiceRecord | null => {
    const targetStudent = students.find((s) => s.studentId === params.studentId);
    if (!targetStudent) {
      triggerToast('Student record not found.');
      return null;
    }

    const txnSeq = String(transactions.length + 1001);
    const txnId = `TXN-SAC-2026-${txnSeq}`;
    const idempotencyKey = `idem-${params.studentId}-${Date.now()}`;

    const result = processStudentFeePayment({
      student: targetStudent,
      amountLkr: params.amountLkr,
      idempotencyKey,
      txnId,
      method: params.method,
      recordedBy: isStaffLoggedIn ? activeRole : 'Verified Bank Slip Portal',
      existingTransactions: transactions,
      language: currentLang
    });

    if (!result.success || !result.updatedStudent || !result.transaction || !result.invoice) {
      triggerToast(result.error || 'Payment could not be processed.');
      return null;
    }

    setStudents((prev) =>
      prev.map((s) => (s.studentId === params.studentId ? result.updatedStudent! : s))
    );
    setTransactions((prev) => [result.transaction!, ...prev]);
    setInvoices((prev) => [result.invoice!, ...prev]);
    logAdminAction('Recorded Verified Student Fee Payment', `${txnId} (LKR ${params.amountLkr})`);
    triggerToast(`Fee payment verified! Invoice ${result.invoice.invoiceNumber} issued.`);
    return result.invoice;
  };

  // Old Student Contribution (சந்தா) Handler
  const handleRecordSanthaContribution = (params: {
    fullName: string;
    nicOrPostalId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
  }): InvoiceRecord | null => {
    const txnSeq = String(transactions.length + 2001);
    const txnId = `TXN-SAC-2026-${txnSeq}`;
    const idempotencyKey = `santha-${params.nicOrPostalId}-${Date.now()}`;

    const result = processSanthaContribution({
      fullName: params.fullName,
      nicOrPostalId: params.nicOrPostalId,
      amountLkr: params.amountLkr,
      idempotencyKey,
      txnId,
      method: params.method,
      recordedBy: isStaffLoggedIn ? activeRole : 'Old Student Contribution Portal',
      existingTransactions: transactions,
      language: currentLang
    });

    if (!result.success || !result.transaction || !result.invoice) {
      triggerToast(result.error || 'Contribution could not be recorded.');
      return null;
    }

    setTransactions((prev) => [result.transaction!, ...prev]);
    setInvoices((prev) => [result.invoice!, ...prev]);
    logAdminAction(
      'Recorded Old Student Contribution (சந்தா)',
      `${result.invoice.invoiceNumber} — LKR ${params.amountLkr}`
    );
    triggerToast('Jazakallahu Khairan – May Allah reward you with goodness.');
    return result.invoice;
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#F7F5EF] dark:bg-[#0F241D] text-[#171917] dark:text-[#F7F5EF] transition-colors"
    >
      {/* =========================================================================
          TOP INSTITUTIONAL UTILITY BAR (CONTACTS, LANGUAGE SWITCHER, ADMIN LOGIN)
          ========================================================================= */}
      <div className="bg-[#123C32] text-[#F7F5EF] border-b border-[#B8A16A]/25 px-4 sm:px-6 lg:px-8 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#F7F5EF]/85">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>No. 494, Siraj Nagar, Thampalakamam, Trincomalee</span>
            </span>
            <span className="hidden md:flex items-center gap-1.5 font-mono">
              <Phone className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>{settings.phone}</span>
            </span>
            <span className="hidden lg:flex items-center gap-1.5 font-mono">
              <Mail className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>{settings.email}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 ms-auto">
            {/* Language Switcher: English | தமிழ் | العربية */}
            <div
              className="inline-flex items-center bg-black/25 p-0.5 rounded-full border border-white/15"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setCurrentLang('en')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 ${
                  currentLang === 'en'
                    ? 'bg-[#F7F5EF] text-[#123C32] font-bold shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setCurrentLang('ta')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 ${
                  currentLang === 'ta'
                    ? 'bg-[#F7F5EF] text-[#123C32] font-bold shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                தமிழ்
              </button>
              <button
                type="button"
                onClick={() => setCurrentLang('ar')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 ${
                  currentLang === 'ar'
                    ? 'bg-[#F7F5EF] text-[#123C32] font-bold shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                العربية
              </button>
            </div>

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#B8A16A]"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('staff');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                activeTab === 'staff'
                  ? 'bg-[#B8A16A] text-[#123C32]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Lock className="w-3 h-3 text-[#B8A16A]" />
              <span>{t.nav.staffPortal}</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          NOTIFICATION TOAST
          ========================================================================= */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#123C32] text-[#F7F5EF] px-5 py-3 rounded-2xl shadow-2xl border border-[#B8A16A]/50 flex items-center gap-3"
        >
          <Sparkles className="w-4 h-4 text-[#B8A16A] shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          MAIN HEADER & NAVIGATION (FOLLOWING ATTACHED UI PALETTE & LOGO)
          ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#122922]/95 backdrop-blur-xl border-b border-[#123C32]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Logo & Single-Line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left rtl:text-right shrink-0"
          >
            <img
              src="/assets/aistudio/logo_501c7ab4.png"
              alt="Sirajiyya Arabic College Logo"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-contain bg-white p-0.5 border border-[#B8A16A]/40 shadow-sm"
            />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#123C32] dark:text-[#F7F5EF] font-serif whitespace-nowrap">
              {t.collegeName}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-5 text-xs font-semibold"
          >
            {[
              { id: 'home', label: t.nav.home },
              { id: 'about', label: t.nav.about },
              { id: 'programmes', label: t.nav.programmes },
              { id: 'admissions', label: t.nav.admissions },
              { id: 'fees', label: t.nav.fees },
              { id: 'library', label: t.nav.library },
              { id: 'masoora', label: t.nav.masoora },
              { id: 'newsEvents', label: t.nav.newsEvents },
              { id: 'contact', label: t.nav.contact }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === item.id
                    ? 'border-[#123C32] dark:border-[#B8A16A] text-[#123C32] dark:text-[#B8A16A] font-bold'
                    : 'border-transparent text-[#171917]/80 dark:text-[#F7F5EF]/80 hover:text-[#123C32] dark:hover:text-[#B8A16A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('admissions');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              <span>{t.hero.applyBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="xl:hidden p-2 rounded-xl text-[#123C32] dark:text-[#F7F5EF] hover:bg-[#123C32]/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#F7F5EF] dark:bg-[#122922] border-b border-[#123C32]/15 px-6 py-4 space-y-1.5 shadow-xl">
            {[
              { id: 'home', label: t.nav.home },
              { id: 'about', label: t.nav.about },
              { id: 'programmes', label: t.nav.programmes },
              { id: 'admissions', label: t.nav.admissions },
              { id: 'fees', label: t.nav.fees },
              { id: 'library', label: t.nav.library },
              { id: 'masoora', label: t.nav.masoora },
              { id: 'newsEvents', label: t.nav.newsEvents },
              { id: 'contact', label: t.nav.contact },
              { id: 'staff', label: t.nav.staffPortal }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  activeTab === item.id
                    ? 'bg-[#123C32] text-[#F7F5EF]'
                    : 'text-[#171917] dark:text-[#F7F5EF] hover:bg-black/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* =========================================================================
          MAIN VIEWPORT ROUTER
          ========================================================================= */}
      <main className="flex-1">
        {activeTab === 'admissions' ? (
          <AdmissionsView
            currentLang={currentLang}
            t={t}
            settings={settings}
            applications={applications}
            defaultSection={defaultAdmissionSection}
            onSubmitApplication={handleNewApplication}
            triggerToast={triggerToast}
          />
        ) : activeTab === 'fees' ? (
          <FeeAndSanthaView
            currentLang={currentLang}
            t={t}
            settings={settings}
            students={students}
            transactions={transactions}
            onRecordStudentFeePayment={handleRecordStudentFeePayment}
            onRecordSanthaContribution={handleRecordSanthaContribution}
            triggerToast={triggerToast}
          />
        ) : activeTab === 'staff' ? (
          <AdminDashboardView
            currentLang={currentLang}
            t={t}
            isStaffLoggedIn={isStaffLoggedIn}
            onLogin={(role, email) => {
              setActiveRole(role);
              setIsStaffLoggedIn(true);
              logAdminAction('Staff Login', `${email} (${role})`);
              triggerToast(`Authenticated as ${role}`);
            }}
            onLogout={() => {
              logAdminAction('Staff Logout', activeRole);
              setIsStaffLoggedIn(false);
              triggerToast('Signed out of Admin Portal.');
            }}
            activeRole={activeRole}
            setActiveRole={setActiveRole}
            settings={settings}
            setSettings={setSettings}
            programmes={programmes}
            setProgrammes={setProgrammes}
            applications={applications}
            appNicMap={appNicMap}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            students={students}
            onAddOrUpdateStudent={(st) => {
              setStudents((prev) => [st, ...prev]);
              logAdminAction('Enrolled Permanent Student', `${st.studentId} (${st.fullName})`);
              triggerToast(`Student ${st.studentId} enrolled.`);
            }}
            transactions={transactions}
            invoices={invoices}
            onRecordStudentFeePayment={handleRecordStudentFeePayment}
            onRecordSanthaContribution={handleRecordSanthaContribution}
            books={books}
            setBooks={setBooks}
            masooraItems={masooraItems}
            setMasooraItems={setMasooraItems}
            news={news}
            setNews={setNews}
            translationsState={translationsState}
            setTranslationsState={setTranslationsState}
            staffAccounts={staffAccounts}
            setStaffAccounts={setStaffAccounts}
            auditLogs={auditLogs}
            notificationLogs={notificationLogs}
            logAdminAction={logAdminAction}
            dispatchNotification={dispatchNotification}
            triggerToast={triggerToast}
          />
        ) : (
          <PublicViews
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            currentLang={currentLang}
            t={t}
            settings={settings}
            programmes={programmes}
            books={books}
            masooraItems={masooraItems}
            onSubmitMasooraPost={(post) => {
              const newItem: MasooraItem = {
                id: `mas-${Date.now()}`,
                type: post.type,
                title: post.title,
                body: post.body,
                authorName: post.authorName,
                authorRole: 'Community Member',
                status: 'pending',
                reportedCount: 0,
                createdAt: new Date().toISOString().slice(0, 10)
              };
              setMasooraItems((prev) => [newItem, ...prev]);
              triggerToast('Submitted to Masoora Moderation Queue for Admin approval.');
            }}
            onReportMasooraItem={(id) => {
              setMasooraItems((prev) =>
                prev.map((m) => (m.id === id ? { ...m, reportedCount: m.reportedCount + 1 } : m))
              );
              triggerToast('Post reported to Masoora moderators.');
            }}
            news={news}
            onSelectProgrammeForAdmission={(prog) => {
              setDefaultAdmissionSection(prog);
              setActiveTab('admissions');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            triggerToast={triggerToast}
          />
        )}
      </main>

      {/* =========================================================================
          FLOATING WHATSAPP SUPPORT BUTTON (+94 75 888 8127)
          ========================================================================= */}
      <div className="fixed bottom-6 left-6 z-40">
        <a
          href="https://wa.me/94758888127?text=Assalamu%20Alaikum.%20I%20am%20contacting%20Sirajiyya%20Arabic%20College%20(Thampalakamam)."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Direct WhatsApp Support +94 75 888 8127"
          className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 border-2 border-white"
          title="WhatsApp: +94 75 888 8127"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>

      {/* =========================================================================
          OFFICIAL FOOTER WITH COLLEGE LOGO & EDITABLE LINKS
          ========================================================================= */}
      <footer className="bg-[#171917] text-[#F7F5EF] pt-14 pb-10 border-t border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            {/* Column 1: Logo & Identity */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/logo_501c7ab4.png"
                  alt="Sirajiyya Arabic College Emblem"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain"
                />
                <div>
                  <div className="font-serif font-bold text-base text-white">
                    {settings.collegeName[currentLang] || settings.collegeName.en}
                  </div>
                  <div className="text-[11px] font-mono text-[#B8A16A]">
                    {settings.registrationNumber}
                  </div>
                </div>
              </div>
              <p className="text-white/65 leading-relaxed">{t.tagline}</p>
            </div>

            {/* Column 2: Programmes */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">
                {t.nav.programmes}
              </div>
              <div className="text-white/65 space-y-1.5 flex flex-col items-start">
                <button
                  type="button"
                  onClick={() => setActiveTab('programmes')}
                  className="hover:text-white"
                >
                  Hifl (Hifz — அல்-குர்ஆன் மனனப் பிரிவு)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('programmes')}
                  className="hover:text-white"
                >
                  Kitab (Shareeah — இஸ்லாமிய ஷரீஆ பிரிவு)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="hover:text-white"
                >
                  {t.nav.library}
                </button>
              </div>
            </div>

            {/* Column 3: Admissions, Fee & Community */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">
                Admissions & Treasury
              </div>
              <div className="text-white/65 space-y-1.5 flex flex-col items-start">
                <button
                  type="button"
                  onClick={() => setActiveTab('admissions')}
                  className="hover:text-white"
                >
                  {t.nav.admissions}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('fees')}
                  className="hover:text-white"
                >
                  {t.nav.fees} (சந்தா)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('masoora')}
                  className="hover:text-white"
                >
                  {t.nav.masoora}
                </button>
              </div>
            </div>

            {/* Column 4: Official Address & Contacts */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">
                Official Contact Details
              </div>
              <p className="text-white/65 leading-relaxed">
                {settings.address[currentLang] || settings.address.en}
                <br />
                Phone: <span className="font-mono">{settings.phone}</span>
                <br />
                WhatsApp: <span className="font-mono">{settings.whatsapp}</span>
                <br />
                Email: <span className="font-mono">{settings.email}</span>
                <br />
                Hours: {settings.openingHours[currentLang] || settings.openingHours.en}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center text-white/45 text-[11px] gap-2">
            <div>
              © {new Date().getFullYear()} {settings.collegeName.en} ({settings.registrationNumber}). All Rights Reserved.
            </div>
            <div className="flex items-center gap-4">
              <a
                href={settings.socialLinks.whatsappChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setActiveTab('staff')}
                className="hover:text-white"
              >
                {t.nav.staffPortal}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
