(function () {
    'use strict';

    const header = document.getElementById('siteHeader');
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
    const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
    const yearEl = document.getElementById('currentYear');
    const pageLoader = document.getElementById('pageLoader');
    const clockEl = document.getElementById('phtClock');
    const copyEmailBtn = document.getElementById('copyEmailBtn');

    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // ========== Top Page Loader ==========
    if (pageLoader) {
        window.addEventListener('load', () => {
            setTimeout(() => pageLoader.classList.add('done'), 420);
        });
    }

    // ========== Live PHT (UTC+8) Clock ==========
    function updateClock() {
        if (!clockEl) return;
        const formatted = new Intl.DateTimeFormat('en-PH', {
            timeZone: 'Asia/Manila',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        }).format(new Date());
        clockEl.textContent = formatted;
    }
    updateClock();
    setInterval(updateClock, 1000);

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
                closeModal();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 780) {
                setMenuOpen(false);
            }
        });
    }

    // ========== Active Nav Highlighting ==========
    function updateActiveLink() {
        const scrollPos = window.scrollY + 140;
        const sections = document.querySelectorAll('main section[id]');
        let currentId = '';

        sections.forEach((section) => {
            if (scrollPos >= section.offsetTop) {
                currentId = section.id;
            }
        });

        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();

    // ========== Cursor Spotlight on Bento Cards ==========
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (finePointer) {
        document.querySelectorAll('.spotlight-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            });
        });

        // Subtle magnetic pull on primary/CTA buttons
        document.querySelectorAll('.magnetic').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
                const dy = (e.clientY - rect.top - rect.height / 2) * 0.14;
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ========== Copy Email Button ==========
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || '';
            try {
                await navigator.clipboard.writeText(email);
                const original = copyEmailBtn.textContent;
                copyEmailBtn.textContent = 'Copied!';
                setTimeout(() => {
                    copyEmailBtn.textContent = original;
                }, 1600);
            } catch {
                copyEmailBtn.textContent = 'Copy manually';
            }
        });
    }

    // ========== Project Quick-View Modal ==========
    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalTags = document.getElementById('modalTags');
    const modalLive = document.getElementById('modalLive');
    const modalRepo = document.getElementById('modalRepo');

    function openModal(card) {
        if (!modal) return;
        modalImage.src = card.dataset.image || '';
        modalImage.alt = card.dataset.title || '';
        modalTitle.textContent = card.dataset.title || '';
        modalDesc.textContent = card.dataset.description || '';
        modalLive.href = card.dataset.live || '#';
        modalRepo.href = card.dataset.repo || '#';

        modalTags.innerHTML = '';
        (card.dataset.tags || '').split(',').filter(Boolean).forEach((tag) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tag.trim();
            modalTags.appendChild(span);
        });

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
    }

    function closeModal() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.btn-quickview').forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.project-card');
            if (card) openModal(card);
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // ========== GSAP Staggered Hero Entrance (progressive enhancement) ==========
    if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.from('.hero-bento .bento-tile', {
            y: 22,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
        });
    }
})();
