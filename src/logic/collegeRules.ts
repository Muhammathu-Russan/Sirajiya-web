/**
 * Core Domain Logic, Validation, RBAC Policies, Admission Workflow,
 * Duplicate-Safe Student Auto-Creation, and Idempotent Fee/Santha Processing
 * for Sirajiyya Arabic College (sirajiyya-ac.lk).
 */

export type LanguageCode = 'en' | 'ta' | 'ar';

export type ProgrammeCode = 'Hifl' | 'Shareeah';

export type ApplicationStatus =
  | 'New application'
  | 'Under review'
  | 'Interview scheduled'
  | 'Interviewed'
  | 'Selected'
  | 'Not selected'
  | 'Waitlisted';

export type StaffRole =
  | 'Super Admin'
  | 'Admin'
  | 'Admission Officer'
  | 'Accountant'
  | 'Librarian'
  | 'Moderator';

export interface UploadedDocumentMeta {
  id: string;
  originalName: string;
  storedPrivateName: string;
  mimeType: string;
  sizeBytes: number;
  category: 'nic_postal_id' | 'educational_certificate' | 'other_document';
  uploadedAt: string;
  magicHeaderHex?: string;
  fileDataUrl?: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  changedBy: string;
  changedAt: string;
  note: string;
}

export interface AdmissionApplication {
  id: string;
  referenceNumber: string;
  fullName: string;
  dob: string;
  age: number;
  permanentAddress: string;
  preferredSection: ProgrammeCode;
  educationalQualifications: string;
  previousArabicCollege: {
    collegeName: string;
    lastYearOfStudy: string;
    juzMemorised: number;
  };
  guardianName: string;
  relationship: string;
  guardianProfession: string;
  telephone: string;
  whatsapp: string;
  tamilDeclaration: 'ஆம்' | 'இல்லை' | '';
  documents: UploadedDocumentMeta[];
  status: ApplicationStatus;
  interviewDate?: string;
  interviewTime?: string;
  interviewLocation?: string;
  interviewNotes?: string;
  statusHistory: StatusHistoryEntry[];
  createdStudentId?: string;
  submittedAt: string;
}

export interface StudentRecord {
  studentId: string;
  fullName: string;
  nicOrPostalId: string;
  dob: string;
  permanentAddress: string;
  programme: ProgrammeCode;
  guardianName: string;
  relationship: string;
  guardianProfession: string;
  telephone: string;
  whatsapp: string;
  monthlyFeeLkr: number;
  outstandingBalanceLkr: number;
  advanceCreditLkr: number;
  totalPaidLkr: number;
  paidThroughMonth: string; // e.g. '2026-11'
  enrolledAt: string;
  sourceApplicationRef?: string;
  documents?: UploadedDocumentMeta[];
  status: 'Active' | 'Graduated' | 'On Leave';
}

export interface PaymentTransaction {
  txnId: string;
  idempotencyKey: string;
  type: 'student_fee' | 'old_student_santha';
  studentId?: string;
  nicOrPostalId: string;
  payerName: string;
  programme?: ProgrammeCode;
  amountLkr: number;
  monthsCovered?: number;
  isAdvancePayment?: boolean;
  description: string;
  method: 'Manual Cash Receipt' | 'Bank Transfer Verified' | 'Stripe Webhook Verified';
  status: 'Verified' | 'Pending Verification' | 'Failed';
  recordedBy: string;
  createdAt: string;
  invoiceNumber: string;
}

export interface InvoiceRecord {
  invoiceNumber: string;
  txnId: string;
  type: 'student_fee' | 'old_student_santha';
  studentId?: string;
  studentOrContributorName: string;
  nicOrPostalId: string;
  programme?: ProgrammeCode;
  description: string;
  amountLkr: number;
  date: string;
  status: 'PAID / VERIFIED';
  thankYouMessage: string;
  language: LanguageCode;
}

export const TAMIL_MANDATORY_DECLARATION_TEXT =
  'முக்கிய குறிப்பு: நேர்முகப்பரீட்சையில் தெரிவு செய்யப்படும் மாணவர்கள் மாத்திரமே சேர்த்துக்கொள்ளப்படுவர். மேலே நான் வழங்கிய அனைத்து தகவல்களும் உண்மையானவை என்று ஏற்றுக்கொள்கிறேன்.';

