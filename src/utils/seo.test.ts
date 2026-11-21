import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_ORIGIN,
  SITE_LOGO_URL,
  tabToPath,
  pathToTab,
  getPageSeoMeta,
  buildStructuredDataGraph,
  injectRouteSeoIntoHtml
} from './seo';

test('tabToPath and pathToTab map all official public pages cleanly', () => {
  const pairs: Array<[string, string]> = [
    ['home', '/'],
    ['about', '/about'],
    ['programmes', '/programmes'],
    ['admissions', '/admissions'],
    ['fees', '/fees'],
    ['donate', '/donate'],
    ['library', '/library'],
    ['masoora', '/masoora'],
    ['newsEvents', '/news'],
    ['contact', '/contact'],
    ['staff', '/staff']
  ];

  for (const [tab, expectedPath] of pairs) {
    assert.equal(tabToPath(tab), expectedPath);
    assert.equal(pathToTab(expectedPath), tab);
    assert.equal(pathToTab(`${expectedPath}/`), tab);
  }

  assert.equal(pathToTab('/unknown-page'), 'home');
  assert.equal(pathToTab('/admissions?ref=123'), 'admissions');
});

test('getPageSeoMeta provides official branded titles, canonical URLs, and noindex for staff', () => {
  const home = getPageSeoMeta('home', 'en');
  assert.match(home.title, /Sirajiyya Arabic College/i);
  assert.match(home.title, /Official Website/i);
  assert.equal(home.canonicalUrl, `${SITE_ORIGIN}/`);
  assert.match(home.robots, /index, follow/);
  assert.ok(home.description.length >= 115 && home.description.length <= 165);

  const admissions = getPageSeoMeta('admissions', 'en');
  assert.equal(admissions.canonicalUrl, `${SITE_ORIGIN}/admissions`);
  assert.match(admissions.title, /Admissions/i);

  const staff = getPageSeoMeta('staff', 'en');
  assert.equal(staff.robots, 'noindex, nofollow');
});

test('buildStructuredDataGraph includes WebSite, Organization with square 512px logo, BreadcrumbList, and FAQPage', () => {
  const graph = buildStructuredDataGraph('home');
  assert.equal(graph['@context'], 'https://schema.org');
  assert.ok(Array.isArray(graph['@graph']));

  const website = graph['@graph'].find((n: any) => n['@type'] === 'WebSite') as any;
  assert.ok(website);
  assert.equal(website.name, 'Sirajiyya Arabic College');
  assert.ok(website.alternateName.includes('Sirajiyya Arabic Collage'));
  assert.ok(website.alternateName.includes('Sirajiyya Arabic College Official Website'));

  const org = graph['@graph'].find(
    (n: any) => Array.isArray(n['@type']) && n['@type'].includes('CollegeOrUniversity')
  ) as any;
  assert.ok(org);
  assert.equal(org.logo.url, SITE_LOGO_URL);
  assert.equal(org.logo.width, 512);
  assert.equal(org.logo.height, 512);
  assert.equal(org.identifier.value, 'MRCA/13/1/AC/135');

  const faq = graph['@graph'].find((n: any) => n['@type'] === 'FAQPage') as any;
  assert.ok(faq);
  assert.ok(faq.mainEntity.length >= 3);
});

test('injectRouteSeoIntoHtml rewrites title, canonical, description, robots, and JSON-LD per route', () => {
  const template = `<!doctype html><html><head>
    <title>Old</title>
    <meta name="description" content="Old desc" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://sirajiyya-ac.lk/" />
    <meta property="og:url" content="https://sirajiyya-ac.lk/" />
    <meta property="og:title" content="Old" />
    <meta property="og:description" content="Old desc" />
    <meta name="twitter:title" content="Old" />
    <meta name="twitter:description" content="Old desc" />
    <script id="sirajiyya-jsonld" type="application/ld+json">{}</script>
  </head><body></body></html>`;

  const rendered = injectRouteSeoIntoHtml(template, '/admissions');
  assert.match(rendered, /<title>Online Admissions \| Sirajiyya Arabic College Thampalakamam<\/title>/);
  assert.match(rendered, /<link rel="canonical" href="https:\/\/sirajiyya-ac\.lk\/admissions" \/>/);
  assert.match(rendered, /"url":"https:\/\/sirajiyya-ac\.lk\/admissions"/);

  const staffHtml = injectRouteSeoIntoHtml(template, '/staff');
  assert.match(staffHtml, /<meta name="robots" content="noindex, nofollow" \/>/);
});
