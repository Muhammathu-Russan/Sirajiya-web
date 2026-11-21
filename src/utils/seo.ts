import type { LanguageCode } from '../logic/collegeRules';

export const SITE_ORIGIN = 'https://sirajiyya-ac.lk';
export const SITE_NAME = 'Sirajiyya Arabic College';
export const SITE_LOGO_URL = `${SITE_ORIGIN}/logo-512.png`;
export const SITE_OG_IMAGE_URL = `${SITE_ORIGIN}/og-banner.png`;

export interface PageSeoMeta {
  tabId: string;
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  robots: string;
  breadcrumbName: string;
}

const TAB_TO_PATH: Record<string, string> = {
  home: '/',
  about: '/about',
  programmes: '/programmes',
  admissions: '/admissions',
  fees: '/fees',
  donate: '/donate',
  library: '/library',
  masoora: '/masoora',
  newsEvents: '/news',
  contact: '/contact',
  staff: '/staff'
};

const PATH_TO_TAB: Record<string, string> = {
  '/': 'home',
  '/home': 'home',
  '/about': 'about',
  '/programmes': 'programmes',
  '/programs': 'programmes',
  '/admissions': 'admissions',
  '/apply': 'admissions',
  '/fees': 'fees',
  '/student-fees': 'fees',
  '/donate': 'donate',
  '/donations': 'donate',
  '/library': 'library',
  '/digital-library': 'library',
  '/masoora': 'masoora',
  '/news': 'newsEvents',
  '/news-events': 'newsEvents',
  '/events': 'newsEvents',
  '/contact': 'contact',
  '/staff': 'staff',
  '/admin': 'staff'
};

export function tabToPath(tabId: string): string {
  return TAB_TO_PATH[tabId] || '/';
}

export function pathToTab(pathname: string): string {
  const cleaned = (pathname || '/')
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+$/, '')
    .toLowerCase();
  const normalized = cleaned === '' ? '/' : cleaned;
  return PATH_TO_TAB[normalized] || 'home';
}

const ROUTE_META_EN: Record<
  string,
  { title: string; description: string; breadcrumbName: string; robots?: string }
> = {
  home: {
    title: 'Sirajiyya Arabic College — Official Website | Thampalakamam',
    description:
      'Official website of Sirajiyya Arabic College (MRCA/13/1/AC/135), Thampalakamam, Trincomalee. Hifl & Kitab admissions, student fees, and digital library.',
    breadcrumbName: 'Home'
  },
  about: {
    title: 'About Sirajiyya Arabic College | Est. 2002 — Thampalakamam',
    description:
      'Discover the heritage, vision, leadership, and MRCA/13/1/AC/135 government registration of Sirajiyya Arabic College in Thampalakamam, Trincomalee.',
    breadcrumbName: 'About Us'
  },
  programmes: {
    title: 'Hifl (Hifz) & Kitab Programmes | Sirajiyya Arabic College',
    description:
      'Explore residential Hifl (Qur’an memorisation) and 7-year Kitab (Al-Alim Shareeah) programmes at Sirajiyya Arabic College, Thampalakamam, Trincomalee.',
    breadcrumbName: 'Programmes'
  },
  admissions: {
    title: 'Online Admissions | Sirajiyya Arabic College Thampalakamam',
    description:
      'Apply online for Hifl (Hifz) and Kitab (Shareeah) studies at Sirajiyya Arabic College (MRCA/13/1/AC/135) and track your application status online.',
    breadcrumbName: 'Admissions'
  },
  fees: {
    title: 'Student Fee Portal | Sirajiyya Arabic College Official Site',
    description:
      'Official student fee payment portal for Sirajiyya Arabic College, Thampalakamam. Verify balances, view bank details, and print verified fee receipts.',
    breadcrumbName: 'Student Fees'
  },
  donate: {
    title: 'Donate & Sadaqah Jariyah | Sirajiyya Arabic College',
    description:
      'Support Qur’an memorisation and Islamic scholarship at Sirajiyya Arabic College, Thampalakamam, Trincomalee with verified bank transfers and receipts.',
    breadcrumbName: 'Donate'
  },
  library: {
    title: 'Digital Library & Grade 1–7 Syllabus | Sirajiyya Arabic College',
    description:
      'Read and download Grade 1 to Grade 7 Arabic College syllabus books, Tafsir, Hadith, Fiqh, and Nahw texts in the Sirajiyya Arabic College Digital Library.',
    breadcrumbName: 'Digital Library'
  },
  masoora: {
    title: 'Masoora Community & Q&A | Sirajiyya Arabic College',
    description:
      'Join the official Sirajiyya Arabic College Masoora community in Thampalakamam for scholarly Q&A, alumni updates, and institutional announcements.',
    breadcrumbName: 'Masoora'
  },
  newsEvents: {
    title: 'News & College Events | Sirajiyya Arabic College',
    description:
      'Latest college notices, intake schedules, exam announcements, and events from the official website of Sirajiyya Arabic College, Thampalakamam.',
    breadcrumbName: 'News & Events'
  },
  contact: {
    title: 'Contact Sirajiyya Arabic College | Thampalakamam, Trincomalee',
    description:
      'Contact Sirajiyya Arabic College at No. 494, Siraj Nagar, Thampalakamam, Trincomalee. Phone/WhatsApp: +94 75 888 8127 | Email: info@sirajiyya-ac.lk.',
    breadcrumbName: 'Contact Us'
  },
  staff: {
    title: 'Staff Administration Portal | Sirajiyya Arabic College',
    description:
      'Restricted administration portal for authorized staff of Sirajiyya Arabic College (MRCA/13/1/AC/135), Thampalakamam, Trincomalee.',
    breadcrumbName: 'Staff Portal',
    robots: 'noindex, nofollow'
  }
};

