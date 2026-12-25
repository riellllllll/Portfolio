(function () {
    'use strict';

    const header = document.getElementById('siteHeader');
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
    const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
    const yearEl = document.getElementById('currentYear');

    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // ========== Mobile Menu ==========
    function setMenuOpen(open) {
        if (!menuToggle || !mobileMenu) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        mobileMenu.hidden = !open;
    }

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!isExpanded);
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('click', (e) => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            if (isExpanded && header && !header.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 860) {
                setMenuOpen(false);
            }
        });
    }

    // ========== Active Nav Highlighting ==========
    function updateActiveLink() {
        const scrollPos = window.scrollY + 120;
        const sections = document.querySelectorAll('main section[id]');

        let currentId = '';
        sections.forEach((section) => {
            if (scrollPos >= section.offsetTop) {
                currentId = section.id;
            }
        });

        navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('active', isActive);
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
})();
