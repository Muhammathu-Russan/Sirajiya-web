import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Compass,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  Search,
  Download,
  MessageCircle,
  Sparkles,
  CreditCard,
  Clock,
  Calendar,
  Heart,
  Send,
  Flag,
  CheckCircle2,
  X
} from 'lucide-react';
import type { LanguageCode, ProgrammeCode } from '../logic/collegeRules';
import type {
  CollegeSettings,
  ProgrammeInfo,
  LibraryBook,
  MasooraItem,
  NewsArticle
} from '../data/initialTranslationsAndData';
import { HeroMadrasaIllustration, IslamicSectionDivider } from './IslamicIllustrations';

interface PublicViewsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentLang: LanguageCode;
  t: Record<string, any>;
  settings: CollegeSettings;
  programmes: ProgrammeInfo[];
  books: LibraryBook[];
  masooraItems: MasooraItem[];
  onSubmitMasooraPost: (post: {
    type: MasooraItem['type'];
    title: string;
    body: string;
    authorName: string;
  }) => void;
  onReportMasooraItem: (id: string) => void;
  news: NewsArticle[];
  onSelectProgrammeForAdmission: (prog: ProgrammeCode) => void;
  triggerToast: (msg: string) => void;
  isStaffLoggedIn?: boolean;
  onOpenStaffSyllabusUpload?: (grade: 1 | 2 | 3 | 4 | 5 | 6 | 7) => void;
}

const SYLLABUS_GRADES_META: {
  grade: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: { en: string; ta: string; ar: string };
  subtitle: { en: string; ta: string; ar: string };
}[] = [
  {
    grade: 1,
    title: {
      en: 'Grade 1 — Foundation & Primary Arabic',
      ta: 'தரம் 1 — அடிப்படை அரபு & தஜ்வீத்',
      ar: 'الصف الأول — التأسيس واللغة العربية المبكرة'
    },
    subtitle: {
      en: 'Tajweed foundations, basic Arabic vocabulary, Seerah & daily Adab.',
      ta: 'தஜ்வீத் அடிப்படைகள், ஆரம்ப அரபு சொற்கள், ஸீரத் மற்றும் ஒழுக்கங்கள்.',
      ar: 'أساسيات التجويد والمفردات العربية والسيرة النبوية والآداب.'
    }
  },
  {
    grade: 2,
    title: {
      en: 'Grade 2 — Elementary Nahw, Sarf & Fiqh',
      ta: 'தரம் 2 — ஆரம்ப நஹ்வு, ஸர்ஃப் & பிக்ஹ்',
      ar: 'الصف الثاني — مبادئ النحو والصرف والفقه'
    },
    subtitle: {
      en: 'Ajurrumiyyah primer, morphology tables, Safinatun Najah & Forty Hadith.',
      ta: 'நஹ்வு மற்றும் ஸர்ஃப் விதிகள், இபாதத் பிக்ஹ் மற்றும் நாற்பது ஹதீஸ்கள்.',
      ar: 'مبادئ الآجرومية وتصريف الأفعال وسفينة النجاة والأربعون النووية.'
    }
  },
  {
    grade: 3,
    title: {
      en: 'Grade 3 — Intermediate Grammar & Hadith',
      ta: 'தரம் 3 — இடைநிலை இலக்கணம் & ஹதீஸ்',
      ar: 'الصف الثالث — النحو المتوسط والحديث النبوي'
    },
    subtitle: {
      en: 'Qatr an-Nada, Riyad as-Salihin, Shafi’i & Hanafi Fiqh texts.',
      ta: 'கத்ருந் நதா, ரியாளுஸ் ஸாலிஹீன் மற்றும் பிக்ஹ் பாடநூல்கள்.',
      ar: 'قطر الندى ورياض الصالحين ومتون الفقه المذهبي.'
    }
  },
  {
    grade: 4,
    title: {
      en: 'Grade 4 — Rhetoric (Balaghah) & Usul al-Fiqh',
      ta: 'தரம் 4 — பலாகத் & உஸூலுல் பிக்ஹ்',
      ar: 'الصف الرابع — البلاغة وأصول الفقه'
    },
    subtitle: {
      en: 'Alfiyyah Ibn Malik, Bulugh al-Maram, Arabic rhetoric & legal principles.',
      ta: 'அல்பிய்யா இப்னு மாலிக், புலூகுல் மராம் மற்றும் உஸூலுல் பிக்ஹ்.',
      ar: 'ألفية ابن مالك وبلوغ المرام والبلاغة الواضحة والورقات.'
    }
  },
  {
    grade: 5,
    title: {
      en: 'Grade 5 — Tafsir al-Quran & Mustalah al-Hadith',
      ta: 'தரம் 5 — அல்குர்ஆன் தப்ஸீர் & ஹதீஸ் கலை',
      ar: 'الصف الخامس — تفسير القرآن ومصطلح الحديث'
    },
    subtitle: {
      en: 'Tafsir al-Jalalayn, Mishkat al-Masabih, Nukhbat al-Fikar & Inheritance (Faraid).',
      ta: 'தப்ஸீர் ஜலாலைன், மிஷ்காதுல் மஸாபீஹ் மற்றும் வாரிசுரிமைச் சட்டம் (பராஇழ்).',
      ar: 'تفسير الجلالين ومشكاة المصابيح ونخبة الفكر وعلم الفرائض.'
    }
  },
  {
    grade: 6,
    title: {
      en: 'Grade 6 — Advanced Fiqh, Aqeedah & Sunan',
      ta: 'தரம் 6 — உயர்நிலை பிக்ஹ், அகீதா & ஸுனன்',
      ar: 'الصف السادس — الفقه المتقدم والعقيدة والسنن'
    },
    subtitle: {
      en: 'Minhaj at-Talibin / Hidayah, Aqeedah Tahawiyyah & Sunan collections.',
      ta: 'மின்ஹாஜுத் தாலிபீன், அகீதா தஹாவிய்யா மற்றும் ஸுனன் கிரந்தங்கள்.',
      ar: 'منهاج الطالبين والعقيدة الطحاوية ودراسة كتب السنن.'
    }
  },
  {
    grade: 7,
    title: {
      en: 'Grade 7 — Dawrah al-Hadith (Final Graduation Year)',
      ta: 'தரம் 7 — தௌரத்துல் ஹதீஸ் (இறுதிப் பட்டப்படிப்பு)',
      ar: 'الصف السابع — دورة الحديث الشريف (السنة النهائية)'
    },
    subtitle: {
      en: 'Sahih al-Bukhari, Sahih Muslim, Jami at-Tirmidhi, Sunan Abi Dawud & Fatwa training.',
      ta: 'ஸஹீஹுல் புகாரி, ஸஹீஹ் முஸ்லிம், ஜாமிஉத் திர்மிதி மற்றும் பத்வா பயிற்சி.',
      ar: 'صحيح البخاري وصحيح مسلم وجامع الترمذي وسنن أبي داود والتدريب على الإفتاء.'
    }
  }
];