export const SANTHA_BLESSING_MESSAGE =
  'Jazakallahu Khairan – May Allah reward you with goodness.';

const ALLOWED_UPLOAD_MIMES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Normalizes NIC / Postal ID for duplicate-safe comparison and lookup.
 */
export function normalizeIdentifier(value: string): string {
  return (value || '').replace(/[\s-]+/g, '').toUpperCase().trim();
}

/**
 * Normalizes full name for duplicate-safe comparison.
 */
export function normalizeName(value: string): string {
  return (value || '').replace(/\s+/g, ' ').toLowerCase().trim();
}

/**
 * Auto-calculates applicant age in completed years from Date of Birth (YYYY-MM-DD).
 */
export function calculateAgeFromDob(dob: string, referenceDate: Date = new Date('2026-11-01T00:00:00Z')): number | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return null;
  }
  const birth = new Date(`${dob}T00:00:00Z`);
  if (Number.isNaN(birth.getTime())) {
    return null;
  }
  let age = referenceDate.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = referenceDate.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getUTCDate() < birth.getUTCDate())) {
    age--;
  }
  if (age < 4 || age > 90) {
    return null;
  }
  return age;
}

/**
 * Validates file upload safety: extension, MIME type, size limit, and magic header bytes.
 */
export function validateUploadedFileSafety(file: {
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  magicHeaderHex?: string;
}): { valid: boolean; error?: string; sanitizedPrivateFilename?: string } {
  if (!file.originalName || file.sizeBytes <= 0) {
    return { valid: false, error: 'File is empty or missing.' };
  }
  if (file.sizeBytes > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'File size exceeds the 5 MB maximum limit.' };
  }
  if (!ALLOWED_UPLOAD_MIMES.includes(file.mimeType)) {
    return {
      valid: false,
      error: 'Unsupported file type. Only PDF, JPG, and PNG documents are allowed.'
    };
  }
  const extMatch = file.originalName.toLowerCase().match(/\.(pdf|jpg|jpeg|png)$/);
  if (!extMatch) {
    return {
      valid: false,
      error: 'Invalid file extension. Allowed extensions: .pdf, .jpg, .jpeg, .png.'
    };
  }

  // Verify magic bytes if provided
  if (file.magicHeaderHex) {
    const hex = file.magicHeaderHex.toUpperCase();
    const isPdf = hex.startsWith('25504446'); // %PDF
    const isJpg = hex.startsWith('FFD8FF');
    const isPng = hex.startsWith('89504E47');
    if (
      (file.mimeType === 'application/pdf' && !isPdf) ||
      (file.mimeType === 'image/jpeg' && !isJpg) ||
      (file.mimeType === 'image/png' && !isPng)
    ) {
      return {
        valid: false,
        error: 'File content signature (MIME magic bytes) does not match its declared extension.'
      };
    }
  }

  const ext = extMatch[1];
  const randomSuffix = Math.random().toString(36).substring(2, 10);
  const sanitizedPrivateFilename = `private_doc_${Date.now()}_${randomSuffix}.${ext}`;

  return {
    valid: true,
    sanitizedPrivateFilename
  };
}

/**
 * Validates the complete Admission Application payload.
 */
