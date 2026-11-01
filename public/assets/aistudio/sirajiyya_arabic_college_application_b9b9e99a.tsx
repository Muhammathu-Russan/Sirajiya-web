import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  GraduationCap,
  Calendar,
  Users,
  Compass,
  FileText,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ChevronLeft,
  Search,
  Filter,
  Eye,
  Download,
  Upload,
  AlertCircle,
  Menu,
  X,
  MessageCircle,
  Building,
  ShieldCheck,
  Send,
  Printer,
  Sparkles,
  ArrowRight,
  Lock,
  Globe,
  CreditCard,
  QrCode,
  DollarSign,
  TrendingUp,
  Receipt,
  UserCheck,
  Check,
  RefreshCw,
  Wallet,
  Landmark,
  FileCheck,
  LogOut,
  KeyRound,
  FileSpreadsheet
} from 'lucide-react';

// --- MULTILINGUAL TRANSLATIONS & DICTIONARY ---
const translations = {
  en: {
    dir: 'ltr',
    collegeName: 'SIRAJIYYA ARABIC COLLEGE',
    collegeSubtitle: 'National Sanctuary of Islamic Scholarship & Academic Rigour — Sri Lanka',
    tagline: 'Rooted in Sacred Knowledge. Guided by Faith. Inspiring Excellence.',
    nav: {
      home: 'Home',
      about: 'About Us',
      programmes: 'Academic Programmes',
      admissions: 'Admissions',
      nicPay: 'Pay Fees (NIC)',
      campus: 'Campus Life',
      staffPortal: 'Staff Portal'
    },
    hero: {
      badge: 'Academic Admissions & Fee Clearance 2026/2027 Open',
      title: 'Preserving Sacred Sanad, Cultivating Forward Leadership',
      description: 'Sirajiyya Arabic College harmoniously weaves unbroken classical Islamic theology, Hadith sciences, and Arabic eloquence with modern national secondary education, English mastery, and digital literacy in Sri Lanka.',
      applyBtn: 'Online Admissions',
      payFeeBtn: 'Quick Pay via NIC',
      exploreBtn: 'Curriculum & Sanad'
    },
    feePortal: {
      title: 'Student Fee Quick-Pay Portal',
      subtitle: 'Enter student National Identity Card (NIC) number to instantly verify pending balances, term dues, and settle via accredited payment channels.',
      nicPlaceholder: 'Enter Student NIC (e.g., 200219481234 or 981234567V)',
      lookupBtn: 'Verify Student Record',
      quickTestPrompt: 'Quick Test NICs (Click to fill):',
      studentFound: 'Student Verified Successfully',
      studentName: 'Student Name',
      regNumber: 'Admission / Reg ID',
      programme: 'Enrolled Faculty / Programme',
      yearTerm: 'Current Academic Term',
      feeBreakdown: 'Pending Fee Breakdown',
      tuitionFee: 'Tuition & Madrasa Sanad Fee',
      hostelFee: 'Hostel & Residential Boarding',
      examFee: 'Examinations & Library Fee',
      totalPending: 'Total Outstanding Balance',
      payAmountLabel: 'Amount to Pay (LKR)',
      fullAmount: 'Pay Full Balance',
      customAmount: 'Pay Partial Amount',
      selectChannel: 'Select Verified Payment Channel',
      cardChannel: 'Credit / Debit Card (Visa, MasterCard, Amex)',
      lankaQrChannel: 'LankaQR / Mobile Wallets (FriMi, Genie, eZ Cash)',
      bankWireChannel: 'Direct Bank Deposit (Amana / BOC / Commercial)',
      proceedBtn: 'Authorize & Settle Payment',
      receiptTitle: 'Official Fee Receipt',
      receiptSub: 'Sirajiyya Arabic College Treasury & Bursar Office',
      paidBy: 'Settled by NIC',
      txnId: 'Transaction Reference',
      paymentSuccessMsg: 'Payment processed successfully. Bursar ledger updated.',
      printBtn: 'Print / Save Receipt'
    },
    staff: {
      title: 'Staff & Administration Management',
      subtitle: 'Secure governance portal for candidate tracking and bursar financial reconciliation.',
      loginTitle: 'Staff Authentication',
      loginSub: 'Select authorized faculty department or enter administrative credentials.',
      loginAsAdmissions: 'Quick Login as Admissions Officer',
      loginAsBursar: 'Quick Login as Bursar / Finance Officer',
      activeUser: 'Logged in as',
      roleAdmissions: 'Admissions Officer',
      roleBursar: 'Bursar & Finance Officer',
      logout: 'Sign Out',
      totalRevenue: 'Total Fees Collected',
      pendingDues: 'Total Outstanding Dues',
      totalApps: 'Total Inquiries',
      approvedApps: 'Admitted Scholars',
      statusAll: 'All Statuses',
      searchPlaceholder: 'Search by NIC, Ref, or Name...',
      ledgerTitle: 'Institutional Finance & Payment Ledger'
    }
  },
  ar: {
    dir: 'rtl',
    collegeName: 'كلية السراجية العربية الإسلامية',
    collegeSubtitle: 'الصرح الوطني للعلوم الشرعية المسندة والتميز الأكاديمي — سريلانكا',
    tagline: 'أصالة في العلوم الشرعية. استنارة بالإيمان. ارتقاء نحو التميز القيادي.',
    nav: {
      home: 'الرئيسية',
      about: 'عن الكلية',
      programmes: 'البرامج العلمية',
      admissions: 'القبول والتسجيل',
      nicPay: 'سداد الرسوم (NIC)',
      campus: 'الحياة الجامعية',
      staffPortal: 'بوابة الإدارة والمالية'
    },
    hero: {
      badge: 'باب القبول والتسجيل وتسوية الرسوم للعام 2026/2027 مفتوح',
      title: 'تأصيل إسلامي مسند وإعداد قيادات المستقبل الواعدة',
      description: 'تجمع كلية السراجية العربية بين أصالة العلوم الشرعية ورواية الحديث الشريف وفصاحة الضاد، والتعليم الثانوي الوطني واللغات الحية والمهارات الرقمية في سريلانكا.',
      applyBtn: 'التسجيل الإلكتروني',
      payFeeBtn: 'سداد الرسوم بالهوية',
      exploreBtn: 'المناهج والأسانيد'
    },
    feePortal: {
      title: 'بوابة سداد الرسوم عبر الهوية الوطنية (NIC)',
      subtitle: 'أدخل رقم الهوية الوطنية لطالب العلم للاطلاع الفوري على المستحقات المتبقية والدفع عبر القنوات المعتمدة.',
      nicPlaceholder: 'أدخل رقم الهوية (مثال: 200219481234 أو 981234567V)',
      lookupBtn: 'التحقق من بيانات الطالب',
      quickTestPrompt: 'أرقام هوية تجريبية سريعة:',
      studentFound: 'تم التحقق من سجل الطالب بنجاح',
      studentName: 'اسم الطالب',
      regNumber: 'رقم القيد الأكاديمي',
      programme: 'البرنامج / التخصص المسجل',
      yearTerm: 'الفصل والمستوى الدراسي',
      feeBreakdown: 'تفاصيل الرسوم المستحقة',
      tuitionFee: 'رسوم التعليم والعلوم الشرعية',
      hostelFee: 'رسوم السكن والإعاشة الطلابية',
      examFee: 'رسوم الاختبارات والخدمات المكتبية',
      totalPending: 'إجمالي المبلغ المستحق',
      payAmountLabel: 'المبلغ المراد سداده (روبية سريلانكية)',
      fullAmount: 'سداد كامل المبلغ',
      customAmount: 'سداد جزء من المبلغ',
      selectChannel: 'اختر قناة الدفع المعتمدة',
      cardChannel: 'البطاقات المصرفية (فيزا / ماستركارد / أمريكان إكسبريس)',
      lankaQrChannel: 'رمز الاستجابة السريع الوطني (LankaQR / المحافظ الإلكترونية)',
      bankWireChannel: 'إيداع بنكي مباشر (بنك أمانة / بنك سيلان / البنك التجاري)',
      proceedBtn: 'تأكيد السداد وإصدار الإيصال',
      receiptTitle: 'إيصال سداد رسوم رسمي',
      receiptSub: 'إدارة الشؤون المالية وخزينة كلية السراجية العربية',
      paidBy: 'مسدد بموجب بطاقة الهوية',
      txnId: 'الرقم المرجعي للمعاملة',
      paymentSuccessMsg: 'تمت العملية بنجاح وتحديث السجل المالي.',
      printBtn: 'طباعة وحفظ الإيصال'
    },
    staff: {
      title: 'بوابة الإدارة والشؤون الأكاديمية والمالية',
      subtitle: 'نظام موحد لمتابعة طلبات القبول، تدقيق ملفات الطلاب، وإدارة الخزينة والتحصيل.',
      loginTitle: 'تسجيل دخول الكادر الإداري',
      loginSub: 'اختر القسم المخول للمتابعة أو أدخل بيانات الدخول الرسمية.',
      loginAsAdmissions: 'دخول سريع: عميد القبول والتسجيل',
      loginAsBursar: 'دخول سريع: أمين الخزينة والمسؤول المالي',
      activeUser: 'المستخدم الحالي',
      roleAdmissions: 'عميد القبول والتسجيل',
      roleBursar: 'المسؤول المالي والخزينة',
      logout: 'تسجيل الخروج',
      totalRevenue: 'إجمالي الرسوم المحصلة',
      pendingDues: 'إجمالي المبالغ المستحقة',
      totalApps: 'إجمالي المتقدمين',
      approvedApps: 'الطلاب المقبولون',
      statusAll: 'كافة الحالات',
      searchPlaceholder: 'البحث بالهوية أو المرجع أو الاسم...',
      ledgerTitle: 'سجل العمليات المالية والتحصيل المؤسسي'
    }
  },
  ta: {
    dir: 'ltr',
    collegeName: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    collegeSubtitle: 'இஸ்லாமிய மார்க்க அறிவும் தேசிய கல்வியும் வழங்கும் உயர்நிலைக் கல்லூரி — இலங்கை',
    tagline: 'அருள்மறை அறிவில் வேரூன்றி, ஈமானால் வழிநடத்தப்பட்டு, சிறப்பை நோக்கி.',
    nav: {
      home: 'முகப்பு',
      about: 'எங்களை பற்றி',
      programmes: 'கல்வி நெறிகள்',
      admissions: 'சேர்க்கை',
      nicPay: 'கட்டணம் (NIC)',
      campus: 'வளாக வாழ்க்கை',
      staffPortal: 'நிர்வாகம் & நிதி'
    },
    hero: {
      badge: '2026/2027 கல்வி ஆண்டு சேர்க்கை மற்றும் கட்டண வசூல் ஆரம்பம்',
      title: 'பாரம்பரிய சனது வழி மார்க்க கல்வியும் எதிர்கால ஆளுமையும்',
      description: 'ஸிராஜிய்யா அரபுக் கல்லூரி பாரம்பரிய இஸ்லாமிய ஷரீஆ மற்றும் அரபு மொழியுடன், தேசிய பாடத்திட்டக் கல்வி, ஆங்கில தேர்ச்சி மற்றும் நவீன தொழில்நுட்ப அறிவை இலங்கையில் வழங்கி வருகிறது.',
      applyBtn: 'ஒன்லைன் விண்ணப்பம்',
      payFeeBtn: 'NIC மூலம் கட்டணம் செலுத்துக',
      exploreBtn: 'பாடத்திட்டம்'
    },
    feePortal: {
      title: 'மாணவர் கட்டணம் செலுத்தும் இணையத் தளம் (NIC Pay)',
      subtitle: 'மாணவரின் தேசிய அடையாள அட்டை (NIC) இலக்கத்தை உள்ளிட்டு நிலுவைத் தொகையை அறிந்து பாதுகாப்பாக செலுத்துங்கள்.',
      nicPlaceholder: 'மாணவர் NIC இலக்கம் (உ+ம்: 200219481234 அல்லது 981234567V)',
      lookupBtn: 'விபரங்களை சரிபார்க்க',
      quickTestPrompt: 'பரிசோதனைக்கான NIC இலக்கங்கள்:',
      studentFound: 'மாணவர் விபரம் வெற்றிகரமாக சரிபார்க்கப்பட்டது',
      studentName: 'மாணவர் பெயர்',
      regNumber: 'பதிவு இலக்கம்',
      programme: 'பயிலும் பாடநெறி',
      yearTerm: 'தற்போதைய கல்விப் பருவம்',
      feeBreakdown: 'நிலுவைக் கட்டண விபரம்',
      tuitionFee: 'கற்பித்தல் & மார்க்க நெறிக் கட்டணம்',
      hostelFee: 'விடுதி & உணவு பராமரிப்புக் கட்டணம்',
      examFee: 'பரீட்சை & நூலகக் கட்டணம்',
      totalPending: 'மொத்த நிலுவைத் தொகை',
      payAmountLabel: 'செலுத்த உத்தேசித்துள்ள தொகை (LKR)',
      fullAmount: 'முழுத் தொகையையும் செலுத்துக',
      customAmount: 'குறிப்பிட்ட தொகையை செலுத்துக',
      selectChannel: 'கட்டண முறையைத் தெரிவுசெய்க',
      cardChannel: 'வங்கி அட்டை (Visa / MasterCard / Amex)',
      lankaQrChannel: 'LankaQR / மொபைல் வாலட் (FriMi, Genie, eZ Cash)',
      bankWireChannel: 'நேரடி வங்கி வைப்பு (அமானா / சிலோன் வங்கி / கொமர்ஷல் வங்கி)',
      proceedBtn: 'கட்டணத்தை உறுதிசெய்து பற்றுச்சீட்டு பெறுக',
      receiptTitle: 'அதிகாரப்பூர்வ கட்டணப் பற்றுச்சீட்டு',
      receiptSub: 'ஸிராஜிய்யா அரபுக் கல்லூரி நிதியியல் & கணக்காளர் பிரிவு',
      paidBy: 'செலுத்திய NIC இலக்கம்',
      txnId: 'பரிவர்த்தனை இலக்கம்',
      paymentSuccessMsg: 'கட்டணம் வெற்றிகரமாக பதியப்பட்டது. கல்லூரி கணக்கு புதுப்பிக்கப்பட்டது.',
      printBtn: 'பற்றுச்சீட்டை அச்சிடுக'
    },
    staff: {
      title: 'நிர்வாக மற்றும் நிதியியல் கட்டுப்பாட்டுத் தளம்',
      subtitle: 'மாணவர் அனுமதி மதிப்பீடு மற்றும் கட்டண வசூல் மேலாண்மைக்கான ஒருங்கிணைந்த தளம்.',
      loginTitle: 'நிர்வாக உத்தியோகத்தர் பிரவேசம்',
      loginSub: 'அங்கீகரிக்கப்பட்ட பிரிவைத் தேர்ந்தெடுத்து உள்நுழையவும்.',
      loginAsAdmissions: 'மாணவர் சேர்க்கை அதிகாரி நேரடி பிரவேசம்',
      loginAsBursar: 'கல்லூரி நிதியாளர் / கணக்காளர் நேரடி பிரவேசம்',
      activeUser: 'தற்போதைய பயனர்',
      roleAdmissions: 'மாணவர் சேர்க்கை அதிகாரி',
      roleBursar: 'கல்லூரி நிதியாளர் / கணக்காளர்',
      logout: 'வெளியேறு',
      totalRevenue: 'வசூலிக்கப்பட்ட கட்டணம்',
      pendingDues: 'மொத்த நிலுவைத் தொகை',
      totalApps: 'விண்ணப்பங்கள்',
      approvedApps: 'அனுமதிக்கப்பட்டோர்',
      statusAll: 'அனைத்து நிலைகளும்',
      searchPlaceholder: 'NIC, குறிப்பு எண் அல்லது பெயரால் தேடுக...',
      ledgerTitle: 'கல்லூரி நிதி மற்றும் கட்டணப் பரிவர்த்தனைப் பட்டியல்'
    }
  }
};

