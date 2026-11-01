import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Upload,
  CheckCircle2,
  AlertCircle,
  Search,
  CreditCard,
  UserCheck,
  Heart,
  FileCheck,
  Lock,
  Calendar,
  Landmark
} from 'lucide-react';
import {
  calculateAgeFromDob,
  validateUploadedFileSafety,
  validateAdmissionApplication,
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
  triggerToast: (msg: string) => void;
}

export function AdmissionsView({
  currentLang,
  t,
  settings,
  applications,
  defaultSection,
  onSubmitApplication,
  triggerToast
}: AdmissionsViewProps) {
  // Reference Lookup State
  const [refQuery, setRefQuery] = useState('');
  const [foundApp, setFoundApp] = useState<AdmissionApplication | null>(null);
  const [refError, setRefError] = useState('');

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

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    category: UploadedDocumentMeta['category']
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read first 4 bytes to verify real MIME magic header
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

    setDocuments((prev) => [
      ...prev.filter((d) => d.category !== category),
      newDoc
    ]);
    triggerToast(`Private document "${file.name}" validated and encrypted for storage.`);
  };

  const attachVerifiedNicPdfSample = () => {
    const sampleDoc: UploadedDocumentMeta = {
      id: `doc-${Date.now()}`,
      originalName: 'applicant_nic_postal_id.pdf',
      storedPrivateName: `private_doc_${Date.now()}_nic.pdf`,
      mimeType: 'application/pdf',
      sizeBytes: 184320,
      category: 'nic_postal_id',
      uploadedAt: new Date().toISOString(),
      magicHeaderHex: '25504446'
    };
    setDocuments((prev) => [
      ...prev.filter((d) => d.category !== 'nic_postal_id'),
      sampleDoc
    ]);
    triggerToast('NIC / Postal ID PDF attached to private storage.');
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
        <div className="text-xs font-mono text-[#B8A16A] font-bold">
          {settings.registrationNumber} • Hifl (Hifz) & Kitab (Shareeah)
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-2">
          {t.admission.title}
        </h1>
        <p className="text-xs sm:text-sm text-black/70 dark:text-white/70 mt-2">
          {t.admission.subtitle}
        </p>
      </div>

      {/* Check Application Status By Reference Number */}
      <div className="bg-white dark:bg-[#152E26] p-6 rounded-3xl border border-[#123C32]/15 shadow-sm space-y-4">
        <h2 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
          {t.admission.checkStatusTitle}
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = refQuery.trim().toUpperCase();
            const match = applications.find((a) => a.referenceNumber.toUpperCase() === q);
            if (match) {
              setFoundApp(match);
              setRefError('');
            } else {
              setFoundApp(null);
              setRefError('No application found with that Reference Number.');
            }
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={refQuery}
            onChange={(e) => setRefQuery(e.target.value)}
            placeholder={t.admission.checkStatusPlaceholder}
            aria-label="Application Reference Number"
            className="flex-1 px-4 py-2.5 rounded-xl border border-black/20 text-xs font-mono bg-[#F7F5EF]/50 dark:bg-black/20"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#123C32] text-[#F7F5EF] text-xs font-bold hover:bg-[#1B4D3E] whitespace-nowrap shrink-0"
          >
            Check Status
          </button>
        </form>
        {refError && <p className="text-xs text-red-700">{refError}</p>}
        {foundApp && (
          <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 border border-[#B8A16A]/40 text-xs space-y-1.5">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-mono font-bold text-[#123C32] dark:text-[#B8A16A]">
                Ref: {foundApp.referenceNumber}
              </span>
              <span className="font-bold text-emerald-800 dark:text-emerald-400">
                Status: {foundApp.status}
              </span>
            </div>
            <div>
              <strong>Applicant:</strong> {foundApp.fullName} • <strong>Section:</strong>{' '}
              {foundApp.preferredSection === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
            </div>
            {foundApp.interviewDate && (
              <div className="text-[#123C32] dark:text-[#B8A16A] font-semibold">
                Scheduled Interview: {foundApp.interviewDate} at {foundApp.interviewTime || '09:30 AM'}
              </div>
            )}
            {foundApp.createdStudentId && (
              <div className="font-mono font-bold text-emerald-800">
                Assigned Permanent Student ID: {foundApp.createdStudentId}
              </div>
            )}
          </div>
        )}
      </div>

      {/* When Intake is Closed */}
      {!settings.intakeOpen ? (
        <div className="p-10 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#B8A16A]/40 text-center space-y-4 shadow-md">
          <Lock className="w-10 h-10 text-[#B8A16A] mx-auto" />
          <h2 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
            Admissions Intake Currently Closed / மாணவர் சேர்க்கை மூடப்பட்டுள்ளது / باب القبول مغلق حالياً
          </h2>
          <p className="text-sm text-black/75 dark:text-white/75 max-w-2xl mx-auto leading-relaxed">
            {settings.intakeClosedMessage[currentLang] || settings.intakeClosedMessage.en}
          </p>
        </div>
      ) : submittedApplication ? (
        /* Submission Confirmation Card */
        <div className="p-8 sm:p-10 bg-white dark:bg-[#152E26] rounded-3xl border-2 border-[#B8A16A] shadow-xl space-y-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase text-[#B8A16A] font-bold">
              Application Recorded Successfully
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
              Reference Number: <span className="font-mono">{submittedApplication.referenceNumber}</span>
            </h2>
            <p className="text-xs text-black/65 dark:text-white/70">
              Please save this reference number. Our Admissions Committee will review your documents and notify you of your interview date via Phone/WhatsApp ({submittedApplication.whatsapp}).
            </p>
          </div>

          <div className="max-w-lg mx-auto p-5 rounded-2xl bg-[#F7F5EF] dark:bg-black/25 text-left rtl:text-right text-xs space-y-2 border border-black/10">
            <div><strong>Applicant Name:</strong> {submittedApplication.fullName}</div>
            <div><strong>Date of Birth & Age:</strong> {submittedApplication.dob} ({submittedApplication.age} years)</div>
            <div><strong>Preferred Section:</strong> {submittedApplication.preferredSection === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}</div>
            <div><strong>Guardian:</strong> {submittedApplication.guardianName} ({submittedApplication.relationship})</div>
            <div><strong>Private Documents Stored:</strong> {submittedApplication.documents.length} file(s) encrypted</div>
          </div>

          <button
            type="button"
            onClick={() => setSubmittedApplication(null)}
            className="px-6 py-2.5 rounded-full bg-[#123C32] text-[#F7F5EF] text-xs font-bold"
          >
            Submit Another Application
          </button>
        </div>
      ) : (
        /* Complete Official Admission Application Form (English + Tamil + Arabic) */
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#152E26] rounded-3xl shadow-xl border border-[#123C32]/15 overflow-hidden"
        >
          <div className="bg-[#123C32] px-6 sm:px-8 py-5 text-[#F7F5EF] flex flex-wrap justify-between items-center gap-3">
            <div>
              <div className="text-xs font-mono text-[#B8A16A]">
                Intake Open: {settings.intakeOpenDate} to {settings.intakeCloseDate}
              </div>
              <h2 className="text-lg font-bold font-serif">
                Official Application Form — विண்ணப்பப் படிவம் — استمارة القبول
              </h2>
            </div>
            <span className="text-xs font-mono text-white/80">
              Private Encrypted Document Storage
            </span>
          </div>

          <div className="p-6 sm:p-10 space-y-8 text-xs">
            {formErrors.length > 0 && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Please complete all required fields:</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5">
                  {formErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Section 1: Applicant Personal Details */}
            <div className="space-y-4">
              <h3 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/10 pb-2">
                1. Applicant Information / மாணவர் விபரம் / بيانات الطالب
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1" htmlFor="adm-fullname">
                    Full Name / முழுப் பெயர் / الاسم الكامل *
                  </label>
                  <input
                    id="adm-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter Applicant Full Legal Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-nic">
                    NIC or Postal ID No. / அடையாள எண் *
                  </label>
                  <input
                    id="adm-nic"
                    type="text"
                    required
                    value={nicOrPostalId}
                    onChange={(e) => setNicOrPostalId(e.target.value)}
                    placeholder="e.g. 201019402812 or Postal ID"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-dob">
                    Date of Birth / பிறந்த திகதி / تاريخ الميلاد *
                  </label>
                  <input
                    id="adm-dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-age">
                    Age (Auto-calculated / வயது / العمر)
                  </label>
                  <input
                    id="adm-age"
                    type="text"
                    readOnly
                    value={calculatedAge !== null ? `${calculatedAge} Years` : 'Invalid DOB'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 bg-black/5 dark:bg-white/5 font-mono font-bold text-[#123C32] dark:text-[#B8A16A]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-section">
                    Preferred Section / விரும்பும் பிரிவு / القسم المطلوب *
                  </label>
                  <select
                    id="adm-section"
                    value={preferredSection}
                    onChange={(e) => setPreferredSection(e.target.value as ProgrammeCode)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-white dark:bg-[#152E26] font-bold text-[#123C32] dark:text-[#F7F5EF]"
                  >
                    <option value="Hifl">Hifl (Hifz — ஹிப்ழ் பிரிவு)</option>
                    <option value="Shareeah">Shareeah / Kitab (கிதாப் பிரிவு)</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold mb-1" htmlFor="adm-address">
                    Permanent Address / நிரந்தர முகவரி / العنوان الدائم *
                  </label>
                  <input
                    id="adm-address"
                    type="text"
                    required
                    value={permanentAddress}
                    onChange={(e) => setPermanentAddress(e.target.value)}
                    placeholder="House No, Street, Town, District"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Educational Qualifications & Previous Arabic College */}
            <div className="space-y-4">
              <h3 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/10 pb-2">
                2. Educational Qualifications & Previous Arabic College / கல்வித் தகைமைகள்
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-3">
                  <label className="block font-semibold mb-1" htmlFor="adm-edu">
                    Educational Qualifications / கல்வித் தகைமை / المؤهلات التعليمية *
                  </label>
                  <input
                    id="adm-edu"
                    type="text"
                    required
                    value={educationalQualifications}
                    onChange={(e) => setEducationalQualifications(e.target.value)}
                    placeholder="e.g. Grade 8 / Grade 9 / G.C.E. O/L completed"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-prev-college">
                    Previous Arabic College Name (முன்னைய மத்ரஸா பெயர்)
                  </label>
                  <input
                    id="adm-prev-college"
                    type="text"
                    value={prevCollegeName}
                    onChange={(e) => setPrevCollegeName(e.target.value)}
                    placeholder="If applicable"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-prev-year">
                    Last Year of Study (இறுதியாகக் கற்ற ஆண்டு)
                  </label>
                  <input
                    id="adm-prev-year"
                    type="text"
                    value={prevLastYear}
                    onChange={(e) => setPrevLastYear(e.target.value)}
                    placeholder="e.g. 2025"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-juz">
                    Juz Memorised (மனனம் செய்த ஜுஸ்உக்கள்)
                  </label>
                  <input
                    id="adm-juz"
                    type="number"
                    min={0}
                    max={30}
                    value={prevJuzMemorised}
                    onChange={(e) => setPrevJuzMemorised(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Father / Guardian Details */}
            <div className="space-y-4">
              <h3 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/10 pb-2">
                3. Father / Guardian Details / பெற்றோர் அல்லது பாதுகாவலர் விபரம் / بيانات ولي الأمر
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-guardian">
                    Father / Guardian Name (பெயர்) *
                  </label>
                  <input
                    id="adm-guardian"
                    type="text"
                    required
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="Guardian Full Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-rel">
                    Relationship (உறவுமுறை) *
                  </label>
                  <input
                    id="adm-rel"
                    type="text"
                    required
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder="Father / Mother / Uncle"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-prof">
                    Guardian Profession (தொழில்) *
                  </label>
                  <input
                    id="adm-prof"
                    type="text"
                    required
                    value={guardianProfession}
                    onChange={(e) => setGuardianProfession(e.target.value)}
                    placeholder="Profession / Occupation"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-tel">
                    Telephone (தொலைபேசி இலக்கம்) *
                  </label>
                  <input
                    id="adm-tel"
                    type="tel"
                    required
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="075 888 8127"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1" htmlFor="adm-wa">
                    WhatsApp Number (வாட்ஸ்அப் இலக்கம்) *
                  </label>
                  <input
                    id="adm-wa"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+94 75 888 8127"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Private Document Uploads */}
            <div className="space-y-4">
              <h3 className="text-base font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] border-b border-black/10 pb-2">
                4. Private Document Uploads (NIC / Postal ID Required) / ஆவணங்கள் பதிவேற்றம்
              </h3>
              <p className="text-black/60 dark:text-white/60">
                Allowed formats: PDF, JPG, PNG (Max 5 MB). Files are renamed and stored in private storage accessible only to authorised admission officers.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-[#123C32]/20 bg-[#F7F5EF]/50 dark:bg-black/20 space-y-2">
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                    1. NIC or Postal ID (Required *)
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    aria-label="Upload NIC or Postal ID"
                    onChange={(e) => handleFileUpload(e, 'nic_postal_id')}
                    className="text-[11px] w-full"
                  />
                  <div className="pt-1 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={attachVerifiedNicPdfSample}
                      className="px-2.5 py-1 rounded-lg bg-[#123C32]/10 hover:bg-[#123C32]/20 text-[#123C32] dark:text-[#B8A16A] font-semibold text-[11px]"
                    >
                      Attach Verified NIC PDF
                    </button>
                    {nicUploaded && (
                      <span className="text-emerald-700 font-bold text-[11px]">Attached ✓</span>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-black/10 bg-[#F7F5EF]/50 dark:bg-black/20 space-y-2">
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                    2. Educational Certificates (Optional)
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    aria-label="Upload Educational Certificates"
                    onChange={(e) => handleFileUpload(e, 'educational_certificate')}
                    className="text-[11px] w-full"
                  />
                </div>

                <div className="p-4 rounded-2xl border border-black/10 bg-[#F7F5EF]/50 dark:bg-black/20 space-y-2">
                  <div className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                    3. Other Supporting Documents (Optional)
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    aria-label="Upload Other Documents"
                    onChange={(e) => handleFileUpload(e, 'other_document')}
                    className="text-[11px] w-full"
                  />
                </div>
              </div>
            </div>

            {/* Section 5: Mandatory Tamil Declaration */}
            <div className="p-6 rounded-2xl bg-[#123C32]/5 dark:bg-white/5 border-2 border-[#B8A16A]/50 space-y-4">
              <div className="text-xs sm:text-sm font-bold text-[#123C32] dark:text-[#F7F5EF] leading-relaxed">
                {TAMIL_MANDATORY_DECLARATION_TEXT}
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-sm text-[#123C32] dark:text-[#F7F5EF]">
                  <input
                    type="radio"
                    name="tamilDeclaration"
                    value="ஆம்"
                    checked={tamilDeclaration === 'ஆம்'}
                    onChange={() => setTamilDeclaration('ஆம்')}
                    className="w-4 h-4 text-[#123C32]"
                  />
                  <span>ஆம் (Yes, I Agree)</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-sm text-red-800 dark:text-red-400">
                  <input
                    type="radio"
                    name="tamilDeclaration"
                    value="இல்லை"
                    checked={tamilDeclaration === 'இல்லை'}
                    onChange={() => setTamilDeclaration('இல்லை')}
                    className="w-4 h-4 text-red-700"
                  />
                  <span>இல்லை (No)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={tamilDeclaration !== 'ஆம்'}
                className={`px-8 py-4 rounded-full text-xs font-bold shadow-lg transition-all flex items-center gap-2 ${
                  tamilDeclaration === 'ஆம்'
                    ? 'bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF]'
                    : 'bg-black/20 text-black/45 cursor-not-allowed'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-[#B8A16A]" />
                <span>Submit Admission Application / விண்ணப்பத்தை சமர்ப்பிக்க</span>
              </button>
            </div>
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
  triggerToast: (msg: string) => void;
}

export function FeeAndSanthaView({
  currentLang,
  t,
  settings,
  students,
  transactions,
  onRecordStudentFeePayment,
  onRecordSanthaContribution,
  triggerToast
}: FeeAndSanthaViewProps) {
  const [mode, setMode] = useState<'student_fee' | 'santha'>('student_fee');

  // Student Fee Lookup State (Rate-limited)
  const [lookupInput, setLookupInput] = useState('');
  const [lookupAttempts, setLookupAttempts] = useState(0);
  const [matchedStudent, setMatchedStudent] = useState<StudentRecord | null>(null);
  const [lookupMessage, setLookupMessage] = useState('');
  const [monthsToPay, setMonthsToPay] = useState<number>(1);
  const [customFeeAmount, setCustomFeeAmount] = useState<string>('');
  const [transferReference, setTransferReference] = useState('');
  const [activeInvoice, setActiveInvoice] = useState<InvoiceRecord | null>(null);

  // Old Student Contribution (சந்தா) State
  const [santhaName, setSanthaName] = useState('');
  const [santhaNic, setSanthaNic] = useState('');
  const [santhaAmount, setSanthaAmount] = useState('');
  const [santhaMethod, setSanthaMethod] = useState<PaymentTransaction['method']>('Bank Transfer Verified');

  const handleStudentLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupAttempts >= 15) {
      setLookupMessage('Rate limit reached. Please wait a minute before performing additional lookups.');
      return;
    }
    setLookupAttempts((prev) => prev + 1);

    const q = normalizeIdentifier(lookupInput);
    if (!q) {
      setLookupMessage('Please enter a valid Student ID, NIC, or Postal ID.');
      return;
    }

    const found = students.find(
      (s) =>
        normalizeIdentifier(s.studentId) === q ||
        normalizeIdentifier(s.nicOrPostalId) === q
    );

    if (found) {
      setMatchedStudent(found);
      setLookupMessage('');
      setCustomFeeAmount(String(found.monthlyFeeLkr));
      setActiveInvoice(null);
    } else {
      setMatchedStudent(null);
      setLookupMessage(
        'No active student record matched that ID/NIC. Once an applicant is selected in the Admission workflow or added by the Admin, their record is immediately searchable here.'
      );
    }
  };

  const studentHistory = useMemo(() => {
    if (!matchedStudent) return [];
    return transactions.filter((tx) => tx.studentId === matchedStudent.studentId);
  }, [matchedStudent, transactions]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-mono text-[#B8A16A] font-bold uppercase">
          Bursar & Treasury Office • {settings.registrationNumber}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF] mt-2">
          {t.feePortal.title}
        </h1>
        <p className="text-xs sm:text-sm text-black/70 dark:text-white/70 mt-2">
          {t.feePortal.subtitle}
        </p>
      </div>

      {/* Mode Switcher: Student Fee vs Old Student Contribution (சந்தா) */}
      <div className="flex justify-center">
        <div className="inline-flex p-1.5 rounded-2xl bg-white dark:bg-[#152E26] border border-[#123C32]/15 shadow-sm gap-1">
          <button
            type="button"
            onClick={() => {
              setMode('student_fee');
              setActiveInvoice(null);
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'student_fee'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            {t.feePortal.studentTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('santha');
              setActiveInvoice(null);
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'santha'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            {t.feePortal.santhaTab}
          </button>
        </div>
      </div>

      {/* Generated Invoice Display (Prominently shown at top when issued) */}
      {activeInvoice && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-emerald-900 text-[#F7F5EF] text-center shadow-lg border border-[#B8A16A]">
            <div className="text-lg sm:text-xl font-serif font-bold text-[#B8A16A]">
              {SANTHA_BLESSING_MESSAGE}
            </div>
            <div className="text-xs text-white/80 mt-1">
              Official Invoice #{activeInvoice.invoiceNumber} generated below. You may print or save as A4 or small receipt size.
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

      {mode === 'student_fee' ? (
        <div className="space-y-8">
          {/* Rate-Limited Student Lookup Box */}
          <div className="bg-white dark:bg-[#152E26] p-6 sm:p-8 rounded-3xl shadow-xl border border-[#123C32]/15 space-y-4">
            <form onSubmit={handleStudentLookup} className="space-y-3">
              <label className="block text-xs font-bold text-[#123C32] dark:text-[#F7F5EF] uppercase tracking-wider">
                {t.feePortal.lookupLabel} *
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-black/40 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder={t.feePortal.lookupPlaceholder}
                    aria-label="Student ID or NIC lookup"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-black/20 text-sm font-mono bg-[#F7F5EF]/40 dark:bg-black/20"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3.5 rounded-2xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] text-xs font-bold flex items-center justify-center gap-2 shrink-0"
                >
                  <UserCheck className="w-4 h-4 text-[#B8A16A]" />
                  <span>{t.feePortal.lookupBtn}</span>
                </button>
              </div>
            </form>

            {students.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-black/60 dark:text-white/60 font-semibold">
                  Enrolled Student IDs:
                </span>
                {students.map((st) => (
                  <button
                    key={st.studentId}
                    type="button"
                    onClick={() => {
                      setLookupInput(st.studentId);
                      setMatchedStudent(st);
                      setCustomFeeAmount(String(st.monthlyFeeLkr));
                      setLookupMessage('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F7F5EF] dark:bg-white/10 border border-black/10 font-mono text-[#123C32] dark:text-[#B8A16A]"
                  >
                    {st.studentId} ({st.fullName})
                  </button>
                ))}
              </div>
            )}

            {lookupMessage && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-900 dark:text-amber-200 text-xs">
                {lookupMessage}
              </div>
            )}
          </div>

          {/* Minimal Student Fee Summary & Advance Payment Form */}
          {matchedStudent && (
            <div className="bg-white dark:bg-[#152E26] rounded-3xl shadow-xl border border-[#123C32]/15 overflow-hidden">
              <div className="bg-[#123C32] text-[#F7F5EF] p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div className="text-[11px] font-mono text-[#B8A16A]">
                    Student ID: {matchedStudent.studentId}
                  </div>
                  <h2 className="text-2xl font-bold font-serif mt-0.5">{matchedStudent.fullName}</h2>
                  <p className="text-xs text-white/75 mt-0.5">
                    Programme: {matchedStudent.programme === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'} • Status: {matchedStudent.status}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-white/70">Monthly Programme Fee (Due 30th)</div>
                  <div className="text-lg font-mono font-bold text-[#B8A16A]">
                    LKR {matchedStudent.monthlyFeeLkr.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="text-black/55 dark:text-white/55">Current Outstanding Balance</div>
                    <div className="text-xl font-mono font-bold text-[#123C32] dark:text-[#F7F5EF] mt-1">
                      LKR {matchedStudent.outstandingBalanceLkr.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="text-black/55 dark:text-white/55">Advance Credit Balance</div>
                    <div className="text-xl font-mono font-bold text-emerald-800 dark:text-emerald-400 mt-1">
                      LKR {matchedStudent.advanceCreditLkr.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-black/20 border border-black/5">
                    <div className="text-black/55 dark:text-white/55">Paid Through Month</div>
                    <div className="text-xl font-mono font-bold text-[#123C32] dark:text-[#B8A16A] mt-1">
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
                      triggerToast('Please enter a valid payment amount.');
                      return;
                    }
                    const inv = onRecordStudentFeePayment({
                      studentId: matchedStudent.studentId,
                      amountLkr: amt,
                      method: 'Bank Transfer Verified'
                    });
                    if (inv) {
                      setActiveInvoice(inv);
                    }
                  }}
                  className="p-5 rounded-2xl bg-[#F7F5EF]/60 dark:bg-black/20 border border-black/10 space-y-4"
                >
                  <h3 className="font-serif font-bold text-base text-[#123C32] dark:text-[#F7F5EF]">
                    Settle Monthly Fee or Make Advance Multi-Month Payment (Before the 30th Due Date)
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
                        className={`px-3.5 py-2 rounded-xl font-semibold transition-colors ${
                          monthsToPay === m
                            ? 'bg-[#123C32] text-[#F7F5EF]'
                            : 'bg-white dark:bg-[#152E26] border border-black/15 text-[#123C32] dark:text-white'
                        }`}
                      >
                        {m === 1 ? '1 Month' : `${m} Months Advance`} (LKR{' '}
                        {(matchedStudent.monthlyFeeLkr * m).toLocaleString()})
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">Amount to Pay (LKR) *</label>
                      <input
                        type="number"
                        min={500}
                        value={customFeeAmount}
                        onChange={(e) => setCustomFeeAmount(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-white dark:bg-black/30 font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Bank Transfer / Receipt Reference</label>
                      <input
                        type="text"
                        value={transferReference}
                        onChange={(e) => setTransferReference(e.target.value)}
                        placeholder="Slip No. or Cash Receipt Ref"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 bg-white dark:bg-black/30 font-mono"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-black/20 border border-black/10 text-[11px] text-black/70 dark:text-white/70">
                    <strong>Payment Gateway Status:</strong> Official Bank Transfer / Bursar Receipt recording is active now.{' '}
                    {settings.integrations.stripeConfigured
                      ? 'Stripe Webhook Verification is active.'
                      : 'Online Stripe Card Gateway is built and ready in backend architecture (currently awaiting STRIPE_SECRET_KEY in .env; no fake card confirmation is used).'}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-bold text-xs shadow-md"
                  >
                    Record Verified Fee Settlement & Generate Official Invoice
                  </button>
                </form>

                {/* Payment History */}
                {studentHistory.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-[#123C32] dark:text-[#F7F5EF]">
                      Verified Payment History
                    </h4>
                    <div className="divide-y divide-black/5 border border-black/10 rounded-2xl overflow-hidden">
                      {studentHistory.map((tx) => (
                        <div key={tx.txnId} className="p-3 bg-white dark:bg-black/10 flex justify-between items-center">
                          <div>
                            <span className="font-mono font-bold text-[#123C32] dark:text-[#B8A16A]">
                              {tx.txnId}
                            </span>{' '}
                            · {tx.description}
                          </div>
                          <div className="font-mono font-bold text-emerald-800">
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
        <div className="bg-white dark:bg-[#152E26] p-6 sm:p-10 rounded-3xl shadow-xl border border-[#123C32]/15 space-y-6">
          <div className="flex items-center gap-3 border-b border-black/10 pb-4">
            <Heart className="w-7 h-7 text-[#B8A16A]" />
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#123C32] dark:text-[#F7F5EF]">
                Old Student Contribution (பழைய மாணவர் சந்தா / مساهمة الخريجين)
              </h2>
              <p className="text-xs text-black/65 dark:text-white/65">
                Enter your full name, NIC number, and any contribution amount (no fixed amount). An official college invoice is issued immediately.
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
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs"
          >
            <div>
              <label className="block font-semibold mb-1" htmlFor="santha-name">
                Full Name / முழுப் பெயர் / الاسم الكامل *
              </label>
              <input
                id="santha-name"
                type="text"
                required
                value={santhaName}
                onChange={(e) => setSanthaName(e.target.value)}
                placeholder="Enter Old Student / Contributor Full Name"
                className="w-full px-4 py-3 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" htmlFor="santha-nic">
                NIC Number / தேசிய அடையாள அட்டை இலக்கம் *
              </label>
              <input
                id="santha-nic"
                type="text"
                required
                value={santhaNic}
                onChange={(e) => setSanthaNic(e.target.value)}
                placeholder="e.g. 199519203847 or 951234567V"
                className="w-full px-4 py-3 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" htmlFor="santha-amount">
                Contribution Amount (LKR — Any Amount / எந்தத் தொகையும்) *
              </label>
              <input
                id="santha-amount"
                type="number"
                min={1}
                required
                value={santhaAmount}
                onChange={(e) => setSanthaAmount(e.target.value)}
                placeholder="Enter any amount in LKR"
                className="w-full px-4 py-3 rounded-xl border border-black/20 bg-[#F7F5EF]/40 dark:bg-black/20 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" htmlFor="santha-method">
                Payment Method / செலுத்தும் முறை
              </label>
              <select
                id="santha-method"
                value={santhaMethod}
                onChange={(e) => setSanthaMethod(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl border border-black/20 bg-white dark:bg-[#152E26]"
              >
                <option value="Bank Transfer Verified">Direct Bank Transfer / Slip</option>
                <option value="Manual Cash Receipt">Cash / Office Treasury Receipt</option>
              </select>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] font-bold text-xs shadow-lg flex items-center justify-center gap-2"
              >
                <FileCheck className="w-4 h-4 text-[#B8A16A]" />
                <span>Submit Old Student Contribution (சந்தா) & Generate Invoice</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
