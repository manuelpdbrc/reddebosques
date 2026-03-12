/* ==========================================================
   RED DE BOSQUES — App JavaScript
   ========================================================== */

(function () {
    'use strict';

    /* ---- Language System ---- */
    const LANG_KEY = 'rdb-lang';

    function setLanguage(lang) {
        document.documentElement.setAttribute('lang', lang);
        localStorage.setItem(LANG_KEY, lang);
        const btn = document.getElementById('langToggle');
        if (btn) {
            btn.querySelector('.lang-toggle-label').textContent = lang === 'es' ? 'EN' : 'ES';
        }
        // Update donate button label with current amount
        updateDonateLabel();
    }

    function initLanguage() {
        const saved = localStorage.getItem(LANG_KEY) || 'es';
        setLanguage(saved);
        const btn = document.getElementById('langToggle');
        if (btn) {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('lang');
                setLanguage(current === 'es' ? 'en' : 'es');
            });
        }
    }

    /* ---- Header Scroll ---- */
    function initHeader() {
        const header = document.getElementById('header');
        let lastScroll = 0;

        function onScroll() {
            const scrollY = window.scrollY;
            if (scrollY > 60) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            lastScroll = scrollY;
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ---- Mobile Menu ---- */
    function initMobileMenu() {
        const toggle = document.getElementById('mobileToggle');
        const navLinks = document.getElementById('navLinks');
        if (!toggle || !navLinks) return;

        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            navLinks.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });

        // Close on link click
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                toggle.classList.remove('active');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    /* ---- Smooth Scroll + Active Spy ---- */
    function initNavigation() {
        // Smooth scroll for all anchor links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href === '#') return;
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerH = document.getElementById('header').offsetHeight;
                    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 20;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            });
        });

        // Active link spy
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        function updateActiveLink() {
            const scrollY = window.scrollY + 200;
            sections.forEach(section => {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                const id = section.getAttribute('id');
                if (scrollY >= top && scrollY < top + height) {
                    navLinks.forEach(l => l.classList.remove('active'));
                    const active = document.querySelector(`.nav-link[href="#${id}"]`);
                    if (active) active.classList.add('active');
                }
            });
        }
        window.addEventListener('scroll', updateActiveLink, { passive: true });
    }

    /* ---- Hero Forest Cycle ---- */
    function initHeroCycle() {
        const slides = document.querySelectorAll('.hero-slide');
        const dots = document.querySelectorAll('.stage-dot');
        if (slides.length === 0) return;

        let current = 0;
        const total = slides.length;
        const interval = 5000; // 5 seconds per stage

        function goToSlide(index) {
            slides[current].classList.remove('active');
            dots[current].classList.remove('active');
            current = index % total;
            slides[current].classList.add('active');
            dots[current].classList.add('active');
        }

        // Auto-cycle
        let timer = setInterval(() => goToSlide(current + 1), interval);

        // Click dots to navigate
        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                clearInterval(timer);
                goToSlide(i);
                timer = setInterval(() => goToSlide(current + 1), interval);
            });
            dot.style.cursor = 'pointer';
        });
    }

    /* ---- Scroll Reveal ---- */
    function initReveal() {
        const elements = document.querySelectorAll('.reveal');
        if (elements.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -60px 0px'
        });

        elements.forEach(el => observer.observe(el));
    }

    /* ---- Animated Counters ---- */
    function initCounters() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        if (counters.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(el => observer.observe(el));
    }

    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        const duration = 2000;
        const start = performance.now();

        function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const value = Math.round(easeOutQuart(progress) * target);
            el.textContent = value.toLocaleString('es-AR');
            if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
    }

    /* ---- Donation Amount Selector ---- */
    let selectedAmount = 50;

    function updateDonateLabel() {
        document.querySelectorAll('.donate-amount-label').forEach(el => {
            el.textContent = '$' + selectedAmount;
        });
    }

    function initDonations() {
        const btns = document.querySelectorAll('.amount-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedAmount = parseInt(btn.dataset.amount, 10);
                updateDonateLabel();
            });
        });

        const form = document.getElementById('donationForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const lang = document.documentElement.getAttribute('lang');
                const msg = lang === 'es'
                    ? `¡Gracias por tu donación de $${selectedAmount} USD! (Demo)`
                    : `Thank you for your $${selectedAmount} USD donation! (Demo)`;
                showToast(msg);
                form.reset();
            });
        }
    }

    /* ---- Contact Form ---- */
    function initContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const lang = document.documentElement.getAttribute('lang');
            const msg = lang === 'es'
                ? '¡Mensaje enviado correctamente! Te contactaremos pronto.'
                : 'Message sent successfully! We\'ll get in touch soon.';
            showToast(msg);
            form.reset();
        });
    }

    /* ---- Toast ---- */
    function showToast(message) {
        const toast = document.getElementById('toast');
        const msg = document.getElementById('toastMsg');
        if (!toast || !msg) return;

        msg.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    }

    /* ---- Parallax subtle on hero ---- */
    function initParallax() {
        const hero = document.querySelector('.hero-content');
        if (!hero) return;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            if (scrollY < window.innerHeight) {
                hero.style.transform = `translateY(${scrollY * 0.15}px)`;
                hero.style.opacity = 1 - (scrollY / (window.innerHeight * 0.8));
            }
        }, { passive: true });
    }

    /* ---- Floating particles on hero ---- */
    function initParticles() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const canvas = document.createElement('canvas');
        canvas.classList.add('hero-particles');
        canvas.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none;';
        hero.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        let w, h, particles = [];

        function resize() {
            w = canvas.width = hero.offsetWidth;
            h = canvas.height = hero.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * w;
                this.y = h + Math.random() * 40;
                this.size = Math.random() * 3 + 1;
                this.speedY = -(Math.random() * 0.5 + 0.15);
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.4 + 0.1;
                const colors = ['74,175,90', '232,168,62', '109,190,122'];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }
            update() {
                this.y += this.speedY;
                this.x += this.speedX + Math.sin(this.y * 0.01) * 0.2;
                this.opacity -= 0.001;
                if (this.y < -10 || this.opacity <= 0) this.reset();
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.color},${this.opacity})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < 30; i++) {
            const p = new Particle();
            p.y = Math.random() * h; // Start scattered
            particles.push(p);
        }

        function animate() {
            ctx.clearRect(0, 0, w, h);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(animate);
        }
        animate();
    }

    /* ---- Load Dynamic Content from Admin Panel ---- */
    function loadDynamicContent() {
        const STORAGE_KEY = 'rdb-content';
        let data;
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return;
            data = JSON.parse(saved);
        } catch (e) { return; }

        const en = data.en || {};

        // Helper: set text for both ES and EN spans inside an element
        function setText(el, esText, enText) {
            if (!el) return;
            const esSpan = el.querySelector('.lang-es');
            const enSpan = el.querySelector('.lang-en');
            if (esSpan && esText) esSpan.textContent = esText;
            if (enSpan && enText) enSpan.textContent = enText;
        }

        // Helper: set innerHTML for both spans (supports <br> and <strong>)
        function setHtml(el, esHtml, enHtml) {
            if (!el) return;
            const esSpan = el.querySelector('.lang-es');
            const enSpan = el.querySelector('.lang-en');
            if (esSpan && esHtml) esSpan.innerHTML = esHtml;
            if (enSpan && enHtml) enSpan.innerHTML = enHtml;
        }

        // ---- Hero ----
        if (data.hero) {
            const heroTitle = document.querySelector('.hero-title');
            if (heroTitle && data.hero.title_line1) {
                const esSpan = heroTitle.querySelector('.lang-es');
                const enSpan = heroTitle.querySelector('.lang-en');
                if (esSpan) esSpan.innerHTML = data.hero.title_line1 + '<br><em>' + (data.hero.title_em || '') + '</em>';
                if (enSpan && en.hero) enSpan.innerHTML = (en.hero.title_line1 || '') + '<br><em>' + (en.hero.title_em || '') + '</em>';
            }
            setText(document.querySelector('.hero-subtitle'), data.hero.subtitle, en.hero?.subtitle);

            const ctaBtn = document.querySelector('.hero-cta');
            if (ctaBtn && data.hero.cta) {
                setText(ctaBtn, data.hero.cta, en.hero?.cta);
            }
        }

        // ---- Manifesto ----
        if (data.manifesto) {
            const mTitle = document.querySelector('.manifesto-title');
            if (mTitle && data.manifesto.title) {
                setHtml(mTitle, data.manifesto.title.replace(/\n/g, '<br>'), en.manifesto?.title?.replace(/\n/g, '<br>'));
            }

            setText(document.querySelector('.manifesto-quote'), data.manifesto.quote, en.manifesto?.quote);

            const bodyP = document.querySelector('.manifesto-text > p.reveal:not(.manifesto-cta)');
            if (bodyP) setText(bodyP, data.manifesto.body, en.manifesto?.body);

            const ctaP = document.querySelector('.manifesto-cta');
            if (ctaP && data.manifesto.cta) {
                const esCta = data.manifesto.cta.split('\n');
                const enCta = (en.manifesto?.cta || '').split('\n');
                setHtml(ctaP,
                    '<strong>' + (esCta[0] || '') + '</strong>' + (esCta[1] ? '<br>' + esCta[1] : ''),
                    '<strong>' + (enCta[0] || '') + '</strong>' + (enCta[1] ? '<br>' + enCta[1] : '')
                );
            }
        }

        // ---- Programs ----
        if (data.programs && data.programs.length) {
            const cards = document.querySelectorAll('.program-card');
            data.programs.forEach((prog, i) => {
                if (!cards[i]) return;
                const titleEl = cards[i].querySelector('.program-title');
                const descEl = cards[i].querySelector('.program-desc');
                if (titleEl) setText(titleEl, prog.title, en.programs?.[i]?.title);
                if (descEl) setText(descEl, prog.desc, en.programs?.[i]?.desc);
            });
        }

        // ---- Donations ----
        if (data.donations) {
            const donTitle = document.querySelector('#donaciones .section-title');
            if (donTitle && data.donations.title) {
                setHtml(donTitle, data.donations.title.replace(/\n/g, '<br>'), en.donations?.title?.replace(/\n/g, '<br>'));
            }

            const donSub = document.querySelector('#donaciones .section-subtitle');
            if (donSub && data.donations.subtitle) {
                setText(donSub, data.donations.subtitle, en.donations?.subtitle);
            }

            if (data.donations.amounts && data.donations.amounts.length) {
                const btns = document.querySelectorAll('.amount-btn');
                data.donations.amounts.forEach((don, i) => {
                    if (!btns[i]) return;
                    btns[i].dataset.amount = don.amount;
                    const valEl = btns[i].querySelector('.amount-value');
                    const descEl = btns[i].querySelector('.amount-desc');
                    if (valEl) valEl.textContent = '$' + don.amount;
                    if (descEl) setText(descEl, don.desc, en.donations?.amounts?.[i]?.desc);
                });

                // Update selected amount to first active or default
                const activeBtn = document.querySelector('.amount-btn.active');
                if (activeBtn) {
                    selectedAmount = parseInt(activeBtn.dataset.amount, 10);
                    updateDonateLabel();
                }
            }
        }
    }

    /* ---- Init All ---- */
    document.addEventListener('DOMContentLoaded', () => {
        initLanguage();
        loadDynamicContent();
        initHeader();
        initMobileMenu();
        initNavigation();
        initHeroCycle();
        initReveal();
        initCounters();
        initDonations();
        initContactForm();
        initParallax();
        initParticles();
    });

})();
