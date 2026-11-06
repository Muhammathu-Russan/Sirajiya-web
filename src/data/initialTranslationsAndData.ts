import type {
  LanguageCode,
  ProgrammeCode,
  StaffRole
} from '../logic/collegeRules';

export interface ProgrammeInfo {
  id: ProgrammeCode;
  code: string;
  name: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  curriculumHighlights: Record<LanguageCode, string[]>;
  monthlyFeeLkr: number;
}

export type LibraryCategory =
  | 'Syllabus Books'
  | 'Quranic Sciences'
  | 'Hadith & Sunnah'
  | 'Fiqh & Usul'
  | 'Arabic Language'
  | 'Islamic Heritage';

export interface LibraryBook {
  id: string;
  title: Record<LanguageCode, string>;
  author: Record<LanguageCode, string>;
  category: LibraryCategory;
  syllabusGrade?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  description: Record<LanguageCode, string>;
  onlineContent?: string;
  pdfDataUrl?: string;
  languageLabel: string;
  pages?: number;
  downloadAllowed: boolean;
  fileUrl: string;
  coverImageUrl?: string;
  addedAt: string;
}

export interface MasooraItem {
  id: string;
  type: 'question' | 'announcement' | 'event' | 'completed_event' | 'appreciation';
  title: string;
  body: string;
  titleTranslations?: Record<LanguageCode, string>;
  bodyTranslations?: Record<LanguageCode, string>;
  answerTranslations?: Record<LanguageCode, string>;
  authorName: string;
  authorRole: string;
  answer?: string;
  answeredBy?: string;
  eventDate?: string;
  status: 'approved' | 'pending' | 'hidden';
  reportedCount: number;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  category: 'Admission' | 'Academic' | 'Event' | 'Announcement';
  publishedAt: string;
  published: boolean;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  password?: string;
  twoFactorEnabled: boolean;
  active: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: StaffRole;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
}

export interface NotificationLogEntry {
  id: string;
  channel: 'Email (SMTP)' | 'SMS Gateway' | 'WhatsApp Cloud API';
  recipient: string;
  subject: string;
  status: 'Not configured — logged honestly' | 'Queued' | 'Delivered';
  detail: string;
  timestamp: string;
}

export interface FinanceLedgerEntry {
  id: string;
  entryCode: string;
  date: string;
  entryType: 'income' | 'expense';
  category:
    | 'Student Fee'
    | 'Old Student Santha'
    | 'General Donation / Sadaqah'
    | 'Lillah / Waqf Fund'
    | 'Food & Hostel Dining'
    | 'Electricity & Water Utilities'
    | 'Campus & Mosque Maintenance'
    | 'Kitab & Library Purchases'
    | 'Teacher & Staff Honorarium'
    | 'Office & Printing'
    | 'Other';
  title: string;
  partyName: string;
  referenceNumber: string;
  method: string;
  amountLkr: number;
  recordedBy: string;
  notes?: string;
}

export interface CollegeSettings {
  collegeName: Record<LanguageCode, string>;
  registrationNumber: string;
  address: Record<LanguageCode, string>;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: Record<LanguageCode, string>;
  intakeOpen: boolean;
  intakeYear: string;
  intakeTargetNote: Record<LanguageCode, string>;
  intakeOpenDate: string;
  intakeCloseDate: string;
  intakeBannerText: Record<LanguageCode, string>;
  intakeClosedMessage: Record<LanguageCode, string>;
  programmeFees: Record<ProgrammeCode, number>;
  optionalStatsEnabled: boolean;
  optionalStats: {
    foundedYear: string;
    studentCount: string;
    staffCount: string;
  };
  socialLinks: {
    facebook: string;
    youtube: string;
    whatsappChannel: string;
  };
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    branch: string;
  };
  integrations: {
    smtpConfigured: boolean;
    smsGatewayConfigured: boolean;
    whatsappApiConfigured: boolean;
    stripeConfigured: boolean;
  };
}

export const INITIAL_SETTINGS: CollegeSettings = {
  collegeName: {
    en: 'Sirajiyya Arabic College',
    ta: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    ar: 'الكلية العربية السراجية'
  },
  registrationNumber: 'MRCA/13/1/AC/135',
  address: {
    en: 'No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee, Sri Lanka',
    ta: 'இல. 494, சிராஜ் நகர், தம்பலகாமம், 31314, திருகோணமலை, இலங்கை',
    ar: 'رقم ٤٩٤، سراج نغار، تامبالاكامام، ٣١٣١٤، ترينكومالي، سريلانكا'
  },
  phone: '075 888 8127',
  whatsapp: '+94 75 888 8127',
  email: 'info@sirajiyya-ac.lk',
  openingHours: {
    en: 'Always open',
    ta: 'எப்போதும் திறந்திருக்கும்',
    ar: 'مفتوح دائماً'
  },
  intakeOpen: true,
  intakeYear: '2026 / 2027',
  intakeTargetNote: {
    en: 'Hifl (Hifz) & Kitab (Shareeah)',
    ta: 'ஹிப்ழ் (Hifl) & கிதாப் (Shareeah)',
    ar: 'قسم الحفظ (Hifl) وقسم الكتاب (Shareeah)'
  },
  intakeOpenDate: '2026-10-15',
  intakeCloseDate: '2027-01-31',
  intakeBannerText: {
    en: 'Admissions Intake Open for Hifl (Hifz) & Kitab (Shareeah) Programmes — Apply Online Now',
    ta: 'ஹிப்ழ் (Hifl) மற்றும் கிதாப் (Shareeah) பிரிவுகளுக்கான புதிய மாணவர் சேர்க்கை நடைபெறுகிறது — இப்போதே விண்ணப்பிக்கவும்',
    ar: 'باب القبول مفتوح الآن لقسمي تحفيظ القرآن الكريم (حفظ) والعلوم الشرعية (كتاب)'
  },
  intakeClosedMessage: {
    en: 'Online admissions are currently closed. When the next academic intake opens, the application form will be activated here. For inquiries, please contact 075 888 8127.',
    ta: 'தற்போது புதிய மாணவர் சேர்க்கைக்கான விண்ணப்பங்கள் மூடப்பட்டுள்ளன. அடுத்த கல்வி ஆண்டிற்கான சேர்க்கை ஆரம்பமாகும் போது இங்கே அறிவிக்கப்படும். தொடர்புகளுக்கு: 075 888 8127.',
    ar: 'باب القبول والتسجيل مغلق حالياً. سيتم تفعيل استمارة التقديم عند فتح الدفعة الجديدة بإذن الله. للاستفسار: 075 888 8127.'
  },
  programmeFees: {
    Hifl: 4500,
    Shareeah: 5000
  },
  optionalStatsEnabled: false,
  optionalStats: {
    foundedYear: '',
    studentCount: '',
    staffCount: ''
  },
  socialLinks: {
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
    whatsappChannel: 'https://wa.me/94758888127'
  },
  bankDetails: {
    bankName: 'Bank of Ceylon / Amana Bank (Official College Account)',
    accountName: 'Sirajiyya Arabic College',
    accountNumber: 'Contact Office (075 888 8127)',
    branch: 'Thampalakamam / Trincomalee'
  },
  integrations: {
    smtpConfigured: false,
    smsGatewayConfigured: false,
    whatsappApiConfigured: false,
    stripeConfigured: false
  }
};

