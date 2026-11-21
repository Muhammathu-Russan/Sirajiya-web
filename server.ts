import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_SETTINGS,
  AUTHENTIC_PROGRAMMES,
  INITIAL_BOOKS,
  INITIAL_MASOORA_ITEMS,
  INITIAL_NEWS,
  type StaffAccount
} from './src/data/initialTranslationsAndData';
import { injectRouteSeoIntoHtml } from './src/utils/seo';

const SHARED_SERVER_DIR = '/var/lib/sirajiyya';
const DATA_DIR = fs.existsSync(SHARED_SERVER_DIR)
  ? SHARED_SERVER_DIR
  : path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'sirajiyya-db.json');
const FALLBACK_CANDIDATES = [
  DB_FILE,
  '/var/lib/sirajiyya/portal_db.json',
  '/home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json',
  path.resolve(process.cwd(), '.data/sirajiyya-db.json')
];

interface DatabaseStore {
  updatedAt?: number;
  settings: any;
  programmes: any[];
  books: any[];
  masooraItems: any[];
  news: any[];
  applications: any[];
  appNicMap: Record<string, string>;
  students: any[];
  transactions: any[];
  invoices: any[];
  financeEntries: any[];
  staffAccounts: StaffAccount[];
  auditLogs: any[];
  translationsState?: any;
}