const ROUTE_META_TA_PREFIX: Partial<Record<string, string>> = {
  home: 'ஸிராஜிய்யா அரபுக் கல்லூரி | Sirajiyya Arabic College Official Website',
  admissions: 'மாணவர் சேர்க்கை | Sirajiyya Arabic College Admissions',
  programmes: 'ஹிப்ழ் & கிதாப் கற்கைநெறிகள் | Sirajiyya Arabic College',
  library: 'டிஜிட்டல் நூலகம் (Grade 1–7) | Sirajiyya Arabic College'
};

const ROUTE_META_AR_PREFIX: Partial<Record<string, string>> = {
  home: 'الكلية العربية السراجية | Sirajiyya Arabic College Official Website',
  admissions: 'القبول والتسجيل | Sirajiyya Arabic College Admissions',
  programmes: 'برامج الحفظ والشريعة | Sirajiyya Arabic College',
  library: 'المكتبة الرقمية | Sirajiyya Arabic College'
};

export function getPageSeoMeta(
  tabId: string,
  lang: LanguageCode = 'en'
): PageSeoMeta {
  const safeTab = ROUTE_META_EN[tabId] ? tabId : 'home';
  const entry = ROUTE_META_EN[safeTab];
  const path = tabToPath(safeTab);
  const canonicalUrl = `${SITE_ORIGIN}${path}`;

  let title = entry.title;
  if (lang === 'ta' && ROUTE_META_TA_PREFIX[safeTab]) {
    title = ROUTE_META_TA_PREFIX[safeTab]!;
  } else if (lang === 'ar' && ROUTE_META_AR_PREFIX[safeTab]) {
    title = ROUTE_META_AR_PREFIX[safeTab]!;
  }

  return {
    tabId: safeTab,
    path,
    canonicalUrl,
    title,
    description: entry.description,
    robots:
      entry.robots ||
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    breadcrumbName: entry.breadcrumbName
  };
}

