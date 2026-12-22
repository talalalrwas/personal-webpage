import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SITE_ORIGIN = 'https://mtmr.sy';
const TODAY = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);

const LOCALE_META = {
    en: {
        path: '/',
        dir: 'ltr',
        ogLocale: 'en_US',
        ogAltLocales: ['ar_SY', 'de_DE'],
        ogTitle: 'Mhd. Talal Alrwas — Full-Stack Developer & Software Engineering Student',
        ogDesc: 'Full-stack web development (NestJS, React, Tailwind CSS) and Linux systems administration. Seeking internship or entry-level opportunities in software engineering or systems.',
        ogImageAlt: 'Mhd. Talal Alrwas — Full-Stack Web Development and Linux Systems Administration',
        twitterDesc: 'Full-stack web development (NestJS, React, Tailwind CSS) and Linux systems administration. Based in Damascus, Syria.',
        personName: 'Mhd. Talal Alrwas',
        personAltName: 'Talal Alrwas',
        jobTitle: 'Software Engineering Student',
        personDesc: 'Software engineering student at Syrian Private University in Damascus, Syria focused on full-stack web development (NestJS, React, Tailwind CSS) and Linux systems administration.',
        city: 'Damascus',
        alumni: ['Syrian Private University (SPU)', 'Geel AlGhad Institute'],
        knowsAbout: [
            'Full-Stack Development',
            'Software Systems Engineering',
            'NestJS',
            'React',
            'Tailwind CSS',
            'Linux',
            'Systems Administration',
            'Android App Development',
            'Qt 5',
            'C++'
        ]
    },
    ar: {
        path: '/ar/',
        dir: 'rtl',
        ogLocale: 'ar_SY',
        ogAltLocales: ['en_US', 'de_DE'],
        ogTitle: 'محمد طلال الرواس — مطوّر ويب متكامل وطالب هندسة برمجيات',
        ogDesc: 'تطوير الويب المتكامل (NestJS وReact وTailwind CSS) وإدارة أنظمة Linux. متاح لفرص التدريب العملي أو العمل للمبتدئين في هندسة البرمجيات أو الأنظمة.',
        ogImageAlt: 'محمد طلال الرواس — تطوير الويب المتكامل وإدارة أنظمة Linux',
        twitterDesc: 'تطوير الويب المتكامل (NestJS وReact وTailwind CSS) وإدارة أنظمة Linux. مقيم في دمشق، سوريا.',
        personName: 'محمد طلال الرواس',
        personAltName: 'Mhd. Talal Alrwas',
        jobTitle: 'طالب هندسة برمجيات',
        personDesc: 'طالب هندسة برمجيات في الجامعة السورية الخاصة بدمشق، سوريا، يركز على تطوير الويب المتكامل (NestJS وReact وTailwind CSS) وإدارة أنظمة Linux.',
        city: 'دمشق',
        alumni: ['الجامعة السورية الخاصة (SPU)', 'معهد جيل الغد'],
        knowsAbout: [
            'تطوير الويب المتكامل',
            'هندسة أنظمة البرمجيات',
            'NestJS',
            'React',
            'Tailwind CSS',
            'Linux',
            'إدارة الأنظمة',
            'تطوير تطبيقات Android',
            'Qt 5',
            'C++'
        ]
    },
    de: {
        path: '/de/',
        dir: 'ltr',
        ogLocale: 'de_DE',
        ogAltLocales: ['en_US', 'ar_SY'],
        ogTitle: 'Mhd. Talal Alrwas — Full-Stack-Entwickler & Student der Softwaretechnik',
        ogDesc: 'Full-Stack-Webentwicklung (NestJS, React, Tailwind CSS) und Linux-Systemadministration. Offen für Praktika oder Einstiegspositionen in Softwaretechnik oder Systemen.',
        ogImageAlt: 'Mhd. Talal Alrwas — Full-Stack-Webentwicklung und Linux-Systemadministration',
        twitterDesc: 'Full-Stack-Webentwicklung (NestJS, React, Tailwind CSS) und Linux-Systemadministration. Aus Damaskus, Syrien.',
        personName: 'Mhd. Talal Alrwas',
        personAltName: 'Talal Alrwas',
        jobTitle: 'Student der Softwaretechnik',
        personDesc: 'Student der Softwaretechnik an der Syrian Private University in Damaskus, Syrien, mit Fokus auf Full-Stack-Webentwicklung (NestJS, React, Tailwind CSS) und Linux-Systemadministration.',
        city: 'Damaskus',
        alumni: ['Syrian Private University (SPU)', 'Geel AlGhad Institute'],
        knowsAbout: [
            'Full-Stack-Entwicklung',
            'Softwaresystemtechnik',
            'NestJS',
            'React',
            'Tailwind CSS',
            'Linux',
            'Systemadministration',
            'Android-App-Entwicklung',
            'Qt 5',
            'C++'
        ]
    }
};

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
}

