import { PROFILE, UI_TEXT } from './data.js';

// ============================================================================
// App State
// ============================================================================
// Curated PixelForce accent palette: Honeysuckle Yellow & Cyber Grape Purple
const ACCENT_PRESETS = [
  { name: 'Honeysuckle', hex: '#ebf97b', deep: '#6b7b00', soft: '#fafde9', rgb: '235, 249, 123' },
  { name: 'Cyber Grape', hex: '#d6c2fe', deep: '#6d28d9', soft: '#f8f5ff', rgb: '214, 194, 254' },
];

const state = {
  lang: 'zh',
  theme: 'light',
  hueIndex: 0,
  filter: 'all',
  projectView: 'rail', // 'rail' | 'list'
  listActiveId: 'mega-uam',
  dockIndex: 0,
  dockDismissed: false,
  autoDrift: true,
  driftPaused: false,
  ikAutoMode: false,
  activeProjectId: null,
  cmdSelectedIndex: 0,
};

// ============================================================================
// DOM Helpers
// ============================================================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const t = (key) => UI_TEXT[state.lang][key];
const pick = (obj) => (typeof obj === 'string' ? obj : obj[state.lang]);

let toastTimer = null;
function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
}

async function copyEmail(address = 'ziqinsun670@gmail.com') {
  try {
    await navigator.clipboard.writeText(address);
  } catch {
    const tmp = document.createElement('textarea');
    tmp.value = address;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
  }
  showToast(`${t('emailCopied')}${address}`);
}

function spawnSparkles(x, y) {
  for (let i = 0; i < 8; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-particle';
    const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
    const dist = 24 + Math.random() * 28;
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 680);
  }
}

// ============================================================================
// mhouge.dk Signature Dynamic Highlight Hue
// ============================================================================
function shiftAccentHue() {
  state.hueIndex = (state.hueIndex + 1) % ACCENT_PRESETS.length;
  const p = ACCENT_PRESETS[state.hueIndex];
  const root = document.documentElement.style;
  root.setProperty('--accent', p.hex);
  root.setProperty('--accent-deep', p.deep);
  root.setProperty('--accent-soft', p.soft);
  root.setProperty('--accent-rgb', p.rgb);
  root.setProperty('--accent-glow', `rgba(${p.rgb}, 0.42)`);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
}

function toggleLang() {
  state.lang = state.lang === 'zh' ? 'en' : 'zh';
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  $('#langBtn').textContent = state.lang === 'zh' ? 'EN' : '中';
  renderAll();
}

// ============================================================================
// Render Sections
// ============================================================================
function renderI18n() {
  $$('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (UI_TEXT[state.lang][key]) {
      el.textContent = UI_TEXT[state.lang][key];
    }
  });
  $('#accentBtn').title = t('accentLabel');
  $('#themeBtn').title = t('themeLabel');
  $('#cmdInput').placeholder = t('cmdPlaceholder');
  $('#ikModeBtn').textContent = state.ikAutoMode ? t('ikModeOrbit') : t('ikModeTrack');
  $('#driftToggle').textContent = state.autoDrift ? t('autoScrollOn') : t('autoScrollOff');
}

function renderHero() {
  $('#heroStatusText').textContent = pick(PROFILE.statusPill);
  $('#hiTrigger').textContent = pick(PROFILE.heroGreeting);
  $('#heroHeadline').textContent = ' ' + pick(PROFILE.heroHeadline);
  $('#heroIntro1').textContent = pick(PROFILE.heroIntro1);
  $('#heroIntro2').textContent = pick(PROFILE.heroIntro2);

  $('#vibeStrip').innerHTML = pick(PROFILE.vibeTags)
    .map((label) => `<span class="vibe-pill">${label}</span>`)
    .join('');

  $('#statsStrip').innerHTML = PROFILE.stats
    .map(
      (s) => `
      <div class="stat-item">
        <span class="stat-value">${s.value}</span>
        <span class="stat-label">${pick(s.label)}</span>
      </div>`
    )
    .join('');
}

function renderExperience() {
  const exp = PROFILE.internship;
  $('#experienceCard').innerHTML = `
    <div class="exp-top">
      <div>
        <h3 class="exp-company">${pick(exp.company)}</h3>
        <p class="exp-role">${pick(exp.role)}</p>
      </div>
      <div class="exp-meta">
        <span class="exp-badge">● ${pick(exp.status)}</span>
        <span class="exp-period">${pick(exp.period)} · ${pick(exp.location)}</span>
      </div>
    </div>
    <p class="exp-summary">${pick(exp.summary)}</p>
    <ul class="exp-list">
      ${pick(exp.highlights).map((line) => `<li>${line}</li>`).join('')}
    </ul>
    <div class="tag-list">
      ${exp.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
    </div>
  `;
}

function getFilteredProjects() {
  if (state.filter === 'all') return PROFILE.projects;
  return PROFILE.projects.filter((p) => p.category === state.filter);
}

function renderProjects() {
  const list = getFilteredProjects();
  const track = $('#projectsTrack');
  track.innerHTML = list
    .map((p) => {
      const isOpen = p.category === 'opensource';
      return `
      <article class="project-card glass-card" data-project-id="${p.id}">
        <div>
          ${
            p.image
              ? `<div class="project-cover"><img src="${p.image}" alt="${pick(p.title)}" loading="lazy" /></div>`
              : ''
          }
          <div class="project-card-top">
            <span class="project-num">${p.index}</span>
            <span class="project-badge ${isOpen ? 'is-opensource' : ''}">${pick(p.badge)}</span>
          </div>
          <h3 class="project-title" style="margin-top:14px">${pick(p.title)}</h3>
          <p class="project-summary">${pick(p.summary)}</p>
          ${p.pmLens ? `<div class="project-pm-lens">${pick(p.pmLens)}</div>` : ''}
        </div>

        <div class="project-metrics">
          ${p.metrics
            .map(
              (m) => `
            <div class="metric-cell">
              <span class="metric-k">${m.k}</span>
              <span class="metric-v">${m.v}</span>
            </div>`
            )
            .join('')}
        </div>

        <div class="project-footer">
          ${
            p.repoUrl
              ? `<a class="card-link-btn" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" data-stop-card="true">
                   <span>↗</span><span>${t('viewGithub')}</span>
                 </a>`
              : `<span class="card-link-btn" style="color:var(--text-dim)">${p.repoLabel}</span>`
          }
          <button class="card-inspect-btn" type="button" data-inspect="${p.id}">${t('viewDetails')} →</button>
        </div>
      </article>`;
    })
    .join('');

  updateRailProgress();
  renderProjectsList(list);
}