// --- SRI LANKA DISTRICTS & PRESET DATA ---
const SRI_LANKA_DISTRICTS = [
  'Colombo', 'Kandy', 'Galle', 'Batticaloa', 'Ampara', 'Gampaha',
  'Kalutara', 'Matale', 'Nuwara Eliya', 'Matara', 'Hambantota',
  'Jaffna', 'Mannar', 'Vavuniya', 'Mullaitivu', 'Kilinochchi',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle', 'Trincomalee'
];

// Pre-loaded Students with NICs for immediate fee inquiry demonstration
const MOCK_STUDENTS_NIC_DB = [
  {
    nic: '200219481234',
    regId: 'SAC-2023-0182',
    name: 'Mohamed Rizwan Mohamed Farooq',
    programme: 'Al-Alimiyah Faculty (Year 4)',
    term: 'Term 2 - Academic Year 2026/27',
    district: 'Kandy',
    tuition: 35000,
    hostel: 25000,
    exam: 8000,
    paidHistory: 120000,
    phone: '+94 77 412 9081'
  },
  {
    nic: '199982736123',
    regId: 'SAC-2022-0094',
    name: 'Ahmad Abdullah Al-Mubarak',
    programme: 'Arabic Linguistics & Modern Translation',
    term: 'Final Year - Semester 1',
    district: 'Galle',
    tuition: 28000,
    hostel: 20000,
    exam: 5000,
    paidHistory: 185000,
    phone: '+94 76 991 2341'
  },
  {
    nic: '200458129482',
    regId: 'SAC-2024-0310',
    name: 'Umar Farooq Mohamed Nazeer',
    programme: 'Tahfeez-ul-Qur’an & Tajweed Residency',
    term: 'Intermediate Sanad Tier',
    district: 'Colombo',
    tuition: 20000,
    hostel: 22000,
    exam: 4500,
    paidHistory: 90000,
    phone: '+94 75 120 4455'
  },
  {
    nic: '981234567V',
    regId: 'SAC-2021-0041',
    name: 'Fathima Zainab Nawshad',
    programme: 'Islamic Commercial Law & Ethical Finance',
    term: 'Executive Diploma Term 3',
    district: 'Batticaloa',
    tuition: 45000,
    hostel: 0,
    exam: 9000,
    paidHistory: 140000,
    phone: '+94 71 889 0122'
  }
];

const INITIAL_PROGRAMMES = [
  {
    id: 'alim-sanad',
    code: 'ALIM-01',
    name: {
      en: 'Al-Alimiyah & Shari’ah Honours Degree',
      ar: 'شهادة العالِمية والتخصص في الشريعة الإسلامية',
      ta: 'அல்-ஆலிமிய்யா & ஷரீஆ பட்டய நெறி'
    },
    duration: '7 Years (Sanad-based Lineage)',
    focus: 'Classical Arabic, Usul al-Fiqh, Tafsir Ibn Kathir, Sahih al-Bukhari, Islamic Comparative Law & Sri Lankan Jurisprudence.',
    eligibility: 'Completion of G.C.E. O/L or equivalent madrasa foundational tier (Ages 15-18).'
  },
  {
    id: 'hifz-tajweed',
    code: 'HIFZ-02',
    name: {
      en: 'Tahfeez-ul-Qur’an & Tajweed Mastery',
      ar: 'برنامج تحفيظ القرآن الكريم مع الإتقان والتجويد',
      ta: 'தஹ்பீழுல் குர்ஆன் & தஜ்வீத் சான்றிதழ் நெறி'
    },
    duration: '3 Years Full-time Residential',
    focus: '30 Juz complete memorization with certified vocal phonetics (Matn al-Jazariyyah), moral mentorship, and daily review.',
    eligibility: 'Ages 10 to 14 years. Fluent recitation of the Holy Qur’an and guardian interview.'
  },
  {
    id: 'arabic-linguistics',
    code: 'ARAB-03',
    name: {
      en: 'Diploma in Arabic Language & Diplomatic Translation',
      ar: 'دبلوم اللغة العربية الفصحى والترجمة الدبلوماسية',
      ta: 'அரபு மொழி மற்றும் மொழிபெயர்ப்பு டிப்ளோமா'
    },
    duration: '2 Years',
    focus: 'Balaghah (rhetoric), modern media translation, diplomatic and commercial Arabic, with English-Arabic bilingual mastery.',
    eligibility: 'G.C.E. A/L qualification or certified intermediate Arabic level.'
  },
  {
    id: 'islamic-finance-it',
    code: 'IFIT-04',
    name: {
      en: 'Islamic Banking, Ethics & Digital Technologies',
      ar: 'المعاملات المالية الإسلامية وتكنولوجيا المعلومات',
      ta: 'இஸ்லாமிய வங்கி முறை & தகவல் தொழில்நுட்பம்'
    },
    duration: '18 Months',
    focus: 'AAOIFI global standards, Islamic commercial contracts, fintech frameworks, data management, and ethical business in South Asia.',
    eligibility: 'Undergraduates, school leavers with A/L Commerce/Science, or Alim graduates.'
  }
];