function getByPath(obj, dotPath) {
    return dotPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function buildJsonLd(lang, dict) {
    const meta = LOCALE_META[lang];
    const pageUrl = `${SITE_ORIGIN}${meta.path}`;
    const data = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${SITE_ORIGIN}/#website`,
                url: `${SITE_ORIGIN}/`,
                name: 'Mhd. Talal Alrwas',
                alternateName: 'mtmr.sy',
                inLanguage: ['en', 'ar', 'de']
            },
            {
                '@type': 'ProfilePage',
                '@id': `${pageUrl}#profilepage`,
                url: pageUrl,
                name: dict.meta.title,
                inLanguage: lang,
                isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
                mainEntity: { '@id': `${SITE_ORIGIN}/#person` }
            },
            {
                '@type': 'Person',
                '@id': `${SITE_ORIGIN}/#person`,
                name: meta.personName,
                alternateName: meta.personAltName,
                url: pageUrl,
                image: `${SITE_ORIGIN}/assets/og-image.png`,
                email: 'mailto:talalalrwas@keemail.me',
                jobTitle: meta.jobTitle,
                description: meta.personDesc,
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: meta.city,
                    addressCountry: 'SY'
                },
                alumniOf: [
                    { '@type': 'CollegeOrUniversity', name: meta.alumni[0] },
                    { '@type': 'EducationalOrganization', name: meta.alumni[1] }
                ],
                knowsAbout: meta.knowsAbout,
                sameAs: [
                    'https://www.linkedin.com/in/talal-alrwas',
                    'https://github.com/talalalrwas/',
                    'https://x.com/AlrwasTalal'
                ]
            }
        ]
    };
    return JSON.stringify(data, null, 2)
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n');
}

function replaceMetaContent(html, selectorAttr, selectorVal, newContent) {
    const re = new RegExp(`(<meta\\s+${selectorAttr}="${selectorVal}"\\s+content=")[^"]*(")`);
    if (!re.test(html)) {
        throw new Error(`Meta tag not found: ${selectorAttr}="${selectorVal}"`);
    }
    return html.replace(re, `$1${escapeAttr(newContent)}$2`);
}

