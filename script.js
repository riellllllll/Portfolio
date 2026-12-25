(function () {
    'use strict';

    const EMAIL = 'eddgabrielebadilla@gmail.com';
    const header = document.getElementById('siteHeader');
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
    const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
    const yearEl = document.getElementById('currentYear');
    const pageLoader = document.getElementById('pageLoader');
    const clockEl = document.getElementById('phtClock');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const scrollProgress = document.getElementById('scrollProgress');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        clockEl.textContent = new Intl.DateTimeFormat('en-PH', {
            timeZone: 'Asia/Manila',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        }).format(new Date());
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
            setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
        });
        mobileLinks.forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
        document.addEventListener('click', (e) => {
            if (menuToggle.getAttribute('aria-expanded') === 'true' && header && !header.contains(e.target)) {
                setMenuOpen(false);
            }
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 780) setMenuOpen(false);
        });
    }

    // ========== Scroll Progress + Active Nav ==========
    function onScroll() {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress) {
            const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
            scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        }

        const scrollPos = window.scrollY + 140;
        let currentId = '';
        document.querySelectorAll('main section[id]').forEach((section) => {
            if (scrollPos >= section.offsetTop) currentId = section.id;
        });
        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ========== Cursor Spotlight & Magnetic Buttons ==========
    if (window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.spotlight-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            });
        });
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

    // ========== Copy Email ==========
    async function copyEmail(feedbackBtn) {
        try {
            await navigator.clipboard.writeText(EMAIL);
            if (feedbackBtn) {
                const orig = feedbackBtn.textContent;
                feedbackBtn.textContent = 'Copied!';
                setTimeout(() => { feedbackBtn.textContent = orig; }, 1600);
            }
        } catch {
            if (feedbackBtn) feedbackBtn.textContent = 'Copy manually';
        }
    }
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => copyEmail(copyEmailBtn));
    }

    // ========== Inspect Mode ==========
    const inspectToggle = document.getElementById('inspectToggle');
    const inspectToggleMobile = document.getElementById('inspectToggleMobile');
    function toggleInspect() {
        const active = document.body.classList.toggle('inspect-mode');
        if (inspectToggle) inspectToggle.setAttribute('aria-pressed', String(active));
        setMenuOpen(false);
    }
    if (inspectToggle) inspectToggle.addEventListener('click', toggleInspect);
    if (inspectToggleMobile) inspectToggleMobile.addEventListener('click', toggleInspect);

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
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    // ========== Command Palette (Ctrl+K) ==========
    const cmdPalette = document.getElementById('cmdPalette');
    const cmdInput = document.getElementById('cmdInput');
    const cmdList = document.getElementById('cmdList');
    const cmdTrigger = document.getElementById('cmdTrigger');
    const cmdTriggerMobile = document.getElementById('cmdTriggerMobile');

    const commands = [
        { label: 'Go to Services', hint: 'Section', run: () => { location.hash = '#services'; } },
        { label: 'Go to Projects', hint: 'Section', run: () => { location.hash = '#projects'; } },
        { label: 'Go to About & Skills', hint: 'Section', run: () => { location.hash = '#about'; } },
        { label: 'Go to Contact', hint: 'Section', run: () => { location.hash = '#contact'; } },
        { label: 'Open The Perfect Slice', hint: 'Live Demo', run: () => window.open('https://riellllllll.github.io/Piee/', '_blank', 'noopener') },
        { label: 'Open Scientific Calculator', hint: 'Live Demo', run: () => window.open('https://riellllllll.github.io/Calculator/', '_blank', 'noopener') },
        { label: 'Copy Email Address', hint: EMAIL, run: () => copyEmail(copyEmailBtn) },
        { label: 'Download CV', hint: 'cv.jpg', run: () => { const a = document.createElement('a'); a.href = 'cv.jpg'; a.download = ''; a.click(); } },
        { label: 'Toggle Inspect Mode', hint: 'Grid Overlay', run: toggleInspect },
        { label: 'Open Ask Gabriel Assistant', hint: 'Helper', run: () => setAssistantOpen(true) }
    ];

    function renderCommands(query) {
        if (!cmdList) return;
        const q = (query || '').trim().toLowerCase();
        const filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
        cmdList.innerHTML = '';
        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'cmd-empty';
            empty.textContent = 'No matching commands.';
            cmdList.appendChild(empty);
            return;
        }
        filtered.forEach((cmd) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cmd-item';
            const label = document.createElement('span');
            label.textContent = cmd.label;
            const hint = document.createElement('small');
            hint.textContent = cmd.hint;
            btn.append(label, hint);
            btn.addEventListener('click', () => {
                closeCmd();
                cmd.run();
            });
            cmdList.appendChild(btn);
        });
    }

    function openCmd() {
        if (!cmdPalette) return;
        setMenuOpen(false);
        cmdPalette.hidden = false;
        cmdInput.value = '';
        renderCommands('');
        cmdInput.focus();
    }

    function closeCmd() {
        if (!cmdPalette || cmdPalette.hidden) return;
        cmdPalette.hidden = true;
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', openCmd);
    if (cmdTriggerMobile) cmdTriggerMobile.addEventListener('click', openCmd);
    if (cmdInput) cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));
    if (cmdPalette) cmdPalette.addEventListener('click', (e) => { if (e.target === cmdPalette) closeCmd(); });

    // ========== Global Keyboard Shortcuts ==========
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (cmdPalette && cmdPalette.hidden) openCmd();
            else closeCmd();
        } else if (e.key === 'Escape') {
            setMenuOpen(false);
            closeModal();
            closeCmd();
            setAssistantOpen(false);
        }
    });

    // ========== Ask Gabriel Assistant ==========
    const assistantToggle = document.getElementById('assistantToggle');
    const assistantDrawer = document.getElementById('assistantDrawer');
    const assistantClose = document.getElementById('assistantClose');
    const assistantForm = document.getElementById('assistantForm');
    const assistantInput = document.getElementById('assistantInput');
    const assistantMessages = document.getElementById('assistantMessages');

    function setAssistantOpen(open) {
        if (!assistantDrawer || !assistantToggle) return;
        assistantDrawer.hidden = !open;
        assistantToggle.setAttribute('aria-expanded', String(open));
        if (open && assistantInput) assistantInput.focus();
    }

    // shortcut: local rule-based replies for static GitHub Pages; swap with fetch() to an API proxy when ready.
    function getAssistantReply(text) {
        const q = text.toLowerCase();
        if (/skill|stack|tech|tool|html|css|js|javascript|php|python|java/.test(q)) {
            return 'Edd Gabriel works primarily with HTML5, CSS3, and JavaScript for front-end development, plus PHP, MySQL, Python, Java, C++, Git/GitHub, Canva, Photoshop, and Linux.';
        }
        if (/project|work|demo|portfolio|slice|calculator/.test(q)) {
            return 'Check out The Perfect Slice (responsive menu site) and Scientific Calculator (interactive web app) in the Projects section—click Quick View or Live Demo on either card.';
        }
        if (/avail|hire|job|freelance|time|timezone|pht/.test(q)) {
            return 'Yes! He is available for freelance front-end projects and remote work in PHT (UTC+8).';
        }
        if (/contact|email|mail|reach|message/.test(q)) {
            return `You can use the contact form right on this page, click Copy Email, or email ${EMAIL} directly.`;
        }
        if (/cv|resume/.test(q)) {
            return 'You can download his CV in the About section or via Ctrl+K → Download CV.';
        }
        return `I can help with Edd Gabriel's skills, projects, availability, CV, or contact details. For anything custom, email ${EMAIL}.`;
    }

    function addMessage(text, who) {
        if (!assistantMessages) return;
        const div = document.createElement('div');
        div.className = `msg ${who === 'user' ? 'msg-user' : 'msg-bot'}`;
        div.textContent = text;
        assistantMessages.appendChild(div);
        assistantMessages.scrollTop = assistantMessages.scrollHeight;
    }

    function handleAssistantQuery(query) {
        const clean = query.trim();
        if (!clean) return;
        addMessage(clean, 'user');
        setTimeout(() => addMessage(getAssistantReply(clean), 'bot'), 260);
    }

    if (assistantToggle) {
        assistantToggle.addEventListener('click', () => setAssistantOpen(assistantDrawer.hidden));
    }
    if (assistantClose) assistantClose.addEventListener('click', () => setAssistantOpen(false));
    if (assistantForm) {
        assistantForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleAssistantQuery(assistantInput.value);
            assistantInput.value = '';
        });
    }
    document.querySelectorAll('.assistant-chips .chip').forEach((chip) => {
        chip.addEventListener('click', () => handleAssistantQuery(chip.dataset.q || chip.textContent));
    });

    // ========== Contact Form ==========
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const formSubmitBtn = document.getElementById('formSubmitBtn');

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = new FormData(contactForm);
            const name = String(data.get('name') || '').trim();
            const email = String(data.get('email') || '').trim();
            const message = String(data.get('message') || '').trim();

            if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                formStatus.className = 'form-status err';
                formStatus.textContent = 'Please fill in your name, a valid email, and a message.';
                return;
            }

            // shortcut: no backend endpoint configured yet; paste a Formspree/Web3Forms URL into data-endpoint to send inline.
            const endpoint = contactForm.dataset.endpoint;
            if (!endpoint) {
                const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
                const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
                window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
                formStatus.className = 'form-status ok';
                formStatus.textContent = 'Opening your email app with this message prefilled.';
                return;
            }

            formSubmitBtn.disabled = true;
            formStatus.className = 'form-status';
            formStatus.textContent = 'Sending...';
            try {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    body: data,
                    headers: { Accept: 'application/json' }
                });
                if (!res.ok) throw new Error('Request failed');
                contactForm.reset();
                formStatus.className = 'form-status ok';
                formStatus.textContent = 'Message sent! Thanks for reaching out.';
            } catch {
                formStatus.className = 'form-status err';
                formStatus.textContent = `Could not send. Email ${EMAIL} directly.`;
            } finally {
                formSubmitBtn.disabled = false;
            }
        });
    }

    // ========== GSAP Hero & One-Time Section Entrances ==========
    if (window.gsap && !reducedMotion) {
        window.gsap.from('.hero-bento .bento-tile', {
            y: 22,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
        });

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                window.gsap.from(entry.target.querySelectorAll('.bento-tile, .project-card'), {
                    y: 18,
                    opacity: 0,
                    duration: 0.5,
                    stagger: 0.07,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity'
                });
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        document.querySelectorAll('main section[id]').forEach((sec) => revealObserver.observe(sec));
    }
})();
