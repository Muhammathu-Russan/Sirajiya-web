import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Search,
  UserCheck,
  Heart,
  FileCheck,
  Lock,
  ChevronRight,
  ChevronLeft,
  Landmark,
  Sparkles
} from 'lucide-react';
import {
  calculateAgeFromDob,
  validateUploadedFileSafety,
  validateAdmissionApplication,
  validateAdmissionWizardStep,
  TAMIL_MANDATORY_DECLARATION_TEXT,
  SANTHA_BLESSING_MESSAGE,
  normalizeIdentifier,
  type LanguageCode,
  type ProgrammeCode,
  type UploadedDocumentMeta,
  type AdmissionApplication,
  type StudentRecord,
  type PaymentTransaction,
  type InvoiceRecord
} from '../logic/collegeRules';
import type { CollegeSettings } from '../data/initialTranslationsAndData';
import { InvoiceCard } from './InvoiceModal';

interface AdmissionsViewProps {
  currentLang: LanguageCode;
  t: Record<string, any>;
  settings: CollegeSettings;
  applications: AdmissionApplication[];
  defaultSection: ProgrammeCode;
  onSubmitApplication: (app: AdmissionApplication, nicNumber: string) => void;
  onLookupApplicationByRef?: (ref: string) => Promise<AdmissionApplication | null>;
  triggerToast: (msg: string) => void;
}