export const AUTHENTIC_PROGRAMMES: ProgrammeInfo[] = [
  {
    id: 'Hifl',
    code: 'SAC-HIFL',
    name: {
      en: 'Hifl (Hifz) — Sacred Qur’an Memorisation',
      ta: 'ஹிப்ழ் பிரிவு (Hifl / புனித அல்-குர்ஆன் மனனப் பிரிவு)',
      ar: 'قسم تحفيظ القرآن الكريم (الحفظ والتجويد)'
    },
    subtitle: {
      en: 'Complete memorisation of the Noble Qur’an with accurate Tajweed, revision discipline, and Islamic character.',
      ta: 'தஜ்வீத் விதிகளுடன் புனித அல்-குர்ஆனை முழுமையாக மனனம் செய்யும் உயர் ஒழுக்கப் பயிற்சி நெறி.',
      ar: 'إتقان حفظ كتاب الله عز وجل كاملاً بأحكام التجويد والمراجعة اليومية والتربية الإسلامية الأصيلة.'
    },
    description: {
      en: 'The Hifl (Hifz) section at Sirajiyya Arabic College guides students through the complete memorisation of the Thirty Juz of the Noble Qur’an. Students receive structured daily Sabaq (new lesson), Sabqi (recent revision), and Manzil (cumulative revision) under qualified Huffaz, alongside foundational Islamic etiquette (Adab) and Tajweed phonetics.',
      ta: 'ஸிராஜிய்யா அரபுக் கல்லூரியின் ஹிப்ழ் பிரிவானது மாணவர்களுக்கு புனித அல்-குர்ஆனின் 30 ஜுஸ்உக்களையும் முறையான தஜ்வீத் மற்றும் மனன ஒழுங்குகளுடன் கற்றுக்கொடுக்கிறது. தகுதிவாய்ந்த ஹாபிழ்களின் மேற்பார்வையில் தினசரி புதிய பாடம் (ஸபக்), அண்மைய மீட்டல் (ஸப்கீ), தொடர் மீட்டல் (மன்ஸில்) மற்றும் இஸ்லாமிய நற்பண்புப் பயிற்சிகள் வழங்கப்படுகின்றன.',
      ar: 'يُعنى قسم الحفظ في الكلية العربية السراجية بتحفيظ القرآن الكريم كاملاً مع الضبط والإتقان وأحكام التجويد، وفق منهج تربوي يجمع بين الحفظ الجديد والمراجعة المستمرة والآداب الإسلامية.'
    },
    curriculumHighlights: {
      en: [
        'Complete 30 Juz Memorisation with Daily Sabaq, Sabqi & Manzil',
        'Classical Tajweed Rules & Makharij al-Huruf (Articulation)',
        'Essential Duas, Prophetic Sunnah & Islamic Moral Conduct (Akhlaq)',
        'Foundational Arabic Reading & General Academic Readiness'
      ],
      ta: [
        '30 ஜுஸ்உ முழுமையான மனனம் மற்றும் தினசரி மீட்டல் (ஸபக், ஸப்கீ, மன்ஸில்)',
        'தஜ்வீத் விதிகள் மற்றும் அரபு எழுத்துக்களின் சரியான உச்சரிப்பு (மகாரிஜ்)',
        'அன்றாட மஸ்னூன் துஆக்கள், சுன்னா ஒழுக்கங்கள் மற்றும் நற்பண்புகள் (அக்லாக்)',
        'அடிப்படை அரபு மொழி வாசிப்பு மற்றும் பொதுக் கல்வி வழிகாட்டல்'
      ],
      ar: [
        'حفظ القرآن الكريم كاملاً (٣٠ جزءاً) مع المتابعة اليومية',
        'أحكام التجويد ومخارج الحروف وصفاتها',
        'الأذكار النبوية والآداب الإسلامية والأخلاق الفاضلة',
        'مبادئ القراءة العربية والتهيئة العلمية'
      ]
    },
    monthlyFeeLkr: 4500
  },
  {
    id: 'Shareeah',
    code: 'SAC-KITAB',
    name: {
      en: 'Kitab (Shareeah) — Islamic Jurisprudence & Arabic Sciences',
      ta: 'கிதாப் பிரிவு (Shareeah / இஸ்லாமிய ஷரீஆ & அரபுக் கல்வி)',
      ar: 'قسم العلوم الشرعية والعربية (الكتاب / الشريعة)'
    },
    subtitle: {
      en: 'Comprehensive study of Qur’anic Tafsir, Hadith sciences, Fiqh, Usul, and classical Arabic literature.',
      ta: 'தப்ஸீர், ஹதீஸ், பிக்ஹ், உஸூல் மற்றும் அரபு இலக்கியங்களை உள்ளடக்கிய ஆழமான மார்க்கக் கல்வி நெறி.',
      ar: 'دراسة منهجية مؤصلة في التفسير والحديث والفقه وأصوله وعلوم اللغة العربية وآدابها.'
    },
    description: {
      en: 'The Kitab (Shareeah) section provides a rigorous scholarly foundation in classical Islamic sciences. Students master Arabic grammar (Nahw) and morphology (Sarf), rhetoric (Balaghah), Islamic jurisprudence (Fiqh) and its principles (Usul al-Fiqh), Hadith collections, and Qur’anic exegesis (Tafsir), preparing upright scholars capable of serving society with wisdom and moderation.',
      ta: 'கிதாப் (ஷரீஆ) பிரிவானது அரபு இலக்கணம் (நஹ்வு, ஸர்ப்), இலக்கியம் (பலாகத்), இஸ்லாமிய சட்டவியல் (பிக்ஹ், உஸூலுல் பிக்ஹ்), ஹதீஸ் கலை மற்றும் அல்-குர்ஆன் தப்ஸீர் ஆகியவற்றை பாரம்பரிய கிதாபுகள் வழியாக கற்பிக்கிறது. நிதானமும் அறிவும் கொண்ட சிறந்த மார்க்க அறிஞர்களை சமூகத்திற்கு உருவாக்குவதே இப்பிரிவின் நோக்கமாகும்.',
      ar: 'يقدم قسم الكتاب (الشريعة) تأصيلاً علمياً رصيناً في علوم الشريعة الإسلامية واللغة العربية، حيث يدرس الطالب النحو والصرف والبلاغة والفقه وأصوله وعلوم الحديث والتفسير على أيدي أساتذة متخصصين.'
    },
    curriculumHighlights: {
      en: [
        'Arabic Grammar (Nahw), Morphology (Sarf) & Classical Rhetoric (Balaghah)',
        'Islamic Jurisprudence (Fiqh) & Principles of Jurisprudence (Usul al-Fiqh)',
        'Sciences of Hadith (Mustalah al-Hadith) & Canonical Collections',
        'Qur’anic Exegesis (Tafsir), Aqeedah, Seerah & Community Da’wah Ethics'
      ],
      ta: [
        'அரபு இலக்கணம் (நஹ்வு, ஸர்ப்) மற்றும் உயர் அரபு இலக்கியம் (பலாகத்)',
        'இஸ்லாமிய சட்டக்கலை (பிக்ஹ்) மற்றும் சட்ட மூலாதார விதிகள் (உஸூலுல் பிக்ஹ்)',
        'ஹதீஸ் கலை (உஸூலுல் ஹதீஸ்) மற்றும் ஆதாரப்பூர்வ ஹதீஸ் கிரந்தங்களின் ஆய்வு',
        'அல்-குர்ஆன் தப்ஸீர், அகீதா, நபிகளார் வரலாறு (ஸீரா) மற்றும் தஃவா ஒழுக்கம்'
      ],
      ar: [
        'علوم اللغة العربية: النحو والصرف والبلاغة والأدب',
        'الفقه الإسلامي وأصول الفقه والقواعد الفقهية',
        'علوم الحديث الشريف ودراسة المتون الحديثية المعتمدة',
        'تفسير القرآن الكريم والعقيدة والسيرة النبوية وأدب الدعوة'
      ]
    },
    monthlyFeeLkr: 5000
  }
];

export const INITIAL_BOOKS: LibraryBook[] = [
  {
    id: 'book-1',
    title: {
      en: 'Al-Tibyan fi Adab Hamalat al-Qur’an',
      ta: 'அத்-திப்யான் பீ ஆதாப் ஹமலத்தில் குர்ஆன் (குர்ஆன் மாணவர் ஒழுக்கம்)',
      ar: 'التبيان في آداب حملة القرآن'
    },
    author: {
      en: 'Imam Yahya ibn Sharaf al-Nawawi',
      ta: 'இமாம் யஹ்யா இப்னு ஷரப் அன்-நவவி (ரஹ்)',
      ar: 'الإمام يحيى بن شرف النووي'
    },
    category: 'Quranic Sciences',
    description: {
      en: 'Essential treatise on the manners, devotion, and ethics required of students and scholars who memorise, recite, and teach the Noble Qur’an.',
      ta: 'புனித அல்-குர்ஆனை மனனம் செய்யும் மற்றும் ஓதும் மாணவர்கள் கடைப்பிடிக்க வேண்டிய உயரிய ஒழுக்கங்களை விவரிக்கும் புகழ்பெற்ற நூல்.',
      ar: 'كتاب نفيس في بيان آداب حامل القرآن الكريم وطالب علم القراءات وأخلاق أهل القرآن.'
    },
    languageLabel: 'அரபு / தமிழ் சுருக்கம் (Arabic / Tamil)',
    pages: 196,
    downloadAllowed: true,
    fileUrl: '/api/library/download/book-1',
    addedAt: '2026-10-01'
  },
  {
    id: 'book-2',
    title: {
      en: 'Riyad al-Salihin (Gardens of the Righteous)',
      ta: 'ரியாளுஸ் ஸாலிஹீன் (நல்லோர்களின் சோலை)',
      ar: 'رياض الصالحين من كلام سيد المرسلين'
    },
    author: {
      en: 'Imam Abu Zakariyya al-Nawawi',
      ta: 'இமாம் அபூ ஸகரிய்யா அன்-நவவி (ரஹ்)',
      ar: 'الإمام أبو زكريا يحيى بن شرف النووي'
    },
    category: 'Hadith & Sunnah',
    description: {
      en: 'Foundational compilation of Qur’anic verses supplemented by authentic Prophetic traditions guiding personal piety, worship, and social ethics.',
      ta: 'இஸ்லாமிய வாழ்வியல், வணக்கம் மற்றும் நற்குணங்களை ஆதாரப்பூர்வ ஹதீஸ்கள் மூலம் விளக்கும் அடிப்படைக் கிரந்தம்.',
      ar: 'مختصر يجمع الأحاديث الصحيحة المروية عن النبي صلى الله عليه وسلم في جميع شؤون الإيمان والحياة والأخلاق.'
    },
    languageLabel: 'அரபு / தமிழ் / ஆங்கிலம்',
    pages: 640,
    downloadAllowed: true,
    fileUrl: '/api/library/download/book-2',
    addedAt: '2026-10-05'
  },
  {
    id: 'book-3',
    title: {
      en: 'Matn al-Ajrumiyyah in Classical Arabic Grammar',
      ta: 'மத்னுல் ஆஜ்ரூமிய்யா — அடிப்படை அரபு இலக்கணம்',
      ar: 'متن الآجرومية في علم العربية'
    },
    author: {
      en: 'Ibn Ajurrum al-Sanhaji',
      ta: 'இப்னு ஆஜ்ரூம் அஸ்-ஸன்ஹாஜி (ரஹ்)',
      ar: 'الإمام محمد بن آجروم الصنهاجي'
    },
    category: 'Arabic Language',
    description: {
      en: 'Primer studied in the first tier of the Kitab (Shareeah) programme to master Arabic grammatical inflections (I’rab) and sentence structure.',
      ta: 'கிதாப் பிரிவு மாணவர்கள் அரபு இலக்கணத்தின் அடிப்படை விதிகளை எளிதில் புரிந்துகொள்ள உதவும் முதன்மைப் பாடநூல்.',
      ar: 'المتن التأسيسي لطلاب قسم الكتاب في فهم قواعد الإعراب وأقسام الكلام في اللغة العربية الفصحى.'
    },
    languageLabel: 'அரபு (Arabic)',
    pages: 84,
    downloadAllowed: true,
    fileUrl: '/api/library/download/book-3',
    addedAt: '2026-10-12'
  },
  {
    id: 'book-4',
    title: {
      en: 'Matn al-Jazariyyah in Tajweed Phonetics',
      ta: 'மத்னுல் ஜஸரிய்யா — தஜ்வீத் விதிகள்',
      ar: 'المقدمة الجزرية في تجويد القرآن'
    },
    author: {
      en: 'Imam Shams al-Din Ibn al-Jazari',
      ta: 'இமாம் இப்னுல் ஜஸரி (ரஹ்)',
      ar: 'الإمام شمس الدين محمد بن الجزري'
    },
    category: 'Quranic Sciences',
    description: {
      en: 'Classical didactic poem detailing articulation points of Arabic letters (Makharij) and characteristics (Sifat) for Hifl and Kitab scholars.',
      ta: 'ஹிப்ழ் மற்றும் கிதாப் மாணவர்களுக்கான அரபு எழுத்துக்களின் உச்சரிப்பு இடங்கள் மற்றும் தஜ்வீத் விதிகளை விளக்கும் நூல்.',
      ar: 'منظومة علمية جامعة لأحكام التجويد ومخارج الحروف وصفاتها لطلاب الحفظ والشريعة.'
    },
    languageLabel: 'அரபு (Arabic)',
    pages: 52,
    downloadAllowed: true,
    fileUrl: '/api/library/download/book-4',
    addedAt: '2026-10-18'
  }
];

