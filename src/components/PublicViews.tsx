import React, { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Calendar,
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
  Send,
  Flag,
  CheckCircle2,
  Heart,
  FileText,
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
}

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
  triggerToast
}: PublicViewsProps) {
  // Library state
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryCategory, setLibraryCategory] = useState<string>('All');
  const [selectedBook, setSelectedBook] = useState<LibraryBook | null>(null);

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

  const approvedMasoora = masooraItems.filter((item) => item.status === 'approved');
  const publishedNews = news.filter((n) => n.published);

  const filteredBooks = books.filter((b) => {
    const matchesCat = libraryCategory === 'All' || b.category === libraryCategory;
    const q = librarySearch.toLowerCase().trim();
    if (!q) return matchesCat;
    const titleStr = (b.title[currentLang] || b.title.en).toLowerCase();
    const authorStr = (b.author[currentLang] || b.author.en).toLowerCase();
    return matchesCat && (titleStr.includes(q) || authorStr.includes(q) || b.category.toLowerCase().includes(q));
  });

  const handleDownloadBook = (book: LibraryBook) => {
    if (!book.downloadAllowed) {
      triggerToast('This reference volume is currently restricted to on-campus reading.');
      return;
    }
    const content = `SIRAJIYYA ARABIC COLLEGE — DIGITAL LIBRARY\nReg: ${settings.registrationNumber}\nAddress: ${settings.address.en}\n\nTitle: ${book.title.en} (${book.title.ar})\nAuthor: ${book.author.en}\nCategory: ${book.category}\nLanguage: ${book.languageLabel}\n\nSummary:\n${book.description.en}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-${book.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(`Downloaded "${book.title[currentLang] || book.title.en}"`);
  };

  if (activeTab === 'home') {
    return (
      <div className="space-y-16 pb-20">
        {/* Intake Open Announcement Banner */}
        {settings.intakeOpen && (
          <div className="bg-[#1B4D3E] text-[#F7F5EF] border-b border-[#B8A16A]/30 px-4 py-2.5 text-center text-xs">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3">
              <span className="font-semibold text-[#B8A16A]">
                {settings.intakeBannerText[currentLang] || settings.intakeBannerText.en}
              </span>
              <span className="text-white/70 font-mono text-[11px]">
                ({settings.intakeOpenDate} – {settings.intakeCloseDate})
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('admissions')}
                className="px-3 py-1 rounded-full bg-[#B8A16A] text-[#123C32] font-bold text-[11px] hover:bg-[#d1b97e] transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.applyBtn}
              </button>
            </div>
          </div>
        )}

        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-10 sm:pt-16 pb-12 bg-gradient-to-b from-[#123C32]/5 via-[#F7F5EF] to-[#F7F5EF] dark:from-[#0C1F1A] dark:via-[#0F241D] dark:to-[#0F241D]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="inline-flex items-center gap-2 text-[#123C32] dark:text-[#B8A16A] text-xs font-semibold tracking-wide mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#B8A16A]" />
              <span>{t.hero.badge}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{settings.registrationNumber}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] max-w-4xl mx-auto tracking-tight leading-[1.15] balance">
              {t.hero.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#171917]/75 dark:text-[#F7F5EF]/80 max-w-2xl mx-auto font-sans leading-relaxed">
              {t.hero.description}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('admissions')}
                className="px-7 py-3.5 rounded-full text-xs font-bold tracking-wide bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow-lg transition-all flex items-center gap-2.5 border border-[#B8A16A]/40 whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-4 h-4 text-[#B8A16A]" />
                <span>{t.hero.applyBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('fees')}
                className="px-7 py-3.5 rounded-full text-xs font-bold tracking-wide bg-white dark:bg-[#16332A] hover:bg-white/90 text-[#123C32] dark:text-[#F7F5EF] shadow-sm transition-all border border-[#123C32]/20 flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <CreditCard className="w-4 h-4 text-[#B8A16A]" />
                <span>{t.hero.payFeeBtn}</span>
              </button>
            </div>

            {/* Animated Islamic Architectural & Rehal Illustration */}
            <HeroMadrasaIllustration motto={t.tagline} />

            {/* Optional Statistics Strip (Strictly Hidden Unless Admin Populates & Enables It) */}
            {settings.optionalStatsEnabled && (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left rtl:text-right">
                {settings.optionalStats.foundedYear && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/5">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.foundedYear}
                    </div>
                    <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">Established</div>
                  </div>
                )}
                {settings.optionalStats.studentCount && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/5">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.studentCount}
                    </div>
                    <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">Enrolled Students</div>
                  </div>
                )}
                {settings.optionalStats.staffCount && (
                  <div className="p-4 bg-white dark:bg-[#152E26] rounded-2xl border border-black/5">
                    <div className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#B8A16A] font-mono">
                      {settings.optionalStats.staffCount}
                    </div>
                    <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">Academic Faculty</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <IslamicSectionDivider />

        {/* TWO CORE ACADEMIC PROGRAMMES: HIFL & KITAB */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {t.nav.programmes} — Hifl (Hifz) & Kitab (Shareeah)
              </h2>
              <p className="text-xs sm:text-sm text-[#171917]/70 dark:text-white/70 mt-1">
                Sirajiyya Arabic College offers two dedicated residential programmes of sacred learning.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('programmes')}
              className="mt-3 sm:mt-0 text-xs font-bold text-[#123C32] dark:text-[#B8A16A] hover:underline flex items-center gap-1"
            >
              <span>{t.hero.exploreBtn}</span>
              <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programmes.map((prog) => (
              <div
                key={prog.id}
                className="p-7 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 dark:border-[#B8A16A]/20 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-black/50 dark:text-white/60 font-mono mb-2">
                    <span>{prog.code}</span>
                    <span className="font-semibold text-[#123C32] dark:text-[#B8A16A]">
                      Monthly Fee: LKR {(settings.programmeFees[prog.id] || prog.monthlyFeeLkr).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    {prog.name[currentLang] || prog.name.en}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#171917]/80 dark:text-white/80 mt-2 leading-relaxed">
                    {prog.subtitle[currentLang] || prog.subtitle.en}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-[#171917]/75 dark:text-white/75">
                    {(prog.curriculumHighlights[currentLang] || prog.curriculumHighlights.en).map((hl, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B8A16A] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-black/5 dark:border-white/10 flex items-center justify-between">
                  <span className="text-[11px] text-black/55 dark:text-white/55">
                    Thampalakamam Campus • Residential
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProgrammeForAdmission(prog.id)}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[#123C32] text-[#F7F5EF] hover:bg-[#1B4D3E] transition-colors whitespace-nowrap shrink-0"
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
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {t.nav.newsEvents}
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('newsEvents')}
                className="text-xs font-semibold text-[#123C32] dark:text-[#B8A16A] hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {publishedNews.slice(0, 2).map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-[#F7F5EF]/70 dark:bg-black/20 border border-black/5">
                  <div className="text-[11px] text-black/50 dark:text-white/50 font-mono">
                    {item.category} · {item.publishedAt}
                  </div>
                  <div className="font-bold text-xs text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {item.title[currentLang] || item.title.en}
                  </div>
                  <p className="text-xs text-black/70 dark:text-white/70 mt-1 line-clamp-2">
                    {item.summary[currentLang] || item.summary.en}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Digital Library Preview */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {t.nav.library}
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className="text-xs font-semibold text-[#123C32] dark:text-[#B8A16A] hover:underline"
              >
                Browse Books ({books.length})
              </button>
            </div>
            <div className="space-y-3">
              {books.slice(0, 2).map((bk) => (
                <div key={bk.id} className="p-3.5 rounded-2xl bg-[#F7F5EF]/70 dark:bg-black/20 border border-black/5">
                  <div className="text-[11px] text-[#B8A16A] font-semibold">
                    {bk.category} · {bk.languageLabel}
                  </div>
                  <div className="font-bold text-xs text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {bk.title[currentLang] || bk.title.en}
                  </div>
                  <div className="text-[11px] text-black/60 dark:text-white/60 mt-0.5">
                    {bk.author[currentLang] || bk.author.en}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Masoora Community Preview */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {t.nav.masoora}
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('masoora')}
                className="text-xs font-semibold text-[#123C32] dark:text-[#B8A16A] hover:underline"
              >
                Open Community
              </button>
            </div>
            <div className="space-y-3">
              {approvedMasoora.slice(0, 2).map((ms) => (
                <div key={ms.id} className="p-3.5 rounded-2xl bg-[#F7F5EF]/70 dark:bg-black/20 border border-black/5">
                  <div className="text-[11px] text-black/50 dark:text-white/50">
                    {ms.type.toUpperCase()} · {ms.createdAt}
                  </div>
                  <div className="font-bold text-xs text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {ms.title}
                  </div>
                  <p className="text-xs text-black/70 dark:text-white/70 mt-1 line-clamp-2">
                    {ms.answer || ms.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CAMPUS LOCATION & CONTACT BANNER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 bg-[#123C32] text-[#F7F5EF] rounded-3xl shadow-xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-3">
              <div className="text-xs font-mono text-[#B8A16A] uppercase tracking-wider">
                {settings.registrationNumber} • {settings.openingHours[currentLang] || settings.openingHours.en}
              </div>
              <h3 className="text-2xl font-bold font-serif">
                {settings.collegeName[currentLang] || settings.collegeName.en}
              </h3>
              <p className="text-xs sm:text-sm text-[#F7F5EF]/80 leading-relaxed">
                {settings.address[currentLang] || settings.address.en}
              </p>
              <div className="flex flex-wrap gap-5 pt-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span className="font-mono">{settings.phone}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span className="font-mono">{settings.whatsapp}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span className="font-mono">{settings.email}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('contact')}
                className="px-6 py-3 rounded-full bg-[#B8A16A] text-[#123C32] font-bold text-xs text-center hover:bg-[#d1b97e] transition-colors"
              >
                View Map & Contact Office
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('fees')}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs text-center transition-colors"
              >
                Old Student Contribution (சந்தா)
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
          <div className="text-xs font-mono text-[#B8A16A] font-semibold">
            {settings.registrationNumber}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {settings.collegeName[currentLang] || settings.collegeName.en}
          </h1>
          <p className="text-sm text-[#171917]/75 dark:text-white/75 leading-relaxed">
            {settings.address[currentLang] || settings.address.en}
          </p>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
          <div className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 space-y-3">
            <Compass className="w-7 h-7 text-[#123C32] dark:text-[#B8A16A]" />
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Sacred Motto & Vision
            </h2>
            <p className="text-[#171917]/80 dark:text-white/80 leading-relaxed">
              Guided by the principle inscribed on our emblem — <strong>"العلم ليس بسلعة تباع"</strong> (Sacred knowledge is a trust, not a commodity) — Sirajiyya Arabic College is dedicated to preserving the Noble Qur’an and authentic Sunnah in Thampalakamam, Trincomalee, Sri Lanka.
            </p>
          </div>

          <div className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 space-y-3">
            <ShieldCheck className="w-7 h-7 text-[#123C32] dark:text-[#B8A16A]" />
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Academic & Moral Mission
            </h2>
            <p className="text-[#171917]/80 dark:text-white/80 leading-relaxed">
              We cultivate Huffaz and Shareeah scholars of exemplary character (Akhlaq) through our two dedicated academic programmes: <strong>Hifl (Hifz)</strong> and <strong>Kitab (Shareeah)</strong>, serving the Muslim community and wider society in Sri Lanka.
            </p>
          </div>
        </div>

        <IslamicSectionDivider />

        {/* Detailed Programmes Breakdown (Strictly Hifl & Kitab) */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Academic Programmes (Hifl & Kitab)
            </h2>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/65 mt-1">
              Two focused programmes designed for deep mastery of the Noble Qur’an and Islamic Jurisprudence.
            </p>
          </div>

          {programmes.map((prog) => (
            <div
              key={prog.id}
              className="p-8 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 shadow-sm space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-4">
                <div>
                  <div className="text-xs font-mono text-[#B8A16A] font-bold">
                    {prog.code} • Monthly Fee: LKR {(settings.programmeFees[prog.id] || prog.monthlyFeeLkr).toLocaleString()}
                  </div>
                  <h3 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {prog.name[currentLang] || prog.name.en}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProgrammeForAdmission(prog.id)}
                  className="px-6 py-2.5 rounded-full bg-[#123C32] text-[#F7F5EF] text-xs font-bold hover:bg-[#1B4D3E] shrink-0"
                >
                  Apply for {prog.id === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[#171917]/80 dark:text-white/80 leading-relaxed">
                {prog.description[currentLang] || prog.description.en}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(prog.curriculumHighlights[currentLang] || prog.curriculumHighlights.en).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#F7F5EF]/70 dark:bg-black/20 border border-black/5 flex items-center gap-2.5 text-xs"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#123C32] dark:text-[#B8A16A] shrink-0" />
                    <span className="font-medium text-[#171917] dark:text-[#F7F5EF]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'library') {
    const categories = ['All', 'Quranic Sciences', 'Hadith & Sunnah', 'Fiqh & Usul', 'Arabic Language', 'Islamic Heritage'];
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {t.nav.library}
          </h1>
          <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-2">
            Classical Islamic manuscripts, Tajweed primers, Hadith collections, and Arabic grammar texts for Hifl and Kitab students.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white dark:bg-[#152E26] p-5 rounded-3xl border border-[#123C32]/15 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-black/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder="Search books by title, author, or subject..."
              aria-label="Search library books"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/15 text-xs bg-[#F7F5EF]/50 dark:bg-black/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setLibraryCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  libraryCategory === cat
                    ? 'bg-[#123C32] text-[#F7F5EF]'
                    : 'bg-[#F7F5EF] dark:bg-white/5 text-[#171917] dark:text-white/80 hover:bg-[#123C32]/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Book Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* SVG Illuminated Book Cover Thumbnail */}
                <div className="h-44 bg-gradient-to-br from-[#123C32] via-[#1B4D3E] to-[#0D2B24] p-5 flex flex-col justify-between text-[#F7F5EF] relative border-b-2 border-[#B8A16A]">
                  <div className="text-[10px] font-mono text-[#B8A16A] uppercase tracking-wider">
                    {book.category}
                  </div>
                  <div className="my-auto text-center px-2">
                    <div className="font-serif font-bold text-base text-[#F7F5EF] line-clamp-2">
                      {book.title.ar}
                    </div>
                    <div className="text-[11px] text-[#B8A16A] mt-1 line-clamp-1">
                      {book.title.en}
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-white/70 font-mono">
                    <span>{book.languageLabel}</span>
                    {book.pages && <span>{book.pages} pp.</span>}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-serif font-bold text-base text-[#123C32] dark:text-[#F7F5EF]">
                    {book.title[currentLang] || book.title.en}
                  </h3>
                  <div className="text-xs font-medium text-[#B8A16A]">
                    {book.author[currentLang] || book.author.en}
                  </div>
                  <p className="text-xs text-black/70 dark:text-white/70 line-clamp-3 leading-relaxed">
                    {book.description[currentLang] || book.description.en}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBook(book)}
                  className="px-3 py-2 rounded-xl border border-[#123C32]/20 text-xs font-semibold text-[#123C32] dark:text-[#F7F5EF] hover:bg-[#123C32]/5"
                >
                  Details
                </button>
                {book.downloadAllowed ? (
                  <button
                    type="button"
                    onClick={() => handleDownloadBook(book)}
                    className="px-3.5 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#1B4D3E]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#B8A16A]" />
                    <span>Download</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-black/45 dark:text-white/45 italic">
                    Reference Only
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Book Details Modal */}
        {selectedBook && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#152E26] rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-[#B8A16A]/40">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs font-mono text-[#B8A16A]">{selectedBook.category}</div>
                  <h3 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
                    {selectedBook.title[currentLang] || selectedBook.title.en}
                  </h3>
                  <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">
                    {selectedBook.author[currentLang] || selectedBook.author.en}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  aria-label="Close book details"
                  className="p-1.5 rounded-xl hover:bg-black/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-black/80 dark:text-white/80 leading-relaxed">
                {selectedBook.description[currentLang] || selectedBook.description.en}
              </p>
              <div className="text-xs font-mono text-black/60 dark:text-white/60">
                Language: {selectedBook.languageLabel} · Pages: {selectedBook.pages || 'N/A'}
              </div>
              <div className="pt-3 flex justify-end gap-2">
                {selectedBook.downloadAllowed && (
                  <button
                    type="button"
                    onClick={() => handleDownloadBook(selectedBook)}
                    className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-bold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#B8A16A]" />
                    <span>Download Volume</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="px-4 py-2 rounded-xl border border-black/15 text-xs font-semibold"
                >
                  Close
                </button>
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

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            Masoora (மஸூரா / بوابة مسورة) — Community & Consultation
          </h1>
          <p className="text-xs sm:text-sm text-black/70 dark:text-white/70 mt-2">
            Ask scholarly or admission questions, read official college announcements, explore completed events, and view the Appreciation & Thank-You Wall.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { id: 'all', label: 'All Community Posts' },
            { id: 'question', label: 'Questions & Answers' },
            { id: 'announcement', label: 'Announcements' },
            { id: 'event', label: 'Upcoming Events' },
            { id: 'completed_event', label: 'Completed Events' },
            { id: 'appreciation', label: 'Appreciation Wall (Thank You)' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMasooraFilter(tab.id as any)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                masooraFilter === tab.id
                  ? 'bg-[#123C32] text-[#F7F5EF]'
                  : 'bg-white dark:bg-[#152E26] text-[#171917] dark:text-white border border-black/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Feed Column */}
          <div className="lg:col-span-2 space-y-4">
            {displayedMasoora.map((item) => (
              <div
                key={item.id}
                className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-black/55 dark:text-white/55">
                  <span>
                    <strong className="text-[#123C32] dark:text-[#B8A16A] uppercase">
                      {item.type.replace('_', ' ')}
                    </strong>{' '}
                    · {item.authorName} ({item.authorRole}) · {item.createdAt}
                  </span>
                  <button
                    type="button"
                    onClick={() => onReportMasooraItem(item.id)}
                    title="Report post to moderators"
                    className="text-[11px] text-black/40 hover:text-red-700 flex items-center gap-1"
                  >
                    <Flag className="w-3 h-3" />
                    <span>Report</span>
                  </button>
                </div>

                <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-black/80 dark:text-white/80 leading-relaxed">
                  {item.body}
                </p>

                {item.answer && (
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/40 space-y-1">
                    <div className="text-[11px] font-bold text-[#123C32] dark:text-[#B8A16A]">
                      Official Answer by {item.answeredBy || 'College Faculty'}:
                    </div>
                    <p className="text-xs text-black/80 dark:text-white/80 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Submit Question or Appreciation Note Form (Moderated Queue) */}
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 shadow-sm h-fit space-y-4">
            <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Ask a Question or Post Appreciation
            </h3>
            <p className="text-xs text-black/60 dark:text-white/60">
              New submissions enter our moderation queue and appear publicly once approved or answered by authorised staff.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPostTitle.trim() || !newPostBody.trim() || !newPostAuthor.trim()) {
                  triggerToast('Please fill in your name, subject, and message.');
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
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  Post Category
                </label>
                <select
                  value={newPostType}
                  onChange={(e) => setNewPostType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
                >
                  <option value="question">Question for Faculty / Administration</option>
                  <option value="appreciation">Appreciation / Thank-You Wall Note</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  value={newPostAuthor}
                  onChange={(e) => setNewPostAuthor(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  Subject / Question Title *
                </label>
                <input
                  type="text"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="Brief title of your question or note"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#123C32] dark:text-[#F7F5EF] mb-1">
                  Details *
                </label>
                <textarea
                  rows={4}
                  value={newPostBody}
                  onChange={(e) => setNewPostBody(e.target.value)}
                  placeholder="Write your respectful question or appreciation message..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-bold text-xs flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-[#B8A16A]" />
                <span>Submit to Moderation Queue</span>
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
          <h1 className="text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {t.nav.newsEvents}
          </h1>
          <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-1">
            Official bulletins, intake notices, and academic events at Sirajiyya Arabic College.
          </p>
        </div>

        <div className="space-y-4">
          {publishedNews.map((item) => (
            <div
              key={item.id}
              className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 shadow-sm space-y-2"
            >
              <div className="text-xs font-mono text-[#B8A16A]">
                {item.category} · {item.publishedAt}
              </div>
              <h3 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {item.title[currentLang] || item.title.en}
              </h3>
              <p className="text-xs sm:text-sm text-black/75 dark:text-white/75 leading-relaxed">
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
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
          {t.nav.contact} — {settings.collegeName[currentLang] || settings.collegeName.en}
        </h1>
        <p className="text-xs sm:text-sm text-black/70 dark:text-white/70 mt-2">
          {settings.address[currentLang] || settings.address.en}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 space-y-4 text-xs sm:text-sm">
            <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Official Campus Coordinates
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Address</div>
                  <div className="text-black/75 dark:text-white/75">
                    {settings.address[currentLang] || settings.address.en}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Phone & WhatsApp</div>
                  <div className="font-mono text-black/75 dark:text-white/75">
                    Phone: {settings.phone} | WhatsApp: {settings.whatsapp}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Official Email</div>
                  <div className="font-mono text-black/75 dark:text-white/75">{settings.email}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#B8A16A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">Opening Hours</div>
                  <div className="text-black/75 dark:text-white/75">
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
                triggerToast('Please enter your name and inquiry message.');
                return;
              }
              triggerToast('Your message has been logged for the Administration Office.');
              setContactName('');
              setContactPhone('');
              setContactMsg('');
            }}
            className="p-6 bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 space-y-4 text-xs"
          >
            <h3 className="text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Send an Official Inquiry
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="075 888 8127"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Message *</label>
              <textarea
                rows={3}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="How can the Administration Office assist you?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/50 dark:bg-black/20"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#123C32] text-[#F7F5EF] font-bold hover:bg-[#1B4D3E]"
            >
              Send Message
            </button>
          </form>
        </div>

        {/* Map Embed of Thampalakamam, Trincomalee */}
        <div className="bg-white dark:bg-[#152E26] rounded-3xl border border-[#123C32]/15 overflow-hidden shadow-sm flex flex-col">
          <div className="p-4 border-b border-black/5 flex items-center justify-between text-xs">
            <span className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
              No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee
            </span>
            <a
              href="https://www.openstreetmap.org/?mlat=8.6008&mlon=81.0925#map=14/8.6008/81.0925"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8A16A] font-semibold hover:underline"
            >
              Open Full Map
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
