import { PROFILE, UI_TEXT } from './data.js?v=20261228';
import { initArmGame } from './arm-game.js?v=20261228';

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
  initArmGame({ t });
  setupCommandPalette();
  setupScrollEffects();
}

init();