const INITIAL_APPLICATIONS = [
  {
    id: 'SAC-APP-8812',
    fullName: 'Mohamed Rizwan Farooq',
    nic: '200219481234',
    dob: '2002-04-12',
    gender: 'Male',
    contactPhone: '+94 77 412 9081',
    email: 'rizwan.farooq@gmail.com',
    district: 'Kandy',
    programme: 'ALIM-01',
    programmeName: 'Al-Alimiyah & Shari’ah Honours Degree',
    guardianName: 'M. Farooq (Father)',
    guardianPhone: '+94 71 889 0122',
    status: 'Interview Scheduled',
    submittedAt: '2026-10-24 10:15 AM',
    notes: 'Outstanding G.C.E. O/L academic record. Scheduled for Tajweed and vocal evaluation on Nov 15th.'
  },
  {
    id: 'SAC-APP-8813',
    fullName: 'Fathima Zainab Nawshad',
    nic: '981234567V',
    dob: '1998-09-28',
    gender: 'Female',
    contactPhone: '+94 76 991 2341',
    email: 'zainab.nawshad@yahoo.com',
    district: 'Colombo',
    programme: 'IFIT-04',
    programmeName: 'Islamic Banking, Ethics & Digital Technologies',
    guardianName: 'M. Nawshad (Father)',
    guardianPhone: '+94 77 345 6789',
    status: 'Under Review',
    submittedAt: '2026-10-26 02:40 PM',
    notes: 'Applicant holds high linguistic interest. Pending verification of G.C.E. A/L index confirmation slip.'
  },
  {
    id: 'SAC-APP-8814',
    fullName: 'Abdul Rahman Hameed',
    nic: '200511902811',
    dob: '2005-06-15',
    gender: 'Male',
    contactPhone: '+94 75 120 4455',
    email: 'abdul.hameed@gmail.com',
    district: 'Batticaloa',
    programme: 'HIFZ-02',
    programmeName: 'Tahfeez-ul-Qur’an & Tajweed Mastery',
    guardianName: 'Hameed Sultan',
    guardianPhone: '+94 75 889 9001',
    status: 'Approved',
    submittedAt: '2026-10-18 09:30 AM',
    notes: 'Admissions committee passed unanimously on recommendation of local chief Qari. Boarding space allocated in Block C.'
  }
];

const INITIAL_FINANCIAL_TRANSACTIONS = [
  {
    txnId: 'TXN-SAC-9901',
    nic: '200219481234',
    studentName: 'Mohamed Rizwan Mohamed Farooq',
    regId: 'SAC-2023-0182',
    amount: 35000,
    category: 'Tuition & Sanad Fee',
    method: 'Credit Card (Visa)',
    date: '2026-10-28 09:42 AM',
    status: 'Cleared'
  },
  {
    txnId: 'TXN-SAC-9902',
    nic: '199982736123',
    studentName: 'Ahmad Abdullah Al-Mubarak',
    regId: 'SAC-2022-0094',
    amount: 48000,
    category: 'Tuition + Hostel Settlement',
    method: 'LankaQR (FriMi)',
    date: '2026-10-27 04:15 PM',
    status: 'Cleared'
  },
  {
    txnId: 'TXN-SAC-9903',
    nic: '200458129482',
    studentName: 'Umar Farooq Mohamed Nazeer',
    regId: 'SAC-2024-0310',
    amount: 22000,
    category: 'Residential Boarding',
    method: 'Amana Bank Direct Wire',
    date: '2026-10-25 11:20 AM',
    status: 'Cleared'
  }
];

