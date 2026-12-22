document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
    const translations = window.SITE_TRANSLATIONS || {};
    const pageLang = document.documentElement.lang;
    const activeDict = translations[pageLang] || translations.en || {};

    const getByPath = (obj, path) => {
        if (!obj || !path) return undefined;
        return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
    };

    // Redirect legacy ?lang=ar / ?lang=de links to static localized pages
    const params = new URLSearchParams(window.location.search);
    const legacyLang = params.get('lang');
    if (pageLang === 'en' && (legacyLang === 'ar' || legacyLang === 'de')) {
        window.location.replace(`${legacyLang}/${window.location.hash}`);
        return;
    }

    // Preserve active section hash when switching between static localized pages
    document.querySelectorAll('.lang-switcher a[href]').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const currentHash = window.location.hash;
            if (currentHash && link.getAttribute('aria-current') !== 'page') {
                const baseHref = link.getAttribute('href').split('#')[0];
                link.setAttribute('href', `${baseHref}${currentHash}`);
            }
        });
    });

    // Keep copyright year current without relying on hardcoded replacement
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // Mobile navigation toggle
    const navToggle = document.getElementById('nav-toggle');
    const primaryNav = document.getElementById('primary-nav');

    if (navToggle && primaryNav) {
        const closeNav = () => {
            navToggle.setAttribute('aria-expanded', 'false');
            primaryNav.classList.remove('is-open');
        };

        navToggle.addEventListener('click', () => {
            const expanded = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', String(!expanded));
            primaryNav.classList.toggle('is-open', !expanded);
        });

        primaryNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeNav);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
                closeNav();
                navToggle.focus();
            }
        });
    }

    // Copy email to clipboard with localized, accessible feedback
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-email-label');
    const copyStatus = document.getElementById('copy-status');

    if (copyBtn && copyLabel) {
        let copyResetTimer;
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-email') || '';
            const copiedLabel = getByPath(activeDict, 'contact.copied') || 'Copied';
            const copyDefaultLabel = getByPath(activeDict, 'contact.copy') || 'Copy';
            const successTpl = getByPath(activeDict, 'contact.copySuccess') || 'Copied {email} to clipboard.';
            const errorTpl = getByPath(activeDict, 'contact.copyError') || 'Unable to copy automatically. Email: {email}';

            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const temp = document.createElement('textarea');
                    temp.value = email;
                    temp.setAttribute('readonly', '');
                    temp.style.position = 'absolute';
                    temp.style.left = '-9999px';
                    document.body.appendChild(temp);
                    temp.select();
                    document.execCommand('copy');
                    document.body.removeChild(temp);
                }

                copyBtn.classList.add('is-copied');
                copyLabel.textContent = copiedLabel;
                if (copyStatus) {
                    copyStatus.textContent = successTpl.replace('{email}', email);
                }

                clearTimeout(copyResetTimer);
                copyResetTimer = setTimeout(() => {
                    copyBtn.classList.remove('is-copied');
                    copyLabel.textContent = copyDefaultLabel;
                    if (copyStatus) {
                        copyStatus.textContent = '';
                    }
                }, 2000);
            } catch {
                if (copyStatus) {
                    copyStatus.textContent = errorTpl.replace('{email}', email);
                }
            }
        });
    }

    // Progressive section reveal on scroll
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length > 0 && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
        );
        reveals.forEach((el) => revealObserver.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // Highlight active section in primary navigation
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

    if (sections.length > 0 && navLinks.length > 0 && 'IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const activeId = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            if (link.getAttribute('href') === activeId) {
                                link.setAttribute('aria-current', 'true');
                            } else {
                                link.removeAttribute('aria-current');
                            }
                        });
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
        );
        sections.forEach((sec) => sectionObserver.observe(sec));
    }
});
