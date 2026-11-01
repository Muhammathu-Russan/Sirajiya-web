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

export interface LibraryBook {
  id: string;
  title: Record<LanguageCode, string>;
  author: Record<LanguageCode, string>;
  category: 'Quranic Sciences' | 'Hadith & Sunnah' | 'Fiqh & Usul' | 'Arabic Language' | 'Islamic Heritage';
  description: Record<LanguageCode, string>;
  languageLabel: string;
  pages?: number;
  downloadAllowed: boolean;
  fileUrl: string;
  addedAt: string;
}

export interface MasooraItem {
  id: string;
  type: 'question' | 'announcement' | 'event' | 'completed_event' | 'appreciation';
  title: string;
  body: string;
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

export interface CollegeSettings {
  collegeName: Record<LanguageCode, string>;
  registrationNumber: string;
  address: Record<LanguageCode, string>;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: Record<LanguageCode, string>;
  intakeOpen: boolean;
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
  email: 'sirajiyya2002@gmail.com',
  openingHours: {
    en: 'Always open',
    ta: 'எப்போதும் திறந்திருக்கும்',
    ar: 'مفتوح دائماً'
  },
  intakeOpen: true,
  intakeOpenDate: '2026-10-15',
  intakeCloseDate: '2027-01-31',
  intakeBannerText: {
    en: 'Admissions Intake Open for Hifl (Hifz) & Kitab (Shareeah) Programmes — Apply Online Now',
    ta: 'ஹிப்ழ் (Hifl) மற்றும் கிதாப் (Shareeah) பிரிவுகளுக்கான புதிய மாணவர் சேர்க்கை நடைபெறுகிறது',
    ar: 'باب القبول مفتوح الآن لقسمي تحفيظ القرآن الكريم (حفظ) والعلوم الشرعية (كتاب)'
  },
  intakeClosedMessage: {
    en: 'Online admissions are currently closed. When the next academic intake opens, the application form will be activated here. For urgent inquiries, please contact 075 888 8127.',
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
    accountNumber: 'Contact Bursar Office (075 888 8127) for Verified Slip Transfer',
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
      ta: 'ஹிப்ழ் பிரிவு (Hifl / அல்-குர்ஆன் மனனப் பிரிவு)',
      ar: 'قسم تحفيظ القرآن الكريم (الحفظ والتجويد)'
    },
    subtitle: {
      en: 'Complete memorisation of the Noble Qur’an with accurate Tajweed, revision discipline, and Islamic character.',
      ta: 'தஜ்வீத் விதிகளுடன் புனித அல்-குர்ஆனை முழுமையாக மனனம் செய்யும் உயர் ஒழுக்கப் பயிற்சி நெறி.',
      ar: 'إتقان حفظ كتاب الله عز وجل كاملاً بأحكام التجويد والمراجعة اليومية والتربية الإسلامية الأصيلة.'
    },
    description: {
      en: 'The Hifl (Hifz) section at Sirajiyya Arabic College guides students through the complete memorisation of the Thirty Juz of the Noble Qur’an. Students receive structured daily Sabaq (new lesson), Sabqi (recent revision), and Manzil (cumulative revision) under qualified Huffaz, alongside foundational Islamic etiquette (Adab) and Tajweed phonetics.',
      ta: 'ஸிராஜிய்யா அரபுக் கல்லூரியின் ஹிப்ழ் பிரிவானது மாணவர்களுக்கு புனித அல்-குர்ஆனின் 30 ஜுஸ்உக்களையும் முறையான தஜ்வீத் மற்றும் மனன ஒழுங்குகளுடன் கற்றுக்கொடுக்கிறது. தினசரி புதிய பாடம், மீட்டல் மற்றும் இஸ்லாமிய ஒழுக்கப் பயிற்சிகள் வழங்கப்படுகின்றன.',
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
        '30 ஜுஸ்உ முழுமையான மனனம் மற்றும் தினசரி மீட்டல் (Sabaq, Sabqi, Manzil)',
        'தஜ்வீத் விதிகள் மற்றும் எழுத்துக்களின் சரியான உச்சரிப்பு (Makharij)',
        'அன்றாட துஆக்கள், சுன்னா ஒழுக்கங்கள் மற்றும் நற்பண்புகள்',
        'அடிப்படை அரபு வாசிப்பு மற்றும் பொதுக் கல்வி வழிகாட்டல்'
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
      ta: 'கிதாப் (ஷரீஆ) பிரிவானது அரபு இலக்கணம் (நஹ்வு, ஸர்ப்), இலக்கியம் (பலாகத்), இஸ்லாமிய சட்டவியல் (பிக்ஹ், உஸூல்), ஹதீஸ் கலை மற்றும் அல்-குர்ஆன் தப்ஸீர் ஆகியவற்றை பாரம்பரிய கிதாபுகள் வழியாக கற்பிக்கிறது. சமூகத்திற்கு நன்மையளிக்கும் அறிஞர்களை உருவாக்குவதே இப்பிரிவின் நோக்கமாகும்.',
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
        'அரபு இலக்கணம் (நஹ்வு, ஸர்ப்) மற்றும் அரபு இலக்கியம் (பலாகத்)',
        'இஸ்லாமிய சட்டக்கலை (பிக்ஹ்) மற்றும் உஸூலுல் பிக்ஹ்',
        'ஹதீஸ் கலை மற்றும் ஆதாரப்பூர்வ ஹதீஸ் கிரந்தங்களின் ஆய்வு',
        'அல்-குர்ஆன் தப்ஸீர், அகீதா, ஸீரா மற்றும் சமூக வழிகாட்டல்'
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
    languageLabel: 'Arabic / Tamil Summary',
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
    languageLabel: 'Arabic / English / Tamil',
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
      ta: 'இப்னு ஆஜ்ரூம் அஸ்-ஸன்ஹாஜி',
      ar: 'الإمام محمد بن آجروم الصنهاجي'
    },
    category: 'Arabic Language',
    description: {
      en: 'Primer studied in the first tier of the Kitab (Shareeah) programme to master Arabic grammatical inflections (I’rab) and sentence structure.',
      ta: 'கிதாப் பிரிவு மாணவர்கள் அரபு இலக்கணத்தின் அடிப்படை விதிகளை எளிதில் புரிந்துகொள்ள உதவும் முதன்மைப் பாடநூல்.',
      ar: 'المتن التأسيسي لطلاب قسم الكتاب في فهم قواعد الإعراب وأقسام الكلام في اللغة العربية الفصحى.'
    },
    languageLabel: 'Arabic',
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
    languageLabel: 'Arabic',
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
    authorName: 'Administration Office',
    authorRole: 'Sirajiyya Arabic College',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-25'
  },
  {
    id: 'mas-2',
    type: 'question',
    title: 'What documents are required when attending the oral admission interview?',
    body: 'Assalamu Alaikum. After submitting the online admission form for the Hifl section, what original documents should the parent/guardian bring on the day of the interview?',
    authorName: 'Prospective Guardian',
    authorRole: 'Parent / Community Member',
    answer: 'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh. Please bring the applicant’s original Birth Certificate, original NIC or Postal ID (as uploaded), latest school educational report, and any certificate from a previous Madrasa if applicable.',
    answeredBy: 'Admissions Committee — Sirajiyya Arabic College',
    status: 'approved',
    reportedCount: 0,
    createdAt: '2026-10-27'
  },
  {
    id: 'mas-3',
    type: 'event',
    title: 'Monthly Hifl Qur’an Revision & Tarbiyah Majlis',
    body: 'Monthly gathering at the college prayer hall in Siraj Nagar, Thampalakamam, focusing on cumulative Qur’an revision (Manzil) and spiritual counsel for students.',
    authorName: 'Academic Department',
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
    authorName: 'Administration Office',
    authorRole: 'Sirajiyya Arabic College',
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
    authorName: 'College Board of Trustees',
    authorRole: 'Sirajiyya Arabic College',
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
      ta: 'மாணவர்கள், பழைய மாணவர்கள் மற்றும் பெற்றோர்கள் இஸ்லாமிய நூல்களைப் பார்வையிடவும் மஸூரா தளத்தில் இணையவும் முடியும்.',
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
      fees: 'Fee & Santha',
      library: 'Digital Library',
      masoora: 'Masoora',
      newsEvents: 'News & Events',
      contact: 'Contact',
      staffPortal: 'Admin Portal'
    },
    hero: {
      badge: 'Admissions Open — Hifl (Hifz) & Kitab (Shareeah)',
      title: 'Dedicated to Sacred Qur’anic Memorisation & Authentic Shareeah Scholarship',
      description:
        'Located at Siraj Nagar, Thampalakamam, Trincomalee, Sirajiyya Arabic College nurtures students in two dedicated residential programmes: Hifl (Hifz) and Kitab (Shareeah).',
      applyBtn: 'Apply for Admission',
      payFeeBtn: 'Fee Payment & Santha',
      exploreBtn: 'Explore Programmes'
    },
    admission: {
      title: 'Student Admission Application',
      subtitle: 'Complete the official admission form below. Only candidates selected at the oral interview will be enrolled.',
      checkStatusTitle: 'Check Existing Application Status',
      checkStatusPlaceholder: 'Enter Application Reference (e.g. SAC-ADM-2026-1001)'
    },
    feePortal: {
      title: 'Student Fee Payment & Old Student Contribution (சந்தா)',
      subtitle: 'Look up student fee records using NIC, Postal ID, or Student ID, or make an Old Student Contribution (சந்தா).',
      studentTab: 'Student Monthly Fee Payment',
      santhaTab: 'Old Student Contribution (சந்தா)',
      lookupLabel: 'Enter Student ID, NIC, or Postal ID',
      lookupPlaceholder: 'Enter Student ID (e.g. SAC-HIFL-...) or NIC / Postal ID',
      lookupBtn: 'Verify Student Record'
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
      fees: 'கட்டணம் & சந்தா',
      library: 'டிஜிட்டல் நூலகம்',
      masoora: 'மஸூரா (Masoora)',
      newsEvents: 'செய்திகள் & நிகழ்வுகள்',
      contact: 'தொடர்பு',
      staffPortal: 'நிர்வாக தளம்'
    },
    hero: {
      badge: 'மாணவர் சேர்க்கை நடைபெறுகிறது — ஹிப்ழ் (Hifl) & கிதாப் (Shareeah)',
      title: 'புனித அல்-குர்ஆன் மனனமும் ஆதாரப்பூர்வ இஸ்லாமிய ஷரீஆ கல்வியும்',
      description:
        'திருகோணமலை தம்பலகாமம் சிராஜ் நகரில் அமைந்துள்ள ஸிராஜிய்யா அரபுக் கல்லூரி, ஹிப்ழ் (Hifl) மற்றும் கிதாப் (Shareeah) ஆகிய இரு பிரதான பிரிவுகளில் சிறந்த மார்க்க அறிஞர்களை உருவாக்குகிறது.',
      applyBtn: 'மாணவர் சேர்க்கை விண்ணப்பம்',
      payFeeBtn: 'கட்டணம் & பழைய மாணவர் சந்தா',
      exploreBtn: 'கல்விப் பிரிவுகள்'
    },
    admission: {
      title: 'புதிய மாணவர் சேர்க்கை விண்ணப்பப் படிவம்',
      subtitle: 'நேர்முகப்பரீட்சையில் தெரிவு செய்யப்படும் மாணவர்கள் மாத்திரமே சேர்த்துக்கொள்ளப்படுவர்.',
      checkStatusTitle: 'விண்ணப்ப நிலையை அறிய',
      checkStatusPlaceholder: 'விண்ணப்ப குறிப்பு இலக்கத்தை உள்ளிடுக (SAC-ADM-...)'
    },
    feePortal: {
      title: 'மாணவர் மாதாந்த கட்டணம் & பழைய மாணவர் சந்தா',
      subtitle: 'மாணவர் அடையாள எண் (Student ID), NIC அல்லது தபால் அடையாள அட்டை மூலம் கட்டணம் செலுத்தலாம் அல்லது பழைய மாணவர் சந்தா வழங்கலாம்.',
      studentTab: 'மாணவர் மாதாந்த கட்டணம்',
      santhaTab: 'பழைய மாணவர் சந்தா (Old Student Contribution)',
      lookupLabel: 'மாணவர் எண் (Student ID), NIC அல்லது தபால் அடையாள அட்டை இலக்கம்',
      lookupPlaceholder: 'Student ID / NIC / Postal ID உள்ளிடுக',
      lookupBtn: 'மாணவர் விபரத்தை சரிபார்க்க'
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
      fees: 'الرسوم ومساهمة الخريجين',
      library: 'المكتبة الرقمية',
      masoora: 'بوابة مسورة',
      newsEvents: 'الأخبار والفعاليات',
      contact: 'اتصل بنا',
      staffPortal: 'لوحة الإدارة'
    },
    hero: {
      badge: 'باب القبول مفتوح — قسم الحفظ (Hifl) وقسم الكتاب (Shareeah)',
      title: 'صرح علمي لتحفيظ القرآن الكريم ودراسة العلوم الشرعية والعربية',
      description:
        'تقع الكلية العربية السراجية في سراج نغار، تامبالاكامام، ترينكومالي، سريلانكا، وتضم قسمين علميين رئيسيين: قسم تحفيظ القرآن الكريم (الحفظ) وقسم العلوم الشرعية (الكتاب).',
      applyBtn: 'التقديم للقبول الآن',
      payFeeBtn: 'سداد الرسوم ومساهمة الخريجين',
      exploreBtn: 'تصفح الأقسام العلمية'
    },
    admission: {
      title: 'استمارة طلب القبول والتسجيل',
      subtitle: 'يتم قبول الطلاب الذين يجتازون المقابلة الشخصية بنجاح. يرجى تعبئة البيانات بدقة.',
      checkStatusTitle: 'الاستعلام عن حالة الطلب',
      checkStatusPlaceholder: 'أدخل الرقم المرجعي للطلب (SAC-ADM-...)'
    },
    feePortal: {
      title: 'سداد الرسوم الدراسية ومساهمة الطلاب القدامى (سندا)',
      subtitle: 'ابحث برقم الطالب أو رقم الهوية الوطنية أو الهوية البريدية، أو قدم مساهمة الخريجين.',
      studentTab: 'سداد رسوم الطلاب الشهرية',
      santhaTab: 'مساهمة الطلاب القدامى (சந்தா)',
      lookupLabel: 'رقم الطالب أو الهوية الوطنية (NIC) أو البريدية',
      lookupPlaceholder: 'أدخل رقم الطالب أو رقم الهوية',
      lookupBtn: 'التحقق من سجل الطالب'
    }
  }
};