export const INITIAL_MASOORA_ITEMS: MasooraItem[] = [
  {
    id: 'mas-1',
    type: 'announcement',
    title: 'New Academic Intake Open for Hifl & Kitab Sections',
    body: 'Applications are invited from eligible students for the Hifl (Hifz) and Kitab (Shareeah) programmes at Sirajiyya Arabic College, Thampalakamam, Trincomalee. Applicants must upload their NIC or Postal ID and complete the online declaration.',
    titleTranslations: {
      en: 'New Academic Intake Open for Hifl & Kitab Sections',
      ta: 'ஹிப்ழ் மற்றும் கிதாப் பிரிவுகளுக்கான புதிய மாணவர் சேர்க்கை அறிவித்தல்',
      ar: 'فتح باب القبول للدفعة الجديدة في قسمي الحفظ والكتاب'
    },
    bodyTranslations: {
      en: 'Applications are invited from eligible students for the Hifl (Hifz) and Kitab (Shareeah) programmes at Sirajiyya Arabic College, Thampalakamam, Trincomalee. Applicants must upload their NIC or Postal ID and complete the online declaration.',
      ta: 'திருகோணமலை தம்பலகாமம் ஸிராஜிய்யா அரபுக் கல்லூரியின் ஹிப்ழ் (அல்-குர்ஆன் மனனம்) மற்றும் கிதாப் (ஷரீஆ) பிரிவுகளுக்குத் தகுதியான மாணவர்களிடமிருந்து விண்ணப்பங்கள் வரவேற்கப்படுகின்றன. விண்ணப்பதாரர்கள் தமது தேசிய அடையாள அட்டை அல்லது தபால் அடையாள அட்டையைப் பதிவேற்றி விண்ணப்பிக்கலாம்.',
      ar: 'تعلن الكلية العربية السراجية في تامبالاكامام، ترينكومالي عن فتح باب التسجيل لطلاب قسم تحفيظ القرآن الكريم وقسم العلوم الشرعية.'
    },
    authorName: 'நிர்வாக அலுவலகம் / Administration Office',
    authorRole: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-25'
  },
  {
    id: 'mas-2',
    type: 'question',
    title: 'What documents are required when attending the oral admission interview?',
    body: 'Assalamu Alaikum. After submitting the online admission form for the Hifl section, what original documents should the parent/guardian bring on the day of the interview?',
    answer: 'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh. Please bring the applicant’s original Birth Certificate, original NIC or Postal ID (as uploaded), latest school educational report, and any certificate from a previous Madrasa if applicable.',
    titleTranslations: {
      en: 'What documents are required when attending the oral admission interview?',
      ta: 'நேர்முகப்பரீட்சைக்கு வரும்போது கொண்டுவர வேண்டிய ஆவணங்கள் எவை?',
      ar: 'ما هي الوثائق المطلوبة عند حضور المقابلة الشخصية للقبول؟'
    },
    bodyTranslations: {
      en: 'Assalamu Alaikum. After submitting the online admission form for the Hifl section, what original documents should the parent/guardian bring on the day of the interview?',
      ta: 'அஸ்ஸலாமு அலைக்கும். இணையவழி விண்ணப்பத்தை சமர்ப்பித்த பின்னர், நேர்முகப்பரீட்சை அன்று பெற்றோர்/பாதுகாவலர் கொண்டுவர வேண்டிய மூல ஆவணங்கள் எவை?',
      ar: 'السلام عليكم، بعد تقديم استمارة القبول عبر الموقع، ما هي المستندات الأصلية المطلوب إحضارها يوم المقابلة الشخصية؟'
    },
    answerTranslations: {
      en: 'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh. Please bring the applicant’s original Birth Certificate, original NIC or Postal ID, latest school educational report, and any certificate from a previous Madrasa if applicable.',
      ta: 'வ அலைக்குமுஸ்ஸலாம் வரஹ்மத்துல்லாஹி வபரக்காத்துஹு. மாணவரின் மூலப் பிறப்புச் சான்றிதழ் (Birth Certificate), தேசிய அடையாள அட்டை அல்லது தபால் அடையாள அட்டை, பாடசாலை கல்விச் சான்றிதழ் மற்றும் முன்னைய மத்ரஸா சான்றிதழ் (இருப்பின்) ஆகியவற்றைக் கொண்டுவரவும்.',
      ar: 'وعليكم السلام ورحمة الله وبركاته. يرجى إحضار شهادة الميلاد الأصلية، البطاقة الشخصية أو البريدية الأصلية، وآخر شهادة مدرسية.'
    },
    authorName: 'பெற்றோர் / Guardian',
    authorRole: 'Community Member',
    answeredBy: 'மாணவர் சேர்க்கைக் குழு / Admissions Committee',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-27'
  },
  {
    id: 'mas-3',
    type: 'event',
    title: 'Monthly Hifl Qur’an Revision & Tarbiyah Majlis',
    body: 'Monthly gathering at the college prayer hall in Siraj Nagar, Thampalakamam, focusing on cumulative Qur’an revision (Manzil) and spiritual counsel for students.',
    titleTranslations: {
      en: 'Monthly Hifl Qur’an Revision & Tarbiyah Majlis',
      ta: 'மாதாந்த அல்-குர்ஆன் மனன மீட்டல் மற்றும் தர்பியா மஜ்லிஸ்',
      ar: 'المجلس الشهري لمراجعة القرآن الكريم والتربية الإيمانية'
    },
    bodyTranslations: {
      en: 'Monthly gathering at the college prayer hall in Siraj Nagar, Thampalakamam, focusing on cumulative Qur’an revision (Manzil) and spiritual counsel for students.',
      ta: 'தம்பலகாமம் சிராஜ் நகர் கல்லூரி பள்ளிவாசலில் மாணவர்களுக்கான மாதாந்த குர்ஆன் தொடர் மீட்டல் (மன்ஸில்) மற்றும் ஆன்மீக நல்லுபதேச நிகழ்வு நடைபெறும்.',
      ar: 'لقاء شهري في مصلى الكلية بسراج نغار لمراجعة الأجزاء المحفوظة والتوجيه التربوي للطلاب.'
    },
    authorName: 'கல்விப் பிரிவு / Academic Department',
    authorRole: 'Hifl & Kitab Faculty',
    eventDate: '2026-11-20',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-28'
  },
  {
    id: 'mas-4',
    type: 'completed_event',
    title: 'Orientation & Parent Consultation Session',
    body: 'Completed consultation session welcoming guardians and discussing residential study schedules, moral discipline, and academic milestones at Thampalakamam campus.',
    titleTranslations: {
      en: 'Orientation & Parent Consultation Session',
      ta: 'பெற்றோர் ஆலோசனை மற்றும் வழிகாட்டல் அமர்வு (நிறைவடைந்தது)',
      ar: 'اللقاء التعريفي والتشاوري مع أولياء الأمور'
    },
    bodyTranslations: {
      en: 'Completed consultation session welcoming guardians and discussing residential study schedules, moral discipline, and academic milestones at Thampalakamam campus.',
      ta: 'தம்பலகாமம் வளாகத்தில் பெற்றோர்கள் மற்றும் பாதுகாவலர்களுக்கான கல்வி அட்டவணை, ஒழுக்க விழுமியங்கள் மற்றும் மாணவர் முன்னேற்றம் குறித்த ஆலோசனைக் கூட்டம் சிறப்பாக நிறைவடைந்தது.',
      ar: 'تم بحمد الله عقد اللقاء التشاوري مع أولياء الأمور لمناقشة الجدول الدراسي والضوابط التربوية في الكلية.'
    },
    authorName: 'நிர்வாக அலுவலகம் / Administration Office',
    authorRole: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    eventDate: '2026-09-14',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-09-15'
  },
  {
    id: 'mas-5',
    type: 'appreciation',
    title: 'Gratitude to Old Students & Well-Wishers (Jazakallahu Khairan)',
    body: 'We extend our heartfelt prayers and gratitude to all alumni (Old Students) and community supporters who contribute towards student welfare and scholarly books. Jazakallahu Khairan – May Allah reward you with goodness.',
    titleTranslations: {
      en: 'Gratitude to Old Students & Well-Wishers (Jazakallahu Khairan)',
      ta: 'பழைய மாணவர்கள் மற்றும் நலன்விரும்பிகளுக்கான நன்றி நவிலல் (ஜஸாக்கல்லாஹு கைரன்)',
      ar: 'شكر وتقدير للطلاب القدامى والمحسنين (جزاكم الله خيراً)'
    },
    bodyTranslations: {
      en: 'We extend our heartfelt prayers and gratitude to all alumni (Old Students) and community supporters who contribute towards student welfare and scholarly books. Jazakallahu Khairan – May Allah reward you with goodness.',
      ta: 'கல்லூரியின் மாணவர் நலன் மற்றும் கல்விப் பணிகளுக்குத் தொடர்ந்து ஆதரவளித்து வரும் அனைத்துப் பழைய மாணவர்கள் மற்றும் நலன்விரும்பிகளுக்கு எமது மனமார்ந்த பிரார்த்தனைகளையும் நன்றிகளையும் தெரிவித்துக் கொள்கிறோம். ஜஸாக்கல்லாஹு கைரன் – அல்லாஹ் உங்களுக்கு நற்கூலி வழங்குவானாக.',
      ar: 'نتقدم بخالص الدعاء والشكر لجميع الخريجين والداعمين لمسيرة الكلية ورعاية طلاب العلم. جزاكم الله خيراً.'
    },
    authorName: 'நம்பிக்கையாளர் சபை / Board of Trustees',
    authorRole: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-20'
  }
];

