import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  calculateAgeFromDob,
  validateUploadedFileSafety,
  validateAdmissionApplication,
  transitionApplicationStatus,
  verifyWebhookSignature,
  processStudentFeePayment,
  processSanthaContribution,
  canRolePerformAction,
  SANTHA_BLESSING_MESSAGE,
  type AdmissionApplication,
  type StudentRecord
} from './collegeRules';

test('calculateAgeFromDob computes exact age from Date of Birth', () => {
  const refDate = new Date('2026-11-01T00:00:00Z');
  assert.equal(calculateAgeFromDob('2012-05-15', refDate), 14);
  assert.equal(calculateAgeFromDob('2012-12-10', refDate), 13);
  assert.equal(calculateAgeFromDob('invalid-date', refDate), null);
});

test('validateUploadedFileSafety validates MIME, size, and magic header bytes', () => {
  const validPdf = validateUploadedFileSafety({
    originalName: 'nic_scan.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 240_000,
    magicHeaderHex: '255044462D312E37'
  });
  assert.equal(validPdf.valid, true);
  assert.ok(validPdf.sanitizedPrivateFilename?.startsWith('private_doc_'));

  const spoofedPdf = validateUploadedFileSafety({
    originalName: 'malicious.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1024,
    magicHeaderHex: '4D5A9000' // EXE header disguised as PDF
  });
  assert.equal(spoofedPdf.valid, false);

  const oversizedFile = validateUploadedFileSafety({
    originalName: 'huge.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 6 * 1024 * 1024
  });
  assert.equal(oversizedFile.valid, false);
});

test('validateAdmissionApplication enforces Tamil declaration "ஆம்" and required NIC upload', () => {
  const basePayload = {
    fullName: 'Muhammadu Russan',
    dob: '2011-04-10',
    permanentAddress: 'No. 494, Siraj Nagar, Thampalakamam, Trincomalee',
    preferredSection: 'Hifl',
    educationalQualifications: 'Grade 9 Completed',
    previousArabicCollege: {
      collegeName: 'Al-Falah Madrasa',
      lastYearOfStudy: '2025',
      juzMemorised: 5
    },
    guardianName: 'Abdul Majeed',
    relationship: 'Father',
    guardianProfession: 'Merchant',
    telephone: '0758888127',
    whatsapp: '+94758888127',
    tamilDeclaration: 'இல்லை', // Selecting No must block submission
    documents: [
      {
        id: 'doc-1',
        originalName: 'postal_id.pdf',
        storedPrivateName: 'private_doc_1.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 120000,
        category: 'nic_postal_id' as const,
        uploadedAt: '2026-11-01T00:00:00Z'
      }
    ]
  };

  const rejected = validateAdmissionApplication(basePayload, true);
  assert.equal(rejected.valid, false);
  assert.ok(rejected.errors.some((e) => e.includes('ஆம்')));

  const accepted = validateAdmissionApplication(
    { ...basePayload, tamilDeclaration: 'ஆம்' },
    true
  );
  assert.equal(accepted.valid, true);
  assert.equal(accepted.calculatedAge, 15);

  const closedIntake = validateAdmissionApplication(
    { ...basePayload, tamilDeclaration: 'ஆம்' },
    false
  );
  assert.equal(closedIntake.valid, false);
});

test('transitionApplicationStatus auto-creates Student on "Selected" and prevents duplicates', () => {
  const app: AdmissionApplication = {
    id: 'app-1',
    referenceNumber: 'SAC-ADM-2026-0001',
    fullName: 'Mohamed Anas Hameed',
    dob: '2010-08-20',
    age: 16,
    permanentAddress: 'Thampalakamam, Trincomalee',
    preferredSection: 'Shareeah',
    educationalQualifications: 'G.C.E. O/L Passed',
    previousArabicCollege: {
      collegeName: '',
      lastYearOfStudy: '',
      juzMemorised: 2
    },
    guardianName: 'A. Hameed',
    relationship: 'Father',
    guardianProfession: 'Teacher',
    telephone: '0758888127',
    whatsapp: '+94758888127',
    tamilDeclaration: 'ஆம்',
    documents: [],
    status: 'Interviewed',
    statusHistory: [],
    submittedAt: '2026-10-20T10:00:00Z'
  };

  const programmeFees = { Hifl: 4500, Shareeah: 5000 };
  const firstSelection = transitionApplicationStatus({
    application: app,
    newStatus: 'Selected',
    actorName: 'Admission Officer',
    note: 'Passed oral interview with distinction.',
    nicOrPostalIdFromDossier: '201023400981',
    existingStudents: [],
    programmeFees
  });

  assert.equal(firstSelection.createdNewStudent, true);
  assert.equal(firstSelection.updatedStudents.length, 1);
  assert.equal(firstSelection.studentRecord?.programme, 'Shareeah');
  assert.equal(firstSelection.studentRecord?.monthlyFeeLkr, 5000);

  // Attempting to select another application with the same NIC or Name+DOB must NOT create a duplicate
  const secondSelection = transitionApplicationStatus({
    application: { ...app, id: 'app-2', referenceNumber: 'SAC-ADM-2026-0002' },
    newStatus: 'Selected',
    actorName: 'Admission Officer',
    note: 'Re-selected check',
    nicOrPostalIdFromDossier: '2010-2340-0981', // formatted differently, same normalized NIC
    existingStudents: firstSelection.updatedStudents,
    programmeFees
  });

  assert.equal(secondSelection.createdNewStudent, false);
  assert.equal(secondSelection.updatedStudents.length, 1);
  assert.equal(secondSelection.studentRecord?.studentId, firstSelection.studentRecord?.studentId);
});