function renderProjectsList(list = getFilteredProjects()) {
  if (!list.length) return;
  if (!list.some((p) => p.id === state.listActiveId)) {
    state.listActiveId = list[0].id;
  }

  $('#projectsIndexList').innerHTML = list
    .map(
      (p) => `
      <button class="sx-list-row ${p.id === state.listActiveId ? 'is-current' : ''}" data-list-id="${p.id}" type="button">
        <span class="sx-list-num">( ${p.index} )</span>
        <div class="sx-list-main">
          <div class="sx-list-title">${p.shortTitle} · ${pick(p.badge)}</div>
          <div class="sx-list-sub">${pick(p.pmLens || p.summary)}</div>
        </div>
        <span class="sx-list-year">${p.period}</span>
      </button>`
    )
    .join('');

  renderLivePreview(list.find((p) => p.id === state.listActiveId) || list[0]);
}

function renderLivePreview(proj) {
  if (!proj) return;
  const preview = $('#projectsLivePreview');
  preview.innerHTML = `
    ${
      proj.image
        ? `<div class="project-cover"><img src="${proj.image}" alt="${pick(proj.title)}" /></div>`
        : ''
    }
    <div class="project-card-top">
      <span class="project-num">${proj.index} · ${proj.period}</span>
      <span class="project-badge ${proj.category === 'opensource' ? 'is-opensource' : ''}">${pick(proj.badge)}</span>
    </div>
    <h3 class="project-title">${pick(proj.title)}</h3>
    <p class="project-summary">${pick(proj.summary)}</p>
    ${proj.pmLens ? `<div class="project-pm-lens">${pick(proj.pmLens)}</div>` : ''}
    <div class="project-metrics">
      ${proj.metrics
        .map(
          (m) => `
        <div class="metric-cell">
          <span class="metric-k">${m.k}</span>
          <span class="metric-v">${m.v}</span>
        </div>`
        )
        .join('')}
    </div>
    <div class="project-footer">
      ${
        proj.repoUrl
          ? `<a class="card-link-btn sx-link" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">
               <span class="sx-arrow"><span>↳</span><span>↳</span></span><span>${t('viewGithub')}</span>
             </a>`
          : `<span class="card-link-btn" style="color:var(--text-dim)">${proj.repoLabel}</span>`
      }
      <button class="card-inspect-btn" type="button" data-inspect="${proj.id}">${t('viewDetails')} →</button>
    </div>
  `;
}

function renderDock() {
  const dock = $('#sxDock');
  const shouldHide = state.dockDismissed || state.projectView === 'list';
  dock.classList.toggle('is-hidden', shouldHide);

  const item = PROFILE.dockUpdates[state.dockIndex % PROFILE.dockUpdates.length];
  $('#sxDockTag').textContent = pick(item.tag);
  $('#sxDockTitle').textContent = pick(item.title);
  $('#sxDockMeta').textContent = pick(item.meta);
}

function renderPersonal() {
  const p = PROFILE.personal;
  $('#personalIntro').textContent = pick(p.intro);

  $('#personalBento').innerHTML = `
    <article class="personal-card glass-card">
      <div class="personal-head">
        <span class="personal-badge">${pick(p.personality.badge)}</span>
        <span class="personal-mbti">${p.personality.mbti}</span>
      </div>
      <h3 class="personal-headline">${pick(p.personality.headline)}</h3>
      <p class="personal-summary">${pick(p.personality.summary)}</p>
      <div class="trait-pills">
        ${pick(p.personality.traits).map((tr) => `<span class="trait-pill">${tr}</span>`).join('')}
      </div>
    </article>

    <article class="personal-card glass-card">
      <div class="personal-head">
        <span class="personal-badge">${pick(p.nowCard.badge)}</span>
      </div>
      <ul class="now-list">
        ${pick(p.nowCard.items)
          .map(
            (item) => `
          <li class="now-item">
            <span class="now-dot" aria-hidden="true"></span>
            <span>${item}</span>
          </li>`
          )
          .join('')}
      </ul>
    </article>

    <article class="personal-card personal-card-wide glass-card">
      <div class="personal-head">
        <span class="personal-badge">${pick(p.hobbies.badge)}</span>
      </div>
      <div class="hobbies-grid">
        ${p.hobbies.items
          .map(
            (h) => `
          <div class="hobby-tile">
            <span class="hobby-icon">${h.icon}</span>
            <span class="hobby-name">${pick(h.name)}</span>
            <p class="hobby-note">${pick(h.note)}</p>
          </div>`
          )
          .join('')}
      </div>
    </article>
  `;
}

function renderGallery() {
  $('#galleryGrid').innerHTML = PROFILE.practicePhotos
    .map((item) => {
      const hasPhoto = Boolean(item.src && item.src.trim());
      const ratioClass = `ratio-${item.ratio || 'landscape'}`;
      return `
      <article class="gallery-card glass-card ${ratioClass}">
        <div class="gallery-media ${hasPhoto ? 'has-photo' : ''}" ${
          hasPhoto ? `data-lightbox-src="${item.src}" data-lightbox-cap="${pick(item.title)}"` : ''
        }>
          ${
            hasPhoto
              ? `<img src="${item.src}" alt="${pick(item.title)}" loading="lazy" />`
              : `<div class="gallery-placeholder">
                   <span class="gallery-placeholder-icon">+</span>
                   <span>${t('gallerySlotHint')}</span>
                 </div>`
          }
          <span class="gallery-tag">${pick(item.tag)}</span>
        </div>
        <div class="gallery-body">
          <h3 class="gallery-title">${pick(item.title)}</h3>
          <p class="gallery-desc">${pick(item.desc)}</p>
        </div>
      </article>`;
    })
    .join('');
}

function renderPatents() {
  $('#patentsGrid').innerHTML = PROFILE.patents
    .map(
      (pat) => `
      <article class="patent-card glass-card">
        <div class="patent-head">
          <span class="patent-id">${pat.id}</span>
          <span class="patent-status ${pat.statusType === 'filed' ? 'is-filed' : ''}">${pick(pat.status)}</span>
        </div>
        <h3 class="patent-title">${pick(pat.title)}</h3>
        <p class="patent-summary">${pick(pat.summary)}</p>
        <div class="patent-meta">
          <span>${pick(pat.role)}</span>
          <span>${pat.year}</span>
        </div>
      </article>`
    )
    .join('');
}

