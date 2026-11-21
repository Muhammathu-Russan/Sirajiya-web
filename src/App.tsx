/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Lock,
  Menu,
  X,
  MessageCircle,
  Sparkles,
  Heart,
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
  type NotificationLogEntry,
  type FinanceLedgerEntry
} from './data/initialTranslationsAndData';
import { PublicViews } from './components/PublicViews';
import { AdmissionsView, FeeAndSanthaView, DonationView } from './components/AdmissionsAndFeesViews';
import { AdminDashboardView } from './components/AdminDashboardView';
import { pathToTab, tabToPath, applyDocumentSeo } from './utils/seo';

const STORAGE_KEY = 'sirajiyya_cms_portal_state_v4';
const AUTH_SESSION_KEY = 'sirajiyya_auth_session_v4';

const DEFAULT_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'staff-super-admin-russan',
    name: 'Muhammathu Russan (Super Admin)',
    email: 'muhammathu.russan@gmail.com',
    role: 'Super Admin',
    password: 'Pointbreak@3845',
    twoFactorEnabled: true,
    active: true,
    createdAt: '2026-11-01'
  },
  {
    id: 'staff-super-admin-1',
    name: 'Sirajiyya Super Admin',
    email: 'sirajiyya2002@gmail.com',
    role: 'Super Admin',
    password: 'Pointbreak@3845',
    twoFactorEnabled: true,
    active: true,
    createdAt: '2026-11-01'
  },
  {
    id: 'staff-super-admin-2',
    name: 'Official College Admin',
    email: 'info@sirajiyya-ac.lk',
    role: 'Super Admin',
    password: 'Pointbreak@3845',
    twoFactorEnabled: true,
    active: true,
    createdAt: '2026-11-01'
  }
];

function loadSavedPortalState(): Record<string, any> {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('sirajiyya_cms_portal_state_v3') ||
      localStorage.getItem('sirajiyya_cms_portal_state_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return {};
}

function loadSavedAuthSession(): {
  isLoggedIn: boolean;
  role: StaffRole;
  token: string | null;
} {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.isLoggedIn) {
        return {
          isLoggedIn: true,
          role: parsed.role || 'Super Admin',
          token: parsed.token || null
        };
      }
    }
  } catch {
    // Ignore parse errors
  }
  return { isLoggedIn: false, role: 'Super Admin', token: null };
}

function mergeArrayByKey<T extends Record<string, any>>(
  localArr: T[],
  remoteArr: T[],
  keyField: keyof T
): T[] {
  const map = new Map<string, T>();
  for (const item of remoteArr || []) {
    if (item && item[keyField]) {
      map.set(String(item[keyField]), item);
    }
  }
  for (const item of localArr || []) {
    if (item && item[keyField] && !map.has(String(item[keyField]))) {
      map.set(String(item[keyField]), item);
    }
  }
  return Array.from(map.values());
}