test('processStudentFeePayment handles advance payments and prevents duplicate idempotency keys', () => {
  const student: StudentRecord = {
    studentId: 'SAC-HIFL-2026-0101',
    fullName: 'Umar Farooq Nazeer',
    nicOrPostalId: '200911223344',
    dob: '2009-03-14',
    permanentAddress: 'Siraj Nagar, Thampalakamam',
    programme: 'Hifl',
    guardianName: 'M. Nazeer',
    relationship: 'Father',
    guardianProfession: 'Farmer',
    telephone: '0758888127',
    whatsapp: '+94758888127',
    monthlyFeeLkr: 4500,
    outstandingBalanceLkr: 4500,
    advanceCreditLkr: 0,
    totalPaidLkr: 9000,
    paidThroughMonth: '2026-10',
    enrolledAt: '2026-01-10',
    status: 'Active'
  };

  // Pay 3 months at once (1 month pending + 2 months advance)
  const paymentResult = processStudentFeePayment({
    student,
    amountLkr: 13500,
    idempotencyKey: 'idem-key-001',
    txnId: 'TXN-SAC-2026-9001',
    method: 'Bank Transfer Verified',
    recordedBy: 'Accountant',
    existingTransactions: []
  });

  assert.equal(paymentResult.success, true);
  assert.equal(paymentResult.updatedStudent?.outstandingBalanceLkr, 0);
  assert.equal(paymentResult.updatedStudent?.advanceCreditLkr, 9000);
  assert.equal(paymentResult.transaction?.isAdvancePayment, true);
  assert.equal(paymentResult.transaction?.monthsCovered, 3);

  // Replay with same idempotency key must fail
  const duplicateResult = processStudentFeePayment({
    student: paymentResult.updatedStudent!,
    amountLkr: 13500,
    idempotencyKey: 'idem-key-001',
    txnId: 'TXN-SAC-2026-9002',
    method: 'Bank Transfer Verified',
    recordedBy: 'Accountant',
    existingTransactions: [paymentResult.transaction!]
  });
  assert.equal(duplicateResult.success, false);
});

test('processSanthaContribution accepts any positive amount and sets Jazakallahu Khairan message', () => {
  const santha = processSanthaContribution({
    fullName: 'Al-Hajj Ismail Ibrahim',
    nicOrPostalId: '198419203847',
    amountLkr: 7500,
    idempotencyKey: 'santha-idem-1',
    txnId: 'TXN-SAC-2026-9500',
    method: 'Manual Cash Receipt',
    recordedBy: 'Accountant',
    existingTransactions: []
  });

  assert.equal(santha.success, true);
  assert.equal(santha.invoice?.thankYouMessage, SANTHA_BLESSING_MESSAGE);
  assert.equal(santha.invoice?.amountLkr, 7500);
});

test('verifyWebhookSignature validates HMAC-SHA256 signatures and rejects tampered payloads', () => {
  const hmac = (data: string, secret: string) =>
    crypto.createHmac('sha256', secret).update(data).digest('hex');

  const payload = JSON.stringify({ event: 'payment_intent.succeeded', txnId: 'TXN-SAC-100' });
  const secret = 'whsec_test_sirajiyya_secret';
  const validSig = `sha256=${hmac(payload, secret)}`;

  assert.equal(verifyWebhookSignature(payload, validSig, secret, hmac), true);
  assert.equal(verifyWebhookSignature(payload, 'sha256=invalid', secret, hmac), false);
});

test('canRolePerformAction enforces RBAC permissions across all 6 staff roles', () => {
  assert.equal(canRolePerformAction('Super Admin', 'staff'), true);
  assert.equal(canRolePerformAction('Admin', 'staff'), false);
  assert.equal(canRolePerformAction('Admission Officer', 'admissions'), true);
  assert.equal(canRolePerformAction('Admission Officer', 'fees'), false);
  assert.equal(canRolePerformAction('Accountant', 'fees'), true);
  assert.equal(canRolePerformAction('Accountant', 'library'), false);
  assert.equal(canRolePerformAction('Librarian', 'library'), true);
  assert.equal(canRolePerformAction('Moderator', 'masoora'), true);
});

test('validateAdmissionWizardStep validates step-by-step student, guardian, education, and declaration steps', async () => {
  const { validateAdmissionWizardStep } = await import('./collegeRules');
  const draft = {
    fullName: '',
    nicOrPostalId: '',
    dob: '2011-05-15',
    permanentAddress: '',
    preferredSection: 'Hifl',
    guardianName: '',
    relationship: 'Father',
    guardianProfession: '',
    telephone: '',
    whatsapp: '',
    educationalQualifications: '',
    tamilDeclaration: '',
    documents: []
  };

  // Step 1 fails when student details are missing
  assert.equal(validateAdmissionWizardStep(1, draft).valid, false);

  const step1Valid = {
    ...draft,
    fullName: 'Muhammadu Zaid',
    nicOrPostalId: '201119402812',
    permanentAddress: 'No. 494, Siraj Nagar, Thampalakamam'
  };
  assert.equal(validateAdmissionWizardStep(1, step1Valid).valid, true);

  // Step 2 fails when guardian details are missing
  assert.equal(validateAdmissionWizardStep(2, step1Valid).valid, false);

  const step2Valid = {
    ...step1Valid,
    guardianName: 'Abdul Majeed',
    guardianProfession: 'Trader',
    telephone: '0758888127',
    whatsapp: '+94758888127'
  };
  assert.equal(validateAdmissionWizardStep(2, step2Valid).valid, true);

  // Step 3 fails when educational qualifications are missing
  assert.equal(validateAdmissionWizardStep(3, step2Valid).valid, false);
  const step3Valid = {
    ...step2Valid,
    educationalQualifications: 'Grade 9 Passed'
  };
  assert.equal(validateAdmissionWizardStep(3, step3Valid).valid, true);
});