function applyElementTranslations(html, dict) {
    // 1. Update aria-label on any element with data-i18n-aria="..."
    html = html.replace(/<([a-z0-9-]+)([^>]*?)\sdata-i18n-aria="([^"]+)"([^>]*)>/gi, (match, tag, before, key, after) => {
        const val = getByPath(dict, key);
        if (typeof val !== 'string') return match;
        const attrs = `${before} data-i18n-aria="${key}"${after}`;
        if (/\saria-label="[^"]*"/i.test(attrs)) {
            return `<${tag}${attrs.replace(/\saria-label="[^"]*"/i, ` aria-label="${escapeAttr(val)}"`)}>`;
        }
        return `<${tag}${attrs} aria-label="${escapeAttr(val)}">`;
    });

    // 2. Replace inner text of elements with data-i18n="..." (leaf elements only)
    html = html.replace(/(<[a-z0-9-]+[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/[a-z0-9-]+>)/gi, (match, open, key, _text, close) => {
        const val = getByPath(dict, key);
        if (typeof val !== 'string') {
            throw new Error(`Missing translation for data-i18n="${key}"`);
        }
        return `${open}${escapeHtml(val)}${close}`;
    });

    // 3. Replace inner HTML of elements with data-i18n-html="..." (leaf container elements)
    html = html.replace(/(<p[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)([\s\S]*?)(<\/p>)/gi, (match, open, key, _inner, close) => {
        const val = getByPath(dict, key);
        if (typeof val !== 'string') {
            throw new Error(`Missing translation for data-i18n-html="${key}"`);
        }
        return `${open}${val}${close}`;
    });

    return html;
}

function buildLocalizedPage(templateHtml, lang, dict) {
    const meta = LOCALE_META[lang];
    const pageUrl = `${SITE_ORIGIN}${meta.path}`;
    let html = templateHtml;

    // Update <html lang dir>
    html = html.replace(/<html\s+lang="[^"]*">/i, `<html lang="${lang}" dir="${meta.dir}">`);

    // Update <title> & canonical
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(dict.meta.title)}</title>`);
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*">/i, `<link rel="canonical" href="${pageUrl}">`);

    // Update description, OG, Twitter metadata
    html = replaceMetaContent(html, 'name', 'description', dict.meta.description);
    html = replaceMetaContent(html, 'property', 'og:locale', meta.ogLocale);
    html = html.replace(
        /<meta property="og:locale:alternate" content="[^"]*">\n\s*<meta property="og:locale:alternate" content="[^"]*">/,
        `<meta property="og:locale:alternate" content="${meta.ogAltLocales[0]}">\n    <meta property="og:locale:alternate" content="${meta.ogAltLocales[1]}">`
    );
    html = replaceMetaContent(html, 'property', 'og:url', pageUrl);
    html = replaceMetaContent(html, 'property', 'og:title', meta.ogTitle);
    html = replaceMetaContent(html, 'property', 'og:description', meta.ogDesc);
    html = replaceMetaContent(html, 'property', 'og:image:alt', meta.ogImageAlt);
    html = replaceMetaContent(html, 'name', 'twitter:title', meta.ogTitle);
    html = replaceMetaContent(html, 'name', 'twitter:description', meta.twitterDesc);
    html = replaceMetaContent(html, 'name', 'twitter:image:alt', meta.ogImageAlt);

    // Update JSON-LD
    html = html.replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json">\n${buildJsonLd(lang, dict)}\n    </script>`
    );

    // Adjust local relative asset paths for subdirectory (/ar/, /de/)
    html = html.replace(/href="favicon\.svg"/g, 'href="../favicon.svg"');
    html = html.replace(/href="assets\//g, 'href="../assets/');
    html = html.replace(/href="css\//g, 'href="../css/');
    html = html.replace(/src="i18n\.js"/g, 'src="../i18n.js"');
    html = html.replace(/src="app\.js"/g, 'src="../app.js"');

    // Replace language switcher links with relative targets & aria-current="page"
    const switcherLinks = [
        { code: 'en', href: '../', label: 'English', text: 'EN' },
        { code: 'ar', href: lang === 'ar' ? './' : '../ar/', label: 'العربية', text: 'AR' },
        { code: 'de', href: lang === 'de' ? './' : '../de/', label: 'Deutsch', text: 'DE' }
    ]
        .map((item) => {
            const currentAttr = item.code === lang ? ' aria-current="page"' : '';
            return `                    <a href="${item.href}" class="lang-btn" id="lang-${item.code}" data-lang="${item.code}" hreflang="${item.code}"${currentAttr} aria-label="${item.label}" title="${item.label}">${item.text}</a>`;
        })
        .join('\n');

    html = html.replace(
        /(<nav class="lang-switcher"[^>]*>)[\s\S]*?(<\/nav>)/i,
        `$1\n${switcherLinks}\n                $2`
    );

    // Apply all static HTML translations
    html = applyElementTranslations(html, dict);

    return html;
}

function buildSitemap() {
    const alternates = [
        { hreflang: 'en', href: `${SITE_ORIGIN}/` },
        { hreflang: 'ar', href: `${SITE_ORIGIN}/ar/` },
        { hreflang: 'de', href: `${SITE_ORIGIN}/de/` },
        { hreflang: 'x-default', href: `${SITE_ORIGIN}/` }
    ];

    const altXml = alternates
        .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`)
        .join('\n');

    const localizedUrls = ['/', '/ar/', '/de/']
        .map(
            (p) => `  <url>
    <loc>${SITE_ORIGIN}${p}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p === '/' ? '1.0' : '0.9'}</priority>
${altXml}
  </url>`
        )
        .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${localizedUrls}
  <url>
    <loc>${SITE_ORIGIN}/assets/Mhd-Talal-Alrwas-CV.pdf</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>
`;
}

// Load translations from i18n.js (single source of truth)
const i18nSource = fs.readFileSync(path.join(ROOT, 'i18n.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(i18nSource, sandbox);
const translations = sandbox.window.SITE_TRANSLATIONS;

if (!translations || !translations.ar || !translations.de) {
    throw new Error('Could not load en/ar/de translations from i18n.js');
}

const templateHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

for (const lang of ['ar', 'de']) {
    const outDir = path.join(ROOT, lang);
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, 'index.html');
    fs.writeFileSync(outPath, buildLocalizedPage(templateHtml, lang, translations[lang]), 'utf8');
    console.log(`Generated ${lang}/index.html`);
}

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemap(), 'utf8');
console.log('Updated sitemap.xml');