export function AdmissionsView({
  currentLang,
  t,
  settings,
  applications,
  defaultSection,
  onSubmitApplication,
  onLookupApplicationByRef,
  triggerToast
}: AdmissionsViewProps) {
  const adm = t.admission || {};

  // Reference Lookup State
  const [refQuery, setRefQuery] = useState('');
  const [foundApp, setFoundApp] = useState<AdmissionApplication | null>(null);
  const [refError, setRefError] = useState('');

  // Step-by-Step Wizard State (Item 10: Step 1 Student -> Step 2 Guardian -> Step 3 Education -> Step 4 Documents & Declaration)
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [fullName, setFullName] = useState('');
  const [nicOrPostalId, setNicOrPostalId] = useState('');
  const [dob, setDob] = useState('2011-05-15');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [preferredSection, setPreferredSection] = useState<ProgrammeCode>(defaultSection);
  const [educationalQualifications, setEducationalQualifications] = useState('');
  const [prevCollegeName, setPrevCollegeName] = useState('');
  const [prevLastYear, setPrevLastYear] = useState('');
  const [prevJuzMemorised, setPrevJuzMemorised] = useState<number>(0);
  const [guardianName, setGuardianName] = useState('');
  const [relationship, setRelationship] = useState('Father');
  const [guardianProfession, setGuardianProfession] = useState('');
  const [telephone, setTelephone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [tamilDeclaration, setTamilDeclaration] = useState<'ஆம்' | 'இல்லை' | ''>('');
  const [documents, setDocuments] = useState<UploadedDocumentMeta[]>([]);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [submittedApplication, setSubmittedApplication] = useState<AdmissionApplication | null>(null);

  const calculatedAge = useMemo(() => calculateAgeFromDob(dob), [dob]);

  const handleNextWizardStep = () => {
    setFormErrors([]);
    const check = validateAdmissionWizardStep(wizardStep, {
      fullName,
      nicOrPostalId,
      dob,
      permanentAddress,
      preferredSection,
      guardianName,
      relationship,
      guardianProfession,
      telephone,
      whatsapp,
      educationalQualifications,
      tamilDeclaration,
      documents
    });
    if (!check.valid) {
      setFormErrors(check.errors);
      triggerToast(check.errors[0]);
      return;
    }
    if (wizardStep < 4) {
      setWizardStep((prev) => (prev + 1) as 1 | 2 | 3 | 4);
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  const handlePrevWizardStep = () => {
    setFormErrors([]);
    if (wizardStep > 1) {
      setWizardStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    category: UploadedDocumentMeta['category']
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let magicHeaderHex: string | undefined;
    try {
      const slice = file.slice(0, 4);
      const buf = await slice.arrayBuffer();
      magicHeaderHex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    } catch {
      magicHeaderHex = undefined;
    }

    const check = validateUploadedFileSafety({
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      magicHeaderHex
    });

    if (!check.valid) {
      triggerToast(check.error || 'Invalid file upload.');
      return;
    }

    const newDoc: UploadedDocumentMeta = {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      storedPrivateName: check.sanitizedPrivateFilename!,
      mimeType: file.type,
      sizeBytes: file.size,
      category,
      uploadedAt: new Date().toISOString(),
      magicHeaderHex
    };

    setDocuments((prev) => [...prev.filter((d) => d.category !== category), newDoc]);
    triggerToast(`${file.name} ✓`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors([]);

    const validation = validateAdmissionApplication(
      {
        fullName,
        dob,
        permanentAddress,
        preferredSection,
        educationalQualifications,
        previousArabicCollege: {
          collegeName: prevCollegeName,
          lastYearOfStudy: prevLastYear,
          juzMemorised: Number(prevJuzMemorised) || 0
        },
        guardianName,
        relationship,
        guardianProfession,
        telephone,
        whatsapp,
        tamilDeclaration,
        documents
      },
      settings.intakeOpen
    );

    if (!validation.valid) {
      setFormErrors(validation.errors);
      triggerToast(validation.errors[0]);
      return;
    }

    const seq = String(applications.length + 1001);
    const refNumber = `SAC-ADM-2026-${seq}`;
    const nowIso = new Date().toISOString();

    const newApp: AdmissionApplication = {
      id: `app-${Date.now()}`,
      referenceNumber: refNumber,
      fullName: fullName.trim(),
      dob,
      age: validation.calculatedAge || 15,
      permanentAddress: permanentAddress.trim(),
      preferredSection,
      educationalQualifications: educationalQualifications.trim(),
      previousArabicCollege: {
        collegeName: prevCollegeName.trim(),
        lastYearOfStudy: prevLastYear.trim(),
        juzMemorised: Number(prevJuzMemorised) || 0
      },
      guardianName: guardianName.trim(),
      relationship: relationship.trim(),
      guardianProfession: guardianProfession.trim(),
      telephone: telephone.trim(),
      whatsapp: whatsapp.trim(),
      tamilDeclaration: 'ஆம்',
      documents,
      status: 'New application',
      statusHistory: [
        {
          status: 'New application',
          changedBy: 'Online Applicant Portal',
          changedAt: nowIso,
          note: `Submitted online for ${preferredSection} section.`
        }
      ],
      submittedAt: nowIso.slice(0, 16).replace('T', ' ')
    };

    onSubmitApplication(newApp, nicOrPostalId.trim() || refNumber);
    setSubmittedApplication(newApp);
  };

  const nicUploaded = documents.some((d) => d.category === 'nic_postal_id');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="text-xs font-mono text-[#B8A16A] font-extrabold">
          {settings.registrationNumber}
        </div>
        <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
          {adm.title}
        </h1>
        <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
          {adm.subtitle}
        </p>
      </div>

      {/* Check Application Status By Reference Number Only */}
      <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-black/15 shadow-sm space-y-4">
        <h2 className="text-base sm:text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
          {adm.checkStatusTitle}
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const q = refQuery.trim().toUpperCase();
            if (!q) return;

            if (onLookupApplicationByRef) {
              const remoteMatch = await onLookupApplicationByRef(q);
              if (remoteMatch) {
                setFoundApp(remoteMatch);
                setRefError('');
                return;
              }
            }

            const match = applications.find((a) => a.referenceNumber.toUpperCase() === q);
            if (match) {
              setFoundApp(match);
              setRefError('');
            } else {
              setFoundApp(null);
              setRefError(adm.notFoundMsg || 'No application found with that Reference Number.');
            }
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={refQuery}
            onChange={(e) => setRefQuery(e.target.value)}
            placeholder={adm.checkStatusPlaceholder}
            aria-label={adm.checkStatusPlaceholder}
            className="flex-1 px-4 py-2.5 rounded-xl border border-black/20 text-xs sm:text-sm font-mono font-bold bg-[#F7F5EF]/60 dark:bg-black/20"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs sm:text-sm font-extrabold hover:bg-[#1B4D3E] whitespace-nowrap shrink-0"
          >
            {adm.checkStatusBtn || 'Check Status'}
          </button>
        </form>
        {refError && <p className="text-xs sm:text-sm font-bold text-red-700">{refError}</p>}
        {foundApp && (
          <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/50 text-xs sm:text-sm font-semibold space-y-1.5">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                {adm.referenceLabel}: {foundApp.referenceNumber}
              </span>
              <span className="font-extrabold text-emerald-800 dark:text-emerald-400">
                {foundApp.status}
              </span>
            </div>
            <div>
              {foundApp.fullName} • {foundApp.preferredSection === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
            </div>
            {foundApp.interviewDate && (
              <div className="text-[#123C32] dark:text-[#B8A16A] font-extrabold">
                Interview: {foundApp.interviewDate} ({foundApp.interviewTime || '09:30 AM'})
              </div>
            )}
            {foundApp.createdStudentId && (
              <div className="font-mono font-extrabold text-emerald-800">
                Student ID: {foundApp.createdStudentId}
              </div>
            )}
          </div>
        )}
      </div>

      {/* When Intake is Closed */}
      {!settings.intakeOpen ? (
        <div className="p-10 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#B8A16A]/50 text-center space-y-4 shadow-md">
          <Lock className="w-10 h-10 text-[#B8A16A] mx-auto" />
          <h2 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {adm.closedTitle}
          </h2>
          <p className="text-sm font-semibold text-[#171917] dark:text-white/90 max-w-2xl mx-auto leading-relaxed">
            {settings.intakeClosedMessage[currentLang] || settings.intakeClosedMessage.en}
          </p>
        </div>
      ) : submittedApplication ? (
        /* Submission Confirmation Card */
        <div className="p-8 sm:p-10 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#B8A16A] shadow-xl space-y-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase text-[#B8A16A] font-extrabold">
              {adm.recordedBadge}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              {adm.referenceLabel}:{' '}
              <span className="font-mono">{submittedApplication.referenceNumber}</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#171917]/80 dark:text-white/80 max-w-xl mx-auto">
              {adm.saveRefNotice}
            </p>
          </div>

          <div className="max-w-lg mx-auto p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 text-left rtl:text-right text-xs sm:text-sm font-semibold space-y-2 border border-black/15">
            <div>
              <strong>{adm.fullNameLabel}</strong> {submittedApplication.fullName}
            </div>
            <div>
              <strong>{adm.dobLabel}</strong> {submittedApplication.dob} (
              {submittedApplication.age} {adm.yearsUnit})
            </div>
            <div>
              <strong>{adm.sectionLabel}</strong>{' '}
              {submittedApplication.preferredSection === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
            </div>
            <div>
              <strong>{adm.guardianNameLabel}</strong> {submittedApplication.guardianName} (
              {submittedApplication.relationship})
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmittedApplication(null);
              setWizardStep(1);
            }}
            className="px-6 py-2.5 rounded-full bg-[#123C32] text-[#F7F5EF] text-xs sm:text-sm font-extrabold"
          >
            {adm.submitAnotherBtn}
          </button>
        </div>
      ) : (
        /* Step-by-Step Official Admission Application Wizard (Item 10) */
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#152E26] rounded-3xl shadow-xl border border-black/15 overflow-hidden"
        >
          <div className="bg-[#123C32] px-6 sm:px-8 py-5 text-[#F7F5EF] flex flex-wrap justify-between items-center gap-3 border-b-2 border-[#B8A16A]">
            <div>
              <div className="text-xs font-mono font-bold text-[#B8A16A]">
                {adm.intakePeriodLabel}: {settings.intakeOpenDate} – {settings.intakeCloseDate}
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif mt-0.5">
                {adm.formHeader}
              </h2>
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#B8A16A]/40 text-xs font-mono font-extrabold text-[#B8A16A]">
              Step {wizardStep} of 4
            </div>
          </div>

          {/* 4-Step Wizard Progress Stepper */}
          <div className="bg-[#F7F5EF] dark:bg-black/25 px-4 sm:px-8 py-4 border-b border-black/10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  step: 1 as const,
                  title:
                    currentLang === 'ta'
                      ? '1. மாணவர் விபரம்'
                      : currentLang === 'ar'
                      ? '١. بيانات الطالب'
                      : '1. Student Details'
                },
                {
                  step: 2 as const,
                  title:
                    currentLang === 'ta'
                      ? '2. பாதுகாவலர் விபரம்'
                      : currentLang === 'ar'
                      ? '٢. بيانات ولي الأمر'
                      : '2. Guardian Details'
                },
                {
                  step: 3 as const,
                  title:
                    currentLang === 'ta'
                      ? '3. கல்வித் தகைமை'
                      : currentLang === 'ar'
                      ? '٣. المؤهلات العلمية'
                      : '3. Previous Education'
                },
                {
                  step: 4 as const,
                  title:
                    currentLang === 'ta'
                      ? '4. ஆவணங்கள் & உறுதிமொழி'
                      : currentLang === 'ar'
                      ? '٤. المستندات والإقرار'
                      : '4. Documents & Submit'
                }
              ].map((item) => {
                const isCurrent = wizardStep === item.step;
                const isDone = wizardStep > item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      if (item.step < wizardStep) {
                        setFormErrors([]);
                        setWizardStep(item.step);
                      }
                    }}
                    disabled={item.step > wizardStep}
                    className={`px-3 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 border ${
                      isCurrent
                        ? 'bg-[#123C32] text-[#F7F5EF] border-[#B8A16A] shadow-sm'
                        : isDone
                        ? 'bg-emerald-900/10 dark:bg-emerald-400/10 text-[#123C32] dark:text-[#B8A16A] border-[#123C32]/25 cursor-pointer'
                        : 'bg-white/60 dark:bg-white/5 text-[#171917]/45 dark:text-white/40 border-black/10 cursor-not-allowed'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-8 text-xs sm:text-sm">
            {formErrors.length > 0 && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 font-semibold space-y-1">
                <div className="font-extrabold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>{formErrors[0]}</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5">
                  {formErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP 1: Applicant (Student) Personal Details */}
            {wizardStep === 1 && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/15 pb-2">
                    {adm.sec1Title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block font-extrabold mb-1" htmlFor="adm-fullname">
                        {adm.fullNameLabel}
                      </label>
                      <input
                        id="adm-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={adm.fullNamePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-nic">
                        {adm.nicLabel}
                      </label>
                      <input
                        id="adm-nic"
                        type="text"
                        required
                        value={nicOrPostalId}
                        onChange={(e) => setNicOrPostalId(e.target.value)}
                        placeholder={adm.nicPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-dob">
                        {adm.dobLabel}
                      </label>
                      <input
                        id="adm-dob"
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-age">
                        {adm.ageLabel}
                      </label>
                      <input
                        id="adm-age"
                        type="text"
                        readOnly
                        value={calculatedAge !== null ? `${calculatedAge} ${adm.yearsUnit}` : '—'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-black/5 dark:bg-white/5 font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-section">
                        {adm.sectionLabel}
                      </label>
                      <select
                        id="adm-section"
                        value={preferredSection}
                        onChange={(e) => setPreferredSection(e.target.value as ProgrammeCode)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-[#152E26] font-extrabold text-[#123C32] dark:text-[#F7F5EF]"
                      >
                        <option value="Hifl">Hifl (Hifz — ஹிப்ழ் பிரிவு)</option>
                        <option value="Shareeah">Kitab (Shareeah — கிதாப் பிரிவு)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block font-extrabold mb-1" htmlFor="adm-address">
                        {adm.addressLabel}
                      </label>
                      <input
                        id="adm-address"
                        type="text"
                        required
                        value={permanentAddress}
                        onChange={(e) => setPermanentAddress(e.target.value)}
                        placeholder={adm.addressPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={handleNextWizardStep}
                    className="px-7 py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    <span>
                      {currentLang === 'ta'
                        ? 'அடுத்த படி: பாதுகாவலர் விபரம்'
                        : currentLang === 'ar'
                        ? 'الخطوة التالية: بيانات ولي الأمر'
                        : 'Next Step: Guardian Details'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#B8A16A] rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Father / Guardian Details */}
            {wizardStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/15 pb-2">
                    {adm.sec3Title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-guardian">
                        {adm.guardianNameLabel}
                      </label>
                      <input
                        id="adm-guardian"
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-rel">
                        {adm.relationshipLabel}
                      </label>
                      <input
                        id="adm-rel"
                        type="text"
                        required
                        value={relationship}
                        onChange={(e) => setRelationship(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-prof">
                        {adm.professionLabel}
                      </label>
                      <input
                        id="adm-prof"
                        type="text"
                        required
                        value={guardianProfession}
                        onChange={(e) => setGuardianProfession(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-tel">
                        {adm.telephoneLabel}
                      </label>
                      <input
                        id="adm-tel"
                        type="tel"
                        required
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        placeholder="075 888 8127"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-wa">
                        {adm.whatsappLabel}
                      </label>
                      <input
                        id="adm-wa"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+94 75 888 8127"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={handlePrevWizardStep}
                    className="px-6 py-3 rounded-full border border-black/20 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-black/5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>
                      {currentLang === 'ta'
                        ? 'முந்தைய படி'
                        : currentLang === 'ar'
                        ? 'الخطوة السابقة'
                        : 'Previous Step'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextWizardStep}
                    className="px-7 py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    <span>
                      {currentLang === 'ta'
                        ? 'அடுத்த படி: கல்வித் தகைமை'
                        : currentLang === 'ar'
                        ? 'الخطوة التالية: المؤهلات العلمية'
                        : 'Next Step: Educational Details'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#B8A16A] rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Educational Qualifications & Previous Arabic College */}
            {wizardStep === 3 && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/15 pb-2">
                    {adm.sec2Title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3">
                      <label className="block font-extrabold mb-1" htmlFor="adm-edu">
                        {adm.eduLabel}
                      </label>
                      <input
                        id="adm-edu"
                        type="text"
                        required
                        value={educationalQualifications}
                        onChange={(e) => setEducationalQualifications(e.target.value)}
                        placeholder={adm.eduPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-prev-college">
                        {adm.prevCollegeLabel}
                      </label>
                      <input
                        id="adm-prev-college"
                        type="text"
                        value={prevCollegeName}
                        onChange={(e) => setPrevCollegeName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-prev-year">
                        {adm.prevYearLabel}
                      </label>
                      <input
                        id="adm-prev-year"
                        type="text"
                        value={prevLastYear}
                        onChange={(e) => setPrevLastYear(e.target.value)}
                        placeholder="2025"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-extrabold mb-1" htmlFor="adm-juz">
                        {adm.juzLabel}
                      </label>
                      <input
                        id="adm-juz"
                        type="number"
                        min={0}
                        max={30}
                        value={prevJuzMemorised}
                        onChange={(e) => setPrevJuzMemorised(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={handlePrevWizardStep}
                    className="px-6 py-3 rounded-full border border-black/20 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-black/5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>
                      {currentLang === 'ta'
                        ? 'முந்தைய படி'
                        : currentLang === 'ar'
                        ? 'الخطوة السابقة'
                        : 'Previous Step'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextWizardStep}
                    className="px-7 py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    <span>
                      {currentLang === 'ta'
                        ? 'அடுத்த படி: ஆவணங்கள் & உறுதிமொழி'
                        : currentLang === 'ar'
                        ? 'الخطوة التالية: المستندات والإقرار'
                        : 'Next Step: Documents & Declaration'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#B8A16A] rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Required Document Uploads, Summary Review & Mandatory Tamil Declaration */}
            {wizardStep === 4 && (
              <div className="space-y-6">
                {/* Summary Review Box */}
                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/45 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-semibold">
                  <div>
                    <span className="text-black/60 dark:text-white/60">{adm.fullNameLabel}: </span>
                    <strong className="text-[#123C32] dark:text-[#F7F5EF]">{fullName}</strong>
                  </div>
                  <div>
                    <span className="text-black/60 dark:text-white/60">{adm.sectionLabel}: </span>
                    <strong className="text-[#123C32] dark:text-[#B8A16A]">
                      {preferredSection === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-black/60 dark:text-white/60">{adm.guardianNameLabel}: </span>
                    <strong className="text-[#123C32] dark:text-[#F7F5EF]">
                      {guardianName} ({relationship})
                    </strong>
                  </div>
                  <div>
                    <span className="text-black/60 dark:text-white/60">{adm.telephoneLabel}: </span>
                    <strong className="font-mono text-[#123C32] dark:text-[#F7F5EF]">
                      {telephone} / {whatsapp}
                    </strong>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/15 pb-2">
                    {adm.sec4Title}
                  </h3>
                  <p className="font-semibold text-[#171917]/80 dark:text-white/80">
                    {adm.uploadHint}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl border border-black/15 bg-[#F7F5EF]/60 dark:bg-black/20 space-y-2">
                      <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                        {adm.doc1Label}
                      </div>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        aria-label={adm.doc1Label}
                        onChange={(e) => handleFileUpload(e, 'nic_postal_id')}
                        className="text-xs font-semibold w-full"
                      />
                      {nicUploaded && (
                        <div className="text-emerald-800 dark:text-emerald-400 font-extrabold">
                          {adm.attachedBadge}
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl border border-black/15 bg-[#F7F5EF]/60 dark:bg-black/20 space-y-2">
                      <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                        {adm.doc2Label}
                      </div>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        aria-label={adm.doc2Label}
                        onChange={(e) => handleFileUpload(e, 'educational_certificate')}
                        className="text-xs font-semibold w-full"
                      />
                    </div>

                    <div className="p-4 rounded-2xl border border-black/15 bg-[#F7F5EF]/60 dark:bg-black/20 space-y-2">
                      <div className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                        {adm.doc3Label}
                      </div>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        aria-label={adm.doc3Label}
                        onChange={(e) => handleFileUpload(e, 'other_document')}
                        className="text-xs font-semibold w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Mandatory Tamil Declaration */}
                <div className="p-6 rounded-2xl bg-[#123C32]/5 dark:bg-white/5 border-2 border-[#B8A16A]/60 space-y-4">
                  <div className="text-xs sm:text-sm font-extrabold text-[#123C32] dark:text-[#F7F5EF] leading-relaxed">
                    {TAMIL_MANDATORY_DECLARATION_TEXT}
                  </div>

                  <div className="flex items-center gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-extrabold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                      <input
                        type="radio"
                        name="tamilDeclaration"
                        value="ஆம்"
                        checked={tamilDeclaration === 'ஆம்'}
                        onChange={() => setTamilDeclaration('ஆம்')}
                        className="w-4 h-4 text-[#123C32]"
                      />
                      <span>ஆம்</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer font-extrabold text-sm text-red-800 dark:text-red-400">
                      <input
                        type="radio"
                        name="tamilDeclaration"
                        value="இல்லை"
                        checked={tamilDeclaration === 'இல்லை'}
                        onChange={() => setTamilDeclaration('இல்லை')}
                        className="w-4 h-4 text-red-700"
                      />
                      <span>இல்லை</span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-black/10">
                  <button
                    type="button"
                    onClick={handlePrevWizardStep}
                    className="px-6 py-3 rounded-full border border-black/20 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-black/5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>
                      {currentLang === 'ta'
                        ? 'முந்தைய படி'
                        : currentLang === 'ar'
                        ? 'الخطوة السابقة'
                        : 'Previous Step'}
                    </span>
                  </button>

                  <button
                    type="submit"
                    disabled={tamilDeclaration !== 'ஆம்'}
                    className={`px-8 py-4 rounded-full text-xs sm:text-sm font-extrabold shadow-lg transition-all flex items-center gap-2 ${
                      tamilDeclaration === 'ஆம்'
                        ? 'bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] cursor-pointer active:scale-[0.97]'
                        : 'bg-black/20 text-black/45 cursor-not-allowed'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 text-[#B8A16A]" />
                    <span>{adm.submitBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

interface FeeAndSanthaViewProps {
  currentLang: LanguageCode;
  t: Record<string, any>;
  settings: CollegeSettings;
  students: StudentRecord[];
  transactions: PaymentTransaction[];
  onLookupStudentByIdentifier?: (query: string) => Promise<StudentRecord | null>;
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
  triggerToast: (msg: string) => void;
}

export function FeeAndSanthaView({
  currentLang,
  t,
  settings,
  students,
  transactions,
  onLookupStudentByIdentifier,
  onRecordStudentFeePayment,
  onRecordSanthaContribution
}: FeeAndSanthaViewProps) {
  const fp = t.feePortal || {};
  const [mode, setMode] = useState<'student_fee' | 'santha'>('student_fee');

  // Student Fee Lookup State (Rate-limited — NEVER lists students publicly)
  const [lookupInput, setLookupInput] = useState('');
  const [lookupAttempts, setLookupAttempts] = useState(0);
  const [matchedStudent, setMatchedStudent] = useState<StudentRecord | null>(null);
  const [lookupMessage, setLookupMessage] = useState('');
  const [monthsToPay, setMonthsToPay] = useState<number>(1);
  const [customFeeAmount, setCustomFeeAmount] = useState<string>('');
  const [transferReference, setTransferReference] = useState('');
  const [activeInvoice, setActiveInvoice] = useState<InvoiceRecord | null>(null);

  // Manual Student Fee Entry State (when Student ID is not found via Auto-Lookup or user prefers Manual Input)
  const [showManualStudentEntry, setShowManualStudentEntry] = useState(false);
  const [manualStName, setManualStName] = useState('');
  const [manualStIdOrNic, setManualStIdOrNic] = useState('');
  const [manualStProgramme, setManualStProgramme] = useState<ProgrammeCode>('Hifl');
  const [manualStAmount, setManualStAmount] = useState<string>(
    String(settings.programmeFees.Hifl || 4500)
  );
  const [manualStMethod, setManualStMethod] = useState<PaymentTransaction['method']>(
    'Bank Transfer Verified'
  );
  const [manualStRef, setManualStRef] = useState('');

  // Old Student Contribution (சந்தா) State
  const [santhaName, setSanthaName] = useState('');
  const [santhaNic, setSanthaNic] = useState('');
  const [santhaAmount, setSanthaAmount] = useState('');
  const [santhaMethod, setSanthaMethod] = useState<PaymentTransaction['method']>(
    'Bank Transfer Verified'
  );

  const handleStudentLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupAttempts >= 15) {
      setLookupMessage('Too many lookup attempts. Please wait a moment and try again.');
      return;
    }
    setLookupAttempts((prev) => prev + 1);

    const q = normalizeIdentifier(lookupInput);
    if (!q) {
      setLookupMessage(fp.notFoundMsg);
      return;
    }

    if (onLookupStudentByIdentifier) {
      const remoteFound = await onLookupStudentByIdentifier(q);
      if (remoteFound) {
        setMatchedStudent(remoteFound);
        setShowManualStudentEntry(false);
        setLookupMessage('');
        setCustomFeeAmount(String(remoteFound.monthlyFeeLkr));
        setActiveInvoice(null);
        return;
      }
    }

    const found = students.find(
      (s) =>
        normalizeIdentifier(s.studentId) === q || normalizeIdentifier(s.nicOrPostalId) === q
    );

    if (found) {
      setMatchedStudent(found);
      setShowManualStudentEntry(false);
      setLookupMessage('');
      setCustomFeeAmount(String(found.monthlyFeeLkr));
      setActiveInvoice(null);
    } else {
      setMatchedStudent(null);
      setManualStIdOrNic(lookupInput.trim());
      setLookupMessage(fp.notFoundMsg);
    }
  };

  const studentHistory = useMemo(() => {
    if (!matchedStudent) return [];
    return transactions.filter((tx) => tx.studentId === matchedStudent.studentId);
  }, [matchedStudent, transactions]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="no-print text-center max-w-3xl mx-auto">
        <span className="text-xs font-mono text-[#B8A16A] font-extrabold uppercase">
          {fp.officeBadge} • {settings.registrationNumber}
        </span>
        <div>
          <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-1">
            {fp.title}
          </h1>
        </div>
        <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 mt-2">
          {fp.subtitle}
        </p>
      </div>

      {/* Mode Switcher (Hidden when printing invoice — Item 6) */}
      <div className="no-print flex justify-center">
        <div className="inline-flex p-1.5 rounded-2xl bg-white dark:bg-[#152E26] border border-black/15 shadow-sm gap-1">
          <button
            type="button"
            onClick={() => {
              setMode('student_fee');
              setActiveInvoice(null);
            }}
            className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'student_fee'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            {fp.studentTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('santha');
              setActiveInvoice(null);
            }}
            className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'santha'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            {fp.santhaTab}
          </button>
        </div>
      </div>

      {/* Generated Official Invoice Display */}
      {activeInvoice && (
        <div className="space-y-4">
          <div className="no-print p-4 rounded-2xl bg-emerald-900 text-[#F7F5EF] text-center shadow-lg border border-[#B8A16A]">
            <div className="text-base sm:text-lg font-serif font-extrabold text-[#B8A16A]">
              {SANTHA_BLESSING_MESSAGE}
            </div>
            <div className="text-xs font-bold text-white/95 mt-0.5">
              #{activeInvoice.invoiceNumber}
            </div>
          </div>
          <InvoiceCard
            invoice={activeInvoice}
            language={currentLang}
            inline
            onClose={() => setActiveInvoice(null)}
          />
        </div>
      )}

      {/* Payment Options & Forms (Strictly hidden when printing an invoice — Item 6) */}
      <div className="no-print">
      {mode === 'student_fee' ? (
        <div className="space-y-8">
          {/* Rate-Limited Student Lookup Box + Manual Entry Toggle */}
          <div className="bg-white dark:bg-[#152E26] p-6 sm:p-8 rounded-3xl shadow-xl border border-black/15 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <label className="block text-xs sm:text-sm font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                {fp.lookupLabel} *
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowManualStudentEntry((prev) => !prev);
                  if (!showManualStudentEntry) {
                    setMatchedStudent(null);
                  }
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#123C32]/10 dark:bg-white/10 text-[#123C32] dark:text-[#B8A16A] text-xs font-extrabold hover:bg-[#123C32]/20 transition-colors cursor-pointer"
              >
                {showManualStudentEntry
                  ? currentLang === 'ta'
                    ? '← தானியங்கி மாணவர் தேடல்'
                    : '← Use Automatic Student ID Lookup'
                  : currentLang === 'ta'
                  ? '+ மாணவர் விபரங்களை கைமுறையாக உள்ளிட (Manual Input)'
                  : '+ Enter Student Details Manually'}
              </button>
            </div>

            <form onSubmit={handleStudentLookup} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-[#123C32] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder={fp.lookupPlaceholder}
                    aria-label={fp.lookupLabel}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-black/25 text-sm font-mono font-bold bg-[#F7F5EF]/60 dark:bg-black/20"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3.5 rounded-2xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-[#B8A16A]" />
                  <span>{fp.lookupBtn}</span>
                </button>
              </div>
            </form>

            {lookupMessage && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-950 dark:text-amber-200 text-xs sm:text-sm font-bold flex flex-wrap justify-between items-center gap-3">
                <span>{lookupMessage}</span>
                {!showManualStudentEntry && (
                  <button
                    type="button"
                    onClick={() => setShowManualStudentEntry(true)}
                    className="px-4 py-2 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-extrabold shrink-0 cursor-pointer"
                  >
                    {currentLang === 'ta'
                      ? 'கைமுறையாக விபரங்களை உள்ளிடவும்'
                      : 'Enter Student Details Manually →'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Manual Student Fee Input Form */}
          {showManualStudentEntry && !matchedStudent && (
            <div className="bg-white dark:bg-[#152E26] p-6 sm:p-8 rounded-3xl shadow-xl border-2 border-[#B8A16A]/60 space-y-5 text-xs sm:text-sm">
              <div className="border-b border-black/15 pb-3 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <div className="text-xs font-mono font-extrabold text-[#B8A16A] uppercase">
                    Manual Student Fee Entry
                  </div>
                  <h2 className="text-xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                    {currentLang === 'ta'
                      ? 'மாணவர் கட்டணம் — கைமுறைப் பதிவு'
                      : currentLang === 'ar'
                      ? 'إدخال رسوم الطالب يدوياً'
                      : 'Manual Student Fee Payment & Receipt'}
                  </h2>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(manualStAmount);
                  if (!manualStName.trim() || !amt || amt <= 0) return;
                  const inv = onRecordStudentFeePayment({
                    studentId: manualStIdOrNic.trim(),
                    amountLkr: amt,
                    method: manualStMethod,
                    manualStudentName: manualStName.trim(),
                    manualNicOrPostalId: manualStIdOrNic.trim(),
                    manualProgramme: manualStProgramme,
                    transferRef: manualStRef.trim() || undefined
                  });
                  if (inv) {
                    setActiveInvoice(inv);
                    setShowManualStudentEntry(false);
                    setManualStName('');
                    setManualStRef('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-name">
                    {currentLang === 'ta' ? 'மாணவர் முழுப் பெயர் *' : 'Student Full Name *'}
                  </label>
                  <input
                    id="manual-st-name"
                    type="text"
                    required
                    value={manualStName}
                    onChange={(e) => setManualStName(e.target.value)}
                    placeholder="Enter student full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-id">
                    {currentLang === 'ta'
                      ? 'மாணவர் எண் / தேசிய அடையாள அட்டை எண் *'
                      : 'Student ID or NIC / Postal ID *'}
                  </label>
                  <input
                    id="manual-st-id"
                    type="text"
                    required
                    value={manualStIdOrNic}
                    onChange={(e) => setManualStIdOrNic(e.target.value)}
                    placeholder="e.g. SAC-HIFL-2026-0001 or NIC"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-prog">
                    {fp.programmeLabel || 'Programme Section *'}
                  </label>
                  <select
                    id="manual-st-prog"
                    value={manualStProgramme}
                    onChange={(e) => {
                      const p = e.target.value as ProgrammeCode;
                      setManualStProgramme(p);
                      setManualStAmount(String(settings.programmeFees[p] || 4500));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-[#152E26] font-extrabold"
                  >
                    <option value="Hifl">Hifl (Hifz — ஹிப்ழ் பிரிவு)</option>
                    <option value="Shareeah">Kitab (Shareeah — கிதாப் பிரிவு)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-amt">
                    {fp.amountLabel || 'Fee Amount to Pay (LKR) *'}
                  </label>
                  <input
                    id="manual-st-amt"
                    type="number"
                    min={100}
                    required
                    value={manualStAmount}
                    onChange={(e) => setManualStAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-extrabold"
                  />
                </div>

                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-method">
                    {fp.santhaMethodLabel || 'Payment Method'}
                  </label>
                  <select
                    id="manual-st-method"
                    value={manualStMethod}
                    onChange={(e) => setManualStMethod(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-[#152E26] font-semibold"
                  >
                    <option value="Bank Transfer Verified">
                      {fp.methodBank || 'Direct Bank Transfer / Deposit Slip'}
                    </option>
                    <option value="Manual Cash Receipt">
                      {fp.methodCash || 'Cash / Treasury Office Receipt'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-extrabold mb-1" htmlFor="manual-st-ref">
                    {fp.refLabel || 'Bank Slip / Receipt Reference'}
                  </label>
                  <input
                    id="manual-st-ref"
                    type="text"
                    value={manualStRef}
                    onChange={(e) => setManualStRef(e.target.value)}
                    placeholder={fp.refPlaceholder || 'Optional bank slip reference'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-semibold"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileCheck className="w-4 h-4 text-[#B8A16A]" />
                    <span>{fp.paySubmitBtn || 'Submit Payment & Generate Official Invoice'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Minimal Student Fee Summary & Advance Payment Form */}
          {matchedStudent && (
            <div className="bg-white dark:bg-[#152E26] rounded-3xl shadow-xl border border-black/15 overflow-hidden">
              <div className="bg-[#123C32] text-[#F7F5EF] p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div className="text-xs font-mono font-bold text-[#B8A16A]">
                    {fp.studentIdLabel}: {matchedStudent.studentId}
                  </div>
                  <h2 className="text-2xl font-bold font-serif mt-0.5">
                    {matchedStudent.fullName}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-white/90 mt-0.5">
                    {fp.programmeLabel}:{' '}
                    {matchedStudent.programme === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'} •{' '}
                    {fp.statusLabel}: {matchedStudent.status}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white/80">{fp.monthlyFeeLabel}</div>
                  <div className="text-lg font-mono font-extrabold text-[#B8A16A]">
                    LKR {matchedStudent.monthlyFeeLkr.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/10">
                    <div className="font-bold text-[#171917]/80 dark:text-white/80">
                      {fp.outstandingLabel}
                    </div>
                    <div className="text-xl font-mono font-extrabold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                      LKR {matchedStudent.outstandingBalanceLkr.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/10">
                    <div className="font-bold text-[#171917]/80 dark:text-white/80">
                      {fp.advanceLabel}
                    </div>
                    <div className="text-xl font-mono font-extrabold text-emerald-800 dark:text-emerald-400 mt-1">
                      LKR {matchedStudent.advanceCreditLkr.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/10">
                    <div className="font-bold text-[#171917]/80 dark:text-white/80">
                      {fp.paidThroughLabel}
                    </div>
                    <div className="text-xl font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A] mt-1">
                      {matchedStudent.paidThroughMonth}
                    </div>
                  </div>
                </div>

                {/* Advance Payment Multi-Month Selector */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(customFeeAmount);
                    if (!amt || amt <= 0) {
                      return;
                    }
                    const inv = onRecordStudentFeePayment({
                      studentId: matchedStudent.studentId,
                      amountLkr: amt,
                      method: 'Bank Transfer Verified',
                      transferRef: transferReference.trim() || undefined
                    });
                    if (inv) {
                      setActiveInvoice(inv);
                    }
                  }}
                  className="p-5 rounded-2xl bg-[#F7F5EF]/70 dark:bg-black/20 border border-black/15 space-y-4"
                >
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[#123C32] dark:text-[#F7F5EF]">
                    {fp.settleHeading}
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 6, 12].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setMonthsToPay(m);
                          setCustomFeeAmount(String(matchedStudent.monthlyFeeLkr * m));
                        }}
                        className={`px-3.5 py-2 rounded-xl font-extrabold transition-colors ${
                          monthsToPay === m
                            ? 'bg-[#123C32] text-[#F7F5EF]'
                            : 'bg-white dark:bg-[#152E26] border border-black/20 text-[#123C32] dark:text-white'
                        }`}
                      >
                        {m === 1 ? fp.oneMonthBtn : `${m} ${fp.monthsAdvanceBtn}`} (LKR{' '}
                        {(matchedStudent.monthlyFeeLkr * m).toLocaleString()})
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-extrabold mb-1">{fp.amountLabel}</label>
                      <input
                        type="number"
                        min={500}
                        value={customFeeAmount}
                        onChange={(e) => setCustomFeeAmount(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-black/30 font-mono font-extrabold"
                      />
                    </div>
                    <div>
                      <label className="block font-extrabold mb-1">{fp.refLabel}</label>
                      <input
                        type="text"
                        value={transferReference}
                        onChange={(e) => setTransferReference(e.target.value)}
                        placeholder={fp.refPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-black/30 font-mono font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-md"
                  >
                    {fp.paySubmitBtn}
                  </button>
                </form>

                {/* Payment History */}
                {studentHistory.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-[#123C32] dark:text-[#F7F5EF]">
                      {fp.historyTitle}
                    </h4>
                    <div className="divide-y divide-black/10 border border-black/15 rounded-2xl overflow-hidden">
                      {studentHistory.map((tx) => (
                        <div
                          key={tx.txnId}
                          className="p-3.5 bg-white dark:bg-black/10 flex justify-between items-center font-semibold"
                        >
                          <div>
                            <span className="font-mono font-extrabold text-[#123C32] dark:text-[#B8A16A]">
                              {tx.txnId}
                            </span>{' '}
                            · {tx.description}
                          </div>
                          <div className="font-mono font-extrabold text-emerald-800">
                            LKR {tx.amountLkr.toLocaleString()} ({tx.createdAt.slice(0, 10)})
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Old Student Contribution (சந்தா / Santha) Option */
        <div className="bg-white dark:bg-[#152E26] p-6 sm:p-10 rounded-3xl shadow-xl border border-black/15 space-y-6">
          <div className="flex items-center gap-3 border-b border-black/15 pb-4">
            <Heart className="w-7 h-7 text-[#B8A16A] shrink-0" />
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                {fp.santhaHeading}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#171917]/80 dark:text-white/80">
                {fp.santhaSubheading}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const inv = onRecordSanthaContribution({
                fullName: santhaName,
                nicOrPostalId: santhaNic,
                amountLkr: Number(santhaAmount),
                method: santhaMethod
              });
              if (inv) {
                setActiveInvoice(inv);
                setSanthaName('');
                setSanthaNic('');
                setSanthaAmount('');
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm"
          >
            <div>
              <label className="block font-extrabold mb-1" htmlFor="santha-name">
                {fp.santhaNameLabel}
              </label>
              <input
                id="santha-name"
                type="text"
                required
                value={santhaName}
                onChange={(e) => setSanthaName(e.target.value)}
                placeholder={fp.santhaNamePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
              />
            </div>

            <div>
              <label className="block font-extrabold mb-1" htmlFor="santha-nic">
                {fp.santhaNicLabel}
              </label>
              <input
                id="santha-nic"
                type="text"
                required
                value={santhaNic}
                onChange={(e) => setSanthaNic(e.target.value)}
                placeholder={fp.santhaNicPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-extrabold mb-1" htmlFor="santha-amount">
                {fp.santhaAmountLabel}
              </label>
              <input
                id="santha-amount"
                type="number"
                min={1}
                required
                value={santhaAmount}
                onChange={(e) => setSanthaAmount(e.target.value)}
                placeholder={fp.santhaAmountPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-extrabold"
              />
            </div>

            <div>
              <label className="block font-extrabold mb-1" htmlFor="santha-method">
                {fp.santhaMethodLabel}
              </label>
              <select
                id="santha-method"
                value={santhaMethod}
                onChange={(e) => setSanthaMethod(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-[#152E26] font-semibold"
              >
                <option value="Bank Transfer Verified">{fp.methodBank}</option>
                <option value="Manual Cash Receipt">{fp.methodCash}</option>
              </select>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <FileCheck className="w-4 h-4 text-[#B8A16A]" />
                <span>{fp.santhaSubmitBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
}

interface DonationViewProps {
  currentLang: LanguageCode;
  t: Record<string, any>;
  settings: CollegeSettings;
  onRecordDonation: (params: {
    donorName: string;
    donorPhone: string;
    donorNicOrRef: string;
    purpose: string;
    amountLkr: number;
    method: PaymentTransaction['method'];
    note?: string;
  }) => InvoiceRecord | null;
}

export function DonationView({
  currentLang,
  t,
  settings,
  onRecordDonation
}: DonationViewProps) {
  const dp = t.donationPage || {};
  const fp = t.feePortal || {};

  const purposeOptions = [
    {
      id: 'sadaqah',
      label: dp.purposes?.sadaqah || 'General College Donation (Sadaqah Jariyah)'
    },
    {
      id: 'meals',
      label: dp.purposes?.meals || 'Student Hostel & Daily Meal Sponsorship'
    },
    {
      id: 'zakat',
      label: dp.purposes?.zakat || 'Zakat / Lillah Poor Student Welfare Fund'
    },
    {
      id: 'infrastructure',
      label: dp.purposes?.infrastructure || 'Mosque, Library & Classroom Development'
    }
  ];

  const [selectedPurposeId, setSelectedPurposeId] = useState<string>('sadaqah');
  const [donationAmount, setDonationAmount] = useState<string>('5000');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorNicOrRef, setDonorNicOrRef] = useState('');
  const [donorMethod, setDonorMethod] = useState<PaymentTransaction['method']>(
    'Bank Transfer Verified'
  );
  const [donorNote, setDonorNote] = useState('');
  const [donationInvoice, setDonationInvoice] = useState<InvoiceRecord | null>(null);

  const presetAmounts = [2500, 5000, 10000, 25000, 50000];

  const handleDonationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(donationAmount);
    if (!amt || amt <= 0 || !donorName.trim() || !donorPhone.trim()) return;

    const purposeObj =
      purposeOptions.find((p) => p.id === selectedPurposeId) || purposeOptions[0];

    const inv = onRecordDonation({
      donorName: donorName.trim(),
      donorPhone: donorPhone.trim(),
      donorNicOrRef: donorNicOrRef.trim() || 'WELL-WISHER',
      purpose: purposeObj.label,
      amountLkr: amt,
      method: donorMethod,
      note: donorNote.trim() || undefined
    });

    if (inv) {
      setDonationInvoice(inv);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="no-print text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#123C32]/10 text-[#123C32] dark:text-[#B8A16A] text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-[#B8A16A]" />
          <span>{dp.badge || 'Sadaqah Jariyah • Welfare & Scholarship Endowment'}</span>
        </div>
        <div>
          <h1 className="page-title-hover text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            {dp.title || 'Support Sacred Knowledge & Student Welfare'}
          </h1>
        </div>
        <p className="text-sm font-semibold text-[#171917]/80 dark:text-white/80 leading-relaxed">
          {dp.subtitle}
        </p>
      </div>

      {/* Generated Donation Invoice */}
      {donationInvoice && (
        <div className="space-y-4">
          <div className="no-print p-4 rounded-2xl bg-emerald-900 text-[#F7F5EF] text-center shadow-lg border border-[#B8A16A]">
            <div className="text-base sm:text-lg font-serif font-extrabold text-[#B8A16A]">
              {SANTHA_BLESSING_MESSAGE}
            </div>
            <div className="text-xs font-bold text-white/95 mt-0.5">
              #{donationInvoice.invoiceNumber}
            </div>
          </div>
          <InvoiceCard
            invoice={donationInvoice}
            language={currentLang}
            inline
            onClose={() => setDonationInvoice(null)}
          />
          <div className="no-print text-center">
            <button
              type="button"
              onClick={() => setDonationInvoice(null)}
              className="px-6 py-2.5 rounded-full bg-[#123C32] text-[#F7F5EF] text-xs font-extrabold cursor-pointer"
            >
              {dp.newDonationBtn || '← Make Another Donation'}
            </button>
          </div>
        </div>
      )}

      {/* Donation Payment Form & Bank Details (Hidden when printing receipt) */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form
          onSubmit={handleDonationSubmit}
          className="lg:col-span-2 bg-white dark:bg-[#152E26] p-6 sm:p-8 rounded-3xl shadow-xl border border-black/15 space-y-6 text-xs sm:text-sm"
        >
          {/* 1. Select Donation Purpose */}
          <div className="space-y-3">
            <label className="block font-serif text-base sm:text-lg font-bold text-[#123C32] dark:text-[#F7F5EF]">
              {dp.selectPurposeLabel || '1. Choose Donation Purpose / Fund *'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {purposeOptions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPurposeId(p.id)}
                  className={`p-4 rounded-2xl border text-left rtl:text-right font-extrabold transition-all flex items-start gap-2.5 cursor-pointer ${
                    selectedPurposeId === p.id
                      ? 'bg-[#123C32] text-[#F7F5EF] border-[#B8A16A] shadow-md'
                      : 'bg-[#F7F5EF]/70 dark:bg-black/20 text-[#123C32] dark:text-[#F7F5EF] border-black/15 hover:bg-[#123C32]/5'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      selectedPurposeId === p.id ? 'text-[#B8A16A]' : 'text-[#123C32]'
                    }`}
                  />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Select or Enter Donation Amount */}
          <div className="space-y-3">
            <label
              htmlFor="donation-amount-input"
              className="block font-serif text-base sm:text-lg font-bold text-[#123C32] dark:text-[#F7F5EF]"
            >
              {dp.selectAmountLabel || '2. Select or Enter Donation Amount (LKR) *'}
            </label>
            <div className="flex flex-wrap gap-2">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setDonationAmount(String(amt))}
                  className={`px-4 py-2 rounded-xl font-mono font-extrabold transition-all cursor-pointer ${
                    Number(donationAmount) === amt
                      ? 'bg-[#B8A16A] text-[#123C32] shadow-sm'
                      : 'bg-[#F7F5EF] dark:bg-black/25 text-[#123C32] dark:text-white border border-black/15'
                  }`}
                >
                  LKR {amt.toLocaleString()}
                </button>
              ))}
            </div>
            <input
              id="donation-amount-input"
              type="number"
              min={100}
              required
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              placeholder="Enter amount in LKR"
              className="w-full px-4 py-3 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono text-base font-extrabold text-[#123C32] dark:text-[#B8A16A]"
            />
          </div>

          {/* 3. Donor Information */}
          <div className="space-y-4 pt-2 border-t border-black/10">
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#123C32] dark:text-[#F7F5EF]">
              {dp.donorDetailsTitle || '3. Donor Information (For Official Receipt)'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-extrabold mb-1" htmlFor="donor-name">
                  {dp.donorNameLabel || 'Donor Full Name *'}
                </label>
                <input
                  id="donor-name"
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={dp.donorNamePlaceholder || 'Enter your name'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                />
              </div>

              <div>
                <label className="block font-extrabold mb-1" htmlFor="donor-phone">
                  {dp.donorPhoneLabel || 'Phone / WhatsApp Number *'}
                </label>
                <input
                  id="donor-phone"
                  type="tel"
                  required
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder={dp.donorPhonePlaceholder || '+94 75 888 8127'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-extrabold mb-1" htmlFor="donor-nic">
                  {dp.donorNicLabel || 'NIC / Bank Slip Reference (Optional)'}
                </label>
                <input
                  id="donor-nic"
                  type="text"
                  value={donorNicOrRef}
                  onChange={(e) => setDonorNicOrRef(e.target.value)}
                  placeholder={dp.donorNicPlaceholder || 'Optional reference'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block font-extrabold mb-1" htmlFor="donor-method">
                  {fp.santhaMethodLabel || 'Payment Method'}
                </label>
                <select
                  id="donor-method"
                  value={donorMethod}
                  onChange={(e) => setDonorMethod(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-white dark:bg-[#152E26] font-semibold"
                >
                  <option value="Bank Transfer Verified">
                    {fp.methodBank || 'Direct Bank Transfer / Deposit Slip'}
                  </option>
                  <option value="Manual Cash Receipt">
                    {fp.methodCash || 'Cash / Treasury Office Receipt'}
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-extrabold mb-1" htmlFor="donor-note">
                  {dp.donorNoteLabel || 'Special Prayer Request / Note (Optional)'}
                </label>
                <input
                  id="donor-note"
                  type="text"
                  value={donorNote}
                  onChange={(e) => setDonorNote(e.target.value)}
                  placeholder={dp.donorNotePlaceholder || 'e.g. On behalf of parents...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/25 bg-[#F7F5EF]/60 dark:bg-black/20 font-semibold"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <Heart className="w-4 h-4 text-[#B8A16A]" />
            <span>{dp.submitBtn || 'Complete Donation & Generate Official Receipt'}</span>
          </button>
        </form>

        {/* Official College Bank Endowment Details Sidebar */}
        <div className="bg-[#123C32] text-[#F7F5EF] p-6 sm:p-8 rounded-3xl shadow-xl border border-[#B8A16A]/40 h-fit space-y-5 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[#B8A16A] font-extrabold">
            <Landmark className="w-5 h-5" />
            <span className="font-serif text-lg">Official Endowment Account</span>
          </div>
          <p className="text-[#F7F5EF]/90 leading-relaxed">
            All online donations and Sadaqah Jariyah contributions are directly credited to the official treasury of{' '}
            <strong>{settings.collegeName[currentLang] || settings.collegeName.en}</strong>.
          </p>
          <div className="p-4 rounded-2xl bg-black/25 border border-[#B8A16A]/30 space-y-2.5 font-mono text-xs">
            <div>
              <div className="text-[#B8A16A] text-[11px]">Bank Name</div>
              <div className="font-extrabold">{settings.bankDetails.bankName}</div>
            </div>
            <div>
              <div className="text-[#B8A16A] text-[11px]">Account Name</div>
              <div className="font-extrabold">{settings.bankDetails.accountName}</div>
            </div>
            <div>
              <div className="text-[#B8A16A] text-[11px]">Account / Treasury Contact</div>
              <div className="font-extrabold">{settings.bankDetails.accountNumber}</div>
            </div>
            <div>
              <div className="text-[#B8A16A] text-[11px]">Branch</div>
              <div className="font-extrabold">{settings.bankDetails.branch}</div>
            </div>
          </div>
          <div className="pt-2 border-t border-white/15 text-xs space-y-1 text-[#F7F5EF]/85">
            <div>Reg No: <span className="font-mono font-bold text-[#B8A16A]">{settings.registrationNumber}</span></div>
            <div>Email: <span className="font-mono font-bold">{settings.email}</span></div>
            <div>WhatsApp Slip Verification: <span className="font-mono font-bold">{settings.whatsapp}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

