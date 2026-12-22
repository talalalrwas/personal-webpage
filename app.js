document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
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

    // Copy email to clipboard with accessible feedback
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-email-label');
    const copyStatus = document.getElementById('copy-status');

    if (copyBtn && copyLabel) {
        let resetTimer;
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-email') || '';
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
                copyLabel.textContent = 'Copied';
                if (copyStatus) {
                    copyStatus.textContent = `Copied ${email} to clipboard.`;
                }

                clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    copyBtn.classList.remove('is-copied');
                    copyLabel.textContent = 'Copy';
                    if (copyStatus) {
                        copyStatus.textContent = '';
                    }
                }, 2000);
            } catch {
                if (copyStatus) {
                    copyStatus.textContent = `Unable to copy automatically. Email: ${email}`;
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