function renderBackground() {
  const edu = PROFILE.education;
  $('#eduCard').innerHTML = `
    <p class="card-kicker">${t('secEdu')}</p>
    <h3 class="edu-school">${pick(edu.school)}</h3>
    <p class="edu-degree">${pick(edu.degree)} · ${edu.period}</p>
    <div class="edu-metrics">${pick(edu.metrics)}</div>
    <p class="edu-courses">${pick(edu.courses)}</p>
  `;

  $('#awardsCard').innerHTML = `
    <p class="card-kicker">${t('secAwards')}</p>
    <ul class="awards-list">
      ${PROFILE.awards
        .map(
          (a) => `
        <li class="award-row">
          <span class="award-year">${a.year}</span>
          <span>${pick(a.title)}</span>
        </li>`
        )
        .join('')}
    </ul>
  `;

  $('#skillsCard').innerHTML = `
    <p class="card-kicker">${t('secSkills')}</p>
    <div class="skills-grid">
      ${PROFILE.skills
        .map(
          (g) => `
        <div>
          <h4 class="skill-group-title">${pick(g.group)}</h4>
          <div class="tag-list">
            ${g.items.map((item) => `<span class="tag">${item}</span>`).join('')}
          </div>
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderAll() {
  renderI18n();
  renderHero();
  renderExperience();
  renderProjects();
  renderPersonal();
  renderGallery();
  renderPatents();
  renderBackground();
  renderDock();
  if (state.activeProjectId) {
    openProjectModal(state.activeProjectId);
  }
}

// ============================================================================
// Project Detail Modal
// ============================================================================
function openProjectModal(id) {
  const proj = PROFILE.projects.find((p) => p.id === id);
  if (!proj) return;
  state.activeProjectId = id;

  $('#modalBadge').textContent = `${proj.index} · ${pick(proj.badge)}`;
  $('#modalTitle').textContent = pick(proj.title);
  $('#modalMeta').textContent = `${pick(proj.role)} · ${proj.period}`;
  $('#modalPmLens').textContent = proj.pmLens ? pick(proj.pmLens) : '';
  $('#modalPmLens').style.display = proj.pmLens ? 'block' : 'none';
  $('#modalSummary').textContent = pick(proj.summary);

  $('#modalMetrics').innerHTML = proj.metrics
    .map(
      (m) => `
      <div class="modal-metric-box">
        <div class="metric-k">${m.k}</div>
        <div class="metric-v" style="margin-top:4px">${m.v}</div>
      </div>`
    )
    .join('');

  $('#modalDetails').innerHTML = pick(proj.details).map((d) => `<li>${d}</li>`).join('');
  $('#modalStack').innerHTML = proj.stack.map((s) => `<span class="tag">${s}</span>`).join('');

  // Project photos gallery (cover image + extra gallery items)
  const modalPhotos = [];
  if (proj.image) modalPhotos.push({ src: proj.image, caption: proj.title });
  if (Array.isArray(proj.gallery)) modalPhotos.push(...proj.gallery.filter((g) => g && g.src));

  const galleryBlock = $('#modalGalleryBlock');
  if (modalPhotos.length > 0) {
    galleryBlock.style.display = 'block';
    $('#modalGallery').innerHTML = modalPhotos
      .map(
        (g) => `
        <button class="modal-gallery-item" type="button" data-lightbox-src="${g.src}" data-lightbox-cap="${pick(g.caption || proj.title)}">
          <img src="${g.src}" alt="${pick(g.caption || proj.title)}" loading="lazy" />
          <div class="modal-gallery-cap">${pick(g.caption || proj.title)}</div>
        </button>`
      )
      .join('');
  } else {
    galleryBlock.style.display = 'none';
  }

  const actions = [];
  if (proj.repoUrl) {
    actions.push(
      `<a class="solid-btn" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">↗ ${proj.repoLabel}</a>`
    );
  }
  if (proj.secondaryRepoUrl) {
    actions.push(
      `<a class="solid-btn secondary-solid" href="${proj.secondaryRepoUrl}" target="_blank" rel="noopener noreferrer">↗ uav-mission-stack</a>`
    );
  }
  $('#modalActions').innerHTML = actions.join('');

  const modal = $('#projectModal');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function openLightbox(src, caption = '') {
  $('#lightboxImg').src = src;
  $('#lightboxImg').alt = caption;
  $('#lightboxCaption').textContent = caption;
  const lb = $('#lightbox');
  lb.classList.add('is-open');
  lb.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  const lb = $('#lightbox');
  lb.classList.remove('is-open');
  lb.setAttribute('aria-hidden', 'true');
}

function closeProjectModal() {
  state.activeProjectId = null;
  const modal = $('#projectModal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

// ============================================================================
// Interactive Scrolling Projects Rail (Wheel + Drag + Auto-Drift + Scrubber)
// ============================================================================
const viewport = $('#projectsViewport');
const progressTrack = $('#railProgressTrack');
const progressThumb = $('#railProgressThumb');
const railCounter = $('#railCounter');

let isDragging = false;
let dragMoved = false;
let dragStartX = 0;
let dragStartScroll = 0;
let driftDirection = 1;

function updateRailProgress() {
  const list = getFilteredProjects();
  const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
  const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));

  const thumbWidth = Math.max(18, Math.min(100, (viewport.clientWidth / Math.max(1, viewport.scrollWidth)) * 100));
  progressThumb.style.width = `${thumbWidth}%`;
  progressThumb.style.transform = `translateX(${ratio * ((100 - thumbWidth) / thumbWidth) * 100}%)`;

  const idx = Math.min(list.length, Math.max(1, Math.round(ratio * (list.length - 1)) + 1));
  railCounter.textContent = `${String(idx).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
}

function setupProjectsRail() {
  // Smooth wheel-to-horizontal scroll when hovering over rail
  viewport.addEventListener(
    'wheel',
    (e) => {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll <= 2) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const atStart = viewport.scrollLeft <= 1 && delta < 0;
      const atEnd = viewport.scrollLeft >= maxScroll - 1 && delta > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        viewport.scrollLeft += delta * 1.15;
        updateRailProgress();
      }
    },
    { passive: false }
  );

  // Grab & drag scrolling
  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartScroll = viewport.scrollLeft;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 5) dragMoved = true;
    viewport.scrollLeft = dragStartScroll - dx;
    updateRailProgress();
  });

  const endDrag = () => {
    isDragging = false;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('mouseenter', () => { state.driftPaused = true; });
  viewport.addEventListener('mouseleave', () => { state.driftPaused = false; });
  viewport.addEventListener('scroll', updateRailProgress, { passive: true });

  // Card click -> open inspector
  $('#projectsTrack').addEventListener('click', (e) => {
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    if (e.target.closest('[data-stop-card="true"]')) return;
    const inspectBtn = e.target.closest('[data-inspect]');
    if (inspectBtn) {
      openProjectModal(inspectBtn.getAttribute('data-inspect'));
      return;
    }
    const card = e.target.closest('.project-card');
    if (card) {
      openProjectModal(card.getAttribute('data-project-id'));
    }
  });

  // Prev / Next arrows (pause auto-drift briefly so smooth scroll never fights driftLoop)
  let manualPauseTimer = null;
  function pauseDriftBriefly() {
    state.driftPaused = true;
    clearTimeout(manualPauseTimer);
    manualPauseTimer = setTimeout(() => {
      state.driftPaused = false;
    }, 2500);
  }

  $('#railPrev').addEventListener('click', () => {
    pauseDriftBriefly();
    viewport.scrollBy({ left: -410, behavior: 'smooth' });
  });
  $('#railNext').addEventListener('click', () => {
    pauseDriftBriefly();
    viewport.scrollBy({ left: 410, behavior: 'smooth' });
  });

  // Auto-drift toggle
  $('#driftToggle').addEventListener('click', () => {
    state.autoDrift = !state.autoDrift;
    $('#driftToggle').classList.toggle('is-active', state.autoDrift);
    $('#driftToggle').textContent = state.autoDrift ? t('autoScrollOn') : t('autoScrollOff');
  });

  // Clickable scrubber track
  progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    viewport.scrollTo({ left: pct * maxScroll, behavior: 'smooth' });
  });

  // Filter buttons
  $('#projectFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    state.filter = btn.getAttribute('data-filter');
    $$('.filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    viewport.scrollLeft = 0;
    renderProjects();
  });

  // Sphinx-inspired Rail / List view toggle
  $('#projectViewSwitch').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-project-view]');
    if (!btn) return;
    state.projectView = btn.getAttribute('data-project-view');
    $$('[data-project-view]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const isList = state.projectView === 'list';
    $('#projectsRailWrap').hidden = isList;
    $('#projectsListWrap').hidden = !isList;
    $('#railNavControls').style.display = isList ? 'none' : 'inline-flex';
    renderDock();
  });

  // List View live preview on hover & open drawer on click
  $('#projectsIndexList').addEventListener('mouseover', (e) => {
    const row = e.target.closest('[data-list-id]');
    if (!row) return;
    const id = row.getAttribute('data-list-id');
    if (id !== state.listActiveId) {
      state.listActiveId = id;
      $$('.sx-list-row').forEach((r) => r.classList.toggle('is-current', r === row));
      const proj = PROFILE.projects.find((p) => p.id === id);
      renderLivePreview(proj);
    }
  });

  $('#projectsIndexList').addEventListener('click', (e) => {
    const row = e.target.closest('[data-list-id]');
    if (row) openProjectModal(row.getAttribute('data-list-id'));
  });

  $('#projectsLivePreview').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-inspect]');
    if (btn) openProjectModal(btn.getAttribute('data-inspect'));
  });

  // Gentle auto-drift animation loop
  let lastTime = performance.now();
  function driftLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.autoDrift && !state.driftPaused && !isDragging && !state.activeProjectId) {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll > 10) {
        viewport.scrollLeft += driftDirection * 28 * dt;
        if (viewport.scrollLeft >= maxScroll - 1) driftDirection = -1;
        if (viewport.scrollLeft <= 1) driftDirection = 1;
        updateRailProgress();
      }
    }
    requestAnimationFrame(driftLoop);
  }
  requestAnimationFrame(driftLoop);
}

// ============================================================================
// Playable 5-DOF Robotic Arm Mini-Game (Pick-and-Drop Energy Orbs + Combo + Portal)
// ============================================================================
function setupIKCanvas() {
  const canvas = $('#ikCanvas');
  const ctx = canvas.getContext('2d');
  const teleScore = $('#teleScore');
  const teleCombo = $('#teleCombo');
  const teleGrip = $('#teleGrip');
  const modeBtn = $('#ikModeBtn');

  let width = 440;
  let height = 344;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const NUM_LINKS = 5;
  const lengths = [64, 58, 52, 46, 36];
  const totalReach = lengths.reduce((a, b) => a + b, 0);
  const joints = Array.from({ length: NUM_LINKS + 1 }, () => ({ x: 0, y: 0 }));
  const trail = [];
  const sparks = [];
  const ripples = [];
  const popups = [];

  // Game state
  let score = 0;
  let combo = 0;
  let lastScoreTime = 0;
  let bestScore = Number(localStorage.getItem('ziqin_arm_best') || 0);
  let portalPulse = 0;

  // Orbs to pick & deliver into the glowing Drop Portal
  const orbs = [];
  let grabbedOrb = null;
  let pointerDown = false;
  let pointerInside = false;
  let gripOpenness = 1;
  let wristAngle = -0.4;

  // Auto-demo state machine
  let autoPhase = 'approach';
  let autoTargetOrb = null;
  let autoTimer = 0;

  const target = { x: 240, y: 140 };
  const smoothTarget = { x: 240, y: 140 };

  function getBase() {
    return { x: width * 0.16, y: height * 0.84 };
  }

  function getPortal() {
    return { x: width * 0.82, y: height * 0.68, r: 28 };
  }

  function spawnOrb(isBonus = false) {
    const base = getBase();
    const portal = getPortal();
    for (let attempt = 0; attempt < 20; attempt++) {
      const ang = -0.28 - Math.random() * 1.02;
      const dist = totalReach * (0.42 + Math.random() * 0.44);
      const x = Math.min(width - 42, Math.max(base.x + 42, base.x + Math.cos(ang) * dist));
      const y = Math.min(height - 54, Math.max(36, base.y + Math.sin(ang) * dist));
      if (Math.hypot(x - portal.x, y - portal.y) > 76) {
        return {
          x,
          y,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          r: isBonus ? 11 : 9.5,
          bonus: isBonus,
          phase: Math.random() * Math.PI * 2,
          label: isBonus ? '★' : String(Math.floor(Math.random() * 9) + 1),
        };
      }
    }
    return { x: width * 0.48, y: height * 0.34, vx: 10, vy: 8, r: 10, bonus: isBonus, phase: 0, label: isBonus ? '★' : '1' };
  }

  function initOrbs() {
    orbs.length = 0;
    orbs.push(spawnOrb(false), spawnOrb(false), spawnOrb(true));
  }

  function updateScoreUI() {
    if (teleScore) teleScore.textContent = String(score);
    if (teleCombo) teleCombo.textContent = `×${Math.max(1, combo)} · BEST ${bestScore}`;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(260, rect.width);
    height = Math.max(260, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const base = getBase();
    joints[0] = { x: base.x, y: base.y };
    for (let i = 1; i <= NUM_LINKS; i++) {
      joints[i] = { x: joints[i - 1].x + lengths[i - 1] * 0.65, y: joints[i - 1].y - lengths[i - 1] * 0.48 };
    }
    initOrbs();
    updateScoreUI();
  }

  resize();
  window.addEventListener('resize', resize);

  function emitSparks(x, y, count = 12, gold = false) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.4;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, gold });
    }
  }

  function emitRipple(x, y, gold = false) {
    ripples.push({ x, y, r: 8, life: 1, gold });
  }

  function emitPopup(x, y, text, gold = false) {
    popups.push({ x, y, text, life: 1, gold });
  }

  function deliverOrb(orb, isPlayer) {
    const portal = getPortal();
    const nowSec = performance.now() / 1000;
    if (isPlayer) {
      combo = nowSec - lastScoreTime < 4.5 ? combo + 1 : 1;
      lastScoreTime = nowSec;
      const pts = (orb.bonus ? 300 : 100) * combo;
      score += pts;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('ziqin_arm_best', String(bestScore));
      }
      updateScoreUI();
      emitPopup(portal.x, portal.y - 26, combo > 1 ? `+${pts} · ×${combo}!` : `+${pts}`, orb.bonus || combo > 1);
    } else {
      emitPopup(portal.x, portal.y - 24, 'DELIVERED', orb.bonus);
    }

    portalPulse = 1;
    emitSparks(portal.x, portal.y, orb.bonus ? 22 : 14, orb.bonus);
    emitRipple(portal.x, portal.y, orb.bonus);

    const idx = orbs.indexOf(orb);
    if (idx !== -1) {
      orbs.splice(idx, 1, spawnOrb(Math.random() < 0.3));
    }
    grabbedOrb = null;
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function tryGrabNear(pos) {
    const ee = joints[NUM_LINKS];
    let nearest = null;
    let bestD = 50;
    orbs.forEach((orb) => {
      const d = Math.min(Math.hypot(orb.x - pos.x, orb.y - pos.y), Math.hypot(orb.x - ee.x, orb.y - ee.y));
      if (d < bestD) {
        bestD = d;
        nearest = orb;
      }
    });
    if (nearest) {
      grabbedOrb = nearest;
      emitSparks(nearest.x, nearest.y, 12, nearest.bonus);
      emitRipple(nearest.x, nearest.y, nearest.bonus);
      return true;
    }
    return false;
  }

  canvas.addEventListener('pointermove', (e) => {
    const pos = getPointerPos(e);
    pointerInside = true;
    if (!state.ikAutoMode) {
      target.x = pos.x;
      target.y = pos.y;
      if (pointerDown && !grabbedOrb) {
        tryGrabNear(pos);
      }
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pos = getPointerPos(e);
    pointerInside = true;
    pointerDown = true;
    if (state.ikAutoMode) {
      state.ikAutoMode = false;
      modeBtn.textContent = t('ikModeTrack');
    }
    target.x = pos.x;
    target.y = pos.y;
    if (!tryGrabNear(pos)) {
      emitRipple(pos.x, pos.y, false);
      emitSparks(joints[NUM_LINKS].x, joints[NUM_LINKS].y, 6, false);
    }
  });

  function releaseGrip() {
    if (grabbedOrb) {
      const portal = getPortal();
      if (Math.hypot(grabbedOrb.x - portal.x, grabbedOrb.y - portal.y) < portal.r + 22) {
        deliverOrb(grabbedOrb, true);
      } else {
        emitSparks(grabbedOrb.x, grabbedOrb.y, 6, grabbedOrb.bonus);
        grabbedOrb = null;
      }
    }
    pointerDown = false;
  }

  canvas.addEventListener('pointerup', releaseGrip);
  canvas.addEventListener('pointerleave', () => {
    pointerInside = false;
    releaseGrip();
  });

  modeBtn.addEventListener('click', () => {
    state.ikAutoMode = !state.ikAutoMode;
    grabbedOrb = null;
    pointerDown = false;
    autoPhase = 'approach';
    modeBtn.textContent = state.ikAutoMode ? t('ikModeOrbit') : t('ikModeTrack');
  });

  function solveFABRIK(tx, ty) {
    const base = getBase();
    const dx = tx - base.x;
    const dy = ty - base.y;
    const dist = Math.hypot(dx, dy);
    const maxR = totalReach * 0.97;

    let gx = tx;
    let gy = ty;
    if (dist > maxR) {
      const s = maxR / dist;
      gx = base.x + dx * s;
      gy = base.y + dy * s;
    }

    for (let iter = 0; iter < 8; iter++) {
      joints[NUM_LINKS].x = gx;
      joints[NUM_LINKS].y = gy;
      for (let i = NUM_LINKS - 1; i >= 0; i--) {
        const vx = joints[i].x - joints[i + 1].x;
        const vy = joints[i].y - joints[i + 1].y;
        const d = Math.hypot(vx, vy) || 1;
        joints[i].x = joints[i + 1].x + (vx / d) * lengths[i];
        joints[i].y = joints[i + 1].y + (vy / d) * lengths[i];
      }
      joints[0].x = base.x;
      joints[0].y = base.y;
      for (let i = 1; i <= NUM_LINKS; i++) {
        const vx = joints[i].x - joints[i - 1].x;
        const vy = joints[i].y - joints[i - 1].y;
        const d = Math.hypot(vx, vy) || 1;
        joints[i].x = joints[i - 1].x + (vx / d) * lengths[i - 1];
        joints[i].y = joints[i - 1].y + (vy / d) * lengths[i - 1];
      }
    }
  }

  function getAccent() {
    const styles = getComputedStyle(document.documentElement);
    return {
      hex: styles.getPropertyValue('--accent').trim() || '#ebf97b',
      rgb: styles.getPropertyValue('--accent-rgb').trim() || '235, 249, 123',
    };
  }

  function drawMachinedLink(p1, p2, w1, w2, accent, isWrist) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(p1.x, p1.y);
    ctx.rotate(angle);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const grad = ctx.createLinearGradient(0, -w1, 0, w1);
    if (isWrist) {
      grad.addColorStop(0, `rgba(${accent.rgb}, 0.95)`);
      grad.addColorStop(1, `rgba(${accent.rgb}, 0.45)`);
    } else {
      grad.addColorStop(0, '#3e424c');
      grad.addColorStop(0.35, '#252830');
      grad.addColorStop(1, '#14161b');
    }

    ctx.beginPath();
    ctx.moveTo(0, -w1 * 0.5);
    ctx.lineTo(len, -w2 * 0.5);
    ctx.lineTo(len, w2 * 0.5);
    ctx.lineTo(0, w1 * 0.5);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1;
    ctx.strokeStyle = isWrist ? `rgba(${accent.rgb}, 0.9)` : 'rgba(255, 255, 255, 0.22)';
    ctx.stroke();

    if (len > 28 && !isWrist) {
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(len - 10, 0);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.lineWidth = Math.max(2, w2 * 0.26);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawServoJoint(p, radius, rotAngle, accent, isBase) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#181a20';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isBase ? accent.hex : 'rgba(255, 255, 255, 0.32)';
    ctx.stroke();

    ctx.save();
    ctx.rotate(rotAngle);
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.65)`;
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (radius * 0.42), Math.sin(a) * (radius * 0.42));
      ctx.lineTo(Math.cos(a) * (radius * 0.8), Math.sin(a) * (radius * 0.8));
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = accent.hex;
    ctx.shadowColor = accent.hex;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  function drawGripper(ee, angle, openFactor, accent) {
    ctx.save();
    ctx.translate(ee.x, ee.y);
    ctx.rotate(angle);

    if (openFactor > 0.35) {
      const coneGrad = ctx.createLinearGradient(0, 0, 42, 0);
      coneGrad.addColorStop(0, `rgba(${accent.rgb}, 0.22)`);
      coneGrad.addColorStop(1, `rgba(${accent.rgb}, 0)`);
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(42, -16 * openFactor);
      ctx.lineTo(42, 16 * openFactor);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#242730';
    ctx.strokeStyle = accent.hex;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-4, -7, 10, 14, 3);
    ctx.fill();
    ctx.stroke();

    const spread = 3.5 + openFactor * 7.5;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(5, side * spread * 0.6);
      ctx.lineTo(15, side * spread);
      ctx.lineTo(22, side * (spread - 3.2));
      ctx.strokeStyle = '#f4f6f8';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(22, side * (spread - 3.2), 2.1, 0, Math.PI * 2);
      ctx.fillStyle = accent.hex;
      ctx.fill();
    });
    ctx.restore();
  }

  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const sec = now * 0.001;
    const base = getBase();
    const portal = getPortal();
    const accent = getAccent();

    orbs.forEach((orb) => {
      if (orb === grabbedOrb) return;
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      if (orb.x < base.x + 36 || orb.x > width - 36) orb.vx *= -1;
      if (orb.y < 32 || orb.y > height - 48) orb.vy *= -1;
      const dp = Math.hypot(orb.x - portal.x, orb.y - portal.y);
      if (dp < portal.r + 36 && dp > 1) {
        orb.x += ((orb.x - portal.x) / dp) * 40 * dt;
        orb.y += ((orb.y - portal.y) / dp) * 40 * dt;
      }
    });

    const isAuto = state.ikAutoMode || !pointerInside;
    if (isAuto && orbs.length > 0) {
      autoTimer += dt;
      if (autoPhase === 'approach') {
        if (!autoTargetOrb || !orbs.includes(autoTargetOrb)) {
          autoTargetOrb = orbs[0];
        }
        target.x = autoTargetOrb.x;
        target.y = autoTargetOrb.y;
        const d = Math.hypot(joints[NUM_LINKS].x - autoTargetOrb.x, joints[NUM_LINKS].y - autoTargetOrb.y);
        if (d < 18 || autoTimer > 2.0) {
          grabbedOrb = autoTargetOrb;
          emitSparks(autoTargetOrb.x, autoTargetOrb.y, 10, autoTargetOrb.bonus);
          autoPhase = 'deliver';
          autoTimer = 0;
        }
      } else if (autoPhase === 'deliver') {
        target.x = portal.x;
        target.y = portal.y;
        const d = Math.hypot(joints[NUM_LINKS].x - portal.x, joints[NUM_LINKS].y - portal.y);
        if (d < portal.r || autoTimer > 2.2) {
          if (grabbedOrb) deliverOrb(grabbedOrb, false);
          autoTargetOrb = null;
          autoPhase = 'approach';
          autoTimer = 0;
        }
      }
    }

    smoothTarget.x += (target.x - smoothTarget.x) * 0.18;
    smoothTarget.y += (target.y - smoothTarget.y) * 0.18;

    solveFABRIK(smoothTarget.x, smoothTarget.y);

    const ee = joints[NUM_LINKS];
    const prevJoint = joints[NUM_LINKS - 1];
    wristAngle = Math.atan2(ee.y - prevJoint.y, ee.x - prevJoint.x);

    const desiredOpen = grabbedOrb || pointerDown ? 0.12 : 1;
    gripOpenness += (desiredOpen - gripOpenness) * 0.24;

    if (grabbedOrb) {
      grabbedOrb.x = ee.x + Math.cos(wristAngle) * 16;
      grabbedOrb.y = ee.y + Math.sin(wristAngle) * 16;
      if (!isAuto && Math.hypot(grabbedOrb.x - portal.x, grabbedOrb.y - portal.y) < portal.r + 8) {
        deliverOrb(grabbedOrb, true);
      }
    }

    portalPulse = Math.max(0, portalPulse - dt * 2.2);

    trail.push({ x: ee.x, y: ee.y });
    if (trail.length > 36) trail.shift();

    ctx.clearRect(0, 0, width, height);

    const bgGrad = ctx.createRadialGradient(base.x + 90, base.y - 90, 20, base.x + 90, base.y - 60, width * 0.9);
    bgGrad.addColorStop(0, `rgba(${accent.rgb}, 0.09)`);
    bgGrad.addColorStop(0.55, '#111318');
    bgGrad.addColorStop(1, '#090a0d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 28; x < width; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 28; y < height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Glowing DROP ZONE Portal
    ctx.save();
    ctx.translate(portal.x, portal.y);
    const pr = portal.r + portalPulse * 8;
    const pHalo = ctx.createRadialGradient(0, 0, 4, 0, 0, pr * 1.9);
    pHalo.addColorStop(0, `rgba(${accent.rgb}, ${0.28 + portalPulse * 0.35})`);
    pHalo.addColorStop(1, `rgba(${accent.rgb}, 0)`);
    ctx.fillStyle = pHalo;
    ctx.beginPath(); ctx.arc(0, 0, pr * 1.9, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(sec * 0.9);
    ctx.strokeStyle = accent.hex;
    ctx.lineWidth = grabbedOrb ? 2.2 : 1.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-sec * 1.8);
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.45)`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, pr * 0.65, 0, Math.PI * 1.3); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = accent.hex;
    ctx.font = '700 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DROP', portal.x, portal.y);
    ctx.restore();

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 2.8;
      rp.life -= 0.035;
      if (rp.life <= 0) { ripples.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.gold ? `rgba(255, 224, 102, ${rp.life * 0.85})` : `rgba(${accent.rgb}, ${rp.life * 0.7})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    if (trail.length > 3) {
      for (let i = 1; i < trail.length; i++) {
        ctx.strokeStyle = `rgba(${accent.rgb}, ${(i / trail.length) * 0.6})`;
        ctx.lineWidth = 1.2 + (i / trail.length) * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
    }

    orbs.forEach((orb) => {
      const isHeld = orb === grabbedOrb;
      const pulse = 1 + Math.sin(sec * 3.5 + orb.phase) * 0.12;
      const drawR = orb.r * (isHeld ? 1.15 : pulse);
      const colHex = orb.bonus ? '#ffe066' : accent.hex;
      const colRgb = orb.bonus ? '255, 224, 102' : accent.rgb;

      ctx.save();
      const halo = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, drawR * 2.7);
      halo.addColorStop(0, `rgba(${colRgb}, ${isHeld ? 0.65 : 0.35})`);
      halo.addColorStop(1, `rgba(${colRgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(orb.x, orb.y, drawR * 2.7, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, drawR, 0, Math.PI * 2);
      ctx.fillStyle = isHeld ? colHex : '#1b1e25';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = colHex;
      ctx.stroke();

      ctx.fillStyle = isHeld ? '#0a0a0a' : colHex;
      ctx.font = '700 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(orb.label, orb.x, orb.y + 0.5);
      ctx.restore();
    });

    ctx.save();
    ctx.fillStyle = '#1b1e25';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(base.x - 28, base.y + 4, 56, 14, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent.hex;
    ctx.fillRect(base.x - 16, base.y + 10, 32, 2.5);
    ctx.restore();

    const linkWidths = [15, 13, 11, 9, 7];
    for (let i = 0; i < NUM_LINKS; i++) {
      drawMachinedLink(joints[i], joints[i + 1], linkWidths[i], Math.max(5, linkWidths[i] - 2.5), accent, i === NUM_LINKS - 1);
    }
    for (let i = 0; i < NUM_LINKS; i++) {
      const ang = Math.atan2(joints[i].y - joints[i + 1].y, joints[i + 1].x - joints[i].x);
      drawServoJoint(joints[i], i === 0 ? 10.5 : Math.max(5.5, 8.8 - i * 0.8), -ang, accent, i === 0);
    }

    drawGripper(ee, wristAngle, gripOpenness, accent);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx; sp.y += sp.vy;
      sp.vx *= 0.93; sp.vy *= 0.93;
      sp.life -= 0.036;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = sp.gold ? `rgba(255, 224, 102, ${sp.life})` : `rgba(${accent.rgb}, ${sp.life})`;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 2.2 * sp.life + 0.5, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 0.9;
      p.life -= 0.018;
      if (p.life <= 0) { popups.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      ctx.fillStyle = p.gold ? '#ffe066' : accent.hex;
      ctx.font = '700 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    if (teleGrip) {
      teleGrip.textContent = grabbedOrb ? (grabbedOrb.bonus ? 'HOLD [★]' : 'HOLDING') : pointerDown ? 'CLAMP' : 'OPEN';
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

// ============================================================================
// Command Palette (Ctrl+K / Cmd+K)
// ============================================================================
function getCommands() {
  return [
    { label: t('cmdGoExp'), tag: '#01', run: () => document.querySelector('#experience').scrollIntoView() },
    { label: t('cmdGoProj'), tag: '#02', run: () => document.querySelector('#projects').scrollIntoView() },
    { label: t('cmdGoPatents'), tag: '#03', run: () => document.querySelector('#patents').scrollIntoView() },
    { label: t('cmdCopyGmail'), tag: 'COPY', run: () => copyEmail('ziqinsun670@gmail.com') },
    { label: t('cmdCopySysu'), tag: 'COPY', run: () => copyEmail('zunzq7@mail2.sysu.edu.cn') },
    { label: t('cmdOpenGithub'), tag: 'LINK', run: () => window.open(PROFILE.githubUrl, '_blank', 'noopener') },
    { label: t('cmdShuffleAccent'), tag: 'COLOR', run: () => shiftAccentHue(false) },
    { label: t('cmdToggleTheme'), tag: 'THEME', run: toggleTheme },
    { label: t('cmdToggleLang'), tag: 'LANG', run: toggleLang },
  ];
}

function renderCmdList(query = '') {
  const q = query.trim().toLowerCase();
  const items = getCommands().filter((c) => !q || c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
  state.cmdSelectedIndex = Math.min(state.cmdSelectedIndex, Math.max(0, items.length - 1));

  $('#cmdList').innerHTML = items
    .map(
      (item, i) => `
      <li>
        <button class="cmd-item ${i === state.cmdSelectedIndex ? 'is-selected' : ''}" data-cmd-idx="${i}" type="button">
          <span>${item.label}</span>
          <span class="cmd-tag">${item.tag}</span>
        </button>
      </li>`
    )
    .join('');

  $('#cmdList')._items = items;
}

function openCmd() {
  const modal = $('#cmdModal');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  $('#cmdInput').value = '';
  state.cmdSelectedIndex = 0;
  renderCmdList('');
  setTimeout(() => $('#cmdInput').focus(), 20);
}

function closeCmd() {
  const modal = $('#cmdModal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function setupCommandPalette() {
  $('#cmdTrigger').addEventListener('click', openCmd);
  $('#cmdModal').addEventListener('click', (e) => {
    if (e.target === $('#cmdModal')) closeCmd();
  });

  $('#cmdInput').addEventListener('input', (e) => {
    state.cmdSelectedIndex = 0;
    renderCmdList(e.target.value);
  });

  $('#cmdList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cmd-idx]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-cmd-idx'));
    const items = $('#cmdList')._items || [];
    if (items[idx]) {
      closeCmd();
      items[idx].run();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if ($('#cmdModal').classList.contains('is-open')) closeCmd();
      else openCmd();
      return;
    }

    if (e.key === 'Escape') {
      closeLightbox();
      closeCmd();
      closeProjectModal();
      return;
    }

    if ($('#cmdModal').classList.contains('is-open')) {
      const items = $('#cmdList')._items || [];
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.cmdSelectedIndex = (state.cmdSelectedIndex + 1) % Math.max(1, items.length);
        renderCmdList($('#cmdInput').value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.cmdSelectedIndex = (state.cmdSelectedIndex - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
        renderCmdList($('#cmdInput').value);
      } else if (e.key === 'Enter' && items[state.cmdSelectedIndex]) {
        e.preventDefault();
        closeCmd();
        items[state.cmdSelectedIndex].run();
      }
    }
  });
}

// ============================================================================
// Scroll Progress, Reveal & Active Nav
// ============================================================================
function setupScrollEffects() {
  const nav = $('.site-nav');
  const progress = $('#scrollProgress');

  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${docHeight > 0 ? (scrollTop / docHeight) * 100 : 0}%`;
      nav.classList.toggle('is-scrolled', scrollTop > 16);
    },
    { passive: true }
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.1 }
  );
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  const navLinks = $$('.nav-links a');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
        }
      });
    },
    { rootMargin: '-35% 0px -50% 0px' }
  );
  $$('section[id]').forEach((sec) => sectionObserver.observe(sec));
}