export const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    title: {
      en: 'Admissions Open for Hifl (Hifz) and Kitab (Shareeah) Programmes',
      ta: 'ஹிப்ழ் மற்றும் கிதாப் (ஷரீஆ) பிரிவுகளுக்கான புதிய மாணவர் சேர்க்கை ஆரம்பம்',
      ar: 'بدء قبول الطلاب الجدد في قسمي تحفيظ القرآن الكريم (الحفظ) والعلوم الشرعية (الكتاب)'
    },
    summary: {
      en: 'Prospective students may now submit their online application via the Admissions page. Only candidates selected through the oral entrance interview will be admitted.',
      ta: 'விண்ணப்பதாரர்கள் இணையத்தளம் ஊடாக விண்ணப்பிக்கலாம். நேர்முகப்பரீட்சையில் தெரிவு செய்யப்படும் மாணவர்கள் மாத்திரமே சேர்த்துக்கொள்ளப்படுவர்.',
      ar: 'يمكن للطلاب الراغبين بالتسجيل تقديم طلباتهم إلكترونياً عبر صفحة القبول، علماً بأن القبول النهائي يتم بعد اجتياز المقابلة الشخصية.'
    },
    category: 'Admission',
    publishedAt: '2026-10-25',
    published: true
  },
  {
    id: 'news-2',
    title: {
      en: 'Digital Library & Masoora Community Portal Launched',
      ta: 'டிஜிட்டல் நூலகம் மற்றும் மஸூரா சமூகத் தளம் அறிமுகம்',
      ar: 'إطلاق المكتبة الرقمية وبوابة الشورى والمجتمع (مسورة)'
    },
    summary: {
      en: 'Students, alumni, and parents can now browse classical Islamic reference texts online and participate in the moderated Masoora community forum.',
      ta: 'மாணவர்கள், பழைய மாணவர்கள் மற்றும் பெற்றோர்கள் இஸ்லாமிய மூல நூல்களைப் பார்வையிடவும் மஸூரா சமூகத் தளத்தில் இணையவும் முடியும்.',
      ar: 'يتاح الآن للطلاب والخريجين وأولياء الأمور تصفح المراجع العلمية والمشاركة في بوابة التواصل المجتمعي.'
    },
    category: 'Academic',
    publishedAt: '2026-10-28',
    published: true
  }
];