const DEFAULT_STAFF: StaffAccount[] = [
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

function readDb(): DatabaseStore {
  try {
    let bestParsed: any = null;
    let bestUpdatedAt = -1;
    let bestSize = -1;

    for (const candidate of FALLBACK_CANDIDATES) {
      try {
        if (!fs.existsSync(candidate)) continue;
        const stat = fs.statSync(candidate);
        if (stat.size <= 25) continue;
        const raw = fs.readFileSync(candidate, 'utf-8');
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') continue;
        const candidateUpdatedAt = Number(parsed.updatedAt) || 0;
        if (
          candidateUpdatedAt > bestUpdatedAt ||
          (candidateUpdatedAt === bestUpdatedAt && stat.size > bestSize)
        ) {
          bestParsed = parsed;
          bestUpdatedAt = candidateUpdatedAt;
          bestSize = stat.size;
        }
      } catch {
        // Ignore unreadable candidate
      }
    }

    if (bestParsed) {
      const parsed = bestParsed;

      const mergedSettings = {
        ...INITIAL_SETTINGS,
        ...(parsed.settings || {}),
        email:
          !parsed.settings?.email || parsed.settings?.email === 'sirajiyya2002@gmail.com'
            ? INITIAL_SETTINGS.email
            : parsed.settings.email
      };

      const rawBooks = Array.isArray(parsed.books) ? parsed.books : INITIAL_BOOKS;
      const mergedBooks = rawBooks.map((book: any) => {
        if (book.coverImageUrl) return book;
        const seedMatch = INITIAL_BOOKS.find((b) => b.id === book.id);
        return seedMatch?.coverImageUrl
          ? { ...book, coverImageUrl: seedMatch.coverImageUrl }
          : book;
      });

      const existingStaff: StaffAccount[] =
        Array.isArray(parsed.staffAccounts) && parsed.staffAccounts.length > 0
          ? parsed.staffAccounts
          : [...DEFAULT_STAFF];
      for (const seedStaff of DEFAULT_STAFF) {
        if (
          !existingStaff.some(
            (s) => s.email.toLowerCase() === seedStaff.email.toLowerCase()
          )
        ) {
          existingStaff.push(seedStaff);
        }
      }

      return {
        updatedAt: Number(parsed.updatedAt) || 0,
        settings: mergedSettings,
        programmes:
          Array.isArray(parsed.programmes) && parsed.programmes.length > 0
            ? parsed.programmes
            : AUTHENTIC_PROGRAMMES,
        books: mergedBooks,
        masooraItems: Array.isArray(parsed.masooraItems)
          ? parsed.masooraItems
          : INITIAL_MASOORA_ITEMS,
        news: Array.isArray(parsed.news) ? parsed.news : INITIAL_NEWS,
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        appNicMap: parsed.appNicMap || {},
        students: Array.isArray(parsed.students) ? parsed.students : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
        financeEntries: Array.isArray(parsed.financeEntries) ? parsed.financeEntries : [],
        staffAccounts: existingStaff,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        translationsState: parsed.translationsState || undefined
      };
    }
  } catch {
    // Fallback to initial seed
  }
  return {
    updatedAt: 0,
    settings: INITIAL_SETTINGS,
    programmes: AUTHENTIC_PROGRAMMES,
    books: INITIAL_BOOKS,
    masooraItems: INITIAL_MASOORA_ITEMS,
    news: INITIAL_NEWS,
    applications: [],
    appNicMap: {},
    students: [],
    transactions: [],
    invoices: [],
    financeEntries: [],
    staffAccounts: DEFAULT_STAFF,
    auditLogs: []
  };
}

function writeDb(db: DatabaseStore) {
  const payload = JSON.stringify(db, null, 2);
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, payload, 'utf-8');
  } catch {
    // Ignore primary write error
  }
  try {
    if (fs.existsSync(SHARED_SERVER_DIR)) {
      fs.writeFileSync(path.join(SHARED_SERVER_DIR, 'portal_db.json'), payload, 'utf-8');
    }
  } catch {
    // Ignore secondary sync error
  }
  try {
    const laravelDir = '/home/ubuntu/college/storage/app';
    if (fs.existsSync(laravelDir)) {
      fs.writeFileSync(path.join(laravelDir, 'sirajiyya_kv_fallback.json'), payload, 'utf-8');
    }
  } catch {
    // Ignore Laravel sync error
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100mb' }));

  // Prevent browser or CDN caching on any API endpoint
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  // 0. Server Health & Version Status
  app.get('/api/health', (_req, res) => {
    const db = readDb();
    res.json({
      ok: true,
      institution: 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
      email: db.settings?.email || INITIAL_SETTINGS.email,
      updatedAt: db.updatedAt || 0,
      counts: {
        programmes: db.programmes.length,
        books: db.books.length,
        applications: db.applications.length,
        students: db.students.length,
        transactions: db.transactions.length,
        invoices: db.invoices.length
      },
      timestamp: new Date().toISOString()
    });
  });

  // 1. Public & Bootstrap State
  app.get('/api/public/bootstrap', (_req, res) => {
    const db = readDb();
    res.json({
      updatedAt: db.updatedAt || 0,
      settings: db.settings,
      programmes: db.programmes,
      books: db.books,
      masooraItems: db.masooraItems,
      news: db.news,
      applications: db.applications,
      appNicMap: db.appNicMap,
      students: db.students,
      transactions: db.transactions,
      invoices: db.invoices,
      financeEntries: db.financeEntries,
      staffAccounts: db.staffAccounts,
      translationsState: db.translationsState
    });
  });

  // 2. Public Admission Submission
  app.post('/api/public/admissions', (req, res) => {
    const db = readDb();
    const { application, nicNumber } = req.body || {};
    if (!application || !application.id) {
      res.status(422).json({ ok: false, error: 'Invalid application payload.' });
      return;
    }
    db.applications = [
      application,
      ...db.applications.filter((a) => a.id !== application.id)
    ];
    if (nicNumber) {
      db.appNicMap[application.id] = String(nicNumber);
    }
    db.updatedAt = Date.now();
    writeDb(db);
    res.json({ ok: true, referenceNumber: application.referenceNumber });
  });

  // 3. Public Admission Status Lookup
  app.get('/api/public/admissions/lookup', (req, res) => {
    const db = readDb();
    const ref = String(req.query.ref || '').trim().toUpperCase();
    const found = db.applications.find(
      (a) => String(a.referenceNumber || '').toUpperCase() === ref
    );
    if (!found) {
      res.status(404).json({ application: null });
      return;
    }
    res.json({ application: found });
  });

  // 4. Public Student Lookup by Exact Student ID or NIC
  app.get('/api/public/students/lookup', (req, res) => {
    const db = readDb();
    const q = String(req.query.q || '').trim().toUpperCase();
    const found = db.students.find(
      (s) =>
        String(s.studentId || '').toUpperCase() === q ||
        String(s.nicOrPostalId || '').toUpperCase() === q
    );
    if (!found) {
      res.status(404).json({ student: null });
      return;
    }
    res.json({ student: found });
  });

  // 5. Public Student Fee Payment
  app.post('/api/public/fees/pay', (req, res) => {
    const db = readDb();
    const { updatedStudent, transaction, invoice, financeEntry } = req.body || {};
    if (updatedStudent && updatedStudent.studentId) {
      const idx = db.students.findIndex((s) => s.studentId === updatedStudent.studentId);
      if (idx >= 0) {
        db.students[idx] = updatedStudent;
      } else {
        db.students.unshift(updatedStudent);
      }
    }
    if (transaction) db.transactions.unshift(transaction);
    if (invoice) db.invoices.unshift(invoice);
    if (financeEntry) db.financeEntries.unshift(financeEntry);
    db.updatedAt = Date.now();
    writeDb(db);
    res.json({ ok: true });
  });

  // 6. Public Old Student Santha Contribution & Online Donations
  app.post(['/api/public/santha', '/api/public/donations'], (req, res) => {
    const db = readDb();
    const { transaction, invoice, financeEntry } = req.body || {};
    if (transaction) db.transactions.unshift(transaction);
    if (invoice) db.invoices.unshift(invoice);
    if (financeEntry) db.financeEntries.unshift(financeEntry);
    db.updatedAt = Date.now();
    writeDb(db);
    res.json({ ok: true });
  });

  // 7. Public Masoora Submission
  app.post('/api/public/masoora', (req, res) => {
    const db = readDb();
    const post = req.body;
    if (post && post.id) {
      db.masooraItems.unshift(post);
      db.updatedAt = Date.now();
      writeDb(db);
    }
    res.json({ ok: true });
  });

  // 8. Staff & Super Admin Login Verification
  app.post('/api/auth/login', (req, res) => {
    const db = readDb();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const superEmails = [
      'muhammathu.russan@gmail.com',
      'sirajiyya2002@gmail.com',
      'info@sirajiyya-ac.lk'
    ];

    const matchedStaff = db.staffAccounts.find(
      (s) => s.email.toLowerCase() === email
    );

    if (matchedStaff && !matchedStaff.active) {
      res.status(403).json({ ok: false, error: 'Account is suspended.' });
      return;
    }

    if (
      (superEmails.includes(email) && password === 'Pointbreak@3845') ||
      (matchedStaff &&
        matchedStaff.active &&
        (matchedStaff.password === password ||
          (!matchedStaff.password && password === 'Pointbreak@3845')))
    ) {
      const role = matchedStaff ? matchedStaff.role : 'Super Admin';
      res.json({
        ok: true,
        token: `sac-token-${Buffer.from(email).toString('base64')}`,
        role,
        email
      });
      return;
    }

    res.status(401).json({ ok: false, error: 'Invalid staff email or password.' });
  });

  // 9. Admin State Fetch
  app.get('/api/admin/state', (_req, res) => {
    const db = readDb();
    res.json(db);
  });

  // 10. Admin Full State Sync
  app.post('/api/admin/sync', (req, res) => {
    const db = readDb();
    const body = req.body || {};
    db.updatedAt = Number(body.updatedAt) || Date.now();
    if (body.settings) db.settings = body.settings;
    if (Array.isArray(body.programmes)) db.programmes = body.programmes;
    if (Array.isArray(body.books)) db.books = body.books;
    if (Array.isArray(body.masooraItems)) db.masooraItems = body.masooraItems;
    if (Array.isArray(body.news)) db.news = body.news;
    if (Array.isArray(body.applications)) db.applications = body.applications;
    if (body.appNicMap && typeof body.appNicMap === 'object') {
      db.appNicMap = { ...db.appNicMap, ...body.appNicMap };
    }
    if (Array.isArray(body.students)) db.students = body.students;
    if (Array.isArray(body.transactions)) db.transactions = body.transactions;
    if (Array.isArray(body.invoices)) db.invoices = body.invoices;
    if (Array.isArray(body.financeEntries)) db.financeEntries = body.financeEntries;
    if (Array.isArray(body.staffAccounts)) db.staffAccounts = body.staffAccounts;
    if (Array.isArray(body.auditLogs)) db.auditLogs = body.auditLogs;
    if (body.translationsState && typeof body.translationsState === 'object') {
      db.translationsState = body.translationsState;
    }

    writeDb(db);
    res.json({
      ok: true,
      updatedAt: db.updatedAt,
      counts: {
        books: db.books.length,
        students: db.students.length,
        applications: db.applications.length
      },
      syncedAt: new Date().toISOString()
    });
  });

  // 10b. Direct Book Add / Delete Persistence Endpoint
  app.post('/api/admin/books', (req, res) => {
    const db = readDb();
    const { action, book, bookId } = req.body || {};
    if (action === 'add' && book && book.id) {
      db.books = [book, ...db.books.filter((b) => b.id !== book.id)];
      db.updatedAt = Date.now();
      writeDb(db);
      res.json({ ok: true, updatedAt: db.updatedAt, booksCount: db.books.length });
      return;
    }
    if (action === 'delete' && bookId) {
      db.books = db.books.filter((b) => b.id !== bookId);
      db.updatedAt = Date.now();
      writeDb(db);
      res.json({ ok: true, updatedAt: db.updatedAt, booksCount: db.books.length });
      return;
    }
    res.status(400).json({ ok: false, error: 'Invalid book action.' });
  });

  // 11. Super Admin Staff Account Provisioning / Password Reset / Deletion
  app.post('/api/admin/staff', (req, res) => {
    const db = readDb();
    const { action, account, email, password } = req.body || {};

    if (action === 'upsert' && account && account.email) {
      const targetEmail = String(account.email).toLowerCase();
      const idx = db.staffAccounts.findIndex(
        (s) => s.email.toLowerCase() === targetEmail
      );
      const record: StaffAccount = {
        ...account,
        email: targetEmail,
        password: password || account.password || (idx >= 0 ? db.staffAccounts[idx].password : 'Pointbreak@3845')
      };
      if (idx >= 0) {
        db.staffAccounts[idx] = record;
      } else {
        db.staffAccounts.push(record);
      }
      db.updatedAt = Date.now();
      writeDb(db);
      res.json({ ok: true, staffAccounts: db.staffAccounts });
      return;
    }

    if (action === 'delete' && email) {
      const targetEmail = String(email).toLowerCase();
      if (targetEmail !== 'muhammathu.russan@gmail.com') {
        db.staffAccounts = db.staffAccounts.filter(
          (s) => s.email.toLowerCase() !== targetEmail
        );
        db.updatedAt = Date.now();
        writeDb(db);
      }
      res.json({ ok: true, staffAccounts: db.staffAccounts });
      return;
    }

    res.status(400).json({ ok: false });
  });

  // Mount Vite or Static Dist with Per-Route SEO Meta Injection for Googlebot
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '1d'
      })
    );
    app.get('*', (req, res) => {
      try {
        const indexPath = path.join(distPath, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const seoHtml = injectRouteSeoIntoHtml(rawHtml, req.path);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
        res.send(seoHtml);
      } catch {
        res.sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sirajiyya Arabic College Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
