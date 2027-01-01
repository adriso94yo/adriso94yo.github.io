/**
 * ADRIAN SOTOLONGO RODRÍGUEZ · PERSONAL PORTFOLIO & ARCHITECTURAL CV
 * Dynamic Renderer, Spotlight Cursor Mechanics, Scroll Reveal & Bilingual Engine
 */

(function () {
  'use strict';

  // Architectural UI Dictionary
  const UI_TEXT = {
    es: {
      'nav.role': 'ARQUITECTO · COORDINACIÓN Y DESARROLLO BIM',
      'nav.experience': 'Experiencia',
      'nav.projects': 'Proyectos',
      'nav.education': 'Formación',
      'nav.skills': 'Competencias',
      'actions.downloadPdf': 'Descargar PDF',
      'actions.creatingPdf': 'Creando PDF…',
      'actions.pdfError': 'No se pudo crear. Reintentar',
      'actions.contact': 'Contactar',
      'actions.backToTop': 'Volver arriba',
      'hero.available': 'ACTIVO · MADRID / DISPONIBLE PARA PROYECTOS SINGULARES',
      'hero.profileTag': '00 / DECLARACIÓN PROFESIONAL',
      'metrics.experience': 'AÑOS DE TRAYECTORIA TÉCNICA',
      'metrics.coordination': 'COORDINACIÓN CLASH DETECTION',
      'sections.experience': 'EXPERIENCIA PROFESIONAL',
      'sections.collabs': 'INFRAESTRUCTURAS & COLABORACIONES',
      'sections.education': 'FORMACIÓN ACADÉMICA',
      'sections.skills': 'SOFTWARE & ECOSISTEMA BIM',
      'sections.certifications': 'CERTIFICACIONES OFICIALES',
      'sections.projects': 'PROYECTOS',
      'skills.competencies': 'COMPETENCIAS CLAVE',
      'skills.languages': 'IDIOMAS',
      'labels.specialties': 'Especialidades',
      'labels.tools': 'Herramientas',
      'labels.present': 'Actualidad',
      'a11y.controls': 'Controles rápidos',
      'a11y.language': 'Selector de idioma',
      'a11y.theme': 'Selector de tema',
      'a11y.dark': 'Modo oscuro',
      'a11y.light': 'Modo claro',
      'page.title': 'Adrian Sotolongo Rodríguez · Arquitecto, coordinación y desarrollo BIM'
    },
    en: {
      'nav.role': 'ARCHITECT · BIM COORDINATION & DEVELOPMENT',
      'nav.experience': 'Experience',
      'nav.projects': 'Projects',
      'nav.education': 'Education',
      'nav.skills': 'Skills',
      'actions.downloadPdf': 'Download PDF',
      'actions.creatingPdf': 'Creating PDF…',
      'actions.pdfError': 'Could not create it. Retry',
      'actions.contact': 'Contact',
      'actions.backToTop': 'Back to top',
      'hero.available': 'ACTIVE · MADRID / AVAILABLE FOR COMPLEX PROJECTS',
      'hero.profileTag': '00 / PROFESSIONAL STATEMENT',
      'metrics.experience': 'YEARS OF TECHNICAL TRACK RECORD',
      'metrics.coordination': 'CLASH DETECTION & COORDINATION',
      'sections.experience': 'PROFESSIONAL EXPERIENCE',
      'sections.collabs': 'INFRASTRUCTURE & MAJOR COLLABORATIONS',
      'sections.education': 'ACADEMIC BACKGROUND',
      'sections.skills': 'BIM SOFTWARE & ECOSYSTEM',
      'sections.certifications': 'OFFICIAL CERTIFICATIONS',
      'sections.projects': 'PROJECTS',
      'skills.competencies': 'CORE COMPETENCIES',
      'skills.languages': 'LANGUAGES',
      'labels.specialties': 'Specialties',
      'labels.tools': 'Tools',
      'labels.present': 'Present',
      'types.Residencial': 'Residential',
      'types.Sanitario': 'Healthcare',
      'types.Oficinas': 'Offices',
      'types.Centro de datos': 'Data center',
      'types.Infraestructura': 'Infrastructure',
      'types.Otro': 'Other',
      'a11y.controls': 'Quick controls',
      'a11y.language': 'Language selector',
      'a11y.theme': 'Theme selector',
      'a11y.dark': 'Dark mode',
      'a11y.light': 'Light mode',
      'page.title': 'Adrian Sotolongo Rodríguez · Architect, BIM Coordination & Development'
    }
  };

  let cvData = null;
  let currentLang = 'es';
  let currentTheme = 'dark';
  let revealObserver = null;

  // Escape HTML helper
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Localized field getter
  function getLoc(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj['en'] || obj['es'] || '';
  }

  // UI text: Notion value first, built-in dictionary as fallback
  function getText(key) {
    const value = getLoc(cvData?.texts?.[key], currentLang) || UI_TEXT[currentLang][key] || '';
    return value.replace('{año}', new Date().getFullYear());
  }

  // Detect language. ?lang=es|en (used by the links in the PDF) wins over the saved choice
  function detectLanguage() {
    const url = new URL(window.location.href);
    const requested = url.searchParams.get('lang');
    if (requested === 'es' || requested === 'en') {
      localStorage.setItem('asr_cv_lang', requested);
      // Drop the parameter so that a later manual choice survives a reload
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
      return requested;
    }
    const saved = localStorage.getItem('asr_cv_lang');
    if (saved === 'es' || saved === 'en') return saved;
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('es') ? 'es' : 'en';
  }

  // Render Full Architectural Layout
  function render() {
    if (!cvData) return;

    document.documentElement.lang = currentLang;
    document.title = getText('page.title');
    const description = getText('page.description');
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);

    // Update static labels with [data-i18n]
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const value = getText(el.getAttribute('data-i18n'));
      if (value) el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-label]').forEach(el => {
      const value = getText(el.getAttribute('data-i18n-label'));
      el.setAttribute('aria-label', value);
      if (el.title) el.title = value;
    });

    // Update Language Buttons
    document.getElementById('btn-lang-es')?.classList.toggle('active', currentLang === 'es');
    document.getElementById('btn-lang-en')?.classList.toggle('active', currentLang === 'en');

    // Render Profile Header
    const prof = cvData.profile || {};
    document.getElementById('profile-name').textContent = prof.name || 'ADRIAN SOTOLONGO';
    document.getElementById('profile-title').textContent = getLoc(prof.title, currentLang);
    document.getElementById('profile-headline').textContent = getLoc(prof.headline, currentLang);
    document.getElementById('profile-summary').textContent = getLoc(prof.summary, currentLang);

    renderContactLinks();
    renderMarquee();

    // Render Sub-components
    renderEducation();
    renderSoftwareAndSkills();
    renderCertifications();
    renderLanguages();
    renderCollaborations();
    renderExperience();
    renderProjects();

    // Re-bind interactive observers
    observeRevealElements();
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error(`No se pudo cargar ${src}`));
      };
      document.head.appendChild(script);
    });
  }

  async function fetchCv() {
    const res = await fetch('data/cv.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  // The PDF is built in the browser on each click, from the data published at that moment
  async function downloadPdf() {
    const btn = document.getElementById('btn-download-pdf');
    const label = btn.querySelector('[data-i18n]');
    const lang = currentLang;
    btn.disabled = true;
    label.textContent = getText('actions.creatingPdf');
    let result = 'actions.downloadPdf';
    try {
      if (!window.pdfMake) await loadScript('vendor/pdfmake.min.js');
      if (!window.createCvPdf) await loadScript('js/cv-pdf.js');
      const cv = await fetchCv();
      // Plain ASCII file name, which every browser and job portal accepts
      const name = (cv.profile?.name || '').normalize('NFD').replace(/[^\x20-\x7e]/g, '').trim().replace(/\s+/g, '-');
      const pdf = await window.createCvPdf(cv, lang);
      await pdf.download(`CV-${name}-${lang.toUpperCase()}.pdf`);
    } catch (err) {
      console.error('Error creando el PDF:', err);
      result = 'actions.pdfError';
    }
    btn.disabled = false;
    label.textContent = getText(result);
  }

  // Only http(s), mailto and tel links are rendered
  function safeUrl(url) {
    return /^(https?:|mailto:|tel:)/i.test(url || '') ? url : '';
  }

  function linkIcon(url) {
    if (url.startsWith('tel:')) return 'phone';
    if (url.startsWith('mailto:')) return 'email';
    if (url.includes('linkedin.com/')) return 'linkedin';
    if (url.includes('//github.com/')) return 'github';
    return 'web';
  }

  function renderContactLinks() {
    const container = document.getElementById('contact-links');
    const links = (cvData.links || []).filter(l => safeUrl(l.url));
    if (!container || !links.length) return;

    const email = links.find(l => l.url.startsWith('mailto:'));
    if (email) document.getElementById('btn-contact')?.setAttribute('href', email.url);

    const location = getText('profile.location') || cvData.profile?.location;
    const locationPill = location ? `
      <div class="contact-pill static-pill">
        <img class="icon-svg" src="icons/location.svg" alt="">
        <span>${esc(location)}</span>
      </div>` : '';

    container.innerHTML = locationPill + links.map(l => `
      <a href="${esc(l.url)}" class="contact-pill"${l.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>
        <img class="icon-svg" src="icons/${linkIcon(l.url)}.svg" alt="">
        <span>${esc(getLoc(l.label, currentLang))}</span>
      </a>`).join('');
  }

  function renderMarquee() {
    const track = document.getElementById('marquee-track');
    if (!track || !cvData.marquee?.length) return;
    const items = cvData.marquee.map(item => `
      <span class="marquee-item">${esc(getLoc(item, currentLang))}</span>
      <span class="marquee-dot">✦</span>`).join('');
    track.innerHTML = items + items; // Duplicated for smooth infinite loop
  }

  function renderProjects() {
    const section = document.getElementById('portafolio');
    const container = document.getElementById('projects-list');
    if (!section || !container) return;
    const list = cvData.projects || [];
    section.hidden = !list.length;

    container.innerHTML = list.map(p => {
      const title = esc(getLoc(p.title, currentLang));
      const url = safeUrl(p.url);
      const meta = [getText(`types.${p.type}`) || p.type, p.client, getLoc(p.location, currentLang), p.year].filter(Boolean).map(esc).join(' · ');
      const details = [getLoc(p.role, currentLang), getLoc(p.description, currentLang)]
        .filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
      return `
        <article class="project-showcase-card spotlight-card">
          ${(p.images || []).map(src => `<img class="project-image" src="${esc(src)}" alt="${title}" loading="lazy">`).join('')}
          <h4 class="exp-heading-role">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${title} ↗</a>` : title}</h4>
          ${meta ? `<div class="collab-meta-loc">${meta}</div>` : ''}
          <div class="exp-bullet-list">${details}</div>
          ${p.tools ? `
            <div class="tech-spec-row">
              <span class="tech-spec-label">${esc(getText('labels.tools'))}:</span>
              <span class="tech-spec-value">${esc(p.tools)}</span>
            </div>` : ''}
        </article>`;
    }).join('');
  }

  function renderEducation() {
    const container = document.getElementById('education-list');
    if (!container) return;
    const list = cvData.education || [];

    container.innerHTML = list.map(item => `
      <div class="edu-showcase-box spotlight-card">
        <h4 class="edu-showcase-title">${esc(getLoc(item.title, currentLang))}</h4>
        <div class="edu-showcase-school">${esc(getLoc(item.school, currentLang))}</div>
        <div class="edu-showcase-date">[${esc(getLoc(item.period, currentLang))}]</div>
      </div>
    `).join('');
  }

  function renderSoftwareAndSkills() {
    // Software
    const softContainer = document.getElementById('software-tags');
    if (softContainer && cvData.software) {
      softContainer.innerHTML = cvData.software.map(s => `
        <span class="soft-pill-tag">${esc(getLoc(s, currentLang))}</span>
      `).join('');
    }

    // Skills
    const skillsContainer = document.getElementById('skills-tags');
    if (skillsContainer && cvData.skills) {
      skillsContainer.innerHTML = cvData.skills.map(sk => `
        <span class="skill-pill-chip">${esc(getLoc(sk, currentLang))}</span>
      `).join('');
    }
  }

  function renderCertifications() {
    const container = document.getElementById('certifications-list');
    if (!container) return;
    const list = cvData.certifications || [];

    container.innerHTML = list.map(cert => {
      const title = typeof cert === 'string' ? cert : getLoc(cert.title || cert.name, currentLang);
      const url = typeof cert === 'object' && cert ? cert.url : null;

      if (url) {
        return `
          <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="cert-card-row cert-card-link">
            <span class="cert-badge-dot">✦</span>
            <span class="cert-title">${esc(title)}</span>
            <span class="cert-link-icon" aria-hidden="true">↗</span>
          </a>
        `;
      }

      return `
        <div class="cert-card-row">
          <span class="cert-badge-dot">✦</span>
          <span class="cert-title">${esc(title)}</span>
        </div>
      `;
    }).join('');
  }

  function renderLanguages() {
    const container = document.getElementById('languages-list');
    if (!container) return;
    const list = cvData.languages?.[currentLang] || cvData.languages?.['es'] || [];

    container.innerHTML = list.map(item => {
      const name = item.name || item;
      const level = item.level || '';
      const isNative = level.toLowerCase().includes('nativ');
      const widthPct = isNative ? '100%' : '75%';

      return `
        <div class="lang-card-item">
          <div class="lang-title-row">
            <span>${esc(name)}</span>
            <span class="lang-badge-level">${esc(level)}</span>
          </div>
          <div class="lang-track-bg">
            <div class="lang-track-fill" style="width: ${widthPct}"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderCollaborations() {
    const container = document.getElementById('collaborations-list');
    if (!container) return;
    const list = cvData.collaborations || [];

    container.innerHTML = list.map(c => `
      <div class="collab-showcase-card spotlight-card">
        <div>
          <div class="collab-tag-partner">✦ ${esc(c.partner)}</div>
          <div class="collab-title-project">${esc(getLoc(c.project, currentLang))}</div>
        </div>
        <div class="collab-meta-loc"><img class="icon-svg icon-svg--sm" src="icons/location.svg" alt=""> ${esc(getLoc(c.location, currentLang))}</div>
      </div>
    `).join('');
  }

  function renderExperience() {
    const container = document.getElementById('experience-list');
    if (!container) return;
    const list = cvData.experience || [];

    container.innerHTML = list.map(job => {
      const role = esc(getLoc(job.role, currentLang));
      const company = esc(job.company || '');
      const place = esc(getLoc(job.place, currentLang));
      const period = esc(getLoc(job.period, currentLang));
      const isCurrent = Boolean(job.current);

      // Paragraphs
      let paragraphsHtml = '';
      const pList = job.paragraphs?.[currentLang] || job.paragraphs?.['en'] || job.paragraphs?.['es'] || [];
      if (Array.isArray(pList)) {
        paragraphsHtml = pList.map(p => `<p>${esc(p)}</p>`).join('');
      }

      // Achievements with figures, shown first and in bold
      const achievementsHtml = (job.achievements?.[currentLang] || [])
        .map(a => `<p class="exp-achievement">${esc(a)}</p>`).join('');

      // Specialties
      const specLine = job.specialties ? `
        <div class="tech-spec-row">
          <span class="tech-spec-label">${esc(getText('labels.specialties'))}:</span>
          <span class="tech-spec-value">${esc(job.specialties)}</span>
        </div>` : '';

      // Tools
      const toolsLine = job.tools ? `
        <div class="tech-spec-row">
          <span class="tech-spec-label">${esc(getText('labels.tools'))}:</span>
          <span class="tech-spec-value">${esc(job.tools)}</span>
        </div>` : '';

      return `
        <article class="exp-showcase-card spotlight-card">
          <div class="exp-card-top-row">
            <div>
              <h4 class="exp-heading-role">${role}</h4>
              <div class="exp-sub-company">
                <span class="exp-company-highlight">${company}</span>
                ${place ? ` · <span>${place}</span>` : ''}
              </div>
            </div>
            <div class="exp-pills-cluster">
              ${isCurrent ? `<span class="badge-present-glow">${esc(getText('labels.present'))}</span>` : ''}
              <span class="badge-period-dark">[${period}]</span>
            </div>
          </div>

          <div class="exp-bullet-list">
            ${achievementsHtml}${paragraphsHtml}
          </div>

          ${(specLine || toolsLine) ? `
            <div class="exp-tech-inset">
              ${specLine}
              ${toolsLine}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  }

  // Interactive Spotlight Cursor Effect (Dot Matrix + Spotlight Cards)
  function initSpotlightEffect() {
    let ticking = false;

    function updateSpotlight(clientX, clientY) {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // 1. Actualiza coordenadas globales del cursor para la matriz de puntos del fondo
          document.documentElement.style.setProperty('--cursor-x', `${clientX}px`);
          document.documentElement.style.setProperty('--cursor-y', `${clientY}px`);

          // 2. Actualiza el foco tridimensional de las tarjetas visibles
          const vh = window.innerHeight;
          document.querySelectorAll('.spotlight-card').forEach(card => {
            const rect = card.getBoundingClientRect();
            if (rect.bottom >= 0 && rect.top <= vh) {
              const x = clientX - rect.left;
              const y = clientY - rect.top;
              card.style.setProperty('--mouse-x', `${x}px`);
              card.style.setProperty('--mouse-y', `${y}px`);
            }
          });

          ticking = false;
        });
        ticking = true;
      }
    }

    // Seguimiento del ratón (desktop)
    window.addEventListener('mousemove', (e) => {
      updateSpotlight(e.clientX, e.clientY);
    }, { passive: true });

    // Soporte táctil fluido (tablets / táctiles)
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  // Scroll Reveal Observer
  function observeRevealElements() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    }

    document.querySelectorAll('.reveal').forEach(el => {
      revealObserver.observe(el);
    });
  }

  // Switch language
  function switchLang(lang) {
    if (lang !== 'es' && lang !== 'en') return;
    currentLang = lang;
    localStorage.setItem('asr_cv_lang', lang);
    render();
  }

  // Detect theme preference
  function detectTheme() {
    const saved = localStorage.getItem('asr_cv_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  // Apply theme
  function applyTheme(theme) {
    if (theme !== 'dark' && theme !== 'light') return;
    currentTheme = theme;
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('asr_cv_theme', theme);

    // Update active state in toggle buttons
    document.getElementById('btn-theme-dark')?.classList.toggle('active', theme === 'dark');
    document.getElementById('btn-theme-light')?.classList.toggle('active', theme === 'light');
  }

  // Bootstrap application
  async function init() {
    currentLang = detectLanguage();
    currentTheme = detectTheme();
    applyTheme(currentTheme);

    // Event listeners: Language
    document.getElementById('btn-lang-es')?.addEventListener('click', () => switchLang('es'));
    document.getElementById('btn-lang-en')?.addEventListener('click', () => switchLang('en'));

    document.getElementById('btn-download-pdf')?.addEventListener('click', downloadPdf);

    // Event listeners: Theme
    document.getElementById('btn-theme-dark')?.addEventListener('click', () => applyTheme('dark'));
    document.getElementById('btn-theme-light')?.addEventListener('click', () => applyTheme('light'));

    // Listen to system theme preference changes if user hasn't explicitly set one
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
        if (!localStorage.getItem('asr_cv_theme')) {
          applyTheme(e.matches ? 'light' : 'dark');
        }
      });
    }

    // Initialize Spotlight & Scroll animations
    initSpotlightEffect();
    observeRevealElements();

    try {
      cvData = await fetchCv();
      render();
    } catch (err) {
      console.error('Error cargando data/cv.json:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