export function buildStructuredDataGraph(tabId: string = 'home') {
  const meta = getPageSeoMeta(tabId, 'en');

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    url: `${SITE_ORIGIN}/`,
    name: SITE_NAME,
    alternateName: [
      'Sirajiyya Arabic College Official Website',
      'Sirajiyya Arabic Collage',
      'Sirajiyya Arabic College Thampalakamam',
      'ஸிராஜிய்யா அரபுக் கல்லூரி',
      'الكلية العربية السراجية',
      'SAC Thampalakamam'
    ],
    description:
      'Official website of Sirajiyya Arabic College (MRCA/13/1/AC/135), Siraj Nagar, Thampalakamam, Trincomalee, Sri Lanka.',
    inLanguage: ['en', 'ta', 'ar'],
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`
    }
  };

  const organizationNode = {
    '@type': ['CollegeOrUniversity', 'EducationalOrganization'],
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    legalName: 'Sirajiyya Arabic College',
    alternateName: [
      'Sirajiyya Arabic Collage',
      'Sirajiyya Arabic College Official',
      'Sirajiyya Arabic College Thampalakamam',
      'ஸிராஜிய்யா அரபுக் கல்லூரி',
      'الكلية العربية السراجية',
      'Sirajiyya Madrasa Thampalakamam'
    ],
    url: `${SITE_ORIGIN}/`,
    foundingDate: '2002',
    identifier: {
      '@type': 'PropertyValue',
      name: 'Department of Muslim Religious and Cultural Affairs Registration Number',
      value: 'MRCA/13/1/AC/135'
    },
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_ORIGIN}/#logo`,
      url: SITE_LOGO_URL,
      contentUrl: SITE_LOGO_URL,
      width: 512,
      height: 512,
      caption: 'Sirajiyya Arabic College Official Emblem'
    },
    image: {
      '@type': 'ImageObject',
      url: SITE_OG_IMAGE_URL,
      width: 1200,
      height: 630
    },
    description:
      'Official registered Islamic Arabic College (MRCA/13/1/AC/135) founded in 2002 in Siraj Nagar, Thampalakamam, Trincomalee, Sri Lanka offering residential Hifl (Hifz) and 7-year Kitab (Shareeah / Al-Alim) programmes.',
    telephone: '+94758888127',
    email: 'info@sirajiyya-ac.lk',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 494, Siraj Nagar, Thampalakamam',
      addressLocality: 'Thampalakamam',
      addressRegion: 'Trincomalee District, Eastern Province',
      postalCode: '31314',
      addressCountry: 'LK'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 8.5396,
      longitude: 81.1066
    },
    areaServed: {
      '@type': 'Country',
      name: 'Sri Lanka'
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+94758888127',
        email: 'info@sirajiyya-ac.lk',
        contactType: 'admissions',
        availableLanguage: ['English', 'Tamil', 'Arabic'],
        areaServed: 'LK'
      }
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Sirajiyya Arabic College Academic Programmes',
      itemListElement: [
        {
          '@type': 'Course',
          name: 'Hifl (Hifz — Qur’an Memorisation Programme)',
          description:
            'Residential full-time Holy Qur’an memorisation (Hifl / Hifz) with Tajweed mastery at Sirajiyya Arabic College, Thampalakamam.',
          provider: {
            '@id': `${SITE_ORIGIN}/#organization`
          }
        },
        {
          '@type': 'Course',
          name: 'Kitab (7-Year Al-Alim & Shareeah Programme)',
          description:
            'Seven-year classical Islamic jurisprudence (Fiqh), Tafsir, Hadith, Arabic grammar (Nahw & Sarf), and Shareeah scholarship.',
          provider: {
            '@id': `${SITE_ORIGIN}/#organization`
          }
        }
      ]
    }
  };

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Sirajiyya Arabic College',
      item: `${SITE_ORIGIN}/`
    }
  ];
  if (meta.path !== '/') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.breadcrumbName,
      item: meta.canonicalUrl
    });
  }

  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${meta.canonicalUrl}#webpage`,
    url: meta.canonicalUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: {
      '@id': `${SITE_ORIGIN}/#website`
    },
    about: {
      '@id': `${SITE_ORIGIN}/#organization`
    },
    primaryImageOfPage: {
      '@id': `${SITE_ORIGIN}/#logo`
    },
    inLanguage: 'en-LK'
  };

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': `${meta.canonicalUrl}#breadcrumb`,
    itemListElement: breadcrumbItems
  };

  const graph: Array<Record<string, unknown>> = [
    websiteNode,
    organizationNode,
    webPageNode,
    breadcrumbNode
  ];

  if (meta.tabId === 'home') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${SITE_ORIGIN}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the official website of Sirajiyya Arabic College?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The official website of Sirajiyya Arabic College (MRCA/13/1/AC/135), located at No. 494, Siraj Nagar, Thampalakamam, Trincomalee, Sri Lanka, is https://sirajiyya-ac.lk.'
          }
        },
        {
          '@type': 'Question',
          name: 'What programmes are offered at Sirajiyya Arabic College Thampalakamam?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Sirajiyya Arabic College offers two residential programmes: the Hifl (Hifz) Qur’an Memorisation Programme and the 7-year Kitab (Shareeah / Al-Alim) Islamic scholarship programme.'
          }
        },
        {
          '@type': 'Question',
          name: 'How can students apply for admission to Sirajiyya Arabic College?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Prospective students can apply directly online at https://sirajiyya-ac.lk/admissions or contact the college office via phone and WhatsApp on +94 75 888 8127 or email info@sirajiyya-ac.lk.'
          }
        }
      ]
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyDocumentSeo(tabId: string, lang: LanguageCode = 'en') {
  if (typeof document === 'undefined') return;
  const meta = getPageSeoMeta(tabId, lang);

  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', meta.canonicalUrl);
  upsertMetaTag('property', 'og:site_name', SITE_NAME);
  upsertMetaTag('property', 'og:image', SITE_OG_IMAGE_URL);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', SITE_OG_IMAGE_URL);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', meta.canonicalUrl);

  const ldScriptId = 'sirajiyya-jsonld';
  let ldScript = document.getElementById(ldScriptId) as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = ldScriptId;
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(buildStructuredDataGraph(meta.tabId));
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectRouteSeoIntoHtml(html: string, pathname: string): string {
  const tabId = pathToTab(pathname);
  const meta = getPageSeoMeta(tabId, 'en');
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeRobots = escapeHtmlAttr(meta.robots);
  const safeCanonical = escapeHtmlAttr(meta.canonicalUrl);
  const jsonLd = JSON.stringify(buildStructuredDataGraph(meta.tabId));

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<script id="sirajiyya-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="sirajiyya-jsonld" type="application/ld+json">${jsonLd}</script>`
  );
  return out;
}