export const UI_TRANSLATIONS: Record<LanguageCode, Record<string, any>> = {
  en: {
    dir: 'ltr',
    collegeName: 'SIRAJIYYA ARABIC COLLEGE',
    collegeSubtitle: 'Registered Islamic Arabic College (MRCA/13/1/AC/135) — Thampalakamam, Trincomalee, Sri Lanka',
    tagline: 'العلم ليس بسلعة تباع — Sacred Knowledge, Moral Integrity & Scholarly Service.',
    nav: {
      home: 'Home',
      about: 'About Us',
      programmes: 'Programmes',
      admissions: 'Admission',
      fees: 'Fee Payment',
      library: 'Digital Library',
      masoora: 'Masoora',
      newsEvents: 'News & Events',
      contact: 'Contact',
      donate: 'Donate',
      staffPortal: 'Staff Login'
    },
    hero: {
      badge: 'Admissions Open — Hifl (Hifz) & Kitab (Shareeah)',
      title: 'Dedicated to Sacred Qur’anic Memorisation & Authentic Shareeah Scholarship',
      description:
        'Located at Siraj Nagar, Thampalakamam, Trincomalee, Sirajiyya Arabic College nurtures students in two dedicated residential programmes: Hifl (Hifz) and Kitab (Shareeah).',
      applyBtn: 'Apply for Admission',
      payFeeBtn: 'Student Fee Payment',
      donateBtn: 'Donate Now',
      exploreBtn: 'Explore Programmes'
    },
    homeSection: {
      programmesSubtitle: 'Sirajiyya Arabic College offers two dedicated residential programmes of sacred learning.',
      campusBadge: 'Thampalakamam Campus • Residential Programme',
      viewAllNews: 'View All News',
      browseBooks: 'Browse Books',
      openMasoora: 'Open Community',
      viewMapBtn: 'View Map & Contact Office',
      establishedLabel: 'Established',
      studentsLabel: 'Enrolled Students',
      facultyLabel: 'Academic Faculty'
    },
    aboutPage: {
      visionTitle: 'Sacred Motto & Vision',
      visionBody:
        'Guided by the principle inscribed on our emblem — "العلم ليس بسلعة تباع" (Sacred knowledge is a trust, not a commodity) — Sirajiyya Arabic College is dedicated to preserving the Noble Qur’an and authentic Sunnah in Thampalakamam, Trincomalee, Sri Lanka.',
      missionTitle: 'Academic & Moral Mission',
      missionBody:
        'We cultivate Huffaz and Shareeah scholars of exemplary character (Akhlaq) through our two dedicated academic programmes: Hifl (Hifz) and Kitab (Shareeah), serving the Muslim community and wider society in Sri Lanka.',
      programmesHeading: 'Academic Programmes — Hifl (Hifz) & Kitab (Shareeah)',
      programmesSubheading: 'Two focused residential programmes designed for deep mastery of the Noble Qur’an and Islamic Jurisprudence.',
      applyForProgramme: 'Apply for Admission'
    },
    libraryPage: {
      subtitle: 'Classical Islamic manuscripts, Tajweed primers, Hadith collections, and Arabic grammar texts for Hifl and Kitab students.',
      searchPlaceholder: 'Search books by title, author, or subject...',
      detailsBtn: 'View Details',
      downloadBtn: 'Download',
      referenceOnly: 'Campus Reference',
      closeBtn: 'Close',
      pagesLabel: 'Pages',
      languageLabel: 'Language',
      categories: {
        All: 'All Books',
        'Syllabus Books': 'Syllabus Books (Grades 1–7)',
        'Quranic Sciences': 'Qur’anic Sciences',
        'Hadith & Sunnah': 'Hadith & Sunnah',
        'Fiqh & Usul': 'Fiqh & Usul',
        'Arabic Language': 'Arabic Language',
        'Islamic Heritage': 'Islamic Heritage'
      }
    },
    masooraPage: {
      title: 'Masoora — Community Consultation & Announcements',
      subtitle: 'Ask scholarly or admission questions, read official college announcements, explore events, and view the Appreciation Wall.',
      tabs: {
        all: 'All Posts',
        question: 'Questions & Answers',
        announcement: 'Announcements',
        event: 'Upcoming Events',
        completed_event: 'Completed Events',
        appreciation: 'Appreciation Wall'
      },
      officialAnswer: 'Official Response',
      reportBtn: 'Report',
      formTitle: 'Submit a Question or Appreciation Note',
      formSubtitle: 'Submissions are reviewed by our teachers and published once approved or answered.',
      categoryLabel: 'Category',
      optQuestion: 'Question for Faculty / Administration',
      optAppreciation: 'Appreciation / Thank-You Note',
      yourNameLabel: 'Your Full Name *',
      yourNamePlaceholder: 'Enter your full name',
      subjectLabel: 'Subject / Question Title *',
      subjectPlaceholder: 'Brief summary of your question or note',
      detailsLabel: 'Message / Question Details *',
      detailsPlaceholder: 'Write your question or appreciation message...',
      submitBtn: 'Submit to Masoora'
    },
    newsPage: {
      subtitle: 'Official bulletins, intake notices, and academic events at Sirajiyya Arabic College.',
      categories: {
        Admission: 'Admission',
        Academic: 'Academic',
        Event: 'Event',
        Announcement: 'Announcement'
      }
    },
    contactPage: {
      coordinatesTitle: 'Official Campus Contact Information',
      addressLabel: 'Campus Address',
      phoneLabel: 'Telephone & WhatsApp',
      emailLabel: 'Official Email',
      hoursLabel: 'Opening Hours',
      inquiryTitle: 'Send an Inquiry to the Administration Office',
      nameLabel: 'Full Name *',
      namePlaceholder: 'Enter your full name',
      phoneInputLabel: 'Phone / WhatsApp Number',
      msgLabel: 'Message *',
      msgPlaceholder: 'How can the Administration Office assist you?',
      sendBtn: 'Send Inquiry',
      openMapBtn: 'Open Full Map'
    },
    admission: {
      title: 'Student Admission Application',
      subtitle: 'Complete the official admission form below. Only candidates selected at the oral interview will be enrolled.',
      checkStatusTitle: 'Check Application Status',
      checkStatusPlaceholder: 'Enter Application Reference Number (e.g. SAC-ADM-2026-1001)',
      checkStatusBtn: 'Check Status',
      notFoundMsg: 'No application found with that Reference Number.',
      closedTitle: 'Admissions Intake Currently Closed',
      recordedBadge: 'Application Submitted Successfully',
      referenceLabel: 'Application Reference Number',
      saveRefNotice: 'Please keep this reference number safe. Our Admissions Committee will contact you via Phone/WhatsApp regarding your oral interview date.',
      submitAnotherBtn: 'Return to Admission Page',
      formHeader: 'Official Student Admission Form',
      intakePeriodLabel: 'Intake Period',
      sec1Title: '1. Applicant Personal Details',
      fullNameLabel: 'Applicant Full Name *',
      fullNamePlaceholder: 'Enter full legal name',
      nicLabel: 'NIC or Postal ID Number *',
      nicPlaceholder: 'e.g. 201019402812 or Postal ID',
      dobLabel: 'Date of Birth *',
      ageLabel: 'Age (Auto-calculated)',
      yearsUnit: 'Years',
      sectionLabel: 'Preferred Programme Section *',
      addressLabel: 'Permanent Residential Address *',
      addressPlaceholder: 'House No., Street, Village/Town, District',
      sec2Title: '2. Educational Qualifications & Previous Madrasa Study',
      eduLabel: 'School Educational Qualifications *',
      eduPlaceholder: 'e.g. Grade 8 / Grade 9 / G.C.E. O/L',
      prevCollegeLabel: 'Previous Arabic College / Madrasa Name (If any)',
      prevYearLabel: 'Last Year of Study',
      juzLabel: 'Number of Juz Memorised',
      sec3Title: '3. Father / Guardian Details',
      guardianNameLabel: 'Father / Guardian Full Name *',
      relationshipLabel: 'Relationship to Applicant *',
      professionLabel: 'Guardian Occupation / Profession *',
      telephoneLabel: 'Telephone Number *',
      whatsappLabel: 'WhatsApp Number *',
      sec4Title: '4. Required Document Uploads',
      uploadHint: 'Accepted file formats: PDF, JPG, PNG (Maximum 5 MB per file).',
      doc1Label: '1. NIC or Postal ID Copy (Required *)',
      doc2Label: '2. School / Educational Certificates (Optional)',
      doc3Label: '3. Other Supporting Documents (Optional)',
      attachedBadge: 'File Selected ✓',
      submitBtn: 'Submit Admission Application'
    },
    feePortal: {
      officeBadge: 'Bursar & Treasury Office',
      title: 'Student Monthly Fee Payment',
      subtitle: 'Verify student fee records using Student ID, NIC, or Postal ID, or enter student payment details manually.',
      studentTab: 'Student Monthly Fee Payment',
      lookupLabel: 'Enter Student ID, NIC Number, or Postal ID',
      lookupPlaceholder: 'Enter Student ID (SAC-...) or NIC / Postal ID',
      lookupBtn: 'Verify Student Record',
      notFoundMsg: 'No student record matched that ID or NIC number. Please check the number and try again.',
      studentIdLabel: 'Student ID',
      programmeLabel: 'Programme',
      statusLabel: 'Status',
      monthlyFeeLabel: 'Monthly Fee (Due by 30th)',
      outstandingLabel: 'Current Outstanding Balance',
      advanceLabel: 'Advance Credit Balance',
      paidThroughLabel: 'Paid Through Month',
      settleHeading: 'Pay Monthly Fee or Advance Multi-Month Payment',
      oneMonthBtn: '1 Month',
      monthsAdvanceBtn: 'Months Advance',
      amountLabel: 'Payment Amount (LKR) *',
      refLabel: 'Bank Transfer / Receipt Reference No.',
      refPlaceholder: 'Enter bank slip or receipt number',
      paySubmitBtn: 'Record Fee Payment & Generate Official Invoice',
      historyTitle: 'Verified Payment History',
      santhaHeading: 'Old Student Contribution (பழைய மாணவர் சந்தா)',
      santhaSubheading: 'Enter your full name, NIC number, and any contribution amount. An official college invoice will be generated immediately.',
      santhaNameLabel: 'Contributor Full Name *',
      santhaNamePlaceholder: 'Enter your full name',
      santhaNicLabel: 'NIC Number *',
      santhaNicPlaceholder: 'e.g. 199519203847 or 951234567V',
      santhaAmountLabel: 'Contribution Amount (LKR — Any Amount) *',
      santhaAmountPlaceholder: 'Enter any amount in LKR',
      santhaMethodLabel: 'Payment Method',
      methodBank: 'Direct Bank Transfer / Deposit Slip',
      methodCash: 'Cash / Treasury Office Receipt',
      santhaSubmitBtn: 'Submit Old Student Contribution (சந்தா) & Generate Invoice'
    },
    donationPage: {
      badge: 'Sadaqah Jariyah • Welfare & Scholarship Endowment',
      title: 'Support Sacred Knowledge & Student Welfare',
      subtitle: 'Your generous donation (Sadaqah, Lillah, or Zakat) directly supports residential Hifl & Kitab students, daily dining, scholarly books, and campus infrastructure at Sirajiyya Arabic College.',
      selectPurposeLabel: '1. Choose Donation Purpose / Fund *',
      purposes: {
        sadaqah: 'General College Donation (Sadaqah Jariyah)',
        meals: 'Student Hostel & Daily Meal Sponsorship',
        zakat: 'Zakat / Lillah Poor Student Welfare Fund',
        infrastructure: 'Mosque, Library & Classroom Development'
      },
      selectAmountLabel: '2. Select or Enter Donation Amount (LKR) *',
      donorDetailsTitle: '3. Donor Information (For Official Receipt)',
      donorNameLabel: 'Donor Full Name (or Anonymous) *',
      donorNamePlaceholder: 'Enter your name or "Well-Wisher"',
      donorPhoneLabel: 'Phone / WhatsApp Number *',
      donorPhonePlaceholder: 'e.g. +94 75 888 8127',
      donorNicLabel: 'NIC / Reference Number (Optional)',
      donorNicPlaceholder: 'Optional NIC or Bank Slip Reference',
      donorNoteLabel: 'Special Prayer Request / Note (Optional)',
      donorNotePlaceholder: 'e.g. On behalf of parents / Marhoom...',
      submitBtn: 'Complete Donation & Generate Official Receipt',
      newDonationBtn: '← Make Another Donation'
    },
    footer: {
      treasuryHeading: 'Admissions & Treasury',
      contactHeading: 'Official Contact Details',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Email',
      hoursLabel: 'Hours',
      rightsReserved: 'All Rights Reserved.'
    }
  },
  ta: {
    dir: 'ltr',
    collegeName: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    collegeSubtitle: 'பதிவு செய்யப்பட்ட இஸ்லாமிய அரபுக் கல்லூரி (MRCA/13/1/AC/135) — தம்பலகாமம், திருகோணமலை, இலங்கை',
    tagline: 'العلم ليس بسلعة تباع — புனித மார்க்க அறிவு, நன்னடத்தை மற்றும் சமூக சேவை.',
    nav: {
      home: 'முகப்பு',
      about: 'எங்களைப் பற்றி',
      programmes: 'கல்விப் பிரிவுகள்',
      admissions: 'மாணவர் சேர்க்கை',
      fees: 'மாணவர் கட்டணம்',
      library: 'டிஜிட்டல் நூலகம்',
      masoora: 'மஸூரா',
      newsEvents: 'செய்திகள் & நிகழ்வுகள்',
      contact: 'தொடர்பு',
      donate: 'நன்கொடை',
      staffPortal: 'நிர்வாக உள்நுழைவு'
    },
    hero: {
      badge: 'மாணவர் சேர்க்கை நடைபெறுகிறது — ஹிப்ழ் (Hifl) & கிதாப் (Shareeah)',
      title: 'புனித அல்-குர்ஆன் மனனமும் ஆதாரப்பூர்வ இஸ்லாமிய ஷரீஆ கல்வியும்',
      description:
        'திருகோணமலை தம்பலகாமம் சிராஜ் நகரில் அமைந்துள்ள ஸிராஜிய்யா அரபுக் கல்லூரி, ஹிப்ழ் (Hifl) மற்றும் கிதாப் (Shareeah) ஆகிய இரு பிரதான உறைவிடக் கல்விப் பிரிவுகளில் சிறந்த மார்க்க அறிஞர்களை உருவாக்குகிறது.',
      applyBtn: 'மாணவர் சேர்க்கை விண்ணப்பம்',
      payFeeBtn: 'மாணவர் மாதாந்த கட்டணம்',
      donateBtn: 'நன்கொடை வழங்க',
      exploreBtn: 'கல்விப் பிரிவுகளைப் பார்க்க'
    },
    homeSection: {
      programmesSubtitle: 'ஸிராஜிய்யா அரபுக் கல்லூரி இரு பிரதான உறைவிட மார்க்கக் கல்விப் பிரிவுகளை வழங்குகிறது.',
      campusBadge: 'தம்பலகாமம் வளாகம் • உறைவிடக் கல்வி',
      viewAllNews: 'அனைத்துச் செய்திகளும்',
      browseBooks: 'நூல்களைப் பார்க்க',
      openMasoora: 'மஸூரா தளம்',
      viewMapBtn: 'வரைபடம் & அலுவலகத் தொடர்பு',
      establishedLabel: 'நிறுவப்பட்ட ஆண்டு',
      studentsLabel: 'கற்கும் மாணவர்கள்',
      facultyLabel: 'ஆசிரியர் குழாம்'
    },
    aboutPage: {
      visionTitle: 'கல்லூரியின் இலட்சிய வாசகமும் தூரநோக்கும்',
      visionBody:
        'எமது இலச்சினையில் பொறிக்கப்பட்டுள்ள "العلم ليس بسلعة تباع" (புனிதக் கல்வி என்பது விற்கப்படும் பண்டமல்ல; அது ஓர் அமானிதம்) என்ற உயரிய கொள்கையின் அடிப்படையில், திருகோணமலை தம்பலகாமத்தில் புனித அல்-குர்ஆனையும் சுன்னாவையும் பாதுகாக்கும் பணியில் ஸிராஜிய்யா அரபுக் கல்லூரி அர்ப்பணிப்புடன் செயல்படுகிறது.',
      missionTitle: 'கல்வி மற்றும் ஒழுக்கப் பணி',
      missionBody:
        'ஹிப்ழ் (அல்-குர்ஆன் மனனப் பிரிவு) மற்றும் கிதாப் (ஷரீஆ பாடநெறி) ஆகிய இரு துறைகளின் ஊடாக சிறந்த நற்பண்புகளும் (அக்லாக்) ஆழமான மார்க்க அறிவும் கொண்ட ஹாபிழ்கள் மற்றும் உலமாக்களை உருவாக்கி சமூகத்திற்குச் சேவையாற்றுவதே எமது நோக்கமாகும்.',
      programmesHeading: 'கல்விப் பிரிவுகள் — ஹிப்ழ் (Hifl) மற்றும் கிதாப் (Shareeah)',
      programmesSubheading: 'புனித அல்-குர்ஆன் மனனம் மற்றும் இஸ்லாமிய ஷரீஆ கல்வியில் ஆழமான தேர்ச்சியை வழங்கும் இரு பிரதான உறைவிடக் கல்விப் பிரிவுகள்.',
      applyForProgramme: 'இப்பிரிவிற்கு விண்ணப்பிக்க'
    },
    libraryPage: {
      subtitle: 'ஹிப்ழ் மற்றும் கிதாப் பிரிவு மாணவர்களுக்கான இஸ்லாமிய மூல நூல்கள், தஜ்வீத், ஹதீஸ் மற்றும் அரபு இலக்கணக் கிரந்தங்கள்.',
      searchPlaceholder: 'நூலின் பெயர், ஆசிரியர் அல்லது துறை மூலம் தேடுக...',
      detailsBtn: 'விபரம் பார்க்க',
      downloadBtn: 'பதிவிறக்கம்',
      referenceOnly: 'நூலக வாசிப்புக்கு மட்டும்',
      closeBtn: 'மூடுக',
      pagesLabel: 'பக்கங்கள்',
      languageLabel: 'மொழி',
      categories: {
        All: 'அனைத்து நூல்களும்',
        'Syllabus Books': 'பாடத்திட்ட நூல்கள் (தரம் 1–7)',
        'Quranic Sciences': 'அல்-குர்ஆன் கலைகள்',
        'Hadith & Sunnah': 'ஹதீஸ் & சுன்னா',
        'Fiqh & Usul': 'பிக்ஹ் & உஸூல்',
        'Arabic Language': 'அரபு மொழி & இலக்கணம்',
        'Islamic Heritage': 'இஸ்லாமிய பாரம்பரியம்'
      }
    },
    masooraPage: {
      title: 'மஸூரா (Masoora) — சமூக ஆலோசனை மற்றும் அறிவித்தல் தளம்',
      subtitle: 'மார்க்க மற்றும் மாணவர் சேர்க்கை தொடர்பான கேள்விகளைக் கேட்கவும், கல்லூரியின் உத்தியோகபூர்வ அறிவித்தல்கள், நிகழ்வுகள் மற்றும் நன்றி நவிலல் சுவரைப் பார்வையிடவும்.',
      tabs: {
        all: 'அனைத்துப் பதிவுகளும்',
        question: 'கேள்விகள் & பதில்கள்',
        announcement: 'அறிவித்தல்கள்',
        event: 'வரவிருக்கும் நிகழ்வுகள்',
        completed_event: 'நிறைவடைந்த நிகழ்வுகள்',
        appreciation: 'நன்றி நவிலல் சுவர்'
      },
      officialAnswer: 'கல்லூரியின் உத்தியோகபூர்வ பதில்',
      reportBtn: 'முறையிடுக',
      formTitle: 'கேள்வி அல்லது நன்றிச் செய்தியைப் பகிர்க',
      formSubtitle: 'உங்கள் பதிவுகள் நிர்வாகக் குழுவினரால் பரிசீலிக்கப்பட்டு அனுமதிக்கப்பட்ட பின்னர் இங்கே வெளியிடப்படும்.',
      categoryLabel: 'பதிவின் வகை',
      optQuestion: 'ஆசிரியர் / நிர்வாகத்திற்கான கேள்வி',
      optAppreciation: 'நன்றி நவிலல் / பாராட்டுச் செய்தி',
      yourNameLabel: 'உங்கள் முழுப் பெயர் *',
      yourNamePlaceholder: 'உங்கள் பெயரை உள்ளிடுக',
      subjectLabel: 'தலைப்பு / கேள்வியின் சுருக்கம் *',
      subjectPlaceholder: 'கேள்வி அல்லது செய்தியின் தலைப்பு',
      detailsLabel: 'விபரம் / செய்தி *',
      detailsPlaceholder: 'உங்கள் கேள்வி அல்லது நன்றிச் செய்தியை இங்கே எழுதுக...',
      submitBtn: 'மஸூரா தளத்தில் சமர்ப்பிக்க'
    },
    newsPage: {
      subtitle: 'ஸிராஜிய்யா அரபுக் கல்லூரியின் உத்தியோகபூர்வ அறிவித்தல்கள், மாணவர் சேர்க்கைச் செய்திகள் மற்றும் கல்வி நிகழ்வுகள்.',
      categories: {
        Admission: 'மாணவர் சேர்க்கை',
        Academic: 'கல்விச் செய்தி',
        Event: 'நிகழ்வு',
        Announcement: 'அறிவித்தல்'
      }
    },
    contactPage: {
      coordinatesTitle: 'கல்லூரியின் உத்தியோகபூர்வ தொடர்பு விபரங்கள்',
      addressLabel: 'கல்லூரி முகவரி',
      phoneLabel: 'தொலைபேசி & வாட்ஸ்அப்',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      hoursLabel: 'திறந்திருக்கும் நேரம்',
      inquiryTitle: 'நிர்வாக அலுவலகத்திற்குச் செய்தி அனுப்புக',
      nameLabel: 'உங்கள் முழுப் பெயர் *',
      namePlaceholder: 'உங்கள் பெயரை உள்ளிடுக',
      phoneInputLabel: 'தொலைபேசி / வாட்ஸ்அப் இலக்கம்',
      msgLabel: 'செய்தி / விபரம் *',
      msgPlaceholder: 'நிர்வாக அலுவலகம் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
      sendBtn: 'செய்தியை அனுப்புக',
      openMapBtn: 'முழு வரைபடத்தைத் திறக்க'
    },
    admission: {
      title: 'புதிய மாணவர் சேர்க்கை விண்ணப்பப் படிவம்',
      subtitle: 'கீழுள்ள உத்தியோகபூர்வ விண்ணப்பப் படிவத்தை முழுமையாகப் பூர்த்தி செய்க. நேர்முகப்பரீட்சையில் தெரிவு செய்யப்படும் மாணவர்கள் மாத்திரமே சேர்த்துக்கொள்ளப்படுவர்.',
      checkStatusTitle: 'ஏற்கனவே விண்ணப்பித்த விண்ணப்ப நிலையை அறிய',
      checkStatusPlaceholder: 'விண்ணப்பக் குறிப்பு இலக்கத்தை உள்ளிடுக (எ.கா: SAC-ADM-2026-1001)',
      checkStatusBtn: 'நிலையைப் பார்க்க',
      notFoundMsg: 'அந்தக் குறிப்பு இலக்கத்திற்குரிய விண்ணப்பம் எதுவும் காணப்படவில்லை.',
      closedTitle: 'தற்போது மாணவர் சேர்க்கை மூடப்பட்டுள்ளது',
      recordedBadge: 'விண்ணப்பம் வெற்றிகரமாகப் பதிவு செய்யப்பட்டது',
      referenceLabel: 'விண்ணப்பக் குறிப்பு இலக்கம் (Reference No)',
      saveRefNotice: 'தயவுசெய்து இந்த விண்ணப்பக் குறிப்பு இலக்கத்தைப் பாதுகாப்பாக குறித்து வைத்துக்கொள்ளவும். நேர்முகப்பரீட்சை திகதி மற்றும் நேரம் தொலைபேசி / வாட்ஸ்அப் ஊடாக அறிவிக்கப்படும்.',
      submitAnotherBtn: 'மீண்டும் விண்ணப்பப் பக்கத்திற்குச் செல்க',
      formHeader: 'உத்தியோகபூர்வ மாணவர் சேர்க்கை விண்ணப்பப் படிவம்',
      intakePeriodLabel: 'விண்ணப்பக் காலம்',
      sec1Title: '1. விண்ணப்பதாரர் (மாணவர்) விபரம்',
      fullNameLabel: 'மாணவரின் முழுப் பெயர் *',
      fullNamePlaceholder: 'மாணவரின் முழுப் பெயரை உள்ளிடுக',
      nicLabel: 'தேசிய அடையாள அட்டை (NIC) அல்லது தபால் அடையாள அட்டை இலக்கம் *',
      nicPlaceholder: 'எ.கா: 201019402812 அல்லது தபால் அடையாள எண்',
      dobLabel: 'பிறந்த திகதி *',
      ageLabel: 'வயது (தானாகக் கணிக்கப்படும்)',
      yearsUnit: 'வயது',
      sectionLabel: 'விரும்பும் கல்விப் பிரிவு *',
      addressLabel: 'நிரந்தர முகவரி *',
      addressPlaceholder: 'வீட்டு இலக்கம், வீதி, ஊர், மாவட்டம்',
      sec2Title: '2. கல்வித் தகைமைகள் மற்றும் முன்னைய மத்ரஸா விபரம்',
      eduLabel: 'பாடசாலை கல்வித் தகைமை *',
      eduPlaceholder: 'எ.கா: தரம் 8 / தரம் 9 / க.பொ.த சாதாரண தரம்',
      prevCollegeLabel: 'முன்னர் கற்ற அரபுக் கல்லூரி / மத்ரஸா பெயர் (இருப்பின்)',
      prevYearLabel: 'இறுதியாகக் கற்ற ஆண்டு',
      juzLabel: 'மனனம் செய்த ஜுஸ்உக்களின் எண்ணிக்கை',
      sec3Title: '3. தந்தை / பாதுகாவலர் விபரம்',
      guardianNameLabel: 'தந்தை / பாதுகாவலர் முழுப் பெயர் *',
      relationshipLabel: 'மாணவருடனான உறவுமுறை *',
      professionLabel: 'பாதுகாவலரின் தொழில் *',
      telephoneLabel: 'தொலைபேசி இலக்கம் *',
      whatsappLabel: 'வாட்ஸ்அப் (WhatsApp) இலக்கம் *',
      sec4Title: '4. ஆவணங்கள் பதிவேற்றம்',
      uploadHint: 'ஏற்றுக்கொள்ளப்படும் கோப்புகள்: PDF, JPG, PNG (அதிகபட்ச அளவு 5 MB).',
      doc1Label: '1. தேசிய அடையாள அட்டை (NIC) அல்லது தபால் அடையாள அட்டை பிரதி (கட்டாயம் *)',
      doc2Label: '2. கல்விச் சான்றிதழ்கள் (விருப்பத்திற்குரியது)',
      doc3Label: '3. ஏனைய ஆவணங்கள் (விருப்பத்திற்குரியது)',
      attachedBadge: 'இணைக்கப்பட்டது ✓',
      submitBtn: 'விண்ணப்பத்தை சமர்ப்பிக்க'
    },
    feePortal: {
      officeBadge: 'நிதி மற்றும் கணக்காளர் பிரிவு',
      title: 'மாணவர் மாதாந்த கட்டணம்',
      subtitle: 'மாணவர் அடையாள எண் (Student ID), NIC அல்லது தபால் அடையாள அட்டை மூலம் கட்டண விபரங்களைப் பார்க்கலாம் அல்லது செலுத்தலாம்.',
      studentTab: 'மாணவர் மாதாந்த கட்டணம்',
      lookupLabel: 'மாணவர் எண் (Student ID), NIC அல்லது தபால் அடையாள அட்டை இலக்கம்',
      lookupPlaceholder: 'Student ID (SAC-...) அல்லது NIC / Postal ID உள்ளிடுக',
      lookupBtn: 'மாணவர் விபரத்தைத் தேடுக',
      notFoundMsg: 'இந்த அடையாள எண்ணிற்குரிய மாணவர் விபரம் காணப்படவில்லை. தயவுசெய்து சரியான Student ID அல்லது NIC எண்ணைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
      studentIdLabel: 'மாணவர் எண்',
      programmeLabel: 'பிரிவு',
      statusLabel: 'நிலை',
      monthlyFeeLabel: 'மாதாந்த கட்டணம் (மாதம் 30ஆம் திகதிக்குள்)',
      outstandingLabel: 'செலுத்த வேண்டிய நிலுவைத் தொகை',
      advanceLabel: 'முன்பண வரவு (Advance Credit)',
      paidThroughLabel: 'செலுத்திய மாதம் வரை',
      settleHeading: 'மாதாந்த கட்டணம் அல்லது பல மாதங்களுக்கான முன்பணம் செலுத்துக',
      oneMonthBtn: '1 மாதம்',
      monthsAdvanceBtn: 'மாதங்கள் முன்பணம்',
      amountLabel: 'செலுத்தும் தொகை (LKR) *',
      refLabel: 'வங்கி வைப்புச் சீட்டு / ரசீது இலக்கம்',
      refPlaceholder: 'வங்கி ஸ்லிப் அல்லது ரசீது எண்ணை உள்ளிடுக',
      paySubmitBtn: 'கட்டணத்தை பதிவு செய்து உத்தியோகபூர்வ ரசீது (Invoice) பெறுக',
      historyTitle: 'கட்டணம் செலுத்திய விபரங்கள்',
      santhaHeading: 'பழைய மாணவர் சந்தா (Old Student Contribution)',
      santhaSubheading: 'உங்கள் முழுப் பெயர், தேசிய அடையாள அட்டை இலக்கம் மற்றும் விரும்பிய சந்தா தொகையை உள்ளிடவும் (நிர்ணயிக்கப்பட்ட தொகை இல்லை). உத்தியோகபூர்வ ரசீது உடனடியாக வழங்கப்படும்.',
      santhaNameLabel: 'முழுப் பெயர் *',
      santhaNamePlaceholder: 'பழைய மாணவர் / பங்களிப்பாளர் முழுப் பெயர்',
      santhaNicLabel: 'தேசிய அடையாள அட்டை இலக்கம் (NIC) *',
      santhaNicPlaceholder: 'எ.கா: 199519203847 அல்லது 951234567V',
      santhaAmountLabel: 'சந்தா தொகை (LKR — எந்தத் தொகையும் வழங்கலாம்) *',
      santhaAmountPlaceholder: 'தொகையை LKR இல் உள்ளிடுக',
      santhaMethodLabel: 'செலுத்தும் முறை',
      methodBank: 'நேரடி வங்கி வைப்பு / வங்கி மாற்றம் (Bank Transfer)',
      methodCash: 'ரொக்கம் / அலுவலக ரசீது (Cash Receipt)',
      santhaSubmitBtn: 'பழைய மாணவர் சந்தாவைச் சமர்ப்பித்து ரசீது (Invoice) பெறுக'
    },
    donationPage: {
      badge: 'ஸதகா ஜாரியா • மாணவர் நலன் & கல்வி நன்கொடை',
      title: 'புனித மார்க்கக் கல்வி மற்றும் மாணவர் நலனுக்கு நன்கொடை அளியுங்கள்',
      subtitle: 'உங்கள் மனமுவந்த நன்கொடைகள் (ஸதகா, லில்லாஹ், ஸகாத்) ஸிராஜிய்யா அரபுக் கல்லூரியின் உறைவிட மாணவர்களின் உணவு, தங்குமிடம், கிதாபுகள் மற்றும் கட்டிடப் பணிகளுக்கு நேரடியாகப் பயன்படுத்தப்படுகின்றன.',
      selectPurposeLabel: '1. நன்கொடை நோக்கத்தைத் தெரிவு செய்க *',
      purposes: {
        sadaqah: 'பொதுக் கல்லூரி நன்கொடை (ஸதகா ஜாரியா)',
        meals: 'மாணவர் உணவு மற்றும் விடுதிப் பராமரிப்பு',
        zakat: 'ஸகாத் / லில்லாஹ் ஏழை மாணவர் நல நிதி',
        infrastructure: 'பள்ளிவாசல், நூலகம் & வகுப்பறை அபிவிருத்தி'
      },
      selectAmountLabel: '2. நன்கொடைத் தொகையைத் தெரிவு செய்க அல்லது உள்ளிடுக (LKR) *',
      donorDetailsTitle: '3. நன்கொடையாளர் விபரம் (உத்தியோகபூர்வ ரசீதுக்காக)',
      donorNameLabel: 'நன்கொடையாளர் பெயர் *',
      donorNamePlaceholder: 'உங்கள் பெயர் அல்லது "நலன்விரும்பி"',
      donorPhoneLabel: 'தொலைபேசி / வாட்ஸ்அப் இலக்கம் *',
      donorPhonePlaceholder: 'எ.கா: +94 75 888 8127',
      donorNicLabel: 'NIC / வங்கி ரசீது எண் (விருப்பத்திற்குரியது)',
      donorNicPlaceholder: 'NIC அல்லது வங்கி ஸ்லிப் எண்',
      donorNoteLabel: 'துஆ வேண்டுகோள் / குறிப்பு (விருப்பத்திற்குரியது)',
      donorNotePlaceholder: 'எ.கா: பெற்றோர்கள் / மர்ஹூம்களின் நன்மைக்காக...',
      submitBtn: 'நன்கொடையைப் பதிவு செய்து உத்தியோகபூர்வ ரசீது பெறுக',
      newDonationBtn: '← மற்றொரு நன்கொடை வழங்க'
    },
    footer: {
      treasuryHeading: 'மாணவர் சேர்க்கை & நிதிப் பிரிவு',
      contactHeading: 'உத்தியோகபூர்வ தொடர்பு விபரங்கள்',
      phoneLabel: 'தொலைபேசி',
      whatsappLabel: 'வாட்ஸ்அப்',
      emailLabel: 'மின்னஞ்சல்',
      hoursLabel: 'திறந்திருக்கும் நேரம்',
      rightsReserved: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'
    }
  },
  ar: {
    dir: 'rtl',
    collegeName: 'الكلية العربية السراجية',
    collegeSubtitle: 'كلية إسلامية عربية مسجلة (MRCA/13/1/AC/135) — تامبالاكامام، ترينكومالي، سريلانكا',
    tagline: 'العلم ليس بسلعة تباع — أصالة في العلم الشرعي وتربية إيمانية راسخة.',
    nav: {
      home: 'الرئيسية',
      about: 'عن الكلية',
      programmes: 'الأقسام العلمية',
      admissions: 'القبول والتسجيل',
      fees: 'الرسوم الدراسية',
      library: 'المكتبة الرقمية',
      masoora: 'بوابة مسورة',
      newsEvents: 'الأخبار والفعاليات',
      contact: 'اتصل بنا',
      donate: 'تبرع الآن',
      staffPortal: 'دخول الإدارة'
    },
    hero: {
      badge: 'باب القبول مفتوح — قسم الحفظ (Hifl) وقسم الكتاب (Shareeah)',
      title: 'صرح علمي لتحفيظ القرآن الكريم ودراسة العلوم الشرعية والعربية',
      description:
        'تقع الكلية العربية السراجية في سراج نغار، تامبالاكامام، ترينكومالي، سريلانكا، وتضم قسمين علميين رئيسيين: قسم تحفيظ القرآن الكريم (الحفظ) وقسم العلوم الشرعية (الكتاب).',
      applyBtn: 'التقديم للقبول الآن',
      payFeeBtn: 'سداد الرسوم الدراسية',
      donateBtn: 'تبرع للكلية',
      exploreBtn: 'تصفح الأقسام العلمية'
    },
    homeSection: {
      programmesSubtitle: 'تقدم الكلية العربية السراجية برنامجين علميين داخليين متخصصين.',
      campusBadge: 'حرم تامبالاكامام • دراسة داخلية',
      viewAllNews: 'عرض جميع الأخبار',
      browseBooks: 'تصفح الكتب',
      openMasoora: 'فتح بوابة المجتمع',
      viewMapBtn: 'عرض الخريطة والتواصل',
      establishedLabel: 'تأسست عام',
      studentsLabel: 'الطلاب المسجلون',
      facultyLabel: 'الهيئة التدريسية'
    },
    aboutPage: {
      visionTitle: 'الشعار والرؤية العلمية',
      visionBody:
        'انطلاقاً من شعار الكلية "العلم ليس بسلعة تباع"، تكرس الكلية العربية السراجية جهودها لتحفيظ كتاب الله عز وجل ونشر علوم السنة النبوية والشريعة الإسلامية في تامبالاكامام، ترينكومالي، سريلانكا.',
      missionTitle: 'الرسالة العلمية والتربوية',
      missionBody:
        'إعداد حفاظ لكتاب الله وعلماء في الشريعة الإسلامية يتحلون بالأخلاق الفاضلة والوسطية من خلال قسمي الحفظ (Hifl) والكتاب (Shareeah).',
      programmesHeading: 'الأقسام العلمية — قسم الحفظ وقسم الكتاب (الشريعة)',
      programmesSubheading: 'برنامجان علميان متكاملان لإتقان القرآن الكريم والعلوم الشرعية والعربية.',
      applyForProgramme: 'التقديم لهذا القسم'
    },
    libraryPage: {
      subtitle: 'المؤلفات الإسلامية الأصيلة ومتون التجويد والحديث والفقه والنحو لطلاب الحفظ والشريعة.',
      searchPlaceholder: 'ابحث عن كتاب بالعنوان أو المؤلف أو الموضوع...',
      detailsBtn: 'التفاصيل',
      downloadBtn: 'تحميل',
      referenceOnly: 'للاطلاع الداخلي',
      closeBtn: 'إغلاق',
      pagesLabel: 'الصفحات',
      languageLabel: 'اللغة',
      categories: {
        All: 'جميع الكتب',
        'Syllabus Books': 'الكتب المنهجية (الصف ١–٧)',
        'Quranic Sciences': 'علوم القرآن والتجويد',
        'Hadith & Sunnah': 'الحديث والسنة',
        'Fiqh & Usul': 'الفقه وأصوله',
        'Arabic Language': 'اللغة العربية والنحو',
        'Islamic Heritage': 'التراث الإسلامي'
      }
    },
    masooraPage: {
      title: 'بوابة مسورة — الشورى والتواصل المجتمعي',
      subtitle: 'اطرح الأسئلة العلمية أو الاستفسارات، واطلع على إعلانات الكلية والفعاليات ولوحة الشكر والتقدير.',
      tabs: {
        all: 'جميع المشاركات',
        question: 'الأسئلة والأجوبة',
        announcement: 'الإعلانات الرسمية',
        event: 'الفعاليات القادمة',
        completed_event: 'الفعاليات المنجزة',
        appreciation: 'لوحة الشكر والتقدير'
      },
      officialAnswer: 'الإجابة الرسمية من الكلية',
      reportBtn: 'إبلاغ',
      formTitle: 'إرسال سؤال أو رسالة شكر وتقدير',
      formSubtitle: 'تتم مراجعة المشاركات من قبل الإدارة والأساتذة قبل نشرها.',
      categoryLabel: 'التصنيف',
      optQuestion: 'سؤال علمي أو استفسار إداري',
      optAppreciation: 'كلمة شكر وتقدير',
      yourNameLabel: 'الاسم الكامل *',
      yourNamePlaceholder: 'أدخل اسمك الكامل',
      subjectLabel: 'عنوان السؤال أو المشاركة *',
      subjectPlaceholder: 'عنوان مختصر للمشاركة',
      detailsLabel: 'التفاصيل *',
      detailsPlaceholder: 'اكتب سؤالك أو رسالتك هنا...',
      submitBtn: 'إرسال للمراجعة'
    },
    newsPage: {
      subtitle: 'البيانات الرسمية وإعلانات القبول والفعاليات العلمية في الكلية العربية السراجية.',
      categories: {
        Admission: 'القبول والتسجيل',
        Academic: 'الشؤون العلمية',
        Event: 'فعالية',
        Announcement: 'إعلان رسمي'
      }
    },
    contactPage: {
      coordinatesTitle: 'بيانات التواصل الرسمية للكلية',
      addressLabel: 'العنوان الرسمي',
      phoneLabel: 'الهاتف وواتساب',
      emailLabel: 'البريد الإلكتروني الرسمي',
      hoursLabel: 'ساعات العمل',
      inquiryTitle: 'إرسال استفسار إلى مكتب الإدارة',
      nameLabel: 'الاسم الكامل *',
      namePlaceholder: 'أدخل اسمك الكامل',
      phoneInputLabel: 'رقم الهاتف / واتساب',
      msgLabel: 'الرسالة *',
      msgPlaceholder: 'كيف يمكن لمكتب الإدارة مساعدتك؟',
      sendBtn: 'إرسال الرسالة',
      openMapBtn: 'فتح الخريطة الكاملة'
    },
    admission: {
      title: 'استمارة طلب القبول والتسجيل',
      subtitle: 'يرجى تعبئة استمارة القبول الرسمية أدناه. يتم قبول الطلاب الذين يجتازون المقابلة الشخصية بنجاح.',
      checkStatusTitle: 'الاستعلام عن حالة طلب القبول',
      checkStatusPlaceholder: 'أدخل الرقم المرجعي للطلب (مثال: SAC-ADM-2026-1001)',
      checkStatusBtn: 'استعلام',
      notFoundMsg: 'لم يتم العثور على طلب بهذا الرقم المرجعي.',
      closedTitle: 'باب القبول مغلق حالياً',
      recordedBadge: 'تم تسجيل طلب القبول بنجاح',
      referenceLabel: 'الرقم المرجعي للطلب',
      saveRefNotice: 'يرجى الاحتفاظ بهذا الرقم المرجعي. ستقوم لجنة القبول بالتواصل معكم عبر الهاتف أو واتساب لتحديد موعد المقابلة الشخصية.',
      submitAnotherBtn: 'العودة إلى صفحة القبول',
      formHeader: 'استمارة القبول الرسمية للطلاب الجدد',
      intakePeriodLabel: 'فترة التسجيل',
      sec1Title: '١. بيانات الطالب المتقدم',
      fullNameLabel: 'الاسم الكامل للطالب *',
      fullNamePlaceholder: 'أدخل الاسم الكامل كما في الهوية',
      nicLabel: 'رقم الهوية الوطنية (NIC) أو البريدية *',
      nicPlaceholder: 'أدخل رقم الهوية الوطنية أو البريدية',
      dobLabel: 'تاريخ الميلاد *',
      ageLabel: 'العمر (يحسب تلقائياً)',
      yearsUnit: 'سنة',
      sectionLabel: 'القسم العلمي المطلوب *',
      addressLabel: 'العنوان الدائم *',
      addressPlaceholder: 'رقم المنزل، الشارع، البلدة، المحافظة',
      sec2Title: '٢. المؤهلات التعليمية والدراسة السابقة',
      eduLabel: 'المؤهل الدراسي *',
      eduPlaceholder: 'مثال: الصف الثامن / التاسع / الشهادة الإعدادية',
      prevCollegeLabel: 'اسم المدرسة العربية السابقة (إن وجدت)',
      prevYearLabel: 'آخر سنة دراسية',
      juzLabel: 'عدد الأجزاء المحفوظة من القرآن الكريم',
      sec3Title: '٣. بيانات الأب / ولي الأمر',
      guardianNameLabel: 'اسم الأب أو ولي الأمر الكامل *',
      relationshipLabel: 'صلة القرابة *',
      professionLabel: 'مهنة ولي الأمر *',
      telephoneLabel: 'رقم الهاتف *',
      whatsappLabel: 'رقم الواتساب *',
      sec4Title: '٤. إرفاق المستندات المطلوبة',
      uploadHint: 'الصيغ المقبولة: PDF, JPG, PNG (الحد الأقصى 5 ميجابايت).',
      doc1Label: '١. صورة الهوية الوطنية أو البريدية (إلزامي *)',
      doc2Label: '٢. الشهادات الدراسية (اختياري)',
      doc3Label: '٣. مستندات إضافية أخرى (اختياري)',
      attachedBadge: 'تم الإرفاق ✓',
      submitBtn: 'إرسال طلب القبول'
    },
    feePortal: {
      officeBadge: 'مكتب الشؤون المالية والخزينة',
      title: 'سداد الرسوم الدراسية الشهرية',
      subtitle: 'استعلم عن رسوم الطالب باستخدام رقم الطالب أو رقم الهوية وسدد الرسوم الشهرية بسهولة.',
      studentTab: 'سداد رسوم الطلاب الشهرية',
      lookupLabel: 'أدخل رقم الطالب أو رقم الهوية الوطنية أو البريدية',
      lookupPlaceholder: 'أدخل رقم الطالب (SAC-...) أو رقم الهوية',
      lookupBtn: 'التحقق من سجل الطالب',
      notFoundMsg: 'لم يتم العثور على سجل طالب مطابق لهذا الرقم. يرجى التأكد من الرقم والمحاولة مرة أخرى.',
      studentIdLabel: 'رقم الطالب',
      programmeLabel: 'القسم',
      statusLabel: 'الحالة',
      monthlyFeeLabel: 'الرسوم الشهرية (تستحق قبل يوم ٣٠)',
      outstandingLabel: 'الرصيد المستحق حالياً',
      advanceLabel: 'رصيد الدفعات المقدمة',
      paidThroughLabel: 'مدفوع حتى شهر',
      settleHeading: 'سداد الرسوم الشهرية أو دفع عدة أشهر مقدماً',
      oneMonthBtn: 'شهر واحد',
      monthsAdvanceBtn: 'أشهر مقدماً',
      amountLabel: 'المبلغ المراد سداده (LKR) *',
      refLabel: 'رقم إيصال التحويل البنكي أو السند',
      refPlaceholder: 'أدخل رقم الإيصال البنكي',
      paySubmitBtn: 'تسجيل السداد وإصدار الفاتورة الرسمية',
      historyTitle: 'سجل المدفوعات المعتمدة',
      santhaHeading: 'مساهمة الطلاب القدامى (பழைய மாணவர் சந்தா)',
      santhaSubheading: 'أدخل الاسم الكامل ورقم الهوية وأي مبلغ للمساهمة (لا يوجد مبلغ محدد). يتم إصدار فاتورة رسمية فوراً.',
      santhaNameLabel: 'الاسم الكامل للمساهم *',
      santhaNamePlaceholder: 'أدخل الاسم الكامل',
      santhaNicLabel: 'رقم الهوية الوطنية (NIC) *',
      santhaNicPlaceholder: 'أدخل رقم الهوية الوطنية',
      santhaAmountLabel: 'مبلغ المساهمة (LKR — أي مبلغ) *',
      santhaAmountPlaceholder: 'أدخل المبلغ بالروبية السريلانكية',
      santhaMethodLabel: 'طريقة الدفع',
      methodBank: 'تحويل بنكي مباشر / إيداع',
      methodCash: 'نقداً / إيصال مكتب الكلية',
      santhaSubmitBtn: 'إرسال مساهمة الخريجين وإصدار الفاتورة'
    },
    donationPage: {
      badge: 'صدقة جارية • كفالة طلاب العلم والمشاريع الخيرية',
      title: 'ساهم في دعم طلاب القرآن الكريم والعلوم الشرعية',
      subtitle: 'تبرعاتكم الكريمة (الصدقة الجارية، الزكاة، كفالة إفطار وسكن الطلاب) تسهم مباشرة في رعاية طلاب قسمي الحفظ والشريعة في الكلية العربية السراجية.',
      selectPurposeLabel: '١. اختر مصرف التبرع *',
      purposes: {
        sadaqah: 'تبرع عام للكلية (صدقة جارية)',
        meals: 'كفالة إطعام وسكن الطلاب الداخليين',
        zakat: 'صندوق الزكاة ورعاية الطلاب المحتاجين',
        infrastructure: 'تطوير المسجد والمكتبة والفصول الدراسية'
      },
      selectAmountLabel: '٢. اختر أو أدخل مبلغ التبرع (LKR) *',
      donorDetailsTitle: '٣. بيانات المتبرع (لإصدار الإيصال الرسمي)',
      donorNameLabel: 'اسم المتبرع الكامل *',
      donorNamePlaceholder: 'أدخل اسمك أو "فاعل خير"',
      donorPhoneLabel: 'رقم الهاتف / واتساب *',
      donorPhonePlaceholder: '+94 75 888 8127',
      donorNicLabel: 'رقم الهوية أو إيصال البنك (اختياري)',
      donorNicPlaceholder: 'رقم الإيصال البنكي أو الهوية',
      donorNoteLabel: 'طلب دعاء خاص / ملاحظة (اختياري)',
      donorNotePlaceholder: 'مثال: صدقة عن الوالدين...',
      submitBtn: 'تأكيد التبرع وإصدار الإيصال الرسمي',
      newDonationBtn: '← تقديم تبرع آخر'
    },
    footer: {
      treasuryHeading: 'القبول والشؤون المالية',
      contactHeading: 'بيانات التواصل الرسمية',
      phoneLabel: 'الهاتف',
      whatsappLabel: 'واتساب',
      emailLabel: 'البريد الإلكتروني',
      hoursLabel: 'ساعات العمل',
      rightsReserved: 'جميع الحقوق محفوظة.'
    }
  }
};
