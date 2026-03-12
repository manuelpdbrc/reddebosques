/* ==========================================================
   RED DE BOSQUES — Admin Panel JavaScript
   ========================================================== */

(function () {
    'use strict';

    const ADMIN_PASS = '1234';
    const STORAGE_KEY = 'rdb-content';
    const AUTH_KEY = 'rdb-admin-auth';

    /* ---- Default content (matches index.html originals) ---- */
    const DEFAULTS = {
        hero: {
            title_line1: 'El bosque cae. El bosque',
            title_em: 'renace.',
            subtitle: 'Cada ciclo de destrucción es una oportunidad para la renovación. Sé parte del cambio.',
            cta: 'Descubrí nuestra misión'
        },
        manifesto: {
            title: 'El futuro de los bosques\nestá en tus manos',
            quote: '"Cada árbol que cae es una promesa rota al futuro. Cada bosque que arde es el testamento de nuestra indiferencia. Pero cada semilla que plantamos es un acto de fe — un compromiso con las generaciones que aún no han nacido."',
            body: 'En Red de Bosques creemos que la conservación no es responsabilidad de unos pocos — es el deber sagrado de toda la humanidad. Nos levantamos cada mañana con la convicción de que un mundo más verde es posible, pero solo si actuamos ahora, juntos, con determinación inquebrantable.',
            cta: 'No estamos aquí para observar. Estamos aquí para actuar.\n¿Y vos?'
        },
        programs: [
            {
                title: 'Reforestación Activa',
                desc: 'Programa comunitario de reforestación que involucra a comunidades locales en la plantación y cuidado de especies nativas. Desde 2016, hemos restaurado más de 8.000 hectáreas en zonas degradadas de Argentina, Colombia y Brasil.'
            },
            {
                title: 'Aulas Verdes',
                desc: 'Programa de educación ambiental dirigido a escuelas y comunidades rurales. A través de talleres prácticos, senderos interpretativos y materiales didácticos, formamos a la próxima generación de guardianes del medio ambiente.'
            },
            {
                title: 'Guardianes de la Fauna',
                desc: 'Red de monitoreo y protección de fauna silvestre en áreas forestales críticas. Utilizamos tecnología de cámaras trampa, drones y ciencia ciudadana para registrar, proteger y estudiar especies amenazadas en tiempo real.'
            }
        ],
        donations: {
            title: 'Tu donación protege\nlos bosques del mundo',
            subtitle: 'Cada aporte, sin importar su tamaño, se convierte en árboles plantados, comunidades capacitadas y ecosistemas protegidos.',
            amounts: [
                { amount: 10, desc: '5 árboles' },
                { amount: 50, desc: '25 árboles' },
                { amount: 100, desc: '50 árboles' },
                { amount: 500, desc: '250 árboles' }
            ]
        },
        // English translations (auto-generated on save)
        en: {}
    };

    /* ---- State ---- */
    let content = {};

    /* ---- Helpers ---- */
    function loadContent() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                content = JSON.parse(saved);
            } else {
                content = JSON.parse(JSON.stringify(DEFAULTS));
            }
        } catch (e) {
            content = JSON.parse(JSON.stringify(DEFAULTS));
        }
    }

    function saveContent() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    }

    function showToast(msg) {
        const toast = document.getElementById('toast');
        const msgEl = document.getElementById('toastMsg');
        msgEl.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    /* ---- Translation via MyMemory API ---- */
    async function translateText(text) {
        if (!text || text.trim() === '') return '';
        try {
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=es|en`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.responseStatus === 200 && data.responseData) {
                return data.responseData.translatedText;
            }
            return text; // fallback
        } catch (e) {
            console.warn('Translation failed for:', text, e);
            return text; // fallback
        }
    }

    async function translateAllContent() {
        const overlay = document.getElementById('loadingOverlay');
        overlay.style.display = 'flex';

        try {
            const en = {};

            // Hero
            en.hero = {
                title_line1: await translateText(content.hero.title_line1),
                title_em: await translateText(content.hero.title_em),
                subtitle: await translateText(content.hero.subtitle),
                cta: await translateText(content.hero.cta)
            };

            // Manifesto
            en.manifesto = {
                title: await translateText(content.manifesto.title),
                quote: await translateText(content.manifesto.quote),
                body: await translateText(content.manifesto.body),
                cta: await translateText(content.manifesto.cta)
            };

            // Programs
            en.programs = [];
            for (const prog of content.programs) {
                en.programs.push({
                    title: await translateText(prog.title),
                    desc: await translateText(prog.desc)
                });
            }

            // Donations
            en.donations = {
                title: await translateText(content.donations.title),
                subtitle: await translateText(content.donations.subtitle),
                amounts: []
            };
            for (const don of content.donations.amounts) {
                en.donations.amounts.push({
                    amount: don.amount,
                    desc: await translateText(don.desc)
                });
            }

            content.en = en;
            saveContent();

            overlay.style.display = 'none';
            showToast('✅ Contenido guardado y traducido correctamente');

            // Show saved indicator
            const indicator = document.getElementById('saveIndicator');
            indicator.classList.add('show');
            setTimeout(() => indicator.classList.remove('show'), 3000);

        } catch (e) {
            overlay.style.display = 'none';
            showToast('⚠️ Error en la traducción. Contenido guardado sin traducir.');
            console.error(e);
        }
    }

    /* ---- Auth ---- */
    function initAuth() {
        const loginScreen = document.getElementById('loginScreen');
        const adminPanel = document.getElementById('adminPanel');
        const loginForm = document.getElementById('loginForm');
        const loginError = document.getElementById('loginError');

        // Check if already authenticated
        if (sessionStorage.getItem(AUTH_KEY) === 'true') {
            loginScreen.style.display = 'none';
            adminPanel.style.display = 'grid';
            return;
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('password').value;
            if (pass === ADMIN_PASS) {
                sessionStorage.setItem(AUTH_KEY, 'true');
                loginScreen.style.display = 'none';
                adminPanel.style.display = 'grid';
                loginError.classList.remove('show');
            } else {
                loginError.classList.add('show');
                document.getElementById('password').value = '';
                document.getElementById('password').focus();
            }
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            sessionStorage.removeItem(AUTH_KEY);
            loginScreen.style.display = 'flex';
            adminPanel.style.display = 'none';
            document.getElementById('password').value = '';
        });
    }

    /* ---- Populate form from content ---- */
    function populateForm() {
        // Hero
        setVal('hero_title_line1', content.hero.title_line1);
        setVal('hero_title_em', content.hero.title_em);
        setVal('hero_subtitle', content.hero.subtitle);
        setVal('hero_cta', content.hero.cta);

        // Manifesto
        setVal('manifesto_title', content.manifesto.title);
        setVal('manifesto_quote', content.manifesto.quote);
        setVal('manifesto_body', content.manifesto.body);
        setVal('manifesto_cta', content.manifesto.cta);

        // Programs
        for (let i = 0; i < 3; i++) {
            setVal(`prog${i + 1}_title`, content.programs[i].title);
            setVal(`prog${i + 1}_desc`, content.programs[i].desc);
        }

        // Donations
        for (let i = 0; i < 4; i++) {
            setVal(`don${i + 1}_amount`, content.donations.amounts[i].amount);
            setVal(`don${i + 1}_desc`, content.donations.amounts[i].desc);
        }
        setVal('don_title', content.donations.title);
        setVal('don_subtitle', content.donations.subtitle);
    }

    function setVal(id, val) {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    }

    /* ---- Read form values into content ---- */
    function readForm() {
        content.hero.title_line1 = getVal('hero_title_line1');
        content.hero.title_em = getVal('hero_title_em');
        content.hero.subtitle = getVal('hero_subtitle');
        content.hero.cta = getVal('hero_cta');

        content.manifesto.title = getVal('manifesto_title');
        content.manifesto.quote = getVal('manifesto_quote');
        content.manifesto.body = getVal('manifesto_body');
        content.manifesto.cta = getVal('manifesto_cta');

        for (let i = 0; i < 3; i++) {
            content.programs[i].title = getVal(`prog${i + 1}_title`);
            content.programs[i].desc = getVal(`prog${i + 1}_desc`);
        }

        for (let i = 0; i < 4; i++) {
            content.donations.amounts[i].amount = parseInt(getVal(`don${i + 1}_amount`), 10) || 0;
            content.donations.amounts[i].desc = getVal(`don${i + 1}_desc`);
        }
        content.donations.title = getVal('don_title');
        content.donations.subtitle = getVal('don_subtitle');
    }

    function getVal(id) {
        const el = document.getElementById(id);
        return el ? el.value : '';
    }

    /* ---- Section Navigation ---- */
    function initNavigation() {
        const links = document.querySelectorAll('.sidebar-link');
        const editors = document.querySelectorAll('.editor-section');
        const title = document.getElementById('sectionTitle');

        const titles = {
            hero: '🏔️ Hero',
            manifesto: '📜 Manifiesto',
            programs: '📋 Programas',
            donations: '💰 Donaciones'
        };

        links.forEach(link => {
            link.addEventListener('click', () => {
                const section = link.dataset.section;

                links.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                editors.forEach(e => e.classList.remove('active'));
                const target = document.querySelector(`[data-editor="${section}"]`);
                if (target) target.classList.add('active');

                title.textContent = titles[section] || section;
            });
        });
    }

    /* ---- Save Handler ---- */
    function initSave() {
        document.getElementById('saveBtn').addEventListener('click', async () => {
            readForm();
            saveContent();
            await translateAllContent();
        });
    }

    /* ---- Init ---- */
    document.addEventListener('DOMContentLoaded', () => {
        loadContent();
        initAuth();
        populateForm();
        initNavigation();
        initSave();
    });

})();