export function validateAdmissionApplication(
  input: {
    fullName: string;
    dob: string;
    permanentAddress: string;
    preferredSection: string;
    educationalQualifications: string;
    previousArabicCollege?: {
      collegeName: string;
      lastYearOfStudy: string;
      juzMemorised: number;
    };
    guardianName: string;
    relationship: string;
    guardianProfession: string;
    telephone: string;
    whatsapp: string;
    tamilDeclaration: string;
    documents: UploadedDocumentMeta[];
  },
  intakeOpen: boolean
): { valid: boolean; errors: string[]; calculatedAge: number | null } {
  const errors: string[] = [];

  if (!intakeOpen) {
    errors.push('Admissions intake is currently closed.');
    return { valid: false, errors, calculatedAge: null };
  }

  if (!input.fullName || input.fullName.trim().length < 3) {
    errors.push('Full Name is required (minimum 3 characters).');
  }

  const calculatedAge = calculateAgeFromDob(input.dob);
  if (calculatedAge === null) {
    errors.push('A valid Date of Birth is required.');
  }

  if (!input.permanentAddress || input.permanentAddress.trim().length < 5) {
    errors.push('Permanent Address is required.');
  }

  if (input.preferredSection !== 'Hifl' && input.preferredSection !== 'Shareeah') {
    errors.push('Preferred Section must be either Hifl or Shareeah (Kitab).');
  }

  if (!input.educationalQualifications || input.educationalQualifications.trim().length < 2) {
    errors.push('Educational Qualifications are required.');
  }

  if (!input.guardianName || input.guardianName.trim().length < 2) {
    errors.push('Father / Guardian Name is required.');
  }

  if (!input.relationship || input.relationship.trim().length < 2) {
    errors.push('Guardian Relationship is required.');
  }

  if (!input.guardianProfession || input.guardianProfession.trim().length < 2) {
    errors.push('Guardian Profession is required.');
  }

  if (!input.telephone || input.telephone.trim().length < 7) {
    errors.push('Telephone number is required.');
  }

  if (!input.whatsapp || input.whatsapp.trim().length < 7) {
    errors.push('WhatsApp number is required.');
  }

  if (input.tamilDeclaration !== 'ஆம்') {
    errors.push(
      'You must select "ஆம்" (Yes) on the mandatory Tamil declaration to submit the application.'
    );
  }

  const hasNicOrPostalId = (input.documents || []).some(
    (doc) => doc.category === 'nic_postal_id'
  );
  if (!hasNicOrPostalId) {
    errors.push('NIC or Postal ID document upload is required.');
  }

  for (const doc of input.documents || []) {
    const check = validateUploadedFileSafety(doc);
    if (!check.valid && check.error) {
      errors.push(check.error);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    calculatedAge
  };
}

/**
 * Validates individual steps of the 4-step Admission Application Wizard:
 * Step 1: Student Personal Details
 * Step 2: Father / Guardian Details
 * Step 3: Educational Qualifications & Previous Madrasa Study
 * Step 4: Document Uploads & Mandatory Tamil Declaration
 */
export function validateAdmissionWizardStep(
  step: 1 | 2 | 3 | 4,
  input: {
    fullName: string;
    nicOrPostalId: string;
    dob: string;
    permanentAddress: string;
    preferredSection: string;
    guardianName: string;
    relationship: string;
    guardianProfession: string;
    telephone: string;
    whatsapp: string;
    educationalQualifications: string;
    tamilDeclaration: string;
    documents: UploadedDocumentMeta[];
  }
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (step === 1) {
    if (!input.fullName || input.fullName.trim().length < 3) {
      errors.push('Applicant Full Name is required (minimum 3 characters).');
    }
    if (!input.nicOrPostalId || input.nicOrPostalId.trim().length < 4) {
      errors.push('NIC or Postal ID Number is required.');
    }
    if (calculateAgeFromDob(input.dob) === null) {
      errors.push('A valid Date of Birth is required.');
    }
    if (input.preferredSection !== 'Hifl' && input.preferredSection !== 'Shareeah') {
      errors.push('Preferred Section must be either Hifl or Shareeah (Kitab).');
    }
    if (!input.permanentAddress || input.permanentAddress.trim().length < 5) {
      errors.push('Permanent Residential Address is required.');
    }
  } else if (step === 2) {
    if (!input.guardianName || input.guardianName.trim().length < 2) {
      errors.push('Father / Guardian Full Name is required.');
    }
    if (!input.relationship || input.relationship.trim().length < 2) {
      errors.push('Relationship to Applicant is required.');
    }
    if (!input.guardianProfession || input.guardianProfession.trim().length < 2) {
      errors.push('Guardian Occupation / Profession is required.');
    }
    if (!input.telephone || input.telephone.trim().length < 7) {
      errors.push('Telephone Number is required.');
    }
    if (!input.whatsapp || input.whatsapp.trim().length < 7) {
      errors.push('WhatsApp Number is required.');
    }
  } else if (step === 3) {
    if (!input.educationalQualifications || input.educationalQualifications.trim().length < 2) {
      errors.push('School Educational Qualifications are required.');
    }
  } else if (step === 4) {
    const hasNicOrPostalId = (input.documents || []).some(
      (doc) => doc.category === 'nic_postal_id'
    );
    if (!hasNicOrPostalId) {
      errors.push('NIC or Postal ID document upload is required.');
    }
    if (input.tamilDeclaration !== 'ஆம்') {
      errors.push(
        'You must select "ஆம்" (Yes) on the mandatory Tamil declaration to submit the application.'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Transitions an application status and, when marked "Selected", automatically creates
 * a permanent Student Record while preventing duplicates (matching on NIC/Postal ID or Name + DOB).
 */
export function transitionApplicationStatus(params: {
  application: AdmissionApplication;
  newStatus: ApplicationStatus;
  actorName: string;
  note: string;
  nicOrPostalIdFromDossier: string;
  existingStudents: StudentRecord[];
  programmeFees: Record<ProgrammeCode, number>;
  timestamp?: string;
}): {
  updatedApplication: AdmissionApplication;
  updatedStudents: StudentRecord[];
  createdNewStudent: boolean;
  studentRecord?: StudentRecord;
} {
  const now = params.timestamp || new Date().toISOString();
  const historyEntry: StatusHistoryEntry = {
    status: params.newStatus,
    changedBy: params.actorName,
    changedAt: now,
    note: params.note
  };

  const updatedApplication: AdmissionApplication = {
    ...params.application,
    status: params.newStatus,
    statusHistory: [...params.application.statusHistory, historyEntry]
  };

  if (params.newStatus !== 'Selected') {
    return {
      updatedApplication,
      updatedStudents: params.existingStudents,
      createdNewStudent: false
    };
  }

  const normalizedNic = normalizeIdentifier(params.nicOrPostalIdFromDossier);
  const normalizedApplicantName = normalizeName(params.application.fullName);

  // Check for existing student to prevent duplicates
  const duplicateStudent = params.existingStudents.find((st) => {
    const stNic = normalizeIdentifier(st.nicOrPostalId);
    const sameNic = normalizedNic.length > 0 && stNic === normalizedNic;
    const sameNameAndDob =
      normalizeName(st.fullName) === normalizedApplicantName &&
      st.dob === params.application.dob;
    return sameNic || sameNameAndDob;
  });

  if (duplicateStudent) {
    updatedApplication.createdStudentId = duplicateStudent.studentId;
    return {
      updatedApplication,
      updatedStudents: params.existingStudents,
      createdNewStudent: false,
      studentRecord: duplicateStudent
    };
  }

  const sectionCode = params.application.preferredSection === 'Hifl' ? 'HIFL' : 'KITAB';
  const seq = String(params.existingStudents.length + 101).padStart(4, '0');
  const newStudentId = `SAC-${sectionCode}-2026-${seq}`;
  const monthlyFee = params.programmeFees[params.application.preferredSection] || 4500;

  const newStudent: StudentRecord = {
    studentId: newStudentId,
    fullName: params.application.fullName,
    nicOrPostalId: params.nicOrPostalIdFromDossier || params.application.referenceNumber,
    dob: params.application.dob,
    permanentAddress: params.application.permanentAddress,
    programme: params.application.preferredSection,
    guardianName: params.application.guardianName,
    relationship: params.application.relationship,
    guardianProfession: params.application.guardianProfession,
    telephone: params.application.telephone,
    whatsapp: params.application.whatsapp,
    monthlyFeeLkr: monthlyFee,
    outstandingBalanceLkr: monthlyFee, // First month fee assessed upon admission
    advanceCreditLkr: 0,
    totalPaidLkr: 0,
    paidThroughMonth: '2026-10',
    enrolledAt: now.slice(0, 10),
    sourceApplicationRef: params.application.referenceNumber,
    documents: params.application.documents || [],
    status: 'Active'
  };

  updatedApplication.createdStudentId = newStudent.studentId;

  return {
    updatedApplication,
    updatedStudents: [newStudent, ...params.existingStudents],
    createdNewStudent: true,
    studentRecord: newStudent
  };
}

/**
 * Verifies a Stripe-compatible webhook HMAC-SHA256 signature.
 */
export function verifyWebhookSignature(
  payload: string,
  signatureHeader: string,
  secret: string,
  computeHmacSha256: (data: string, key: string) => string
): boolean {
  if (!payload || !signatureHeader || !secret) {
    return false;
  }
  const expected = computeHmacSha256(payload, secret);
  return signatureHeader === `sha256=${expected}` || signatureHeader === expected;
}

/**
 * Processes a verified Student Fee Payment (supporting partial, full, and multi-month advance payments)
 * with strict idempotency & unique transaction reference checks.
 */
export function processStudentFeePayment(params: {
  student: StudentRecord;
  amountLkr: number;
  idempotencyKey: string;
  txnId: string;
  method: PaymentTransaction['method'];
  recordedBy: string;
  existingTransactions: PaymentTransaction[];
  language?: LanguageCode;
  timestamp?: string;
}): {
  success: boolean;
  error?: string;
  updatedStudent?: StudentRecord;
  transaction?: PaymentTransaction;
  invoice?: InvoiceRecord;
} {
  if (params.amountLkr <= 0 || !Number.isFinite(params.amountLkr)) {
    return { success: false, error: 'Payment amount must be greater than zero.' };
  }
  if (!params.idempotencyKey || !params.txnId) {
    return { success: false, error: 'Idempotency key and transaction reference are required.' };
  }

  const duplicate = params.existingTransactions.find(
    (t) => t.idempotencyKey === params.idempotencyKey || t.txnId === params.txnId
  );
  if (duplicate) {
    return {
      success: false,
      error: `Duplicate transaction prevented (idempotency key or reference ${params.txnId} already processed).`
    };
  }

  const now = params.timestamp || new Date().toISOString();
  const priorOutstanding = params.student.outstandingBalanceLkr;
  let newOutstanding = priorOutstanding;
  let newAdvanceCredit = params.student.advanceCreditLkr;
  let isAdvancePayment = false;

  if (params.amountLkr <= priorOutstanding) {
    newOutstanding = priorOutstanding - params.amountLkr;
  } else {
    const surplus = params.amountLkr - priorOutstanding;
    newOutstanding = 0;
    newAdvanceCredit += surplus;
    isAdvancePayment = true;
  }

  const monthsCovered = Math.max(
    1,
    Math.floor(params.amountLkr / Math.max(1, params.student.monthlyFeeLkr))
  );

  // Advance paidThroughMonth
  const [yrStr, moStr] = (params.student.paidThroughMonth || '2026-10').split('-');
  const baseDate = new Date(Date.UTC(Number(yrStr) || 2026, (Number(moStr) || 10) - 1 + monthsCovered, 1));
  const paidThroughMonth = `${baseDate.getUTCFullYear()}-${String(baseDate.getUTCMonth() + 1).padStart(2, '0')}`;

  const updatedStudent: StudentRecord = {
    ...params.student,
    outstandingBalanceLkr: newOutstanding,
    advanceCreditLkr: newAdvanceCredit,
    totalPaidLkr: params.student.totalPaidLkr + params.amountLkr,
    paidThroughMonth
  };

  const invoiceNumber = `INV-SAC-${params.txnId.replace(/^TXN-SAC-/, '')}`;
  const description = isAdvancePayment
    ? `${params.student.programme} Programme Monthly Fee & Advance Settlement (${monthsCovered} month(s), due 30th)`
    : `${params.student.programme} Programme Monthly Fee Settlement`;

  const transaction: PaymentTransaction = {
    txnId: params.txnId,
    idempotencyKey: params.idempotencyKey,
    type: 'student_fee',
    studentId: params.student.studentId,
    nicOrPostalId: params.student.nicOrPostalId,
    payerName: params.student.fullName,
    programme: params.student.programme,
    amountLkr: params.amountLkr,
    monthsCovered,
    isAdvancePayment,
    description,
    method: params.method,
    status: 'Verified',
    recordedBy: params.recordedBy,
    createdAt: now,
    invoiceNumber
  };

  const invoice: InvoiceRecord = {
    invoiceNumber,
    txnId: params.txnId,
    type: 'student_fee',
    studentId: params.student.studentId,
    studentOrContributorName: params.student.fullName,
    nicOrPostalId: params.student.nicOrPostalId,
    programme: params.student.programme,
    description,
    amountLkr: params.amountLkr,
    date: now.slice(0, 10),
    status: 'PAID / VERIFIED',
    thankYouMessage: SANTHA_BLESSING_MESSAGE,
    language: params.language || 'en'
  };

  return {
    success: true,
    updatedStudent,
    transaction,
    invoice
  };
}

/**
 * Processes an Old Student Contribution (சந்தா / Santha) of any amount,
 * generating an official invoice and blessing message.
 */
export function processSanthaContribution(params: {
  fullName: string;
  nicOrPostalId: string;
  amountLkr: number;
  idempotencyKey: string;
  txnId: string;
  method: PaymentTransaction['method'];
  recordedBy: string;
  existingTransactions: PaymentTransaction[];
  language?: LanguageCode;
  timestamp?: string;
}): {
  success: boolean;
  error?: string;
  transaction?: PaymentTransaction;
  invoice?: InvoiceRecord;
} {
  if (!params.fullName || params.fullName.trim().length < 2) {
    return { success: false, error: 'Contributor Full Name is required.' };
  }
  if (!params.nicOrPostalId || params.nicOrPostalId.trim().length < 5) {
    return { success: false, error: 'Contributor NIC or Postal ID is required.' };
  }
  if (!Number.isFinite(params.amountLkr) || params.amountLkr <= 0) {
    return { success: false, error: 'Contribution amount must be greater than zero.' };
  }

  const duplicate = params.existingTransactions.find(
    (t) => t.idempotencyKey === params.idempotencyKey || t.txnId === params.txnId
  );
  if (duplicate) {
    return {
      success: false,
      error: `Duplicate contribution prevented (reference ${params.txnId} already exists).`
    };
  }

  const now = params.timestamp || new Date().toISOString();
  const invoiceNumber = `INV-SANTHA-${params.txnId.replace(/^TXN-SAC-/, '')}`;
  const description = 'Old Student Contribution (சந்தா / مساهمة الخريجين)';

  const transaction: PaymentTransaction = {
    txnId: params.txnId,
    idempotencyKey: params.idempotencyKey,
    type: 'old_student_santha',
    nicOrPostalId: params.nicOrPostalId.trim(),
    payerName: params.fullName.trim(),
    amountLkr: params.amountLkr,
    description,
    method: params.method,
    status: 'Verified',
    recordedBy: params.recordedBy,
    createdAt: now,
    invoiceNumber
  };

  const invoice: InvoiceRecord = {
    invoiceNumber,
    txnId: params.txnId,
    type: 'old_student_santha',
    studentOrContributorName: params.fullName.trim(),
    nicOrPostalId: params.nicOrPostalId.trim(),
    description,
    amountLkr: params.amountLkr,
    date: now.slice(0, 10),
    status: 'PAID / VERIFIED',
    thankYouMessage: SANTHA_BLESSING_MESSAGE,
    language: params.language || 'en'
  };

  return {
    success: true,
    transaction,
    invoice
  };
}

/**
 * Role-Based Access Control (RBAC) policy checker for the 6 administrative roles.
 */
export function canRolePerformAction(
  role: StaffRole,
  module:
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
    | 'settings'
    | 'private_files'
): boolean {
  if (role === 'Super Admin') return true;
  if (role === 'Admin') {
    return module !== 'staff'; // Only Super Admin manages staff roles & credentials
  }
  const roleMatrix: Record<Exclude<StaffRole, 'Super Admin' | 'Admin'>, string[]> = {
    'Admission Officer': ['overview', 'admissions', 'interviews', 'students', 'private_files'],
    Accountant: ['overview', 'students', 'fees', 'payments', 'invoices'],
    Librarian: ['overview', 'library'],
    Moderator: ['overview', 'masoora', 'news']
  };
  return (roleMatrix[role] || []).includes(module);
}
