document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
    const SUPPORTED_LANGS = ['en', 'ar', 'de'];
    const STORAGE_KEY = 'mtmr_lang';
    const translations = window.SITE_TRANSLATIONS || {};

    const getByPath = (obj, path) => {
        if (!obj || !path) return undefined;
        return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
    };

    const getInitialLang = () => {
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get('lang');
        if (SUPPORTED_LANGS.includes(urlLang)) return urlLang;
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (SUPPORTED_LANGS.includes(stored)) return stored;
        } catch {
            // Ignore storage errors (e.g. private browsing restrictions)
        }
        return SUPPORTED_LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
    };

    let currentLang = getInitialLang();
    let copyResetTimer;

    const langButtons = document.querySelectorAll('.lang-btn[data-lang]');
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-email-label');
    const copyStatus = document.getElementById('copy-status');
    const metaDesc = document.querySelector('meta[name="description"]');

    const applyLanguage = (lang, { persist = false, updateUrl = false } = {}) => {
        const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
        const dict = translations[nextLang];
        if (!dict) return;

        currentLang = nextLang;
        document.documentElement.lang = nextLang;
        document.documentElement.dir = dict.dir || (nextLang === 'ar' ? 'rtl' : 'ltr');

        if (dict.meta) {
            if (dict.meta.title) document.title = dict.meta.title;
            if (metaDesc && dict.meta.description) {
                metaDesc.setAttribute('content', dict.meta.description);
            }
        }

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const val = getByPath(dict, el.getAttribute('data-i18n'));
            if (typeof val === 'string') {
                el.textContent = val;
            }
        });

        document.querySelectorAll('[data-i18n-html]').forEach((el) => {
            const val = getByPath(dict, el.getAttribute('data-i18n-html'));
            if (typeof val === 'string') {
                el.innerHTML = val;
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            const val = getByPath(dict, el.getAttribute('data-i18n-aria'));
            if (typeof val === 'string') {
                el.setAttribute('aria-label', val);
            }
        });

        // Reset copy button label to match the active language
        if (copyBtn && copyLabel) {
            clearTimeout(copyResetTimer);
            copyBtn.classList.remove('is-copied');
            copyLabel.textContent = getByPath(dict, 'contact.copy') || 'Copy';
            if (copyStatus) copyStatus.textContent = '';
        }

        langButtons.forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === nextLang));
        });

        if (persist) {
            try {
                window.localStorage.setItem(STORAGE_KEY, nextLang);
            } catch {
                // Ignore storage errors
            }
        }

        if (updateUrl && window.history && window.history.replaceState) {
            const url = new URL(window.location.href);
            if (nextLang === 'en') {
                url.searchParams.delete('lang');
            } else {
                url.searchParams.set('lang', nextLang);
            }
            window.history.replaceState({}, '', url.toString());
        }
    };

    langButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const chosen = btn.getAttribute('data-lang');
            if (chosen && chosen !== currentLang) {
                applyLanguage(chosen, { persist: true, updateUrl: true });
            }
        });
    });

    // Apply initial language immediately on load
    applyLanguage(currentLang);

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
    if (copyBtn && copyLabel) {
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-email') || '';
            const dict = translations[currentLang] || translations.en || {};
            const copiedLabel = getByPath(dict, 'contact.copied') || 'Copied';
            const copyDefaultLabel = getByPath(dict, 'contact.copy') || 'Copy';
            const successTpl = getByPath(dict, 'contact.copySuccess') || 'Copied {email} to clipboard.';
            const errorTpl = getByPath(dict, 'contact.copyError') || 'Unable to copy automatically. Email: {email}';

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