// ============================================================================
// Bootstrap
// ============================================================================
function init() {
  renderAll();

  // mhouge.dk interactive highlight shift + playful sparkle burst on click
  $('#hiTrigger').addEventListener('mouseenter', () => shiftAccentHue(false));
  $('#hiTrigger').addEventListener('click', (e) => {
    shiftAccentHue(false);
    spawnSparkles(e.clientX, e.clientY);
  });
  $('#accentBtn').addEventListener('click', (e) => {
    shiftAccentHue(false);
    spawnSparkles(e.clientX, e.clientY);
  });

  // Dual email one-click copy + Lightbox trigger
  document.addEventListener('click', (e) => {
    const emailBtn = e.target.closest('[data-copy-email]');
    if (emailBtn) {
      copyEmail(emailBtn.getAttribute('data-copy-email'));
      return;
    }
    const lbTrigger = e.target.closest('[data-lightbox-src]');
    if (lbTrigger) {
      openLightbox(lbTrigger.getAttribute('data-lightbox-src'), lbTrigger.getAttribute('data-lightbox-cap') || '');
    }
  });

  // Gallery layout switcher (Fluid Bento Collage <-> Polaroid Scatter)
  $('#galleryLayoutSwitch').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gallery-layout]');
    if (!btn) return;
    const layout = btn.getAttribute('data-gallery-layout');
    $('#galleryGrid').setAttribute('data-layout', layout);
    $$('[data-gallery-layout]').forEach((b) => b.classList.toggle('is-active', b === btn));
  });

  // Full-page silky cursor spotlight (整网页鼠标追光) + per-card Liquid Glass sheen
  const cursorGlow = $('#cursorGlow');
  let glowTargetX = window.innerWidth * 0.5;
  let glowTargetY = window.innerHeight * 0.35;
  let glowX = glowTargetX;
  let glowY = glowTargetY;

  document.addEventListener('pointermove', (e) => {
    glowTargetX = e.clientX;
    glowTargetY = e.clientY;
    if (cursorGlow && !cursorGlow.classList.contains('is-active')) {
      cursorGlow.classList.add('is-active');
    }
    const card = e.target.closest('.glass-card');
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
  });

  document.addEventListener('pointerleave', () => {
    if (cursorGlow) cursorGlow.classList.remove('is-active');
  });

  function animateCursorGlow() {
    if (cursorGlow) {
      glowX += (glowTargetX - glowX) * 0.14;
      glowY += (glowTargetY - glowY) * 0.14;
      cursorGlow.style.transform = `translate3d(${glowX - 290}px, ${glowY - 290}px, 0)`;
    }
    requestAnimationFrame(animateCursorGlow);
  }
  requestAnimationFrame(animateCursorGlow);

  // Sphinx-inspired Floating Dock controls & gentle auto-rotation
  let dockPaused = false;
  $('#sxDock').addEventListener('mouseenter', () => { dockPaused = true; });
  $('#sxDock').addEventListener('mouseleave', () => { dockPaused = false; });
  $('#sxDockPrev').addEventListener('click', () => {
    state.dockIndex = (state.dockIndex - 1 + PROFILE.dockUpdates.length) % PROFILE.dockUpdates.length;
    renderDock();
  });
  $('#sxDockNext').addEventListener('click', () => {
    state.dockIndex = (state.dockIndex + 1) % PROFILE.dockUpdates.length;
    renderDock();
  });
  $('#sxDockClose').addEventListener('click', () => {
    state.dockDismissed = true;
    renderDock();
  });
  $('#sxDockAction').addEventListener('click', () => {
    const item = PROFILE.dockUpdates[state.dockIndex % PROFILE.dockUpdates.length];
    if (item.action === 'copy-gmail') {
      copyEmail('ziqinsun670@gmail.com');
    } else if (item.action.startsWith('#')) {
      const target = document.querySelector(item.action);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  });
  setInterval(() => {
    if (!dockPaused && !state.dockDismissed && state.projectView !== 'list') {
      state.dockIndex = (state.dockIndex + 1) % PROFILE.dockUpdates.length;
      renderDock();
    }
  }, 5500);

  $('#lightboxClose').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', (e) => {
    if (e.target === $('#lightbox')) closeLightbox();
  });

  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#langBtn').addEventListener('click', toggleLang);

  $('#modalClose').addEventListener('click', closeProjectModal);
  $('#projectModal').addEventListener('click', (e) => {
    if (e.target === $('#projectModal')) closeProjectModal();
  });

  setupProjectsRail();
  setupIKCanvas();
  setupCommandPalette();
  setupScrollEffects();
}

init();