export default function App() {
  // Navigation & View State
  const [activeTab, setActiveTab] = useState('home');
  const [currentLang, setCurrentLang] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // --- STUDENT NIC FEE PAYMENT STATE ---
  const [nicInput, setNicInput] = useState('');
  const [queriedStudent, setQueriedStudent] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [payMode, setPayMode] = useState('full'); // 'full' or 'custom'
  const [customPayAmount, setCustomPayAmount] = useState('');
  const [paymentChannel, setPaymentChannel] = useState('card'); // 'card', 'lankaqr', 'bankwire'
  const [bankSlipUploaded, setBankSlipUploaded] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  // Student database in local state to allow instant balance deductions
  const [studentsDb, setStudentsDb] = useState(MOCK_STUDENTS_NIC_DB);
  const [transactionsLedger, setTransactionsLedger] = useState(INITIAL_FINANCIAL_TRANSACTIONS);

  // --- STAFF & ADMINISTRATION STATE ---
  const [isStaffLoggedIn, setIsStaffLoggedIn] = useState(false);
  const [staffRole, setStaffRole] = useState('bursar'); // 'admissions' | 'bursar'
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [selectedApp, setSelectedApp] = useState(null);

  // --- ADMISSIONS 5-STEP APPLICATION FORM STATE ---
  const [formStep, setFormStep] = useState(1);
  const [appForm, setAppForm] = useState({
    fullName: '',
    nic: '',
    dob: '',
    gender: 'Male',
    contactPhone: '',
    email: '',
    district: 'Kandy',
    programme: 'ALIM-01',
    guardianName: '',
    guardianPhone: '',
    consent: false
  });
  const [submittedAppReceipt, setSubmittedAppReceipt] = useState(null);

  // Internationalization translation dictionary helper
  const t = useMemo(() => translations[currentLang] || translations.en, [currentLang]);
  const isRtl = t.dir === 'rtl';

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLanguageChange = (lang) => {
    setCurrentLang(lang);
    document.documentElement.dir = translations[lang].dir;
    document.documentElement.lang = lang;
  };

  // Staff Quick Login Handlers
  const handleStaffQuickLogin = (role) => {
    setStaffRole(role);
    setIsStaffLoggedIn(true);
    triggerToast(`Logged in as ${role === 'bursar' ? 'Bursar & Finance Officer' : 'Admissions Dean'}`);
  };

  const handleStaffCredentialLogin = (e) => {
    e.preventDefault();
    if (!staffEmail) {
      triggerToast('Please provide your staff institutional email address.');
      return;
    }
    const detectedRole = staffEmail.toLowerCase().includes('admissions') ? 'admissions' : 'bursar';
    setStaffRole(detectedRole);
    setIsStaffLoggedIn(true);
    triggerToast(`Logged in as ${detectedRole === 'bursar' ? 'Bursar / Finance' : 'Admissions Officer'}`);
  };

  const handleStaffLogout = () => {
    setIsStaffLoggedIn(false);
    setStaffEmail('');
    setStaffPassword('');
    triggerToast('Staff session terminated.');
  };

  // --- NIC SEARCH / VERIFICATION HANDLER ---
  const handleNicLookup = (targetNic) => {
    const query = (targetNic || nicInput).trim().toUpperCase();
    if (!query) {
      setSearchError('Please enter a valid Student NIC number.');
      return;
    }
    const found = studentsDb.find(
      (s) => s.nic.toUpperCase() === query || s.regId.toUpperCase() === query
    );
    if (found) {
      setQueriedStudent(found);
      setSearchError('');
      setPaymentReceipt(null);
      setCustomPayAmount(String(found.tuition + found.hostel + found.exam));
      triggerToast(`Student record for ${found.name} verified.`);
    } else {
      setQueriedStudent(null);
      setSearchError('No student record found with this NIC. Please check or contact the Bursar office.');
    }
  };

  // Total balance computation for the verified student
  const studentTotalPending = useMemo(() => {
    if (!queriedStudent) return 0;
    return queriedStudent.tuition + queriedStudent.hostel + queriedStudent.exam;
  }, [queriedStudent]);

  // Payment Execution & Receipt Generation
  const handleExecutePayment = (e) => {
    e.preventDefault();
    if (!queriedStudent) return;

    const amountToPay =
      payMode === 'full'
        ? studentTotalPending
        : Math.min(Number(customPayAmount) || 0, studentTotalPending);

    if (amountToPay <= 0) {
      triggerToast('Amount to pay must be greater than 0.');
      return;
    }

    setIsProcessingPayment(true);

    setTimeout(() => {
      setIsProcessingPayment(false);
      const generatedTxnId = `TXN-SAC-${Math.floor(10000 + Math.random() * 90000)}`;

      // Update student outstanding in state
      let remainingToDeduct = amountToPay;
      const updatedStudents = studentsDb.map((s) => {
        if (s.nic === queriedStudent.nic) {
          let newTuition = s.tuition;
          let newHostel = s.hostel;
          let newExam = s.exam;

          // Deduct from tuition first, then hostel, then exam
          if (remainingToDeduct <= newTuition) {
            newTuition -= remainingToDeduct;
            remainingToDeduct = 0;
          } else {
            remainingToDeduct -= newTuition;
            newTuition = 0;
            if (remainingToDeduct <= newHostel) {
              newHostel -= remainingToDeduct;
              remainingToDeduct = 0;
            } else {
              remainingToDeduct -= newHostel;
              newHostel = 0;
              newExam = Math.max(0, newExam - remainingToDeduct);
            }
          }

          const updated = {
            ...s,
            tuition: newTuition,
            hostel: newHostel,
            exam: newExam,
            paidHistory: s.paidHistory + amountToPay
          };
          setQueriedStudent(updated);
          return updated;
        }
        return s;
      });

      setStudentsDb(updatedStudents);

      const channelName =
        paymentChannel === 'card'
          ? 'Credit / Debit Card (Visa/Master/Amex)'
          : paymentChannel === 'lankaqr'
          ? 'LankaQR / Mobile Wallet'
          : 'Direct Bank Wire (Deposit Slip Attached)';

      const newTxn = {
        txnId: generatedTxnId,
        nic: queriedStudent.nic,
        studentName: queriedStudent.name,
        regId: queriedStudent.regId,
        amount: amountToPay,
        category: 'Term Tuition & Boarding Clearance',
        method: channelName,
        date: new Date().toLocaleString(),
        status: 'Cleared'
      };

      setTransactionsLedger((prev) => [newTxn, ...prev]);
      setPaymentReceipt(newTxn);
      triggerToast(t.feePortal.paymentSuccessMsg);
    }, 1200);
  };

  // Staff Portal Aggregates
  const bursarMetrics = useMemo(() => {
    const totalCollected = transactionsLedger.reduce((sum, item) => sum + item.amount, 0);
    const totalOutstanding = studentsDb.reduce(
      (sum, s) => sum + s.tuition + s.hostel + s.exam,
      0
    );
    return { totalCollected, totalOutstanding };
  }, [transactionsLedger, studentsDb]);

  // Filtered Ledgers
  const filteredLedger = useMemo(() => {
    return transactionsLedger.filter((tItem) => {
      const q = staffSearchQuery.toLowerCase();
      return (
        tItem.studentName.toLowerCase().includes(q) ||
        tItem.nic.toLowerCase().includes(q) ||
        tItem.txnId.toLowerCase().includes(q)
      );
    });
  }, [transactionsLedger, staffSearchQuery]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const q = staffSearchQuery.toLowerCase();
      return (
        app.fullName.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q) ||
        app.nic.toLowerCase().includes(q)
      );
    });
  }, [applications, staffSearchQuery]);
                currentLang === 'ta'
                  ? 'bg-[#F7F5EF] text-[#123C32] font-bold shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              தமிழ்
            </button>
          </div>

          <button
            onClick={() => {
              setActiveTab('staff');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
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

      {/* =========================================================================
          NOTIFICATION TOAST
          ========================================================================= */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#123C32] text-[#F7F5EF] px-5 py-3 rounded-2xl shadow-2xl border border-[#B8A16A]/40 flex items-center gap-3 animate-bounce">
          <Sparkles className="w-5 h-5 text-[#B8A16A]" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          MAIN LUXURY HEADER & NAVIGATION
          ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#123C32]/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* HD Logo & Brand Identity */}
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            {/* Custom Madrasa Emblem Placeholder */}
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#123C32] via-[#1B4D3E] to-[#123C32] flex items-center justify-center text-[#F7F5EF] shadow-md border border-[#B8A16A]/40 group-hover:scale-105 transition-transform overflow-hidden">
              {/* Islamic Dome / Lantern Silhouette in Logo */}
              <svg className="w-8 h-8 text-[#B8A16A]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C10.5 4 8 6 8 9C8 10.5 8.8 11.8 10 12.5V17H14V12.5C15.2 11.8 16 10.5 16 9C16 6 13.5 4 12 2ZM6 18H18V20H6V18ZM10 21H14V22H10V21Z" />
              </svg>
              <div className="absolute inset-0 bg-[#B8A16A]/10 animate-pulse pointer-events-none" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#123C32] font-serif leading-none">
                  {t.collegeName}
                </h1>
                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#B8A16A]/20 text-[#123C32] font-bold">
                  SRI LANKA
                </span>
              </div>
              <p className="text-[11px] text-[#171917]/70 font-sans mt-1 line-clamp-1">
                {t.collegeSubtitle}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 rtl:space-x-reverse">
            {[
              { id: 'home', label: t.nav.home },
              { id: 'about', label: t.nav.about },
              { id: 'programmes', label: t.nav.programmes },
              { id: 'admissions', label: t.nav.admissions },
              { id: 'nicPay', label: t.nav.nicPay, highlight: true },
              { id: 'campus', label: t.nav.campus },
              { id: 'staff', label: t.nav.staffPortal }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-2 rounded-full text-xs font-medium tracking-wide transition-all ${
                  activeTab === item.id
                    ? 'text-[#123C32] bg-[#123C32]/10 font-bold shadow-inner'
                    : item.highlight
                    ? 'text-[#123C32] bg-[#B8A16A]/15 hover:bg-[#B8A16A]/30 font-semibold'
                    : 'text-[#171917]/80 hover:text-[#123C32] hover:bg-black/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={() => {
                setActiveTab('nicPay');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#B8A16A]/20 hover:bg-[#B8A16A]/30 text-[#123C32] border border-[#B8A16A]/50 transition-all flex items-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5 text-[#123C32]" />
              <span>{t.nav.nicPay}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('admissions');
                setFormStep(1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow hover:shadow-md transition-all flex items-center gap-1.5"
            >
              <span>{t.hero.applyBtn}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B8A16A] rtl:rotate-180" />
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#123C32] hover:bg-[#123C32]/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#F7F5EF] border-b border-[#123C32]/10 px-6 py-5 space-y-2 shadow-xl animate-fade-in">
            {[
              { id: 'home', label: t.nav.home },
              { id: 'about', label: t.nav.about },
              { id: 'programmes', label: t.nav.programmes },
              { id: 'admissions', label: t.nav.admissions },
              { id: 'nicPay', label: t.nav.nicPay },
              { id: 'campus', label: t.nav.campus },
              { id: 'staff', label: t.nav.staffPortal }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  activeTab === item.id
                    ? 'bg-[#123C32] text-[#F7F5EF]'
                    : 'text-[#171917] hover:bg-black/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* =========================================================================
          DYNAMIC MAIN CONTENT VIEWS
          ========================================================================= */}
      <main className="flex-1">
        {/* =====================================================================
            VIEW 1: HOME PAGE WITH VECTOR MADRASA ANIMATIONS
            ===================================================================== */}
        {activeTab === 'home' && (
          <div className="space-y-20 pb-20">
            {/* HERO SECTION WITH ANIMATED MADRASA VECTOR ART */}
            <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16 bg-gradient-to-b from-[#123C32]/5 via-[#F7F5EF] to-[#F7F5EF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                {/* Announcement pill */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#123C32]/10 border border-[#123C32]/20 text-[#123C32] text-xs font-semibold tracking-wide mb-6">
                  <Sparkles className="w-3.5 h-3.5 text-[#B8A16A]" />
                  <span>{t.hero.badge}</span>
                </div>

                {/* Confident Apple-scale headline */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-serif text-[#123C32] max-w-4xl mx-auto tracking-tight leading-[1.15]">
                  {t.hero.title}
                </h1>

                {/* Supporting Subtitle */}
                <p className="mt-6 text-base sm:text-lg text-[#171917]/75 max-w-2xl mx-auto font-sans font-light leading-relaxed">
                  {t.hero.description}
                </p>

                {/* Dual Primary Call to Actions */}
                <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
                  <button
                    onClick={() => {
                      setActiveTab('nicPay');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-7 py-3.5 rounded-full text-xs font-bold tracking-wide bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] shadow-lg hover:shadow-xl transition-all flex items-center gap-2.5 border border-[#B8A16A]/40"
                  >
                    <CreditCard className="w-4 h-4 text-[#B8A16A]" />
                    <span>{t.hero.payFeeBtn}</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('admissions');
                      setFormStep(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-7 py-3.5 rounded-full text-xs font-bold tracking-wide bg-white hover:bg-white/80 text-[#123C32] shadow-sm hover:shadow transition-all border border-[#123C32]/15 flex items-center gap-2"
                  >
                    <GraduationCap className="w-4 h-4 text-[#123C32]" />
                    <span>{t.hero.applyBtn}</span>
                  </button>
                </div>

                {/* --- MADRASA CONCEPT ANIMATED VECTOR ILLUSTRATION --- */}
                <div className="mt-12 max-w-3xl mx-auto relative">
                  <div className="p-6 sm:p-8 rounded-3xl bg-white/70 backdrop-blur-md border border-[#123C32]/10 shadow-2xl relative overflow-hidden">
                    {/* SVG Architectural Arch, Illuminated Dome, and Floating Rehal (Quran Stand) */}
                    <svg
                      viewBox="0 0 800 320"
                      className="w-full h-auto text-[#123C32]"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Rotating Background Arabesque 8-Point Star Motifs */}
                      <g className="origin-center" style={{ transformOrigin: '100px 90px' }}>
                        <polygon
                          points="100,60 112,80 135,80 116,95 123,118 100,104 77,118 84,95 65,80 88,80"
                          fill="none"
                          stroke="#B8A16A"
                          strokeWidth="1.5"
                          opacity="0.3"
                          className="animate-spin"
                          style={{ animationDuration: '30s' }}
                        />
                      </g>
                      <g className="origin-center" style={{ transformOrigin: '700px 90px' }}>
                        <polygon
                          points="700,60 712,80 735,80 716,95 723,118 700,104 677,118 684,95 665,80 688,80"
                          fill="none"
                          stroke="#B8A16A"
                          strokeWidth="1.5"
                          opacity="0.3"
                          className="animate-spin"
                          style={{ animationDuration: '30s' }}
                        />
                      </g>

                      {/* Traditional Madrasa Minarets & Dome Outline */}
                      <path
                        d="M260 280 L260 140 Q260 120 280 120 L280 80 Q280 60 300 40 L300 30 L300 280"
                        fill="none"
                        stroke="#1B4D3E"
                        strokeWidth="2.5"
                        opacity="0.4"
                      />
                      <path
                        d="M540 280 L540 140 Q540 120 520 120 L520 80 Q520 60 500 40 L500 30 L500 280"
                        fill="none"
                        stroke="#1B4D3E"
                        strokeWidth="2.5"
                        opacity="0.4"
                      />

                      {/* Central Grand Moorish / Islamic Arch */}
                      <path
                        d="M300 280 L300 160 C300 110 340 70 400 30 C460 70 500 110 500 160 L500 280"
                        fill="none"
                        stroke="#B8A16A"
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                      />

                      {/* Crescent Moon on Dome Apex with Pulsing Aura */}
                      <circle cx="400" cy="30" r="14" fill="#B8A16A" opacity="0.25" className="animate-ping" />
                      <path
                        d="M396 20 A 10 10 0 1 0 406 36 A 8 8 0 1 1 396 20 Z"
                        fill="#B8A16A"
                      />

                      {/* Floating Classical REHAL (Bookstand) with Open Holy Book */}
                      <g className="animate-bounce" style={{ animationDuration: '4s' }}>
                        {/* Wooden Interlocking Rehal Legs */}
                        <line x1="360" y1="230" x2="440" y2="180" stroke="#123C32" strokeWidth="5" strokeLinecap="round" />
                        <line x1="440" y1="230" x2="360" y2="180" stroke="#123C32" strokeWidth="5" strokeLinecap="round" />
                        
                        {/* Open Sacred Book Pages */}
                        <path
                          d="M400 175 Q360 160 330 170 L340 200 Q370 190 400 202 Q430 190 460 200 L470 170 Q440 160 400 175 Z"
                          fill="#FFFFFF"
                          stroke="#B8A16A"
                          strokeWidth="2"
                        />
                        {/* Golden Text Calligraphy Lines in Book */}
                        <line x1="355" y1="180" x2="385" y2="184" stroke="#B8A16A" strokeWidth="1.5" />
                        <line x1="355" y1="188" x2="385" y2="192" stroke="#B8A16A" strokeWidth="1.5" />
                        <line x1="415" y1="184" x2="445" y2="180" stroke="#B8A16A" strokeWidth="1.5" />
                        <line x1="415" y1="192" x2="445" y2="188" stroke="#B8A16A" strokeWidth="1.5" />
                      </g>

                      {/* Radiating Rays of Wisdom from the Rehal */}
                      <line x1="400" y1="140" x2="400" y2="110" stroke="#B8A16A" strokeWidth="2" strokeDasharray="3 3" opacity="0.6" />
                      <line x1="360" y1="150" x2="340" y2="130" stroke="#B8A16A" strokeWidth="2" strokeDasharray="3 3" opacity="0.6" />
                      <line x1="440" y1="150" x2="460" y2="130" stroke="#B8A16A" strokeWidth="2" strokeDasharray="3 3" opacity="0.6" />
                    </svg>

                    <div className="mt-3 text-center">
                      <span className="text-[11px] font-semibold text-[#123C32] uppercase tracking-wider">
                        "The Lamp of Traditional Wisdom in Sri Lanka"
                      </span>
                      <p className="text-xs text-[#171917]/60 mt-0.5">
                        Founded upon unbroken chains of Hadith transmission and grounded civic harmony.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Campus Quick Indicators */}
                <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left rtl:text-right">
                  <div className="p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div className="text-2xl font-bold font-serif text-[#123C32]">550+</div>
                    <div className="text-xs text-black/60 mt-0.5">Resident Scholars</div>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div className="text-2xl font-bold font-serif text-[#123C32]">32</div>
                    <div className="text-xs text-black/60 mt-0.5">Faculty Scholars</div>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div className="text-2xl font-bold font-serif text-[#123C32]">25/25</div>
                    <div className="text-xs text-black/60 mt-0.5">Districts Represented</div>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div className="text-2xl font-bold font-serif text-[#123C32]">100%</div>
                    <div className="text-xs text-black/60 mt-0.5">Verified Sanad</div>
                  </div>
                </div>
              </div>
            </section>

            {/* CURRICULUM HIGHLIGHTS */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32]">
                    Core Academic Faculties
                  </h2>
                  <p className="text-xs sm:text-sm text-[#171917]/70 mt-1">
                    Structured sanad learning aligned with national high-school and university pathways.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('programmes')}
                  className="mt-3 sm:mt-0 text-xs font-bold text-[#123C32] hover:underline flex items-center gap-1"
                >
                  View All Detailed Syllabi <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {INITIAL_PROGRAMMES.map((prog) => (
                  <div
                    key={prog.id}
                    className="p-6 bg-white rounded-3xl border border-[#123C32]/10 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-black/40 font-mono mb-2">
                        <span>Code: {prog.code}</span>
                        <span className="font-sans font-semibold text-[#B8A16A]">{prog.duration}</span>
                      </div>
                      <h3 className="text-xl font-bold font-serif text-[#123C32]">
                        {prog.name[currentLang] || prog.name.en}
                      </h3>
                      <p className="text-xs text-[#171917]/75 mt-3 leading-relaxed">
                        {prog.focus}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between">
                      <span className="text-[11px] text-black/50">Residential Boarding Available</span>
                      <button
                        onClick={() => {
                          setAppForm((prev) => ({ ...prev, programme: prog.code }));
                          setActiveTab('admissions');
                          setFormStep(1);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#123C32]/10 hover:bg-[#123C32] text-[#123C32] hover:text-white transition-colors"
                      >
                        Enroll Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            VIEW 2: STUDENT FEE PAYMENT PORTAL (NIC QUICK-PAY)
            ===================================================================== */}
        {activeTab === 'nicPay' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in space-y-10">
            {/* Header intro */}
            <div className="text-center max-w-3xl mx-auto">
              <span className="px-3.5 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] text-xs font-bold uppercase tracking-wider">
                Bursar & Treasury Clearance
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] mt-3">
                {t.feePortal.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#171917]/70 mt-2 font-light">
                {t.feePortal.subtitle}
              </p>
            </div>

            {/* NIC Search Input Bar */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-[#123C32]/15">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleNicLookup();
                }}
                className="space-y-4"
              >
                <label className="block text-xs font-bold text-[#123C32] uppercase tracking-wider">
                  Student Sri Lankan NIC or Registration Number *
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-5 h-5 text-black/40 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={nicInput}
                      onChange={(e) => {
                        setNicInput(e.target.value);
                        setSearchError('');
                      }}
                      placeholder={t.feePortal.nicPlaceholder}
                      className="w-full pl-12 rtl:pl-4 rtl:pr-12 pr-4 py-3.5 rounded-2xl border border-black/20 focus:outline-none focus:ring-2 focus:ring-[#123C32] text-sm bg-[#F7F5EF]/40 font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-2xl bg-[#123C32] hover:bg-[#1B4D3E] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all shrink-0"
                  >
                    <UserCheck className="w-4 h-4 text-[#B8A16A]" />
                    <span>{t.feePortal.lookupBtn}</span>
                  </button>
                </div>

                {searchError && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{searchError}</span>
                  </div>
                )}

                {/* Quick Test NIC Clickables */}
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-black/60">
                  <span className="font-semibold text-[#123C32]">{t.feePortal.quickTestPrompt}</span>
                  {MOCK_STUDENTS_NIC_DB.map((st) => (
                    <button
                      type="button"
                      key={st.nic}
                      onClick={() => {
                        setNicInput(st.nic);
                        handleNicLookup(st.nic);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#F7F5EF] hover:bg-[#123C32]/10 border border-black/10 text-xs font-mono font-medium text-[#123C32]"
                    >
                      {st.nic} ({st.name.split(' ')[0]})
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* VERIFIED STUDENT DOSSIER & PAYMENT FORM */}
            {queriedStudent && (
              <div className="bg-white rounded-3xl shadow-xl border border-[#123C32]/15 overflow-hidden animate-fade-in">
                {/* Banner */}
                <div className="bg-[#123C32] text-[#F7F5EF] p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B8A16A]">
                      {t.feePortal.studentFound}
                    </span>
                    <h3 className="text-2xl font-bold font-serif text-[#F7F5EF] mt-1">
                      {queriedStudent.name}
                    </h3>
                    <p className="text-xs text-[#A8B8A5] mt-1">
                      {queriedStudent.programme} • {queriedStudent.term}
                    </p>
                  </div>
                  <div className="text-right rtl:text-left">
                    <div className="text-[11px] text-white/60">Student Reg ID</div>
                    <div className="text-base font-mono font-bold text-[#B8A16A]">{queriedStudent.regId}</div>
                  </div>
                </div>

                <div className="p-6 sm:p-10 space-y-8">
                  {/* Fee Breakdown Table */}
                  <div>
                    <h4 className="text-sm font-serif font-bold text-[#123C32] mb-3">
                      {t.feePortal.feeBreakdown}
                    </h4>
                    <div className="divide-y divide-black/5 border border-black/10 rounded-2xl overflow-hidden text-xs">
                      <div className="p-3.5 bg-[#F7F5EF]/60 flex justify-between items-center">
                        <span className="font-medium text-[#171917]">{t.feePortal.tuitionFee}</span>
                        <span className="font-mono font-bold text-[#123C32]">LKR {queriedStudent.tuition.toLocaleString()}</span>
                      </div>
                      <div className="p-3.5 bg-white flex justify-between items-center">
                        <span className="font-medium text-[#171917]">{t.feePortal.hostelFee}</span>
                        <span className="font-mono font-bold text-[#123C32]">LKR {queriedStudent.hostel.toLocaleString()}</span>
                      </div>
                      <div className="p-3.5 bg-[#F7F5EF]/60 flex justify-between items-center">
                        <span className="font-medium text-[#171917]">{t.feePortal.examFee}</span>
                        <span className="font-mono font-bold text-[#123C32]">LKR {queriedStudent.exam.toLocaleString()}</span>
                      </div>
                      <div className="p-4 bg-emerald-50 flex justify-between items-center text-sm">
                        <span className="font-bold text-emerald-950">{t.feePortal.totalPending}</span>
                        <span className="font-mono font-extrabold text-emerald-900 text-lg">
                          LKR {studentTotalPending.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {studentTotalPending === 0 ? (
                    <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center text-emerald-900 space-y-2">
                      <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
                      <div className="font-bold text-base">Account Fully Cleared!</div>
                      <p className="text-xs text-emerald-700">No outstanding term balances for this student.</p>
                    </div>
                  ) : (
                    /* Settle Payment Configuration */
                    <form onSubmit={handleExecutePayment} className="space-y-6">
                      {/* Payment Mode Selection */}
                      <div className="p-4 bg-[#F7F5EF] rounded-2xl border border-black/5 space-y-3">
                        <div className="text-xs font-bold text-[#123C32]">Payment Settlement Option:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label
                            className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                              payMode === 'full'
                                ? 'bg-white border-[#123C32] shadow-sm'
                                : 'bg-transparent border-black/10'
                            }`}
                          >
                            <input
                              type="radio"
                              name="payMode"
                              checked={payMode === 'full'}
                              onChange={() => {
                                setPayMode('full');
                                setCustomPayAmount(String(studentTotalPending));
                              }}
                              className="text-[#123C32] focus:ring-[#123C32]"
                            />
                            <div>
                              <div className="text-xs font-bold text-[#123C32]">{t.feePortal.fullAmount}</div>
                              <div className="text-[11px] text-black/60 font-mono">
                                LKR {studentTotalPending.toLocaleString()}
                              </div>
                            </div>
                          </label>

                          <label
                            className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                              payMode === 'custom'
                                ? 'bg-white border-[#123C32] shadow-sm'
                                : 'bg-transparent border-black/10'
                            }`}
                          >
                            <input
                              type="radio"
                              name="payMode"
                              checked={payMode === 'custom'}
                              onChange={() => setPayMode('custom')}
                              className="text-[#123C32] focus:ring-[#123C32]"
                            />
                            <div className="w-full">
                              <div className="text-xs font-bold text-[#123C32]">{t.feePortal.customAmount}</div>
                              <div className="text-[11px] text-black/60">Enter custom partial payment</div>
                            </div>
                          </label>
                        </div>

                        {payMode === 'custom' && (
                          <div className="pt-2">
                            <label className="block text-xs font-semibold text-[#123C32] mb-1">
                              Custom Amount (LKR)
                            </label>
                            <input
                              type="number"
                              min="1000"
                              max={studentTotalPending}
                              value={customPayAmount}
                              onChange={(e) => setCustomPayAmount(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl border border-black/20 text-xs font-mono bg-white"
                            />
                          </div>
                        )}
                      </div>

                      {/* Payment Channels Selector */}
                      <div className="space-y-3">
                        <label className="block text-xs font-bold text-[#123C32] uppercase tracking-wider">
                          {t.feePortal.selectChannel}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {/* Option 1: Card */}
                          <div
                            onClick={() => setPaymentChannel('card')}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                              paymentChannel === 'card'
                                ? 'bg-[#123C32]/5 border-[#123C32] shadow-sm'
                                : 'bg-white border-black/10 hover:border-black/30'
                            }`}
                          >
                            <CreditCard className="w-5 h-5 text-[#123C32] mb-2" />
                            <div className="text-xs font-bold text-[#123C32]">Card Gateway</div>
                            <div className="text-[11px] text-black/50 mt-1">Visa, Mastercard, AMEX</div>
                          </div>

                          {/* Option 2: LankaQR */}
                          <div
                            onClick={() => setPaymentChannel('lankaqr')}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                              paymentChannel === 'lankaqr'
                                ? 'bg-[#123C32]/5 border-[#123C32] shadow-sm'
                                : 'bg-white border-black/10 hover:border-black/30'
                            }`}
                          >
                            <QrCode className="w-5 h-5 text-[#123C32] mb-2" />
                            <div className="text-xs font-bold text-[#123C32]">LankaQR / Wallets</div>
                            <div className="text-[11px] text-black/50 mt-1">FriMi, Genie, eZ Cash</div>
                          </div>

                          {/* Option 3: Bank Deposit */}
                          <div
                            onClick={() => setPaymentChannel('bankwire')}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                              paymentChannel === 'bankwire'
                                ? 'bg-[#123C32]/5 border-[#123C32] shadow-sm'
                                : 'bg-white border-black/10 hover:border-black/30'
                            }`}
                          >
                            <Landmark className="w-5 h-5 text-[#123C32] mb-2" />
                            <div className="text-xs font-bold text-[#123C32]">Direct Bank Wire</div>
                            <div className="text-[11px] text-black/50 mt-1">Amana, BOC, Commercial</div>
                          </div>
                        </div>
                      </div>

                      {/* Channel Sub-details Simulation */}
                      {paymentChannel === 'card' && (
                        <div className="p-4 bg-[#F7F5EF] rounded-2xl border border-black/10 space-y-3">
                          <div className="text-xs font-bold text-[#123C32]">Mock Card Clearance</div>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <input
                              type="text"
                              disabled
                              value="•••• •••• •••• 4242"
                              className="px-3 py-2 rounded-xl bg-white border border-black/15 font-mono"
                            />
                            <input
                              type="text"
                              disabled
                              value="Exp: 08/28  CVV: •••"
                              className="px-3 py-2 rounded-xl bg-white border border-black/15 font-mono"
                            />
                          </div>
                          <div className="text-[10px] text-black/50">Secured with 256-Bit SSL Bank Sandbox.</div>
                        </div>
                      )}

                      {paymentChannel === 'lankaqr' && (
                        <div className="p-5 bg-white rounded-2xl border border-black/10 text-center space-y-2">
                          <div className="w-32 h-32 mx-auto bg-[#F7F5EF] p-2 rounded-xl border border-black/15 flex items-center justify-center">
                            <QrCode className="w-24 h-24 text-[#123C32]" />
                          </div>
                          <div className="text-xs font-bold text-[#123C32]">National LankaQR Standard</div>
                          <p className="text-[11px] text-black/60 max-w-xs mx-auto">
                            Scan using your mobile banking app to authorize immediate fee transfer to Sirajiyya Arabic College.
                          </p>
                        </div>
                      )}

                      {paymentChannel === 'bankwire' && (
                        <div className="p-4 bg-[#F7F5EF] rounded-2xl border border-black/10 space-y-3 text-xs">
                          <div className="font-bold text-[#123C32]">College Official Bank Account Details:</div>
                          <div className="bg-white p-3 rounded-xl border border-black/10 space-y-1 font-mono text-[11px]">
                            <div><strong>Bank:</strong> Amana Bank PLC (Sri Lanka)</div>
                            <div><strong>Account Name:</strong> Sirajiyya Arabic College Treasury</div>
                            <div><strong>Account Number:</strong> 0010-291823-001</div>
                            <div><strong>Branch:</strong> Central Kandy / Weligama</div>
                          </div>

                          <div className="flex items-center gap-3 pt-2">
                            <label className="px-3 py-2 bg-white rounded-xl border border-black/20 text-xs font-semibold cursor-pointer hover:bg-black/5 flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5 text-[#B8A16A]" />
                              <span>{bankSlipUploaded ? 'Deposit Slip Attached ✓' : 'Upload Bank Deposit Slip'}</span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={() => {
                                  setBankSlipUploaded(true);
                                  triggerToast('Deposit slip validated for instant authorization.');
                                }}
                              />
                            </label>
                            <span className="text-[10px] text-black/50">Accepted: PDF or JPG snapshot</span>
                          </div>
                        </div>
                      )}

                      {/* Authorize & Settle Button */}
                      <button
                        type="submit"
                        disabled={isProcessingPayment}
                        className="w-full py-4 rounded-full text-xs font-bold bg-[#123C32] hover:bg-[#1B4D3E] text-white shadow-xl transition-all flex items-center justify-center gap-2"
                      >
                        {isProcessingPayment ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-[#B8A16A]" />
                            <span>Contacting Central Clearing Network...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#B8A16A]" />
                            <span>
                              {t.feePortal.proceedBtn} — LKR{' '}
                              {(payMode === 'full'
                                ? studentTotalPending
                                : Number(customPayAmount) || 0
                              ).toLocaleString()}
                            </span>
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* PRINTABLE DIGITAL FEE RECEIPT */}
            {paymentReceipt && (
              <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border-2 border-[#B8A16A]/50 animate-fade-in relative">
                <div className="flex justify-between items-start border-b border-black/10 pb-6">
                  <div>
                    <div className="text-xs uppercase font-bold text-[#B8A16A] tracking-wider">
                      {t.feePortal.receiptTitle}
                    </div>
                    <h3 className="text-2xl font-bold font-serif text-[#123C32] mt-1">
                      {t.collegeName}
                    </h3>
                    <p className="text-xs text-[#171917]/60">{t.feePortal.receiptSub}</p>
                  </div>
                  <div className="text-right rtl:text-left">
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      SETTLED & CLEARED
                    </span>
                    <div className="text-xs font-mono text-black/40 mt-1">{paymentReceipt.txnId}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 text-xs text-[#171917]">
                  <div>
                    <div className="text-black/50">Student Full Name:</div>
                    <div className="font-bold text-sm text-[#123C32]">{paymentReceipt.studentName}</div>
                  </div>
                  <div>
                    <div className="text-black/50">NIC & Admission Number:</div>
                    <div className="font-mono font-bold text-[#123C32]">
                      {paymentReceipt.nic} ({paymentReceipt.regId})
                    </div>
                  </div>
                  <div>
                    <div className="text-black/50">Settlement Method:</div>
                    <div className="font-medium">{paymentReceipt.method}</div>
                  </div>
                  <div>
                    <div className="text-black/50">Timestamp:</div>
                    <div className="font-mono">{paymentReceipt.date}</div>
                  </div>
                </div>

                <div className="p-4 bg-[#F7F5EF] rounded-2xl border border-black/10 flex justify-between items-center text-sm">
                  <span className="font-bold text-[#123C32]">Amount Paid (LKR):</span>
                  <span className="text-xl font-mono font-extrabold text-[#123C32]">
                    LKR {paymentReceipt.amount.toLocaleString()}.00
                  </span>
                </div>

                <div className="mt-6 flex justify-between items-center pt-4 border-t border-black/10">
                  <div className="text-[10px] text-black/50">
                    Official e-receipt stamped with institutional cryptographic token.
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2 rounded-full text-xs font-semibold bg-[#123C32] text-white hover:bg-[#1B4D3E] flex items-center gap-1.5 shadow"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#B8A16A]" />
                    <span>{t.feePortal.printBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            VIEW 3: STAFF & ADMINISTRATION PORTAL (ROLE-BASED GOVERNANCE)
            ===================================================================== */}
        {activeTab === 'staff' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in space-y-10">
            {!isStaffLoggedIn ? (
              /* --- STAFF AUTHENTICATION SCREEN --- */
              <div className="max-w-md mx-auto bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-black/10 text-center space-y-6">
                <div className="w-14 h-14 rounded-2xl bg-[#123C32] text-[#B8A16A] flex items-center justify-center mx-auto shadow-md">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold font-serif text-[#123C32]">{t.staff.loginTitle}</h2>
                  <p className="text-xs text-black/60 mt-1">{t.staff.loginSub}</p>
                </div>

                {/* Quick 1-Click Role Login Switches */}
                <div className="space-y-3 pt-2">
                  <button
                    onClick={() => handleStaffQuickLogin('bursar')}
                    className="w-full py-3 px-4 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center justify-center gap-2 shadow transition-all"
                  >
                    <Landmark className="w-4 h-4 text-[#B8A16A]" />
                    <span>{t.staff.loginAsBursar}</span>
                  </button>

                  <button
                    onClick={() => handleStaffQuickLogin('admissions')}
                    className="w-full py-3 px-4 rounded-2xl bg-[#123C32] hover:bg-[#1B4D3E] text-white text-xs font-bold flex items-center justify-center gap-2 shadow transition-all"
                  >
                    <UserCheck className="w-4 h-4 text-[#B8A16A]" />
                    <span>{t.staff.loginAsAdmissions}</span>
                  </button>
                </div>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-black/10"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-black/40 uppercase font-mono">Or Manual Credentials</span>
                  <div className="flex-grow border-t border-black/10"></div>
                </div>

                {/* Manual Credentials Form */}
                <form onSubmit={handleStaffCredentialLogin} className="space-y-4 text-left rtl:text-right">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#123C32] mb-1">Staff Institutional Email</label>
                    <input
                      type="email"
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="e.g. bursar@sirajiyya.edu.lk"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 text-xs bg-[#F7F5EF]/40 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#123C32] mb-1">Passcode / Token</label>
                    <input
                      type="password"
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 text-xs bg-[#F7F5EF]/40"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-black/90 hover:bg-black text-white text-xs font-bold shadow"
                  >
                    Authenticate Session
                  </button>
                </form>
              </div>
            ) : (
              /* --- AUTHENTICATED STAFF DASHBOARD --- */
              <div className="space-y-8 animate-fade-in">
                {/* Staff Header & Role Toggle */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 pb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{t.staff.activeUser}: {staffRole === 'bursar' ? t.staff.roleBursar : t.staff.roleAdmissions}</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#123C32] mt-1">
                      {t.staff.title}
                    </h1>
                    <p className="text-xs text-[#171917]/70 mt-0.5">{t.staff.subtitle}</p>
                  </div>

                  {/* Role Switcher & Sign Out */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-black/10 shadow-sm text-xs">
                      <button
                        onClick={() => setStaffRole('bursar')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                          staffRole === 'bursar'
                            ? 'bg-[#123C32] text-white shadow'
                            : 'text-black/70 hover:bg-black/5'
                        }`}
                      >
                        {t.staff.roleBursar}
                      </button>
                      <button
                        onClick={() => setStaffRole('admissions')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                          staffRole === 'admissions'
                            ? 'bg-[#123C32] text-white shadow'
                            : 'text-black/70 hover:bg-black/5'
                        }`}
                      >
                        {t.staff.roleAdmissions}
                      </button>
                    </div>

                    <button
                      onClick={handleStaffLogout}
                      className="px-3 py-2 rounded-xl border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      title="End Staff Session"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t.staff.logout}</span>
                    </button>
                  </div>
                </div>

                {/* Filter & Search Bar across records */}
                <div className="bg-white p-4 rounded-2xl border border-black/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="relative w-full sm:w-96">
                    <Search className="w-4 h-4 text-black/40 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={staffSearchQuery}
                      onChange={(e) => setStaffSearchQuery(e.target.value)}
                      placeholder={t.staff.searchPlaceholder}
                      className="w-full pl-9 rtl:pl-4 rtl:pr-9 pr-4 py-2 rounded-xl border border-black/15 text-xs focus:outline-none focus:ring-1 focus:ring-[#123C32]"
                    />
                  </div>

                  <div className="text-xs text-black/50">
                    Showing records matching: <strong className="text-[#123C32] font-mono">{staffSearchQuery || 'All records'}</strong>
                  </div>
                </div>

                {/* BURSAR / FINANCIAL ROLE DASHBOARD */}
                {staffRole === 'bursar' && (
                  <div className="space-y-8 animate-fade-in">
                    {/* Metric Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">{t.staff.totalRevenue}</div>
                        <div className="text-2xl font-bold font-mono text-emerald-800 mt-1">
                          LKR {bursarMetrics.totalCollected.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> Real-time cleared transactions
                        </div>
                      </div>

                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">{t.staff.pendingDues}</div>
                        <div className="text-2xl font-bold font-mono text-amber-800 mt-1">
                          LKR {bursarMetrics.totalOutstanding.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-amber-700 mt-1">Across enrolled scholar tiers</div>
                      </div>

                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Student Accounts</div>
                        <div className="text-2xl font-bold font-serif text-[#123C32] mt-1">
                          {studentsDb.length} Registered
                        </div>
                        <div className="text-[10px] text-black/50 mt-1">Indexed by National NIC</div>
                      </div>

                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Recorded Settlements</div>
                        <div className="text-2xl font-bold font-serif text-[#123C32] mt-1">
                          {transactionsLedger.length} Cleared
                        </div>
                        <div className="text-[10px] text-black/50 mt-1">Multi-channel settlements</div>
                      </div>
                    </div>

                    {/* Financial Ledger Table */}
                    <div className="bg-white rounded-3xl border border-black/10 shadow-sm overflow-hidden">
                      <div className="p-5 border-b border-black/5 flex flex-wrap justify-between items-center gap-3">
                        <h3 className="text-base font-bold font-serif text-[#123C32]">
                          {t.staff.ledgerTitle}
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => triggerToast('Financial CSV Ledger Export generated.')}
                            className="px-3 py-1.5 rounded-xl border border-black/15 text-xs font-semibold hover:bg-black/5 flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export CSV</span>
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left rtl:text-right text-xs">
                          <thead className="bg-[#123C32]/5 text-[#123C32] font-semibold border-b border-black/5">
                            <tr>
                              <th className="py-3 px-4">Txn ID</th>
                              <th className="py-3 px-4">Student Name</th>
                              <th className="py-3 px-4">NIC Number</th>
                              <th className="py-3 px-4">Method</th>
                              <th className="py-3 px-4">Amount</th>
                              <th className="py-3 px-4">Date & Time</th>
                              <th className="py-3 px-4 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/5">
                            {filteredLedger.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-black/40 italic">
                                  No transaction records matching search criteria.
                                </td>
                              </tr>
                            ) : (
                              filteredLedger.map((txn) => (
                                <tr key={txn.txnId} className="hover:bg-black/[0.02] transition-colors">
                                  <td className="py-3 px-4 font-mono font-bold text-[#123C32]">{txn.txnId}</td>
                                  <td className="py-3 px-4 font-semibold text-[#171917]">{txn.studentName}</td>
                                  <td className="py-3 px-4 font-mono text-black/60">{txn.nic}</td>
                                  <td className="py-3 px-4">{txn.method}</td>
                                  <td className="py-3 px-4 font-mono font-bold text-emerald-800">
                                    LKR {txn.amount.toLocaleString()}
                                  </td>
                                  <td className="py-3 px-4 text-black/50 text-[11px]">{txn.date}</td>
                                  <td className="py-3 px-4 text-center">
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                      {txn.status}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMISSIONS OFFICER ROLE DASHBOARD */}
                {staffRole === 'admissions' && (
                  <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Total Applications</div>
                        <div className="text-3xl font-bold font-serif text-[#123C32] mt-1">
                          {applications.length}
                        </div>
                      </div>
                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Interviews Scheduled</div>
                        <div className="text-3xl font-bold font-serif text-blue-800 mt-1">
                          {applications.filter((a) => a.status === 'Interview Scheduled').length}
                        </div>
                      </div>
                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Approved / Admitted</div>
                        <div className="text-3xl font-bold font-serif text-emerald-800 mt-1">
                          {applications.filter((a) => a.status === 'Approved').length}
                        </div>
                      </div>
                      <div className="p-5 bg-white rounded-3xl border border-black/5 shadow-sm">
                        <div className="text-xs font-bold text-black/50 uppercase">Under Review</div>
                        <div className="text-3xl font-bold font-serif text-amber-800 mt-1">
                          {applications.filter((a) => a.status === 'Under Review').length}
                        </div>
                      </div>
                    </div>

                    {/* Applications Table */}
                    <div className="bg-white rounded-3xl border border-black/10 shadow-sm overflow-hidden">
                      <div className="p-5 border-b border-black/5 flex justify-between items-center">
                        <h3 className="text-base font-bold font-serif text-[#123C32]">
                          Registered Prospective Students
                        </h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left rtl:text-right text-xs">
                          <thead className="bg-[#123C32]/5 text-[#123C32] font-semibold border-b border-black/5">
                            <tr>
                              <th className="py-3 px-4">Ref Code</th>
                              <th className="py-3 px-4">Applicant Name</th>
                              <th className="py-3 px-4">NIC</th>
                              <th className="py-3 px-4">District</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4">Date</th>
                              <th className="py-3 px-4 text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/5">
                            {filteredApplications.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-black/40 italic">
                                  No applications matching search criteria.
                                </td>
                              </tr>
                            ) : (
                              filteredApplications.map((app) => (
                                <tr key={app.id} className="hover:bg-black/[0.02]">
                                  <td className="py-3 px-4 font-mono font-bold text-[#123C32]">{app.id}</td>
                                  <td className="py-3 px-4 font-semibold">{app.fullName}</td>
                                  <td className="py-3 px-4 font-mono text-black/60">{app.nic}</td>
                                  <td className="py-3 px-4">{app.district}</td>
                                  <td className="py-3 px-4">
                                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                                      {app.status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-black/50 text-[11px]">{app.submittedAt}</td>
                                  <td className="py-3 px-4 text-center">
                                    <button
                                      onClick={() => setSelectedApp(app)}
                                      className="px-3 py-1 rounded-lg bg-[#123C32]/10 hover:bg-[#123C32] text-[#123C32] hover:text-white font-semibold transition-colors"
                                    >
                                      Review Dossier
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Modal for Applicant Dossier Review */}
                    {selectedApp && (
                      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 animate-fade-in shadow-2xl">
                          <div className="flex justify-between items-start border-b border-black/10 pb-4">
                            <div>
                              <div className="text-xs uppercase font-mono text-[#B8A16A]">Ref: {selectedApp.id}</div>
                              <h3 className="text-xl font-bold font-serif text-[#123C32]">{selectedApp.fullName}</h3>
                              <p className="text-xs text-black/60">Applied for: {selectedApp.programmeName}</p>
                            </div>
                            <button
                              onClick={() => setSelectedApp(null)}
                              className="p-1 rounded-full hover:bg-black/5 text-black/50"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div><strong>NIC:</strong> {selectedApp.nic}</div>
                            <div><strong>District:</strong> {selectedApp.district}</div>
                            <div><strong>Contact:</strong> {selectedApp.contactPhone}</div>
                            <div><strong>Guardian:</strong> {selectedApp.guardianName} ({selectedApp.guardianPhone})</div>
                          </div>

                          <div className="p-3 bg-[#F7F5EF] rounded-xl text-xs space-y-1">
                            <div className="font-bold text-[#123C32]">Evaluation Notes:</div>
                            <p className="text-black/70">{selectedApp.notes}</p>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-black/10">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold">Update Status:</span>
                              <select
                                value={selectedApp.status}
                                onChange={(e) => {
                                  const updated = e.target.value;
                                  setApplications((prev) =>
                                    prev.map((a) => (a.id === selectedApp.id ? { ...a, status: updated } : a))
                                  );
                                  setSelectedApp((prev) => ({ ...prev, status: updated }));
                                  triggerToast(`Applicant status changed to ${updated}`);
                                }}
                                className="px-3 py-1 rounded-xl border border-black/20 text-xs font-semibold"
                              >
                                <option value="Under Review">Under Review</option>
                                <option value="Interview Scheduled">Interview Scheduled</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </div>

                            <button
                              onClick={() => setSelectedApp(null)}
                              className="px-5 py-2 rounded-full bg-[#123C32] text-white text-xs font-semibold"
                            >
                              Close Dossier
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            VIEW 4: 5-STEP ONLINE ADMISSIONS APPLICATION
            ===================================================================== */}
        {activeTab === 'admissions' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <span className="px-3.5 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] text-xs font-bold uppercase tracking-wider">
                Academic Enrolment 2026/27
              </span>
              <h1 className="text-3xl font-bold font-serif text-[#123C32] mt-3">
                Online Admissions Application
              </h1>
              <p className="text-xs sm:text-sm text-[#171917]/70 mt-2 font-light">
                Submit certified credentials to enter the entrance evaluation and oral interview stage.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl border border-[#123C32]/15 overflow-hidden">
              {/* Stepper Header */}
              <div className="bg-[#123C32] px-6 py-4 text-[#F7F5EF] flex justify-between items-center">
                <span className="text-xs font-bold text-[#B8A16A]">Step {formStep} of 5</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div
                      key={s}
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        formStep === s
                          ? 'bg-[#B8A16A] text-[#123C32]'
                          : formStep > s
                          ? 'bg-white/30 text-white'
                          : 'bg-white/10 text-white/40'
                      }`}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 sm:p-10">
                {formStep === 1 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif font-bold text-base text-[#123C32]">Step 1: Student Identity & NIC</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-semibold mb-1">Full Legal Name *</label>
                        <input
                          type="text"
                          required
                          value={appForm.fullName}
                          onChange={(e) => setAppForm({ ...appForm, fullName: e.target.value })}
                          placeholder="e.g. Mohamed Rizwan"
                          className="w-full px-4 py-2.5 rounded-xl border border-black/20"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Student NIC Number *</label>
                        <input
                          type="text"
                          required
                          value={appForm.nic}
                          onChange={(e) => setAppForm({ ...appForm, nic: e.target.value })}
                          placeholder="200219481234 or Postal ID"
                          className="w-full px-4 py-2.5 rounded-xl border border-black/20 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">District of Residence *</label>
                        <select
                          value={appForm.district}
                          onChange={(e) => setAppForm({ ...appForm, district: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-black/20 bg-white"
                        >
                          {SRI_LANKA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {formStep === 2 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif font-bold text-base text-[#123C32]">Step 2: Guardian Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-semibold mb-1">Parent / Guardian Name *</label>
                        <input
                          type="text"
                          value={appForm.guardianName}
                          onChange={(e) => setAppForm({ ...appForm, guardianName: e.target.value })}
                          placeholder="Guardian Full Name"
                          className="w-full px-4 py-2.5 rounded-xl border border-black/20"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Guardian Mobile (WhatsApp) *</label>
                        <input
                          type="tel"
                          value={appForm.guardianPhone}
                          onChange={(e) => setAppForm({ ...appForm, guardianPhone: e.target.value })}
                          placeholder="+94 77 123 4567"
                          className="w-full px-4 py-2.5 rounded-xl border border-black/20"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formStep === 3 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif font-bold text-base text-[#123C32]">Step 3: Academic Programme Selection</h3>
                    <div className="text-xs space-y-3">
                      <label className="block font-semibold">Choose Preferred Faculty:</label>
                      <select
                        value={appForm.programme}
                        onChange={(e) => setAppForm({ ...appForm, programme: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-black/20 bg-white font-medium"
                      >
                        {INITIAL_PROGRAMMES.map((p) => (
                          <option key={p.code} value={p.code}>{p.name.en} ({p.code})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {formStep === 4 && (
                  <div className="space-y-4 animate-fade-in text-xs">
                    <h3 className="font-serif font-bold text-base text-[#123C32]">Step 4: Supporting Document Uploads</h3>
                    <div className="p-6 border-2 border-dashed border-[#123C32]/30 rounded-2xl text-center bg-[#F7F5EF]/40">
                      <Upload className="w-8 h-8 text-[#123C32] mx-auto mb-2 opacity-70" />
                      <p className="font-semibold text-[#123C32]">Attach Birth Certificate, G.C.E. O/L slip, or NIC copy</p>
                      <p className="text-[10px] text-black/50 mt-1">Accepted: PDF, JPG, PNG (Max 5MB)</p>
                      <input
                        type="file"
                        className="mt-3 text-xs"
                        onChange={() => triggerToast('Document verified and queued for submission.')}
                      />
                    </div>
                  </div>
                )}

                {formStep === 5 && (
                  <div className="space-y-4 animate-fade-in text-xs">
                    <h3 className="font-serif font-bold text-base text-[#123C32]">Step 5: Consent & Submission</h3>
                    <div className="p-4 bg-[#F7F5EF] rounded-xl border border-black/10 space-y-2">
                      <div><strong>Applicant:</strong> {appForm.fullName || 'Not specified'}</div>
                      <div><strong>NIC:</strong> {appForm.nic || 'Not specified'}</div>
                      <div><strong>District:</strong> {appForm.district}</div>
                      <div><strong>Faculty:</strong> {appForm.programme}</div>
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                      <input
                        type="checkbox"
                        checked={appForm.consent}
                        onChange={(e) => setAppForm({ ...appForm, consent: e.target.checked })}
                        className="mt-0.5 text-[#123C32]"
                      />
                      <span className="text-black/80 leading-relaxed">
                        I hereby attest that the details provided are accurate and authentic under the regulations of Sirajiyya Arabic College.
                      </span>
                    </label>
                  </div>
                )}

                {/* Form Nav Buttons */}
                <div className="mt-8 pt-4 border-t border-black/5 flex justify-between items-center text-xs">
                  {formStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => setFormStep(formStep - 1)}
                      className="px-4 py-2 rounded-full border border-black/20 text-black/70 hover:bg-black/5"
                    >
                      Back
                    </button>
                  ) : <div />}

                  {formStep < 5 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (formStep === 1 && !appForm.fullName) {
                          triggerToast('Please provide applicant legal name.');
                          return;
                        }
                        setFormStep(formStep + 1);
                      }}
                      className="px-6 py-2 rounded-full bg-[#123C32] text-white font-bold hover:bg-[#1B4D3E]"
                    >
                      Next Step
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!appForm.consent}
                      onClick={() => {
                        const newRef = `SAC-APP-${Math.floor(1000 + Math.random() * 9000)}`;
                        const newRecord = {
                          id: newRef,
                          fullName: appForm.fullName,
                          nic: appForm.nic || 'N/A',
                          dob: '2005-01-01',
                          gender: 'Male',
                          contactPhone: '+94 77 000 0000',
                          email: 'applicant@sirajiyya.edu.lk',
                          district: appForm.district,
                          programme: appForm.programme,
                          programmeName: 'Faculty Course Selection',
                          guardianName: appForm.guardianName || 'Guardian',
                          guardianPhone: appForm.guardianPhone || '+94 77 111 2222',
                          status: 'Under Review',
                          submittedAt: new Date().toLocaleString(),
                          notes: 'Submitted via Online Admissions Portal. Awaiting preliminary evaluation.'
                        };
                        setApplications((prev) => [newRecord, ...prev]);
                        triggerToast(`Application ${newRef} submitted successfully!`);
                        setActiveTab('staff');
                      }}
                      className={`px-8 py-2.5 rounded-full font-bold shadow ${
                        appForm.consent
                          ? 'bg-[#123C32] text-white hover:bg-[#1B4D3E]'
                          : 'bg-black/20 text-black/40 cursor-not-allowed'
                      }`}
                    >
                      Submit Verified Application
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 5: ABOUT US
            ===================================================================== */}
        {activeTab === 'about' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in space-y-12">
            <div className="text-center max-w-3xl mx-auto">
              <span className="px-3.5 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] text-xs font-bold uppercase tracking-wider">
                Institutional Heritage
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#123C32] mt-3">
                Sirajiyya Arabic College
              </h1>
              <p className="text-xs sm:text-sm text-[#171917]/70 mt-2 font-light leading-relaxed">
                Nurturing balanced scholarship, moral excellence, and societal leadership in Sri Lanka through sacred lineage and modern scientific literacy.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-[#171917]">
              <div className="p-8 bg-white rounded-3xl border border-[#123C32]/10 shadow-sm space-y-3">
                <Compass className="w-8 h-8 text-[#123C32]" />
                <h3 className="text-lg font-bold font-serif text-[#123C32]">Our Sacred Vision</h3>
                <p className="leading-relaxed text-black/75">
                  To serve as Sri Lanka's leading center for authentic Islamic sciences, preserving unbroken chains of transmission (Asanid) while graduating scholars who lead with wisdom in a multi-ethnic, multicultural homeland.
                </p>
              </div>

              <div className="p-8 bg-white rounded-3xl border border-[#123C32]/10 shadow-sm space-y-3">
                <ShieldCheck className="w-8 h-8 text-[#123C32]" />
                <h3 className="text-lg font-bold font-serif text-[#123C32]">Our Academic Mission</h3>
                <p className="leading-relaxed text-black/75">
                  To provide disciplined residential training in Qur'an memorization, Arabic rhetoric, Islamic jurisprudence, complemented by English fluency, IT infrastructure, and state educational exams.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 6: PROGRAMMES TAB
            ===================================================================== */}
        {activeTab === 'programmes' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="text-3xl font-bold font-serif text-[#123C32]">Academic Curricula & Faculties</h1>
              <p className="text-xs text-black/60 mt-2">Comprehensive 7-year Alimiyah, Hifz, and modern diploma tracks.</p>
            </div>

            <div className="space-y-6">
              {INITIAL_PROGRAMMES.map((prog) => (
                <div key={prog.id} className="p-8 bg-white rounded-3xl border border-black/10 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    <span className="text-xs font-mono text-[#B8A16A]">{prog.code} • {prog.duration}</span>
                    <h3 className="text-xl font-bold font-serif text-[#123C32] mt-1">{prog.name[currentLang] || prog.name.en}</h3>
                    <p className="text-xs text-black/70 mt-2 max-w-xl">{prog.focus}</p>
                    <div className="mt-3 text-[11px] text-black/50"><strong>Entry:</strong> {prog.eligibility}</div>
                  </div>
                  <button
                    onClick={() => {
                      setAppForm((prev) => ({ ...prev, programme: prog.code }));
                      setActiveTab('admissions');
                      setFormStep(1);
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#123C32] text-white text-xs font-bold shrink-0 hover:bg-[#1B4D3E]"
                  >
                    Apply for Intake
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
            VIEW 7: CAMPUS LIFE
            ===================================================================== */}
        {activeTab === 'campus' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in space-y-8 text-center">
            <h1 className="text-3xl font-bold font-serif text-[#123C32]">Campus Sanctuary & Residential Life</h1>
            <p className="text-xs text-black/60 max-w-xl mx-auto">
              Equipped with the Grand Jami'ah Mosque, Ghazali Scholarly Library, air-conditioned language laboratory, and peaceful student residential halls.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left rtl:text-right pt-6">
              <div className="p-6 bg-white rounded-3xl border border-black/10 shadow-sm">
                <Building className="w-6 h-6 text-[#123C32] mb-3" />
                <h4 className="font-bold text-sm text-[#123C32]">Grand Jami'ah Mosque</h4>
                <p className="text-xs text-black/60 mt-2">Accommodates 1,200 congregants for five daily prayers, Tahajjud, and spiritual Halaqat.</p>
              </div>
              <div className="p-6 bg-white rounded-3xl border border-black/10 shadow-sm">
                <BookOpen className="w-6 h-6 text-[#123C32] mb-3" />
                <h4 className="font-bold text-sm text-[#123C32]">Ghazali Scholarly Library</h4>
                <p className="text-xs text-black/60 mt-2">Contains over 25,000 physical classical manuscripts, Tafsir collections, and research terminals.</p>
              </div>
              <div className="p-6 bg-white rounded-3xl border border-black/10 shadow-sm">
                <Users className="w-6 h-6 text-[#123C32] mb-3" />
                <h4 className="font-bold text-sm text-[#123C32]">Residential Boarding</h4>
                <p className="text-xs text-black/60 mt-2">Nutritious Halal dining, 24/7 scholar mentorship, and medical infirmary support.</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
          FLOATING WHATSAPP & FEE QUICK-ACTION
          ========================================================================= */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2">
        <a
          href="https://wa.me/94771234567?text=Assalamu%20Alaikum.%20I%20am%20inquiring%20regarding%20Sirajiyya%20Arabic%20College."
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl flex items-center justify-center transition-transform hover:scale-110 border-2 border-white"
          title="Direct WhatsApp Support"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>

      {/* =========================================================================
          PREMIUM APPLE-INSPIRED FOOTER
          ========================================================================= */}
      <footer className="bg-[#171917] text-[#F7F5EF] pt-14 pb-10 border-t border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            {/* Identity */}
            <div className="space-y-3">
              <div className="font-serif font-bold text-base text-white">{t.collegeName}</div>
              <p className="text-white/60 text-xs leading-relaxed">{t.tagline}</p>
              <div className="text-[11px] text-[#A8B8A5]">
                Sri Lanka Ministry of Muslim Religious & Cultural Affairs Recognition Registry.
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">Academic Faculties</div>
              <div className="text-white/60 space-y-1">
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('programmes')}>Al-Alimiyah Honors</div>
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('programmes')}>Tahfeez-ul-Qur'an Residency</div>
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('programmes')}>Arabic Linguistic Sciences</div>
              </div>
            </div>

            {/* Treasury & Payment Links */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">Bursar & Treasury</div>
              <div className="text-white/60 space-y-1">
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('nicPay')}>Pay Fees via NIC</div>
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('nicPay')}>LankaQR Payment Instructions</div>
                <div className="cursor-pointer hover:text-white" onClick={() => setActiveTab('staff')}>Staff Administration Portal</div>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-2">
              <div className="font-bold text-white uppercase text-[11px]">Campus Location</div>
              <p className="text-white/60 leading-relaxed">
                Central Campus Road, Weligama / Kandy Road, Sri Lanka<br />
                Hotline: +94 (0) 81 234 5678<br />
                Email: bursar@sirajiyya.edu.lk
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center text-white/40 text-[11px] gap-2">
            <div>© 2026 {t.collegeName} (Sri Lanka). All Rights Reserved.</div>
            <div>Bilingual Institutional Architecture & Multi-Channel Clearing</div>
          </div>
        </div>
      </footer>
    </div>
  );
}