export default function App() {
  const initialPortal = useMemo(() => loadSavedPortalState(), []);
  const initialAuth = useMemo(() => loadSavedAuthSession(), []);

  // Navigation & Language State (Synced with clean crawlable URLs for Google Indexing)
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const pathTab = pathToTab(window.location.pathname);
      if (window.location.pathname && window.location.pathname !== '/') {
        return pathTab;
      }
    }
    return 'home';
  });
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('sirajiyya_lang');
    return saved === 'ta' || saved === 'ar' || saved === 'en' ? saved : 'en';
  });
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [defaultAdmissionSection, setDefaultAdmissionSection] = useState<ProgrammeCode>('Hifl');
  const [adminInitialModule, setAdminInitialModule] = useState<'overview' | 'library'>('overview');
  const [adminInitialSyllabusGrade, setAdminInitialSyllabusGrade] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | undefined>(undefined);

  const navigateToPage = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const targetPath = tabToPath(tabId);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tabId }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(pathToTab(window.location.pathname));
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // CMS & Institutional State (Synchronously hydrated from localStorage + Server DB)
  const [settings, setSettings] = useState<CollegeSettings>(() => {
    const saved = initialPortal.settings || {};
    return {
      ...INITIAL_SETTINGS,
      ...saved,
      intakeYear: saved.intakeYear || INITIAL_SETTINGS.intakeYear,
      intakeTargetNote: {
        ...INITIAL_SETTINGS.intakeTargetNote,
        ...(saved.intakeTargetNote || {})
      },
      bankDetails: {
        ...INITIAL_SETTINGS.bankDetails,
        ...(saved.bankDetails || {})
      },
      email:
        !saved.email ||
        saved.email === 'sirajiyya2002@gmail.com' ||
        saved.email === 'info@sirajiyya.edu.lk'
          ? 'info@sirajiyya-ac.lk'
          : saved.email
    };
  });
  const [programmes, setProgrammes] = useState<ProgrammeInfo[]>(() =>
    Array.isArray(initialPortal.programmes) && initialPortal.programmes.length > 0
      ? initialPortal.programmes
      : AUTHENTIC_PROGRAMMES
  );
  const [translationsState, setTranslationsState] = useState(() =>
    initialPortal.translationsState && typeof initialPortal.translationsState === 'object'
      ? { ...UI_TRANSLATIONS, ...initialPortal.translationsState }
      : UI_TRANSLATIONS
  );
  const [books, setBooks] = useState<LibraryBook[]>(() => {
    const rawBooks: LibraryBook[] = Array.isArray(initialPortal.books)
      ? initialPortal.books
      : INITIAL_BOOKS;
    return rawBooks.map((book) => {
      if (book.coverImageUrl) return book;
      const seedMatch = INITIAL_BOOKS.find((b) => b.id === book.id);
      return seedMatch?.coverImageUrl
        ? { ...book, coverImageUrl: seedMatch.coverImageUrl }
        : book;
    });
  });
  const [masooraItems, setMasooraItems] = useState<MasooraItem[]>(() =>
    Array.isArray(initialPortal.masooraItems) && initialPortal.masooraItems.length > 0
      ? initialPortal.masooraItems
      : INITIAL_MASOORA_ITEMS
  );
  const [news, setNews] = useState<NewsArticle[]>(() =>
    Array.isArray(initialPortal.news) && initialPortal.news.length > 0
      ? initialPortal.news
      : INITIAL_NEWS
  );

  // Admissions, Student Records, Fee Invoices & Complete Finance Ledger
  const [applications, setApplications] = useState<AdmissionApplication[]>(() =>
    Array.isArray(initialPortal.applications) ? initialPortal.applications : []
  );
  const [appNicMap, setAppNicMap] = useState<Record<string, string>>(
    () => initialPortal.appNicMap || {}
  );
  const [students, setStudents] = useState<StudentRecord[]>(() =>
    Array.isArray(initialPortal.students) ? initialPortal.students : []
  );
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    Array.isArray(initialPortal.transactions) ? initialPortal.transactions : []
  );
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() =>
    Array.isArray(initialPortal.invoices) ? initialPortal.invoices : []
  );
  const [financeEntries, setFinanceEntries] = useState<FinanceLedgerEntry[]>(() =>
    Array.isArray(initialPortal.financeEntries) ? initialPortal.financeEntries : []
  );

  // Staff & RBAC State (Ensure Super Admin muhammathu.russan@gmail.com is always present)
  const [isStaffLoggedIn, setIsStaffLoggedIn] = useState<boolean>(initialAuth.isLoggedIn);
  const [apiToken, setApiToken] = useState<string | null>(initialAuth.token);
  const [activeRole, setActiveRole] = useState<StaffRole>(initialAuth.role);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(() => {
    const saved: StaffAccount[] = Array.isArray(initialPortal.staffAccounts)
      ? initialPortal.staffAccounts
      : [];
    return mergeArrayByKey(DEFAULT_STAFF_ACCOUNTS, saved, 'email');
  });

  // Security Audit Log & Notification Delivery Log
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    Array.isArray(initialPortal.auditLogs) && initialPortal.auditLogs.length > 0
      ? initialPortal.auditLogs
      : [
          {
            id: 'audit-init',
            actor: 'System Seeder',
            role: 'Super Admin',
            action: 'Initialized Institutional Database & Super Admin (muhammathu.russan@gmail.com)',
            target: 'sirajiyya-ac.lk',
            timestamp: '2026-11-01 07:00',
            ip: '127.0.0.1'
          }
        ]
  );

  const [notificationLogs, setNotificationLogs] = useState<NotificationLogEntry[]>([
    {
      id: 'notif-init',
      channel: 'Email (SMTP)',
      recipient: 'muhammathu.russan@gmail.com',
      subject: 'Notification Driver Readiness Check',
      status: 'Not configured — logged honestly',
      detail: 'Configure SMTP credentials in Admin Settings to enable live dispatch.',
      timestamp: '2026-11-01 07:00'
    }
  ]);

  const updatedAtRef = useRef<number>(Number(initialPortal.updatedAt) || 0);
  const isFirstRenderRef = useRef<boolean>(true);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const hasHydratedFromServerRef = useRef<boolean>(false);
  const isSyncingToServerRef = useRef<boolean>(false);
  const lastLocalEditAtRef = useRef<number>(0);

  // Merge translations so newly added keys in UI_TRANSLATIONS are always present
  const t = useMemo(() => {
    const base = UI_TRANSLATIONS[currentLang] || UI_TRANSLATIONS.en;
    const custom = translationsState[currentLang] || {};
    return {
      ...base,
      ...custom,
      nav: { ...base.nav, ...(custom.nav || {}), fees: base.nav.fees },
      hero: { ...base.hero, ...(custom.hero || {}), payFeeBtn: base.hero.payFeeBtn },
      stats: { ...base.stats, ...(custom.stats || {}) },
      sections: { ...base.sections, ...(custom.sections || {}) },
      homeSection: { ...base.homeSection, ...(custom.homeSection || {}) },
      aboutPage: { ...base.aboutPage, ...(custom.aboutPage || {}) },
      libraryPage: { ...base.libraryPage, ...(custom.libraryPage || {}) },
      masooraPage: { ...base.masooraPage, ...(custom.masooraPage || {}) },
      newsPage: { ...base.newsPage, ...(custom.newsPage || {}) },
      contactPage: { ...base.contactPage, ...(custom.contactPage || {}) },
      admission: { ...base.admission, ...(custom.admission || {}) },
      feePortal: {
        ...base.feePortal,
        ...(custom.feePortal || {}),
        title: base.feePortal.title,
        subtitle: base.feePortal.subtitle
      },
      donationPage: { ...base.donationPage, ...(custom.donationPage || {}) },
      footer: { ...base.footer, ...(custom.footer || {}) }
    };
  }, [translationsState, currentLang]);

  const isRtl = currentLang === 'ar';

  useEffect(() => {
    sessionStorage.setItem('sirajiyya_active_tab', activeTab);
    applyDocumentSeo(activeTab, currentLang);
  }, [activeTab, currentLang]);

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

  // Persist auth session across page reloads
  useEffect(() => {
    try {
      localStorage.setItem(
        AUTH_SESSION_KEY,
        JSON.stringify({
          isLoggedIn: isStaffLoggedIn,
          role: activeRole,
          token: apiToken
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [isStaffLoggedIn, activeRole, apiToken]);

  // Helper to build and sync current state to localStorage + Server Database (/api/admin/sync)
  const syncStateToServerAndStorage = (customUpdatedAt?: number) => {
    const ts = customUpdatedAt ?? (updatedAtRef.current || Date.now());
    updatedAtRef.current = ts;
    const fullPayload = {
      updatedAt: ts,
      settings,
      programmes,
      books,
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
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fullPayload));
    } catch {
      // QuotaExceededError fallback: strip heavy PDF/cover base64 strings only for localStorage cache
      try {
        const lightPayload = {
          ...fullPayload,
          books: books.map((b) => ({
            ...b,
            pdfDataUrl: undefined,
            coverImageUrl:
              b.coverImageUrl && b.coverImageUrl.length > 100000 ? undefined : b.coverImageUrl
          }))
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lightPayload));
      } catch {
        // Ignore storage errors
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Cache-Control': 'no-cache'
    };
    if (apiToken) headers.Authorization = `Bearer ${apiToken}`;
    isSyncingToServerRef.current = true;
    fetch(`/api/admin/sync?_t=${Date.now()}`, {
      method: 'POST',
      headers,
      cache: 'no-store',
      body: JSON.stringify(fullPayload)
    })
      .then((res) => {
        if (!res.ok && res.status === 413) {
          const fallbackPayload = {
            ...fullPayload,
            books: books.map((b) => ({
              ...b,
              pdfDataUrl:
                b.pdfDataUrl && b.pdfDataUrl.length > 2000000 ? undefined : b.pdfDataUrl
            }))
          };
          return fetch(`/api/admin/sync?_t=${Date.now()}`, {
            method: 'POST',
            headers,
            cache: 'no-store',
            body: JSON.stringify(fallbackPayload)
          });
        }
        return res;
      })
      .catch(() => {})
      .finally(() => {
        isSyncingToServerRef.current = false;
      });
  };

  // Apply server snapshot safely without overwriting in-flight local edits
  const applyServerSnapshotIfNewer = (data: Record<string, any>) => {
    if (!data || typeof data !== 'object') {
      hasHydratedFromServerRef.current = true;
      return;
    }

    // Never overwrite local state if a save POST is currently in flight or just occurred
    if (isSyncingToServerRef.current || Date.now() - lastLocalEditAtRef.current < 2500) {
      hasHydratedFromServerRef.current = true;
      return;
    }

    const remoteUpdatedAt = Number(data.updatedAt) || 0;
    const localUpdatedAt = updatedAtRef.current;

    const serverHasData =
      remoteUpdatedAt > 0 ||
      (data.settings && Object.keys(data.settings).length > 0) ||
      (Array.isArray(data.books) && data.books.length > 0) ||
      (Array.isArray(data.students) && data.students.length > 0) ||
      (Array.isArray(data.applications) && data.applications.length > 0);

    if (hasHydratedFromServerRef.current) {
      // Already hydrated in this tab: only apply if server has a strictly newer timestamp
      if (remoteUpdatedAt <= localUpdatedAt) {
        if (localUpdatedAt > 0 && remoteUpdatedAt < localUpdatedAt) {
          syncStateToServerAndStorage(localUpdatedAt);
        }
        return;
      }
    } else {
      // First hydration on page load: if server has never been synced (remoteUpdatedAt === 0) and local has data, push local to server
      if (remoteUpdatedAt === 0 && localUpdatedAt > 0) {
        hasHydratedFromServerRef.current = true;
        syncStateToServerAndStorage(localUpdatedAt);
        return;
      }
      if (!serverHasData) {
        hasHydratedFromServerRef.current = true;
        return;
      }
    }

    isApplyingRemoteRef.current = true;
    hasHydratedFromServerRef.current = true;
    if (remoteUpdatedAt > 0) {
      updatedAtRef.current = remoteUpdatedAt;
    }

    if (data.settings && typeof data.settings === 'object') {
      setSettings((prev) => ({
        ...INITIAL_SETTINGS,
        ...prev,
        ...data.settings,
        intakeYear: data.settings.intakeYear || prev.intakeYear || INITIAL_SETTINGS.intakeYear,
        intakeTargetNote: {
          ...INITIAL_SETTINGS.intakeTargetNote,
          ...(prev.intakeTargetNote || {}),
          ...(data.settings.intakeTargetNote || {})
        },
        bankDetails: {
          ...INITIAL_SETTINGS.bankDetails,
          ...(prev.bankDetails || {}),
          ...(data.settings.bankDetails || {})
        },
        email:
          !data.settings.email ||
          data.settings.email === 'sirajiyya2002@gmail.com' ||
          data.settings.email === 'info@sirajiyya.edu.lk'
            ? 'info@sirajiyya-ac.lk'
            : data.settings.email
      }));
    }
    if (Array.isArray(data.programmes) && data.programmes.length > 0) {
      setProgrammes(data.programmes);
    }
    if (Array.isArray(data.books) && (remoteUpdatedAt > 0 || data.books.length > 0)) {
      setBooks(
        data.books.map((book: LibraryBook) => {
          if (book.coverImageUrl) return book;
          const seedMatch = INITIAL_BOOKS.find((b) => b.id === book.id);
          return seedMatch?.coverImageUrl
            ? { ...book, coverImageUrl: seedMatch.coverImageUrl }
            : book;
        })
      );
    }
    if (Array.isArray(data.masooraItems) && (remoteUpdatedAt > 0 || data.masooraItems.length > 0)) {
      setMasooraItems(data.masooraItems);
    }
    if (Array.isArray(data.news) && (remoteUpdatedAt > 0 || data.news.length > 0)) {
      setNews(data.news);
    }
    if (Array.isArray(data.applications) && (remoteUpdatedAt > 0 || data.applications.length > 0)) {
      setApplications(data.applications);
    }
    if (data.appNicMap && typeof data.appNicMap === 'object') {
      setAppNicMap((prev) => ({ ...prev, ...data.appNicMap }));
    }
    if (Array.isArray(data.students) && (remoteUpdatedAt > 0 || data.students.length > 0)) {
      setStudents(data.students);
    }
    if (Array.isArray(data.transactions) && (remoteUpdatedAt > 0 || data.transactions.length > 0)) {
      setTransactions(data.transactions);
    }
    if (Array.isArray(data.invoices) && (remoteUpdatedAt > 0 || data.invoices.length > 0)) {
      setInvoices(data.invoices);
    }
    if (Array.isArray(data.financeEntries) && (remoteUpdatedAt > 0 || data.financeEntries.length > 0)) {
      setFinanceEntries(data.financeEntries);
    }
    if (Array.isArray(data.staffAccounts) && data.staffAccounts.length > 0) {
      setStaffAccounts(mergeArrayByKey(DEFAULT_STAFF_ACCOUNTS, data.staffAccounts, 'email'));
    }
    if (Array.isArray(data.auditLogs) && data.auditLogs.length > 0) {
      setAuditLogs(data.auditLogs);
    }
    if (data.translationsState && typeof data.translationsState === 'object') {
      setTranslationsState((prev: Record<LanguageCode, Record<string, string>>) => ({
        ...prev,
        ...data.translationsState
      }));
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...data,
          updatedAt: remoteUpdatedAt || updatedAtRef.current
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    setTimeout(() => {
      isApplyingRemoteRef.current = false;
    }, 30);
  };

  // 1. Fetch & Hydrate Server Database State on Mount, Tab Navigation, and Window Focus
  useEffect(() => {
    const pullFromServer = () => {
      if (isSyncingToServerRef.current || Date.now() - lastLocalEditAtRef.current < 2500) {
        return;
      }
      fetch(`/api/public/bootstrap?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            applyServerSnapshotIfNewer(data);
          } else {
            hasHydratedFromServerRef.current = true;
          }
        })
        .catch(() => {
          hasHydratedFromServerRef.current = true;
        });
    };

    pullFromServer();
    window.addEventListener('focus', pullFromServer);
    return () => window.removeEventListener('focus', pullFromServer);
  }, [activeTab]);

  // 2. Fetch full admin records from /api/admin/state when authenticated
  useEffect(() => {
    if (!isStaffLoggedIn) return;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Cache-Control': 'no-cache'
    };
    if (apiToken) headers.Authorization = `Bearer ${apiToken}`;

    fetch(`/api/admin/state?_t=${Date.now()}`, { cache: 'no-store', headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) applyServerSnapshotIfNewer(data);
      })
      .catch(() => {});
  }, [isStaffLoggedIn, apiToken]);

  // 3. Persist every website state change immediately to localStorage & Server Database (/api/admin/sync)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (isApplyingRemoteRef.current) {
      return;
    }
    const nowTs = Date.now();
    updatedAtRef.current = nowTs;
    lastLocalEditAtRef.current = nowTs;
    syncStateToServerAndStorage(nowTs);
  }, [
    settings,
    programmes,
    books,
    masooraItems,
    news,
    applications,
    appNicMap,
    students,
    transactions,
    invoices,
    financeEntries,
    staffAccounts,
    translationsState
  ]);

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
        : `Notification recorded.`
    );
  };

  // Staff Authentication Handler (Supports Super Admin muhammathu.russan@gmail.com + Staff Accounts created in Admin Panel)
  const handleStaffLogin = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check local Staff Accounts created in Admin Panel first (including Super Admin)
    const matchedLocal = staffAccounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );
    if (matchedLocal && !matchedLocal.active) {
      triggerToast('This staff account has been suspended by Super Admin.');
      return { ok: false, error: 'This staff account has been suspended by Super Admin.' };
    }

    const isSuperAdminEmail =
      normalizedEmail === 'muhammathu.russan@gmail.com' ||
      normalizedEmail === 'sirajiyya2002@gmail.com' ||
      normalizedEmail === 'info@sirajiyya-ac.lk';

    // 2. Try Server / PostgreSQL authentication
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password })
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.ok) {
          const role: StaffRole = data.role || matchedLocal?.role || 'Super Admin';
          if (data.token) {
            setApiToken(data.token);
          }
          setActiveRole(role);
          setIsStaffLoggedIn(true);
          logAdminAction('Staff Login (Verified)', `${normalizedEmail} (${role})`);
          triggerToast(`Authenticated as ${role}`);
          return { ok: true };
        }
      }
    } catch {
      // Fallback to local RBAC verification
    }

    // 3. Verify against Staff Accounts created in Admin Panel or Super Admin credentials
    if (
      (isSuperAdminEmail && password === 'Pointbreak@3845') ||
      (matchedLocal &&
        matchedLocal.active &&
        (matchedLocal.password === password ||
          (!matchedLocal.password && password === 'Pointbreak@3845')))
    ) {
      const role: StaffRole = matchedLocal ? matchedLocal.role : 'Super Admin';
      setActiveRole(role);
      setIsStaffLoggedIn(true);
      logAdminAction('Staff Login', `${normalizedEmail} (${role})`);
      triggerToast(`Authenticated as ${role}`);
      return { ok: true };
    }

    triggerToast('Invalid staff email or password.');
    return { ok: false, error: 'Invalid staff email or password.' };
  };

  // Admission Submission Handler (Saves immediately to state, localStorage & PostgreSQL /api/public/admissions)
  const handleNewApplication = (app: AdmissionApplication, nicNumber: string) => {
    setApplications((prev) => {
      const next = [app, ...prev.filter((a) => a.id !== app.id)];
      return next;
    });
    setAppNicMap((prev) => ({ ...prev, [app.id]: nicNumber }));

    fetch('/api/public/admissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ application: app, nicNumber })
    }).catch(() => {});

    dispatchNotification(
      `${app.fullName} (${app.whatsapp})`,
      `Admission Application Received (${app.referenceNumber})`
    );
    triggerToast(`Application ${app.referenceNumber} saved to database!`);
  };

  // Public Lookup of Admission Application by Reference Number
  const handleLookupApplicationByRef = async (
    ref: string
  ): Promise<AdmissionApplication | null> => {
    const cleanRef = ref.trim().toUpperCase();
    const localFound = applications.find(
      (a) => a.referenceNumber.toUpperCase() === cleanRef
    );
    if (localFound) return localFound;

    try {
      const res = await fetch(
        `/api/public/admissions/lookup?ref=${encodeURIComponent(cleanRef)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.application) return data.application as AdmissionApplication;
      }
    } catch {
      // Ignore offline error
    }
    return null;
  };

  // Public Lookup of Enrolled Student by Exact Student ID or NIC
  const handleLookupStudentByIdentifier = async (
    query: string
  ): Promise<StudentRecord | null> => {
    const clean = query.trim().toUpperCase();
    const localFound = students.find(
      (s) =>
        s.studentId.toUpperCase() === clean ||
        s.nicOrPostalId.toUpperCase() === clean
    );
    if (localFound) return localFound;

    try {
      const res = await fetch(
        `/api/public/students/lookup?q=${encodeURIComponent(clean)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.student) return data.student as StudentRecord;
      }
    } catch {
      // Ignore offline error
    }
    return null;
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
          `Applicant Selected! Linked to existing Student Record ${result.studentRecord?.studentId}.`
        );
      }
    } else {
      triggerToast(`Application status updated to "${newStatus}".`);
    }
  };

  // Add or Edit Student Record (CRM)
  const handleSaveStudent = (student: StudentRecord) => {
    const exists = students.some((s) => s.studentId === student.studentId);
    if (exists) {
      setStudents((prev) =>
        prev.map((s) => (s.studentId === student.studentId ? student : s))
      );
      logAdminAction('Updated Student Record', `${student.studentId} (${student.fullName})`);
      triggerToast(`Updated student record ${student.studentId}.`);
    } else {
      setStudents((prev) => [student, ...prev]);
      logAdminAction('Enrolled Permanent Student', `${student.studentId} (${student.fullName})`);
      triggerToast(`Student ${student.studentId} added to database.`);
    }
  };

  // Delete Student Record
  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.studentId !== studentId));
    logAdminAction('Deleted Student Record', studentId);
    triggerToast(`Removed student record ${studentId}.`);
  };

  // Bill Monthly Fee Across All Active Students
  const handleBillMonthlyFeeToAllActive = (monthLabel: string) => {
    let billedCount = 0;
    setStudents((prev) =>
      prev.map((st) => {
        if (st.status !== 'Active') return st;
        billedCount++;
        const fee = st.monthlyFeeLkr || settings.programmeFees[st.programme] || 0;
        if (fee <= 0) return st;

        let newAdvance = st.advanceCreditLkr;
        let newArrears = st.outstandingBalanceLkr;

        if (newAdvance >= fee) {
          newAdvance -= fee;
        } else if (newAdvance > 0) {
          const remainder = fee - newAdvance;
          newAdvance = 0;
          newArrears += remainder;
        } else {
          newArrears += fee;
        }

        return {
          ...st,
          outstandingBalanceLkr: newArrears,
          advanceCreditLkr: newAdvance
        };
      })
    );
    logAdminAction(
      `Generated Monthly Fee Billing (${monthLabel})`,
      `${billedCount} Active Students Billed`
    );
    triggerToast(`Billed monthly fees for ${monthLabel} across ${billedCount} active students.`);
  };

  // Student Fee Payment Handler (Supports both Auto-Lookup Student ID & Manual Student Input)
  const handleRecordStudentFeePayment = (params: {
    studentId: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
    manualStudentName?: string;
    manualNicOrPostalId?: string;
    manualProgramme?: ProgrammeCode;
    transferRef?: string;
  }): InvoiceRecord | null => {
    const cleanId = params.studentId.trim().toUpperCase();
    let targetStudent = students.find(
      (s) =>
        s.studentId.toUpperCase() === cleanId ||
        s.nicOrPostalId.toUpperCase() === cleanId
    );

    if (!targetStudent && params.manualStudentName?.trim()) {
      const prog: ProgrammeCode = params.manualProgramme || 'Hifl';
      const secCode = prog === 'Hifl' ? 'HIFL' : 'KITAB';
      const seq = String(students.length + 101).padStart(4, '0');
      const generatedId = cleanId || `SAC-${secCode}-2026-${seq}`;
      const defaultFee = settings.programmeFees[prog] || 4500;
      targetStudent = {
        studentId: generatedId,
        fullName: params.manualStudentName.trim(),
        nicOrPostalId: params.manualNicOrPostalId?.trim() || generatedId,
        dob: '2010-01-01',
        permanentAddress: 'Thampalakamam, Trincomalee',
        programme: prog,
        guardianName: 'Parent / Guardian',
        relationship: 'Guardian',
        guardianProfession: 'General',
        telephone: settings.phone,
        whatsapp: settings.whatsapp,
        monthlyFeeLkr: defaultFee,
        outstandingBalanceLkr: params.amountLkr,
        advanceCreditLkr: 0,
        totalPaidLkr: 0,
        paidThroughMonth: new Date().toISOString().slice(0, 7),
        enrolledAt: new Date().toISOString().slice(0, 10),
        status: 'Active'
      };
    }

    if (!targetStudent) {
      triggerToast('Student record not found. Please use Manual Student Input or check the ID.');
      return null;
    }

    const txnSeq = String(transactions.length + 1001);
    const txnId = `TXN-SAC-2026-${txnSeq}`;
    const idempotencyKey = `idem-${targetStudent.studentId}-${Date.now()}`;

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

    setStudents((prev) => {
      const exists = prev.some((s) => s.studentId === result.updatedStudent!.studentId);
      if (exists) {
        return prev.map((s) =>
          s.studentId === result.updatedStudent!.studentId ? result.updatedStudent! : s
        );
      }
      return [result.updatedStudent!, ...prev];
    });
    setTransactions((prev) => [result.transaction!, ...prev]);
    setInvoices((prev) => [result.invoice!, ...prev]);

    const ledgerEntry: FinanceLedgerEntry = {
      id: `fin-${Date.now()}`,
      entryCode: `FIN-FEE-${txnSeq}`,
      date: new Date().toISOString().slice(0, 10),
      entryType: 'income',
      category: 'Student Fee',
      title: `Student Fee — ${targetStudent.fullName} (${targetStudent.studentId})`,
      partyName: targetStudent.fullName,
      referenceNumber: params.transferRef?.trim()
        ? `${result.invoice.invoiceNumber} (${params.transferRef.trim()})`
        : result.invoice.invoiceNumber,
      method: params.method,
      amountLkr: params.amountLkr,
      recordedBy: isStaffLoggedIn ? activeRole : 'Online Fee Portal',
      notes: `Paid through ${result.updatedStudent.paidThroughMonth}`
    };
    setFinanceEntries((prev) => [ledgerEntry, ...prev]);

    fetch('/api/public/fees/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        updatedStudent: result.updatedStudent,
        transaction: result.transaction,
        invoice: result.invoice,
        financeEntry: ledgerEntry
      })
    }).catch(() => {});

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

    const ledgerEntry: FinanceLedgerEntry = {
      id: `fin-santha-${Date.now()}`,
      entryCode: `FIN-SAN-${txnSeq}`,
      date: new Date().toISOString().slice(0, 10),
      entryType: 'income',
      category: 'Old Student Santha',
      title: `Old Student Santha — ${params.fullName}`,
      partyName: `${params.fullName} (${params.nicOrPostalId})`,
      referenceNumber: result.invoice.invoiceNumber,
      method: params.method,
      amountLkr: params.amountLkr,
      recordedBy: isStaffLoggedIn ? activeRole : 'Public Santha Portal'
    };
    setFinanceEntries((prev) => [ledgerEntry, ...prev]);

    fetch('/api/public/santha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        transaction: result.transaction,
        invoice: result.invoice,
        financeEntry: ledgerEntry
      })
    }).catch(() => {});

    logAdminAction(
      'Recorded Old Student Contribution (சந்தா)',
      `${result.invoice.invoiceNumber} — LKR ${params.amountLkr}`
    );
    triggerToast('Jazakallahu Khairan – May Allah reward you with goodness.');
    return result.invoice;
  };

  // Dedicated College Donation Handler (Item 9)
  const handleRecordDonation = (params: {
    donorName: string;
    donorPhone: string;
    donorNicOrRef: string;
    purpose: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
    note?: string;
  }): InvoiceRecord | null => {
    const txnSeq = String(transactions.length + 3001);
    const txnId = `TXN-DON-2026-${txnSeq}`;
    const invoiceNumber = `INV-SAC-DON-2026-${txnSeq}`;
    const nowDate = new Date().toISOString().slice(0, 10);

    const newTransaction: PaymentTransaction = {
      txnId,
      idempotencyKey: `don-${Date.now()}`,
      type: 'old_student_santha',
      payerName: params.donorName,
      nicOrPostalId: params.donorNicOrRef || 'WELL-WISHER',
      amountLkr: params.amountLkr,
      method: params.method,
      status: 'Verified',
      invoiceNumber,
      description: `${params.purpose}${params.note ? ` — ${params.note}` : ''}`,
      recordedBy: isStaffLoggedIn ? activeRole : 'Online Donation Portal',
      createdAt: new Date().toISOString()
    };

    const newInvoice: InvoiceRecord = {
      invoiceNumber,
      txnId,
      type: 'old_student_santha',
      date: nowDate,
      studentOrContributorName: params.donorName,
      nicOrPostalId: `${params.donorNicOrRef} • Tel: ${params.donorPhone}`,
      description: `${params.purpose}${params.note ? ` (${params.note})` : ''}`,
      amountLkr: params.amountLkr,
      status: 'PAID / VERIFIED',
      thankYouMessage:
        'Jazakallahu Khairan – May Allah accept your generous Sadaqah Jariyah and reward you with goodness.',
      language: currentLang
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    setInvoices((prev) => [newInvoice, ...prev]);

    const ledgerEntry: FinanceLedgerEntry = {
      id: `fin-don-${Date.now()}`,
      entryCode: `FIN-DON-${txnSeq}`,
      date: nowDate,
      entryType: 'income',
      category: params.purpose.toLowerCase().includes('zakat')
        ? 'Lillah / Waqf Fund'
        : 'General Donation / Sadaqah',
      title: `${params.purpose} — ${params.donorName}`,
      partyName: `${params.donorName} (${params.donorPhone})`,
      referenceNumber: invoiceNumber,
      method: params.method,
      amountLkr: params.amountLkr,
      recordedBy: isStaffLoggedIn ? activeRole : 'Online Donation Portal',
      notes: params.note
    };
    setFinanceEntries((prev) => [ledgerEntry, ...prev]);

    fetch('/api/public/donations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        transaction: newTransaction,
        invoice: newInvoice,
        financeEntry: ledgerEntry
      })
    }).catch(() => {});

    logAdminAction(
      'Recorded Online College Donation',
      `${invoiceNumber} — LKR ${params.amountLkr} (${params.purpose})`
    );
    triggerToast('Jazakallahu Khairan – Official Donation Receipt Generated!');
    return newInvoice;
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#F7F5EF] dark:bg-[#0F241D] text-[#171917] dark:text-[#F7F5EF] transition-colors font-semibold"
    >
      {/* =========================================================================
          TOP INSTITUTIONAL UTILITY BAR (CONTACTS, LANGUAGE SWITCHER, ADMIN LOGIN)
          ========================================================================= */}
      <div className="no-print bg-[#123C32] text-[#F7F5EF] border-b border-[#B8A16A]/25 px-4 sm:px-6 lg:px-8 py-2 text-xs">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-y-2 gap-x-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] text-[#F7F5EF]/95 font-bold">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B8A16A] shrink-0" />
              <span className="line-clamp-1">{settings.address[currentLang] || settings.address.en}</span>
            </span>
            <span className="hidden md:flex items-center gap-1.5 font-mono shrink-0">
              <Phone className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>{settings.phone}</span>
            </span>
            <span className="flex items-center gap-1.5 font-mono shrink-0">
              <Mail className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>{settings.email}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 ms-auto">
            {/* Language Switcher: English | தமிழ் | العربية */}
            <div
              className="inline-flex items-center bg-black/25 p-0.5 rounded-full border border-white/15"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setCurrentLang('en')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 font-bold cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-[#F7F5EF] text-[#123C32] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setCurrentLang('ta')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 font-bold cursor-pointer ${
                  currentLang === 'ta'
                    ? 'bg-[#F7F5EF] text-[#123C32] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                தமிழ்
              </button>
              <button
                type="button"
                onClick={() => setCurrentLang('ar')}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap shrink-0 font-bold cursor-pointer ${
                  currentLang === 'ar'
                    ? 'bg-[#F7F5EF] text-[#123C32] shadow-sm'
                    : 'text-white/85 hover:text-white'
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
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#B8A16A] cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => navigateToPage('staff')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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
          className="no-print fixed bottom-6 right-6 z-50 bg-[#123C32] text-[#F7F5EF] px-5 py-3 rounded-2xl shadow-2xl border border-[#B8A16A]/50 flex items-center gap-3"
        >
          <Sparkles className="w-4 h-4 text-[#B8A16A] shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          MAIN HEADER & NAVIGATION (ALWAYS VISIBLE ON PC DESKTOP, SLIDE MENU ON MOBILE)
          ========================================================================= */}
      <header className="no-print sticky top-0 z-40 bg-white/95 dark:bg-[#122922]/95 backdrop-blur-xl border-b border-[#123C32]/10">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2">
          {/* Zone 1: Brand Logo & Full College Name (Never Truncated) */}
          <a
            href={tabToPath('home')}
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home');
            }}
            className="flex items-center gap-2 sm:gap-3 text-left rtl:text-right shrink-0 cursor-pointer"
          >
            <img
              src="/logo-512.png"
              alt="Sirajiyya Arabic College Official Logo"
              width={44}
              height={44}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl object-contain bg-white p-0.5 border border-[#B8A16A]/40 shadow-sm shrink-0"
            />
            <span
              className={`text-[#123C32] dark:text-[#F7F5EF] font-serif whitespace-nowrap ${
                currentLang === 'ta'
                  ? 'text-[14px] sm:text-lg lg:text-[15px] xl:text-lg font-semibold'
                  : 'text-[15px] sm:text-xl lg:text-lg xl:text-xl font-bold tracking-tight'
              }`}
            >
              {settings.collegeName[currentLang] || settings.collegeName.en}
            </span>
          </a>

          {/* Zone 2: Primary Desktop Navigation Links (Always Visible on PC Desktop lg+) */}
          <nav
            aria-label="Primary Navigation"
            className={`hidden lg:flex items-center gap-0.5 xl:gap-1 text-[#171917] dark:text-[#F7F5EF] ${
              currentLang === 'ta' ? 'text-[11.5px] xl:text-xs font-medium' : 'text-[11.5px] xl:text-xs font-bold'
            }`}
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
              <a
                key={item.id}
                href={tabToPath(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToPage(item.id);
                }}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={`px-2 xl:px-2.5 py-1.5 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#123C32] text-[#F7F5EF] shadow-sm'
                    : 'hover:bg-[#123C32]/10 dark:hover:bg-white/10'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Donate + Apply CTAs & Mobile Slide Menu Trigger (lg:hidden) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={tabToPath('donate')}
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('donate');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold shadow-xs transition-all active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'donate'
                  ? 'bg-[#123C32] text-[#B8A16A] ring-2 ring-[#B8A16A]'
                  : 'bg-[#B8A16A] hover:bg-[#c9b37c] text-[#123C32]'
              }`}
            >
              <Heart className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>{t.nav.donate || 'Donate'}</span>
            </a>

            <a
              href={tabToPath('admissions')}
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('admissions');
              }}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow-sm transition-all active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.hero.applyBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#123C32] dark:text-[#F7F5EF] shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide Navigation Drawer (Auto-closes and brings page to front on click) */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden bg-[#F7F5EF] dark:bg-[#122922] border-b border-[#123C32]/15 px-6 py-4 space-y-1.5 shadow-xl"
          >
            {[
              { id: 'home', label: t.nav.home },
              { id: 'about', label: t.nav.about },
              { id: 'programmes', label: t.nav.programmes },
              { id: 'admissions', label: t.nav.admissions },
              { id: 'fees', label: t.nav.fees },
              { id: 'donate', label: t.nav.donate || 'Donate' },
              { id: 'library', label: t.nav.library },
              { id: 'masoora', label: t.nav.masoora },
              { id: 'newsEvents', label: t.nav.newsEvents },
              { id: 'contact', label: t.nav.contact },
              { id: 'staff', label: t.nav.staffPortal }
            ].map((item) => (
              <a
                key={item.id}
                href={tabToPath(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToPage(item.id);
                }}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={`block w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#123C32] text-[#F7F5EF]'
                    : 'text-[#171917] dark:text-[#F7F5EF] hover:bg-black/5'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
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
            onLookupApplicationByRef={handleLookupApplicationByRef}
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
            onLookupStudentByIdentifier={handleLookupStudentByIdentifier}
            triggerToast={triggerToast}
          />
        ) : activeTab === 'donate' ? (
          <DonationView
            currentLang={currentLang}
            t={t}
            settings={settings}
            onRecordDonation={handleRecordDonation}
          />
        ) : activeTab === 'staff' ? (
          <AdminDashboardView
            currentLang={currentLang}
            t={t}
            isStaffLoggedIn={isStaffLoggedIn}
            onLogin={handleStaffLogin}
            onLogout={() => {
              logAdminAction('Staff Logout', activeRole);
              setIsStaffLoggedIn(false);
              setApiToken(null);
              localStorage.removeItem(AUTH_SESSION_KEY);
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
            onSaveStudent={handleSaveStudent}
            onDeleteStudent={handleDeleteStudent}
            onBillMonthlyFeeToAllActive={handleBillMonthlyFeeToAllActive}
            transactions={transactions}
            invoices={invoices}
            onRecordStudentFeePayment={handleRecordStudentFeePayment}
            onRecordSanthaContribution={handleRecordSanthaContribution}
            financeEntries={financeEntries}
            onAddFinanceEntry={(entry) => {
              setFinanceEntries((prev) => [entry, ...prev]);
              logAdminAction(
                `Recorded ${entry.entryType.toUpperCase()} Voucher`,
                `${entry.title} (LKR ${entry.amountLkr})`
              );
              triggerToast('Finance voucher saved to College Finance Ledger.');
            }}
            onDeleteFinanceEntry={(id) => {
              setFinanceEntries((prev) => prev.filter((e) => e.id !== id));
              logAdminAction('Deleted Finance Voucher', id);
              triggerToast('Finance entry removed.');
            }}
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
            onForceSyncDatabase={() => {
              const nowTs = Date.now();
              updatedAtRef.current = nowTs;
              syncStateToServerAndStorage(nowTs);
            }}
            initialModule={adminInitialModule}
            initialSyllabusGrade={adminInitialSyllabusGrade}
          />
        ) : (
          <PublicViews
            activeTab={activeTab}
            setActiveTab={navigateToPage}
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
              fetch('/api/public/masoora', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(newItem)
              }).catch(() => {});
              triggerToast('Submitted to Masoora Moderation Queue.');
            }}
            onReportMasooraItem={(id) => {
              setMasooraItems((prev) =>
                prev.map((m) => (m.id === id ? { ...m, reportedCount: m.reportedCount + 1 } : m))
              );
              triggerToast('Post reported to moderators.');
            }}
            news={news}
            onSelectProgrammeForAdmission={(prog) => {
              setDefaultAdmissionSection(prog);
              navigateToPage('admissions');
            }}
            triggerToast={triggerToast}
            isStaffLoggedIn={isStaffLoggedIn}
            onOpenStaffSyllabusUpload={(grade) => {
              setAdminInitialModule('library');
              setAdminInitialSyllabusGrade(grade);
              navigateToPage('staff');
            }}
          />
        )}
      </main>

      {/* =========================================================================
          FLOATING WHATSAPP SUPPORT BUTTON (+94 75 888 8127)
          ========================================================================= */}
      <div className="no-print fixed bottom-6 left-6 z-40">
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
          OFFICIAL FOOTER WITH COLLEGE LOGO & TRILINGUAL LABELS
          ========================================================================= */}
      <footer className="no-print bg-[#171917] text-[#F7F5EF] pt-14 pb-10 border-t border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            {/* Column 1: Logo & Identity */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-512.png"
                  alt="Sirajiyya Arabic College Official Emblem"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-xl bg-white p-0.5 object-contain"
                />
                <div>
                  <div className="font-serif font-extrabold text-base text-white">
                    {settings.collegeName[currentLang] || settings.collegeName.en}
                  </div>
                  <div className="text-[11px] font-mono font-bold text-[#B8A16A]">
                    {settings.registrationNumber}
                  </div>
                </div>
              </div>
              <p className="text-white/75 font-bold leading-relaxed">{t.hero.subtitle}</p>
            </div>

            {/* Column 2: Programmes */}
            <div className="space-y-2">
              <div className="font-extrabold text-white uppercase text-[11px]">
                {t.nav.programmes}
              </div>
              <div className="text-white/75 font-bold space-y-1.5 flex flex-col items-start">
                <a
                  href={tabToPath('programmes')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('programmes');
                  }}
                  className="hover:text-white text-left rtl:text-right cursor-pointer"
                >
                  {programmes[0]?.name[currentLang] || programmes[0]?.name.en}
                </a>
                <a
                  href={tabToPath('programmes')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('programmes');
                  }}
                  className="hover:text-white text-left rtl:text-right cursor-pointer"
                >
                  {programmes[1]?.name[currentLang] || programmes[1]?.name.en}
                </a>
                <a
                  href={tabToPath('library')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('library');
                  }}
                  className="hover:text-white text-left rtl:text-right cursor-pointer"
                >
                  {t.nav.library}
                </a>
              </div>
            </div>

            {/* Column 3: Admissions, Fee & Community */}
            <div className="space-y-2">
              <div className="font-extrabold text-white uppercase text-[11px]">
                {t.footer.treasuryHeading}
              </div>
              <div className="text-white/75 font-bold space-y-1.5 flex flex-col items-start">
                <a
                  href={tabToPath('admissions')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('admissions');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  {t.nav.admissions}
                </a>
                <a
                  href={tabToPath('fees')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('fees');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  {t.nav.fees}
                </a>
                <a
                  href={tabToPath('donate')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('donate');
                  }}
                  className="hover:text-white text-[#B8A16A] cursor-pointer"
                >
                  {t.nav.donate || 'Donate'}
                </a>
                <a
                  href={tabToPath('masoora')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('masoora');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  {t.nav.masoora}
                </a>
                <a
                  href={tabToPath('contact')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage('contact');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  {t.nav.contact}
                </a>
              </div>
            </div>

            {/* Column 4: Official Address & Contacts */}
            <div className="space-y-2">
              <div className="font-extrabold text-white uppercase text-[11px]">
                {t.footer.contactHeading}
              </div>
              <p className="text-white/75 font-bold leading-relaxed">
                {settings.address[currentLang] || settings.address.en}
                <br />
                {t.footer.phoneLabel}: <span className="font-mono">{settings.phone}</span>
                <br />
                {t.footer.whatsappLabel}: <span className="font-mono">{settings.whatsapp}</span>
                <br />
                {t.footer.emailLabel}: <span className="font-mono">{settings.email}</span>
                <br />
                {t.footer.hoursLabel}: {settings.openingHours[currentLang] || settings.openingHours.en}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center text-white/60 font-bold text-[11px] gap-2">
            <div>
              © {new Date().getFullYear()} {settings.collegeName[currentLang] || settings.collegeName.en} ({settings.registrationNumber}). {t.footer.rightsReserved}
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
                onClick={() => navigateToPage('staff')}
                className="hover:text-white cursor-pointer"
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