export function PublicViews({
  activeTab,
  setActiveTab,
  currentLang,
  t,
  settings,
  programmes,
  books,
  masooraItems,
  onSubmitMasooraPost,
  onReportMasooraItem,
  news,
  onSelectProgrammeForAdmission,
  triggerToast,
  isStaffLoggedIn,
  onOpenStaffSyllabusUpload
}: PublicViewsProps) {
  // Library state
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryCategory, setLibraryCategory] = useState<string>('All');
  const [selectedSyllabusGrade, setSelectedSyllabusGrade] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | null>(null);
  const [selectedBook, setSelectedBook] = useState<LibraryBook | null>(null);
  const [readerFontSize, setReaderFontSize] = useState<number>(15);

  // Masoora state
  const [masooraFilter, setMasooraFilter] = useState<'all' | MasooraItem['type']>('all');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [newPostAuthor, setNewPostAuthor] = useState('');
  const [newPostType, setNewPostType] = useState<'question' | 'appreciation'>('question');

  // Contact state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  // Live Date & Time state for Home Page (Item 8)
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedLiveDate = currentTime.toLocaleDateString(
    currentLang === 'ta' ? 'ta-LK' : currentLang === 'ar' ? 'ar-SA' : 'en-US',
    {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Colombo'
    }
  );

  const formattedLiveClock = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'Asia/Colombo'
  });

  const approvedMasoora = masooraItems.filter((item) => item.status === 'approved');
  const publishedNews = news.filter((n) => n.published);

  const hs = t.homeSection || {};
  const ap = t.aboutPage || {};
  const lp = t.libraryPage || {};
  const mp = t.masooraPage || {};
  const np = t.newsPage || {};
  const cp = t.contactPage || {};

  const filteredBooks = books.filter((b) => {
    const matchesCat = libraryCategory === 'All' || b.category === libraryCategory;
    const matchesGrade =
      libraryCategory !== 'Syllabus Books' ||
      selectedSyllabusGrade === null ||
      b.syllabusGrade === selectedSyllabusGrade;
    const q = librarySearch.toLowerCase().trim();
    if (!q) return matchesCat && matchesGrade;
    const titleStr = (b.title[currentLang] || b.title.en).toLowerCase();
    const authorStr = (b.author[currentLang] || b.author.en).toLowerCase();
    return (
      matchesCat &&
      matchesGrade &&
      (titleStr.includes(q) || authorStr.includes(q) || b.category.toLowerCase().includes(q))
    );
  });

  const handleDownloadBook = (book: LibraryBook) => {
    if (!book.downloadAllowed) {
      return;
    }
    const safeSlug = (book.title.en || book.id)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (book.pdfDataUrl) {
      const a = document.createElement('a');
      a.href = book.pdfDataUrl;
      const ext = book.pdfDataUrl.startsWith('data:application/pdf') ? 'pdf' : 'pdf';
      a.download = `${safeSlug || book.id}.${ext}`;
      a.click();
      triggerToast(book.title[currentLang] || book.title.en);
      return;
    }

    const content = `${settings.collegeName[currentLang] || settings.collegeName.en} — ${t.nav.library}\nReg: ${settings.registrationNumber}\nAddress: ${settings.address[currentLang] || settings.address.en}\n\nTitle: ${book.title[currentLang] || book.title.en} (${book.title.ar})\nAuthor: ${book.author[currentLang] || book.author.en}\nCategory: ${book.category}${book.syllabusGrade ? ` (Grade ${book.syllabusGrade})` : ''}\nLanguage: ${book.languageLabel}\n\n--- DESCRIPTION ---\n${book.description[currentLang] || book.description.en}\n\n--- ONLINE CONTENT ---\n${book.onlineContent || book.description[currentLang] || book.description.en}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-${safeSlug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(book.title[currentLang] || book.title.en);
  };

  const getMasooraTitle = (item: MasooraItem) =>
    item.titleTranslations?.[currentLang] || item.title;

  const getMasooraBody = (item: MasooraItem) =>
    item.bodyTranslations?.[currentLang] || item.body;

  const getMasooraAnswer = (item: MasooraItem) =>
    item.answerTranslations?.[currentLang] || item.answer;

  const intakeYearDisplay = settings.intakeYear || '2026 / 2027';
  const intakeTargetDisplay =
    settings.intakeTargetNote?.[currentLang] ||
    settings.intakeTargetNote?.en ||
    (currentLang === 'ta'
      ? 'ஹிப்ழ் (Hifl) & கிதாப் (Shareeah) பிரிவுகள்'
      : currentLang === 'ar'
      ? 'قسم الحفظ وقسم الشريعة (الكتاب)'
      : 'Hifl (Hifz) & Kitab (Shareeah)');

  if (activeTab === 'home') {
    return (
      <div className="space-y-16 pb-20">
        {/* Item 2: Minimal, Clearly Aligned Admission Open Banner with Click Satisfaction */}
        {settings.intakeOpen && (
          <div className="bg-[#1B4D3E] text-[#F7F5EF] border-b border-[#B8A16A]/35 py-2.5 px-4 text-xs shadow-sm">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-left rtl:sm:text-right">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#123C32] border border-[#B8A16A]/50 font-extrabold text-[#B8A16A] tracking-wide uppercase text-[11px] shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    {currentLang === 'ta'
                      ? `சேர்க்கை திறந்துள்ளது (${intakeYearDisplay})`
                      : currentLang === 'ar'
                      ? `القبول مفتوح (${intakeYearDisplay})`
                      : `Admissions Open (${intakeYearDisplay})`}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-[#B8A16A] text-[11px] shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {settings.intakeOpenDate} — {settings.intakeCloseDate}
                  </span>
                </span>
                <span className="font-bold text-[#F7F5EF]">
                  {intakeTargetDisplay} • {settings.intakeBannerText[currentLang] || settings.intakeBannerText.en}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('admissions');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B8A16A] hover:bg-[#c9b37c] text-[#123C32] font-extrabold text-xs shadow-sm transition-all duration-200 hover:scale-[1.03] active:scale-[0.95] cursor-pointer shrink-0"
              >
                <span>{t.hero.applyBtn}</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}

        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-8 sm:pt-12 pb-12 bg-gradient-to-b from-[#123C32]/5 via-[#F7F5EF] to-[#F7F5EF] dark:from-[#0C1F1A] dark:via-[#0F241D] dark:to-[#0F241D]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Item 8: Elegant Live Date & Time Strip on Home Page */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4">
              <div
                data-testid="home-live-datetime"
                className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 dark:bg-[#152E26]/90 border border-[#B8A16A]/45 shadow-xs text-[11px] sm:text-xs text-[#123C32] dark:text-[#F7F5EF]"
              >
                <span className="inline-flex items-center gap-1.5 font-serif font-bold tracking-wide">
                  <Calendar className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span>{formattedLiveDate}</span>
                </span>
                <span className="text-[#B8A16A] font-bold" aria-hidden="true">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                  <Clock className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span>{formattedLiveClock}</span>
                </span>
              </div>
            </div>

            {/* Admissions Open Hero Badge — Hidden automatically when intake is closed */}
            {settings.intakeOpen && (
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#123C32]/10 dark:bg-white/10 text-[#123C32] dark:text-[#B8A16A] text-xs font-extrabold tracking-wide mb-5 max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-[#B8A16A] shrink-0" />
                <span>
                  {currentLang === 'ta'
                    ? `புதிய மாணவர் சேர்க்கை (${intakeYearDisplay}) — ${intakeTargetDisplay}`
                    : currentLang === 'ar'
                    ? `القبول مفتوح (${intakeYearDisplay}) — ${intakeTargetDisplay}`
                    : `Admissions Open (${intakeYearDisplay}) — ${intakeTargetDisplay}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-bold">{settings.registrationNumber}</span>
              </div>
            )}

            <div>
              <h1
                className={`page-title-hover font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] max-w-4xl mx-auto balance ${
                  currentLang === 'ta'
                    ? 'text-2xl sm:text-4xl lg:text-5xl leading-[1.38] tracking-normal'
                    : 'text-3xl sm:text-5xl lg:text-6xl leading-[1.16] tracking-tight'
                }`}
              >
                {t.hero.title}
              </h1>
            </div>

            <p className="mt-5 text-sm sm:text-lg text-[#171917] dark:text-[#F7F5EF]/90 max-w-3xl mx-auto font-semibold leading-relaxed">
              {t.hero.description}
            </p>

            {/* Primary & Secondary Action Buttons (Including Item 9: Donate Button redirecting to Donation Payment Page) */}
            <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admissions');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 sm:px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold tracking-wide bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] flex items-center justify-center gap-2 border border-[#B8A16A]/40 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-[#B8A16A] shrink-0" />
                <span>{t.hero.applyBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('fees');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 sm:px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold tracking-wide bg-white dark:bg-[#16332A] hover:bg-[#F7F5EF] text-[#123C32] dark:text-[#F7F5EF] shadow-sm border border-[#123C32]/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-[#B8A16A] shrink-0" />
                <span>{t.hero.payFeeBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('donate');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 sm:px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold tracking-wide bg-[#B8A16A] hover:bg-[#c9b37c] text-[#123C32] shadow-md border border-[#123C32]/15 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-[#123C32] fill-[#123C32]/15 shrink-0" />
                <span>{t.hero.donateBtn || 'Donate Now'}</span>
              </button>
            </div>

            {/* Animated Islamic Architectural & Rehal Illustration */}
            <HeroMadrasaIllustration motto={t.tagline} />

            {/* Optional Statistics Strip */}
            {settings.optionalStatsEnabled && (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left rtl:text-right">
                {settings.optionalStats.foundedYear && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/10">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.foundedYear}
                    </div>
                    <div className="text-xs font-bold text-[#171917] dark:text-white/80 mt-0.5">
                      {hs.establishedLabel || 'Established'}
                    </div>
                  </div>
                )}
                {settings.optionalStats.studentCount && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/10">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.studentCount}
                    </div>
                    <div className="text-xs font-bold text-[#171917] dark:text-white/80 mt-0.5">
                      {hs.studentsLabel || 'Enrolled Students'}
                    </div>
                  </div>
                )}
                {settings.optionalStats.staffCount && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/10">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.staffCount}
                    </div>
                    <div className="text-xs font-bold text-[#171917] dark:text-white/80 mt-0.5">
                      {hs.facultyLabel || 'Academic Faculty'}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <IslamicSectionDivider />

        {/* TWO CORE ACADEMIC PROGRAMMES: HIFL & KITAB (NO MONTHLY FEE SHOWN) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {t.nav.programmes}
              </h2>
              <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-1">
                {hs.programmesSubtitle || 'Sirajiyya Arabic College offers two dedicated residential programmes of sacred learning.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('programmes')}
              className="text-xs sm:text-sm font-extrabold text-[#123C32] dark:text-[#B8A16A] flex items-center gap-1 hover:underline"
            >
              <span>{t.hero.exploreBtn}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programmes.map((prog) => (
              <div
                key={prog.id}
                className="p-7 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 dark:border-[#B8A16A]/20 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#123C32] dark:text-[#B8A16A] font-mono font-bold mb-2">
                    <span>{prog.code}</span>
                    <span>{hs.campusBadge || 'Thampalakamam Campus'}</span>
                  </div>
                  <h3 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    {prog.name[currentLang] || prog.name.en}
                  </h3>
                  <p className="text-sm font-semibold text-[#171917] dark:text-white/90 mt-2 leading-relaxed">
                    {prog.subtitle[currentLang] || prog.subtitle.en}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs sm:text-sm font-semibold text-[#171917] dark:text-white/85">
                    {(prog.curriculumHighlights[currentLang] || prog.curriculumHighlights.en).map(
                      (hl, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#B8A16A] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#123C32] dark:text-[#B8A16A]">
                    {settings.collegeName[currentLang] || settings.collegeName.en}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProgrammeForAdmission(prog.id)}
                    className="px-5 py-2.5 rounded-full text-xs font-extrabold bg-[#123C32] text-[#F7F5EF] hover:bg-[#1B4D3E] whitespace-nowrap shrink-0"
                  >
                    {t.hero.applyBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NEWS, DIGITAL LIBRARY & MASOORA PREVIEW GRID */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* News & Announcements Column */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {t.nav.newsEvents}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('newsEvents')}
                  className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A] hover:underline"
                >
                  {hs.viewAllNews || 'View All'}
                </button>
              </div>
              <div className="space-y-3">
                {publishedNews.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/10"
                  >
                    <div className="text-[11px] text-[#123C32] dark:text-[#B8A16A] font-mono font-bold">
                      {np.categories?.[item.category] || item.category} · {item.publishedAt}
                    </div>
                    <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF] mt-1">
                      {item.title[currentLang] || item.title.en}
                    </div>
                    <p className="text-xs font-semibold text-[#171917] dark:text-white/85 mt-1 line-clamp-2">
                      {item.summary[currentLang] || item.summary.en}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Digital Library Preview */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {t.nav.library}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A] hover:underline"
                >
                  {hs.browseBooks || 'Browse Books'} ({books.length})
                </button>
              </div>
              <div className="space-y-3">
                {books.slice(0, 2).map((bk) => (
                  <div
                    key={bk.id}
                    className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/10 flex items-center gap-3"
                  >
                    {bk.coverImageUrl && (
                      <img
                        src={bk.coverImageUrl}
                        alt={bk.title[currentLang] || bk.title.en}
                        className="w-11 h-14 object-cover rounded-lg border border-[#B8A16A]/60 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#123C32] dark:text-[#B8A16A] font-bold">
                        {lp.categories?.[bk.category] || bk.category}
                      </div>
                      <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF] mt-1 truncate">
                        {bk.title[currentLang] || bk.title.en}
                      </div>
                      <div className="text-xs font-semibold text-[#171917] dark:text-white/80 truncate">
                        {bk.author[currentLang] || bk.author.en}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Masoora Community Preview */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {t.nav.masoora}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('masoora')}
                  className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A] hover:underline"
                >
                  {hs.openMasoora || 'Open Community'}
                </button>
              </div>
              <div className="space-y-3">
                {approvedMasoora.slice(0, 2).map((ms) => (
                  <div
                    key={ms.id}
                    className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/10"
                  >
                    <div className="text-[11px] font-bold text-[#123C32] dark:text-[#B8A16A]">
                      {mp.tabs?.[ms.type] || ms.type} · {ms.createdAt}
                    </div>
                    <div className="font-bold text-sm text-[#123C32] dark:text-[#F7F5EF] mt-1">
                      {getMasooraTitle(ms)}
                    </div>
                    <p className="text-xs font-semibold text-[#171917] dark:text-white/85 mt-1 line-clamp-2">
                      {getMasooraAnswer(ms) || getMasooraBody(ms)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CAMPUS LOCATION & CONTACT BANNER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 bg-[#123C32] text-[#F7F5EF] rounded-3xl shadow-xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-3">
              <div className="text-xs font-mono font-bold text-[#B8A16A] uppercase tracking-wider">
                {settings.registrationNumber} • {settings.openingHours[currentLang] || settings.openingHours.en}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-serif">
                {settings.collegeName[currentLang] || settings.collegeName.en}
              </h3>
              <p className="text-sm font-semibold text-[#F7F5EF]/95 leading-relaxed">
                {settings.address[currentLang] || settings.address.en}
              </p>
              <div className="flex flex-wrap gap-5 pt-2 text-xs sm:text-sm font-bold">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-[#B8A16A]" />
                  <span className="font-mono">{settings.phone}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-[#B8A16A]" />
                  <span className="font-mono">{settings.whatsapp}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-[#B8A16A]" />
                  <span className="font-mono">{settings.email}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('contact')}
                className="px-6 py-3.5 rounded-full bg-[#B8A16A] text-[#123C32] font-extrabold text-xs sm:text-sm hover:bg-[#c9b37c] text-center"
              >
                {hs.viewMapBtn || 'View Map & Contact Office'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('donate')}
                className="px-6 py-3.5 rounded-full bg-white/15 text-white font-extrabold text-xs sm:text-sm hover:bg-white/25 text-center"
              >
                {t.hero?.donateBtn || 'Donate Now'}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (activeTab === 'about' || activeTab === 'programmes') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Institutional Heritage Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Arabic College Official Emblem"
            referrerPolicy="no-referrer"
            className="w-24 h-24 object-contain mx-auto"
          />
          <div className="text-xs font-mono text-[#B8A16A] font-extrabold">
            {settings.registrationNumber}
          </div>
          <div>
            <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {settings.collegeName[currentLang] || settings.collegeName.en}
            </h1>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[#171917] dark:text-white/90 leading-relaxed">
            {settings.address[currentLang] || settings.address.en}
          </p>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
          <div className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-3">
            <Compass className="w-7 h-7 text-[#123C32] dark:text-[#B8A16A]" />
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {ap.visionTitle}
            </h2>
            <p className="text-[#171917] dark:text-white/90 font-semibold leading-relaxed">
              {ap.visionBody}
            </p>
          </div>

          <div className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-3">
            <ShieldCheck className="w-7 h-7 text-[#123C32] dark:text-[#B8A16A]" />
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {ap.missionTitle}
            </h2>
            <p className="text-[#171917] dark:text-white/90 font-semibold leading-relaxed">
              {ap.missionBody}
            </p>
          </div>
        </div>

        <IslamicSectionDivider />

        {/* Detailed Programmes Breakdown (Strictly Hifl & Kitab — NO MONTHLY FEE SHOWN) */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {ap.programmesHeading}
            </h2>
            <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
              {ap.programmesSubheading}
            </p>
          </div>

          {programmes.map((prog) => (
            <div
              key={prog.id}
              className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 shadow-sm space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-4">
                <div>
                  <div className="text-xs font-mono text-[#B8A16A] font-extrabold">
                    {prog.code} • {hs.campusBadge}
                  </div>
                  <h3 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {prog.name[currentLang] || prog.name.en}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProgrammeForAdmission(prog.id)}
                  className="px-6 py-3 rounded-full bg-[#123C32] text-[#F7F5EF] text-xs sm:text-sm font-extrabold hover:bg-[#1B4D3E] shrink-0"
                >
                  {ap.applyForProgramme}
                </button>
              </div>

              <p className="text-sm font-semibold text-[#171917] dark:text-white/90 leading-relaxed">
                {prog.description[currentLang] || prog.description.en}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(prog.curriculumHighlights[currentLang] || prog.curriculumHighlights.en).map(
                  (item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-black/10 flex items-center gap-2.5 text-xs sm:text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#123C32] dark:text-[#B8A16A] shrink-0" />
                      <span className="font-bold text-[#171917] dark:text-[#F7F5EF]">{item}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'library') {
    const categories = [
      'All',
      'Syllabus Books',
      'Quranic Sciences',
      'Hadith & Sunnah',
      'Fiqh & Usul',
      'Arabic Language',
      'Islamic Heritage'
    ];

    const syllabusBooksCount = books.filter((b) => b.category === 'Syllabus Books').length;
    const activeGradeMeta = SYLLABUS_GRADES_META.find((g) => g.grade === selectedSyllabusGrade);

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {t.nav.library}
          </h1>
          <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
            {lp.subtitle}
          </p>
        </div>

        {/* Dedicated Syllabus Books (Grade 1 – Grade 7) Feature Banner */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#123C32] via-[#1B4D3E] to-[#123C32] text-[#F7F5EF] border-2 border-[#B8A16A]/60 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/25 border border-[#B8A16A]/45 text-[#B8A16A] text-[11px] font-extrabold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'ta'
                  ? 'பாடத்திட்ட நூல்கள் • தரம் 1 முதல் தரம் 7 வரை'
                  : currentLang === 'ar'
                  ? 'كتب المنهج الدراسي • الصف الأول إلى الصف السابع'
                  : 'Official College Curriculum • Grade 1 to Grade 7'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#F7F5EF]">
              {currentLang === 'ta'
                ? 'பாடத்திட்ட நூல்கள் (Syllabus Books — தரம் 1 முதல் 7 வரை)'
                : currentLang === 'ar'
                ? 'كتب المنهج الدراسي (الصف ١ – ٧)'
                : 'Syllabus Books — Grade 1 to Grade 7'}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#F7F5EF]/90 max-w-2xl leading-relaxed">
              {currentLang === 'ta'
                ? 'ஒவ்வொரு தரத்தையும் (தரம் 1 – 7) திறந்து பாடப்புத்தகங்களை இணைய வழியாகப் படிக்கவும் (Read Online) மற்றும் பதிவிறக்கம் (Download) செய்யவும். (நூல் பதிவேற்றம்: ஆசிரியர்கள் / நிர்வாகம் மட்டும்)'
                : currentLang === 'ar'
                ? 'افتح كل صف دراسي (من الصف ١ إلى الصف ٧) لقراءة الكتب عبر الإنترنت أو تحميلها مباشرة.'
                : 'Explore all 7 academic grades (Grade 1 – Grade 7). Read syllabus books online or download copies directly. (Book uploads restricted to authorised college staff)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setLibraryCategory('Syllabus Books');
                setSelectedSyllabusGrade(null);
              }}
              className="px-5 py-3 rounded-2xl bg-[#B8A16A] hover:bg-[#c9b37c] text-[#123C32] font-extrabold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>
                {currentLang === 'ta'
                  ? `பாடத்திட்ட நூல்களைத் திறக்க (தரம் 1–7) (${syllabusBooksCount})`
                  : currentLang === 'ar'
                  ? `افتح كتب المنهج (الصف ١–٧) (${syllabusBooksCount})`
                  : `Open Syllabus Books (Grades 1–7) (${syllabusBooksCount})`}
              </span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white dark:bg-[#152E26] p-5 rounded-3xl border border-black/10 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#123C32] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder={lp.searchPlaceholder}
              aria-label={lp.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/20 text-xs sm:text-sm font-semibold bg-[#F7F5EF]/70 dark:bg-black/20"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center md:justify-end">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setLibraryCategory(cat);
                  if (cat !== 'Syllabus Books') {
                    setSelectedSyllabusGrade(null);
                  }
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  libraryCategory === cat
                    ? cat === 'Syllabus Books'
                      ? 'bg-[#B8A16A] text-[#123C32] shadow-sm ring-2 ring-[#123C32]'
                      : 'bg-[#123C32] text-[#F7F5EF]'
                    : cat === 'Syllabus Books'
                    ? 'bg-[#B8A16A]/25 text-[#123C32] dark:text-[#B8A16A] border border-[#B8A16A] hover:bg-[#B8A16A]/40'
                    : 'bg-[#F7F5EF] dark:bg-white/10 text-[#123C32] dark:text-white hover:bg-[#123C32]/15'
                }`}
              >
                {lp.categories?.[cat] || cat}
              </button>
            ))}
          </div>
        </div>

        {/* SYLLABUS BOOKS — 7 BEAUTIFUL GRADE CARDS (GRADE 1 TO GRADE 7) */}
        {libraryCategory === 'Syllabus Books' && selectedSyllabusGrade === null && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#152E26] p-5 rounded-3xl border border-[#B8A16A]/40">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {currentLang === 'ta'
                    ? 'பாடத்திட்ட நூல்கள் — தரம் 1 முதல் தரம் 7 வரை தேர்ந்தெடுக்கவும்'
                    : currentLang === 'ar'
                    ? 'كتب المنهج الدراسي — اختر الصف الدراسي (١ – ٧)'
                    : 'Select a Syllabus Grade (Grade 1 – Grade 7)'}
                </h2>
                <p className="text-xs font-semibold text-[#171917]/75 dark:text-white/75 mt-1">
                  {currentLang === 'ta'
                    ? 'எந்தவொரு தரத்தையும் கிளிக் செய்து அந்தத் தரத்திற்கான அனைத்து பாடப்புத்தகங்களையும் ஆன்லைனில் படிக்கலாம் மற்றும் பதிவிறக்கம் செய்யலாம்.'
                    : currentLang === 'ar'
                    ? 'اضغط على أي صف لعرض جميع الكتب الدراسية الخاصة به وقراءتها عبر الإنترنت أو تنزيلها.'
                    : 'Click on any grade below to open its syllabus books for online reading and download.'}
                </p>
              </div>
              <div className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A] bg-[#F7F5EF] dark:bg-black/25 px-4 py-2 rounded-2xl border border-[#B8A16A]/40 shrink-0">
                {isStaffLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => onOpenStaffSyllabusUpload?.(1)}
                    className="text-[#123C32] dark:text-[#B8A16A] underline cursor-pointer font-extrabold"
                  >
                    + Staff Portal: Upload New Syllabus Books
                  </button>
                ) : (
                  <span>
                    {currentLang === 'ta'
                      ? 'நூல் பதிவேற்றம்: ஆசிரியர்கள் (Staff) மட்டும்'
                      : 'Book Upload: Authorised Staff Only'}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SYLLABUS_GRADES_META.map((item) => {
                const gradeBooks = books.filter(
                  (b) => b.category === 'Syllabus Books' && b.syllabusGrade === item.grade
                );
                return (
                  <div
                    key={item.grade}
                    onClick={() => setSelectedSyllabusGrade(item.grade)}
                    className="group cursor-pointer bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#123C32]/15 dark:border-[#B8A16A]/25 hover:border-[#B8A16A] p-6 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between relative overflow-hidden"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#123C32] text-[#B8A16A] font-mono text-xs font-extrabold shadow-xs">
                          <GraduationCap className="w-4 h-4" />
                          <span>
                            {currentLang === 'ta'
                              ? `தரம் ${item.grade}`
                              : currentLang === 'ar'
                              ? `الصف ${item.grade}`
                              : `Grade ${item.grade}`}
                          </span>
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#B8A16A]/20 text-[#123C32] dark:text-[#B8A16A] font-mono text-xs font-extrabold">
                          {gradeBooks.length}{' '}
                          {currentLang === 'ta'
                            ? 'நூல்கள்'
                            : currentLang === 'ar'
                            ? 'كتب'
                            : gradeBooks.length === 1
                            ? 'Book'
                            : 'Books'}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] group-hover:text-[#1B4D3E] dark:group-hover:text-[#B8A16A] transition-colors">
                        {item.title[currentLang] || item.title.en}
                      </h3>

                      <p className="text-xs font-semibold text-[#171917]/80 dark:text-white/80 leading-relaxed">
                        {item.subtitle[currentLang] || item.subtitle.en}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                      <span>
                        {currentLang === 'ta'
                          ? `தரம் ${item.grade} நூல்களைத் திறக்க`
                          : currentLang === 'ar'
                          ? `افتح كتب الصف ${item.grade}`
                          : `Open Grade ${item.grade} Books`}
                      </span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SELECTED SYLLABUS GRADE HEADER BAR (WHEN A GRADE 1–7 IS OPENED) */}
        {libraryCategory === 'Syllabus Books' && selectedSyllabusGrade !== null && (
          <div className="bg-white dark:bg-[#152E26] p-5 sm:p-6 rounded-3xl border-2 border-[#B8A16A] shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedSyllabusGrade(null)}
                className="px-4 py-2 rounded-xl bg-[#F7F5EF] dark:bg-white/10 text-[#123C32] dark:text-[#F7F5EF] text-xs font-extrabold hover:bg-[#123C32] hover:text-[#F7F5EF] transition-colors cursor-pointer"
              >
                ←{' '}
                {currentLang === 'ta'
                  ? 'அனைத்து 7 தரங்களுக்கும் திரும்புக (தரம் 1 – 7)'
                  : currentLang === 'ar'
                  ? 'العودة إلى جميع الصفوف (١ – ٧)'
                  : 'Back to All 7 Grades (Grade 1 – 7)'}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {([1, 2, 3, 4, 5, 6, 7] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedSyllabusGrade(g)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold transition-all cursor-pointer ${
                      selectedSyllabusGrade === g
                        ? 'bg-[#123C32] text-[#B8A16A] shadow-sm'
                        : 'bg-[#F7F5EF] dark:bg-white/10 text-[#123C32] dark:text-white hover:bg-[#123C32]/15'
                    }`}
                  >
                    {currentLang === 'ta' ? `தரம் ${g}` : `G${g}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-black/10 dark:border-white/10">
              <div>
                <div className="text-xs font-mono font-extrabold text-[#B8A16A] uppercase">
                  {currentLang === 'ta'
                    ? `பாடத்திட்ட நூல்கள் • தரம் ${selectedSyllabusGrade}`
                    : `Syllabus Curriculum • Grade ${selectedSyllabusGrade}`}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {activeGradeMeta?.title[currentLang] || activeGradeMeta?.title.en}
                </h2>
                <p className="text-xs font-semibold text-[#171917]/80 dark:text-white/80 mt-0.5">
                  {activeGradeMeta?.subtitle[currentLang] || activeGradeMeta?.subtitle.en}
                </p>
              </div>

              {isStaffLoggedIn ? (
                <button
                  type="button"
                  onClick={() => onOpenStaffSyllabusUpload?.(selectedSyllabusGrade)}
                  className="px-4 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] text-xs font-extrabold shadow-sm shrink-0 cursor-pointer"
                >
                  + Add / Upload Book to Grade {selectedSyllabusGrade} (Staff)
                </button>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-[#F7F5EF] dark:bg-black/25 border border-black/10 text-[11px] font-bold text-[#123C32] dark:text-[#B8A16A] shrink-0">
                  {currentLang === 'ta'
                    ? 'ஆன்லைனில் படிக்க & பதிவிறக்க • (பதிவேற்றம்: Staff மட்டும்)'
                    : 'Readable Online & Downloadable • (Staff Upload Only)'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Book Card Grid (Shown for All/Other categories OR when a specific Syllabus Grade 1–7 is opened) */}
        {(libraryCategory !== 'Syllabus Books' || selectedSyllabusGrade !== null) && (
          <>
            {filteredBooks.length === 0 ? (
              <div className="p-10 text-center bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-3">
                <div className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {currentLang === 'ta'
                    ? 'இந்தப் பிரிவில் இன்னும் நூல்கள் சேர்க்கப்படவில்லை.'
                    : 'No books found in this section yet.'}
                </div>
                {isStaffLoggedIn && selectedSyllabusGrade && (
                  <button
                    type="button"
                    onClick={() => onOpenStaffSyllabusUpload?.(selectedSyllabusGrade)}
                    className="px-5 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-extrabold cursor-pointer"
                  >
                    + Upload First Book for Grade {selectedSyllabusGrade}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <div
                    key={book.id}
                    className="bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div>
                      {book.coverImageUrl ? (
                        <div className="h-48 relative overflow-hidden bg-[#0F291E] border-b-2 border-[#B8A16A]">
                          <img
                            src={book.coverImageUrl}
                            alt={book.title[currentLang] || book.title.en}
                            className="w-full h-full object-cover"
                          />
                          {book.syllabusGrade && (
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#123C32]/90 text-[#B8A16A] font-mono text-[11px] font-extrabold border border-[#B8A16A]/50">
                              {currentLang === 'ta' ? `தரம் ${book.syllabusGrade}` : `Grade ${book.syllabusGrade}`}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="h-48 bg-gradient-to-br from-[#123C32] via-[#1B4D3E] to-[#0D2B24] p-5 flex flex-col justify-between text-[#F7F5EF] relative border-b-2 border-[#B8A16A]">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#B8A16A]">
                            <span className="truncate">{lp.categories?.[book.category] || book.category}</span>
                            {book.syllabusGrade && (
                              <span className="px-2 py-0.5 rounded bg-black/30 text-[#B8A16A] font-mono shrink-0">
                                {currentLang === 'ta' ? `தரம் ${book.syllabusGrade}` : `Grade ${book.syllabusGrade}`}
                              </span>
                            )}
                          </div>
                          <div className="my-auto text-center px-2">
                            <div className="font-serif font-bold text-base text-[#F7F5EF] line-clamp-2">
                              {book.title.ar}
                            </div>
                            <div className="text-xs font-semibold text-[#B8A16A] mt-1 line-clamp-1">
                              {book.title[currentLang] || book.title.en}
                            </div>
                          </div>
                          <div className="flex justify-between items-center text-[11px] text-white/90 font-mono">
                            <span className="truncate">{book.languageLabel}</span>
                            {book.pages && (
                              <span className="shrink-0">
                                {book.pages} {lp.pagesLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                            {lp.categories?.[book.category] || book.category}
                          </span>
                          {book.syllabusGrade && (
                            <span className="text-[11px] font-mono font-extrabold px-2 py-0.5 rounded-md bg-[#123C32]/10 dark:bg-white/10 text-[#123C32] dark:text-[#B8A16A]">
                              {currentLang === 'ta' ? `தரம் ${book.syllabusGrade}` : `Grade ${book.syllabusGrade}`}
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif font-bold text-base text-[#123C32] dark:text-[#F7F5EF]">
                          {book.title[currentLang] || book.title.en}
                        </h3>
                        <div className="text-xs font-bold text-[#B8A16A]">
                          {book.author[currentLang] || book.author.en}
                        </div>
                        <p className="text-xs font-semibold text-[#171917] dark:text-white/85 line-clamp-3 leading-relaxed">
                          {book.description[currentLang] || book.description.en}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBook(book)}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#123C32]/30 text-xs font-extrabold text-[#123C32] dark:text-[#F7F5EF] hover:bg-[#123C32] hover:text-[#F7F5EF] transition-colors text-center cursor-pointer"
                      >
                        {currentLang === 'ta'
                          ? 'ஆன்லைனில் படிக்க'
                          : currentLang === 'ar'
                          ? 'اقرأ عبر الإنترنت'
                          : 'Read Online'}
                      </button>
                      {book.downloadAllowed ? (
                        <button
                          type="button"
                          onClick={() => handleDownloadBook(book)}
                          className="px-3.5 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-[#1B4D3E] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-[#B8A16A]" />
                          <span>{lp.downloadBtn}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#171917]/60 dark:text-white/60">
                          {lp.referenceOnly}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Online Book Reader & Details Modal */}
        {selectedBook && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <div className="bg-white dark:bg-[#152E26] rounded-3xl max-w-3xl w-full p-5 sm:p-8 space-y-5 shadow-2xl border-2 border-[#B8A16A]/60 max-h-[92vh] flex flex-col">
              <div className="flex justify-between items-start gap-4 border-b border-black/10 dark:border-white/10 pb-4 shrink-0">
                <div className="flex items-start gap-4">
                  {selectedBook.coverImageUrl && (
                    <img
                      src={selectedBook.coverImageUrl}
                      alt={selectedBook.title[currentLang] || selectedBook.title.en}
                      className="w-16 h-22 sm:w-20 sm:h-28 object-cover rounded-xl border-2 border-[#B8A16A] shrink-0"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#B8A16A]">
                      <span>{lp.categories?.[selectedBook.category] || selectedBook.category}</span>
                      {selectedBook.syllabusGrade && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#123C32] text-[#B8A16A] font-mono text-[11px]">
                          {currentLang === 'ta'
                            ? `தரம் ${selectedBook.syllabusGrade}`
                            : `Grade ${selectedBook.syllabusGrade}`}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
                      {selectedBook.title[currentLang] || selectedBook.title.en}
                    </h3>
                    <div className="text-xs font-bold text-[#171917]/80 dark:text-white/80 mt-0.5">
                      {selectedBook.author[currentLang] || selectedBook.author.en}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-[#123C32] dark:text-[#B8A16A] mt-1">
                      {lp.languageLabel}: {selectedBook.languageLabel} · {lp.pagesLabel}:{' '}
                      {selectedBook.pages || '—'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  aria-label={lp.closeBtn}
                  className="p-2 rounded-xl bg-[#F7F5EF] dark:bg-white/10 hover:bg-black/10 shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Online Reading Pane (Supports PDF Viewer + Text Reader with Font Controls) */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7F5EF] dark:bg-black/30 px-4 py-2.5 rounded-2xl border border-black/10">
                  <span className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                    {currentLang === 'ta'
                      ? 'ஆன்லைன் வாசிப்புப் பகுதி (Online Reader)'
                      : currentLang === 'ar'
                      ? 'القارئ الإلكتروني للكتاب'
                      : 'Online Book Reader & Study Notes'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReaderFontSize((s) => Math.max(12, s - 2))}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#152E26] border border-black/15 text-xs font-mono font-extrabold"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderFontSize((s) => Math.min(24, s + 2))}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#152E26] border border-black/15 text-xs font-mono font-extrabold"
                    >
                      A+
                    </button>
                  </div>
                </div>

                {selectedBook.pdfDataUrl &&
                  selectedBook.pdfDataUrl.startsWith('data:application/pdf') && (
                    <div className="w-full h-96 rounded-2xl overflow-hidden border-2 border-[#123C32]/20 bg-black/5">
                      <iframe
                        title={selectedBook.title.en}
                        src={selectedBook.pdfDataUrl}
                        className="w-full h-full border-0"
                      />
                    </div>
                  )}

                <div
                  style={{ fontSize: `${readerFontSize}px` }}
                  className="p-5 sm:p-6 rounded-2xl bg-[#F7F5EF]/80 dark:bg-black/25 border border-[#B8A16A]/35 text-[#171917] dark:text-[#F7F5EF] leading-relaxed whitespace-pre-line font-semibold space-y-4"
                >
                  <div className="font-serif font-bold text-lg text-[#123C32] dark:text-[#B8A16A] border-b border-black/10 pb-2">
                    {selectedBook.title.ar} — {selectedBook.title[currentLang] || selectedBook.title.en}
                  </div>
                  <p>{selectedBook.description[currentLang] || selectedBook.description.en}</p>
                  {selectedBook.onlineContent && (
                    <div className="pt-3 border-t border-black/10 dark:border-white/10">
                      {selectedBook.onlineContent}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex flex-wrap justify-between items-center gap-3 shrink-0">
                <span className="text-[11px] font-bold text-[#171917]/70 dark:text-white/70">
                  {settings.collegeName[currentLang] || settings.collegeName.en} ({settings.registrationNumber})
                </span>
                <div className="flex items-center gap-2">
                  {selectedBook.downloadAllowed && (
                    <button
                      type="button"
                      onClick={() => handleDownloadBook(selectedBook)}
                      className="px-5 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#B8A16A]" />
                      <span>{lp.downloadBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedBook(null)}
                    className="px-5 py-2.5 rounded-xl border border-black/20 text-xs font-extrabold cursor-pointer"
                  >
                    {lp.closeBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'masoora') {
    const displayedMasoora = approvedMasoora.filter(
      (m) => masooraFilter === 'all' || m.type === masooraFilter
    );

    const filterKeys: ('all' | MasooraItem['type'])[] = [
      'all',
      'question',
      'announcement',
      'event',
      'completed_event',
      'appreciation'
    ];

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {mp.title}
          </h1>
          <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
            {mp.subtitle}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {filterKeys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMasooraFilter(key)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                masooraFilter === key
                  ? 'bg-[#123C32] text-[#F7F5EF]'
                  : 'bg-white dark:bg-[#152E26] text-[#123C32] dark:text-white border border-black/15'
              }`}
            >
              {mp.tabs?.[key] || key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Feed Column */}
          <div className="lg:col-span-2 space-y-4">
            {displayedMasoora.map((item) => (
              <div
                key={item.id}
                className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#171917]/75 dark:text-white/75">
                  <span>
                    <strong className="text-[#123C32] dark:text-[#B8A16A]">
                      {mp.tabs?.[item.type] || item.type}
                    </strong>{' '}
                    · {item.authorName} · {item.createdAt}
                  </span>
                  <button
                    type="button"
                    onClick={() => onReportMasooraItem(item.id)}
                    className="text-xs font-bold text-[#171917]/60 hover:text-red-700 flex items-center gap-1"
                  >
                    <Flag className="w-3 h-3" />
                    <span>{mp.reportBtn}</span>
                  </button>
                </div>

                <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {getMasooraTitle(item)}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-[#171917] dark:text-white/90 leading-relaxed">
                  {getMasooraBody(item)}
                </p>

                {getMasooraAnswer(item) && (
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/50 space-y-1">
                    <div className="text-xs font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                      {mp.officialAnswer} ({item.answeredBy || settings.collegeName[currentLang]}):
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#171917] dark:text-white/90 leading-relaxed">
                      {getMasooraAnswer(item)}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Submit Question or Appreciation Note Form */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 shadow-sm h-fit space-y-4">
            <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {mp.formTitle}
            </h3>
            <p className="text-xs font-semibold text-[#171917]/80 dark:text-white/80">
              {mp.formSubtitle}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPostTitle.trim() || !newPostBody.trim() || !newPostAuthor.trim()) {
                  return;
                }
                onSubmitMasooraPost({
                  type: newPostType,
                  title: newPostTitle.trim(),
                  body: newPostBody.trim(),
                  authorName: newPostAuthor.trim()
                });
                setNewPostTitle('');
                setNewPostBody('');
                setNewPostAuthor('');
              }}
              className="space-y-3 text-xs sm:text-sm"
            >
              <div>
                <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  {mp.categoryLabel}
                </label>
                <select
                  value={newPostType}
                  onChange={(e) => setNewPostType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
                >
                  <option value="question">{mp.optQuestion}</option>
                  <option value="appreciation">{mp.optAppreciation}</option>
                </select>
              </div>
              <div>
                <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  {mp.yourNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newPostAuthor}
                  onChange={(e) => setNewPostAuthor(e.target.value)}
                  placeholder={mp.yourNamePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
                />
              </div>
              <div>
                <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  {mp.subjectLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder={mp.subjectPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
                />
              </div>
              <div>
                <label className="block font-extrabold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  {mp.detailsLabel}
                </label>
                <textarea
                  rows={4}
                  required
                  value={newPostBody}
                  onChange={(e) => setNewPostBody(e.target.value)}
                  placeholder={mp.detailsPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-[#B8A16A]" />
                <span>{mp.submitBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'newsEvents') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="page-title-hover text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {t.nav.newsEvents}
          </h1>
          <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
            {np.subtitle}
          </p>
        </div>

        <div className="space-y-4">
          {publishedNews.map((item) => (
            <div
              key={item.id}
              className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 shadow-sm space-y-2"
            >
              <div className="text-xs font-mono font-bold text-[#B8A16A]">
                {np.categories?.[item.category] || item.category} · {item.publishedAt}
              </div>
              <h3 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {item.title[currentLang] || item.title.en}
              </h3>
              <p className="text-sm font-semibold text-[#171917] dark:text-white/90 leading-relaxed">
                {item.summary[currentLang] || item.summary.en}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Contact & Map View
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
          {t.nav.contact} — {settings.collegeName[currentLang] || settings.collegeName.en}
        </h1>
        <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
          {settings.address[currentLang] || settings.address.en}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-4 text-xs sm:text-sm">
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {cp.coordinatesTitle}
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    {cp.addressLabel}
                  </div>
                  <div className="font-semibold text-[#171917] dark:text-white/90">
                    {settings.address[currentLang] || settings.address.en}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    {cp.phoneLabel}
                  </div>
                  <div className="font-mono font-bold text-[#171917] dark:text-white/90">
                    {settings.phone} | WhatsApp: {settings.whatsapp}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    {cp.emailLabel}
                  </div>
                  <div className="font-mono font-bold text-[#171917] dark:text-white/90">
                    {settings.email}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                    {cp.hoursLabel}
                  </div>
                  <div className="font-semibold text-[#171917] dark:text-white/90">
                    {settings.openingHours[currentLang] || settings.openingHours.en}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Inquiry Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!contactName.trim() || !contactMsg.trim()) {
                return;
              }
              triggerToast('✓');
              setContactName('');
              setContactPhone('');
              setContactMsg('');
            }}
            className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 space-y-4 text-xs sm:text-sm"
          >
            <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {cp.inquiryTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-extrabold mb-1">{cp.nameLabel}</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={cp.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
                />
              </div>
              <div>
                <label className="block font-extrabold mb-1">{cp.phoneInputLabel}</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="075 888 8127"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-mono font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="block font-extrabold mb-1">{cp.msgLabel}</label>
              <textarea
                rows={3}
                required
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder={cp.msgPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/70 dark:bg-black/20 font-semibold"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#123C32] text-[#F7F5EF] font-extrabold hover:bg-[#1B4D3E]"
            >
              {cp.sendBtn}
            </button>
          </form>
        </div>

        {/* Map Embed of Thampalakamam, Trincomalee */}
        <div className="bg-white dark:bg-[#152E26] rounded-3xl border border-black/10 overflow-hidden shadow-sm flex flex-col">
          <div className="p-4 border-b border-black/10 flex items-center justify-between text-xs sm:text-sm">
            <span className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
              {settings.address[currentLang] || settings.address.en}
            </span>
            <a
              href="https://www.openstreetmap.org/?mlat=8.6008&mlon=81.0925#map=14/8.6008/81.0925"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8A16A] font-extrabold hover:underline shrink-0 ms-2"
            >
              {cp.openMapBtn}
            </a>
          </div>
          <iframe
            title="Sirajiyya Arabic College Map — Thampalakamam, Trincomalee"
            src="https://www.openstreetmap.org/export/embed.html?bbox=81.0500%2C8.5700%2C81.1400%2C8.6300&layer=mapnik&marker=8.6008%2C81.0925"
            className="w-full flex-1 min-h-[380px] border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
