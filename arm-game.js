// ============================================================================
// 5-DOF Robotic Arm · Pick & Drop Challenge
// Modes   : 挑战 play (30s timed round) · 自由 free (sandbox) · 演示 demo (autopilot)
// Controls: hold mouse / touch / Space to grab · release to drop · fling to trick-shot
//           R = restart round · Enter = start round
// ============================================================================

const TAU = Math.PI * 2;
const ROUND_SECONDS = 30;
const COMBO_WINDOW = 3.5;
const MAX_MULT = 5;
const ORB_COUNT = 4;
const BEST_KEY = 'ziqin_arm_best_v2';
const GOLD = { hex: '#ffe066', rgb: '255, 224, 102' };
const GLITCH = { hex: '#9aa0ab', rgb: '154, 160, 171' };
const WHITE = { hex: '#fefdfc', rgb: '254, 253, 252' };
const LINK_RATIOS = [0.27, 0.235, 0.205, 0.17, 0.12];
const PORTAL_SPOTS = [
  [0.8, 0.62],
  [0.72, 0.24],
  [0.48, 0.2],
  [0.88, 0.42],
  [0.6, 0.48],
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function initArmGame({ t }) {
  const stage = document.getElementById('ikStage');
  const viewport = document.getElementById('armViewport');
  const canvas = document.getElementById('ikCanvas');
  const seg = document.getElementById('armModeSeg');
  if (!stage || !viewport || !canvas) return;

  const ctx = canvas.getContext('2d');
  const byId = (id) => document.getElementById(id);
  const ui = {
    overlay: byId('armOverlay'),
    startCard: byId('armStartCard'),
    resultCard: byId('armResultCard'),
    modeTag: byId('armModeTag'),
    timeWrap: byId('armTimeWrap'),
    timeVal: byId('armTime'),
    timeBar: byId('armTimeBar'),
    score: byId('armScore'),
    comboChip: byId('armComboChip'),
    comboText: byId('armComboText'),
    comboBar: byId('armComboBar'),
    statScore: byId('teleScore'),
    statCombo: byId('teleCombo'),
    statBest: byId('teleBest'),
    statGrip: byId('teleGrip'),
    resScore: byId('armResScore'),
    resBest: byId('armResBest'),
    resNew: byId('armResNew'),
    resDelivered: byId('armResDelivered'),
    resCombo: byId('armResCombo'),
    resTrick: byId('armResTrick'),
  };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const N = LINK_RATIOS.length;
  let W = 440;
  let H = 360;
  let reach = 300;
  let lengths = LINK_RATIOS.map((r) => r * reach);
  const joints = Array.from({ length: N + 1 }, () => ({ x: 0, y: 0 }));
  const trail = [];

  const game = {
    mode: 'play',
    phase: 'ready', // ready | countdown | running | over | free | demo
    score: 0,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    delivered: 0,
    tricks: 0,
    timeLeft: ROUND_SECONDS,
    countdown: 0,
    best: Number(localStorage.getItem(BEST_KEY) || 0),
  };

  const orbs = [];
  const sparks = [];
  const rings = [];
  const popups = [];
  const portal = { x: 0, y: 0, tx: 0, ty: 0, r: 30, pulse: 0, idx: 0 };
  const input = { x: 0, y: 0, inside: false, down: false };
  const target = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  const eeVel = { x: 0, y: 0 };
  const auto = { orb: null, timer: 0, throwIt: false };
  let held = null;
  let magnet = null;
  let grip = 1;
  let wrist = -0.5;
  let shake = 0;
  let accent = readAccent();
  let frame = 0;
  let initialized = false;

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function readAccent() {
    const s = getComputedStyle(document.documentElement);
    return {
      hex: s.getPropertyValue('--accent').trim() || '#ebf97b',
      rgb: s.getPropertyValue('--accent-rgb').trim() || '235, 249, 123',
    };
  }

  function getBase() {
    return { x: W * 0.13, y: H * 0.88 };
  }

  function tip() {
    return joints[N];
  }

  function clampToReach(x, y, k = 0.97) {
    const b = getBase();
    let cx = clamp(x, 22, W - 22);
    let cy = clamp(y, 22, b.y);
    const dx = cx - b.x;
    const dy = cy - b.y;
    const d = Math.hypot(dx, dy);
    const m = reach * k;
    if (d > m) {
      cx = b.x + (dx / d) * m;
      cy = b.y + (dy / d) * m;
    }
    return { x: cx, y: cy };
  }

  function controller() {
    const p = game.phase;
    if (p === 'running' || p === 'countdown') return 'user';
    if (p === 'free') return input.inside || input.down ? 'user' : 'auto';
    return 'auto';
  }

  function orbColor(o) {
    if (o.type === 'gold') return GOLD;
    if (o.type === 'glitch') return GLITCH;
    return accent;
  }

  function toneRgb(tone) {
    if (tone === 'gold') return GOLD.rgb;
    if (tone === 'bad') return GLITCH.rgb;
    if (tone === 'white') return WHITE.rgb;
    return accent.rgb;
  }

  function burst(x, y, n, tone) {
    const rgb = toneRgb(tone);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const spd = 90 + Math.random() * 220;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, rgb });
    }
  }

  function ring(x, y, tone) {
    rings.push({ x, y, r: 6, life: 1, rgb: toneRgb(tone) });
  }

  function popup(x, y, text, tone, size = 12) {
    popups.push({ x, y, text, life: 1, rgb: toneRgb(tone), size });
  }

  // --------------------------------------------------------------------------
  // World setup
  // --------------------------------------------------------------------------
  function placePortal(idx, instant) {
    const spot = PORTAL_SPOTS[idx % PORTAL_SPOTS.length];
    const p = clampToReach(W * spot[0], H * spot[1], 0.86);
    portal.tx = p.x;
    portal.ty = p.y;
    if (instant) {
      portal.x = p.x;
      portal.y = p.y;
    }
  }

  function spawnOrb() {
    const b = getBase();
    const running = game.phase === 'running';
    let type = 'normal';
    const roll = Math.random();
    if (roll < 0.2) type = 'gold';
    else if (running && roll < 0.38 && !orbs.some((o) => o.type === 'glitch')) type = 'glitch';

    for (let k = 0; k < 40; k++) {
      const ang = -0.1 - Math.random() * 1.38;
      const d = reach * (0.34 + Math.random() * 0.56);
      const x = b.x + Math.cos(ang) * d;
      const y = b.y + Math.sin(ang) * d;
      if (x < 30 || x > W - 30 || y < 34 || y > b.y - 20) continue;
      if (Math.hypot(x - portal.tx, y - portal.ty) < portal.r + 54) continue;
      if (orbs.some((o) => Math.hypot(o.x - x, o.y - y) < 46)) continue;
      const life = running ? 6.5 + Math.random() * 3 : Infinity;
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 16,
        r: type === 'gold' ? 11 : 9.5,
        type,
        life,
        maxLife: life,
        born: 0,
        phase: Math.random() * TAU,
        thrown: false,
        from: null,
        label: type === 'gold' ? '★' : type === 'glitch' ? '✕' : String(1 + Math.floor(Math.random() * 9)),
      };
    }
    return null;
  }

  function fillOrbs() {
    while (orbs.length < ORB_COUNT) {
      const o = spawnOrb();
      if (!o) break;
      orbs.push(o);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const b = getBase();
    reach = Math.hypot(W - 34 - b.x, b.y - 34) * 0.93;
    lengths = LINK_RATIOS.map((r) => r * reach);
    portal.r = clamp(W * 0.068, 26, 34);

    joints[0] = { x: b.x, y: b.y };
    for (let i = 1; i <= N; i++) {
      joints[i] = {
        x: joints[i - 1].x + lengths[i - 1] * 0.62,
        y: joints[i - 1].y - lengths[i - 1] * 0.78,
      };
    }
    const e = tip();
    const c = clampToReach(e.x, e.y);
    aim.x = target.x = c.x;
    aim.y = target.y = c.y;
    placePortal(portal.idx, true);

    orbs.forEach((o) => {
      const p = clampToReach(o.x, o.y, 0.95);
      o.x = p.x;
      o.y = p.y;
    });

    if (!initialized) {
      initialized = true;
      setMode('play');
    }
  }

  // --------------------------------------------------------------------------
  // Game flow
  // --------------------------------------------------------------------------
  function resetRound() {
    Object.assign(game, {
      score: 0,
      combo: 0,
      comboTimer: 0,
      maxCombo: 0,
      delivered: 0,
      tricks: 0,
      timeLeft: ROUND_SECONDS,
      countdown: 0,
    });
    portal.idx = 0;
    placePortal(0, false);
  }

  function setSeg(mode) {
    if (!seg) return;
    const btns = Array.from(seg.querySelectorAll('[data-arm-mode]'));
    btns.forEach((b, i) => {
      const on = b.dataset.armMode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) seg.style.setProperty('--i', String(i));
    });
  }

  function showOverlay(which) {
    ui.overlay.classList.toggle('is-visible', Boolean(which));
    ui.startCard.hidden = which !== 'start';
    ui.resultCard.hidden = which !== 'result';
  }

  function setMode(mode) {
    game.mode = mode;
    setSeg(mode);
    releaseHeld(false);
    input.down = false;
    auto.orb = null;
    resetRound();
    if (mode === 'play') {
      game.phase = 'ready';
      showOverlay('start');
    } else if (mode === 'free') {
      game.phase = 'free';
      showOverlay(null);
    } else {
      game.phase = 'demo';
      showOverlay(null);
    }
    orbs.length = 0;
    fillOrbs();
  }

  function startRound() {
    game.mode = 'play';
    setSeg('play');
    releaseHeld(false);
    input.down = false;
    auto.orb = null;
    resetRound();
    orbs.length = 0;
    game.phase = 'countdown';
    game.countdown = 3;
    fillOrbs();
    showOverlay(null);
    viewport.focus({ preventScroll: true });
  }

  function endRound() {
    releaseHeld(false);
    input.down = false;
    game.phase = 'over';
    const isNew = game.score > game.best && game.score > 0;
    if (isNew) {
      game.best = game.score;
      localStorage.setItem(BEST_KEY, String(game.best));
    }
    ui.resScore.textContent = String(game.score);
    ui.resBest.textContent = String(game.best);
    ui.resNew.hidden = !isNew;
    ui.resDelivered.textContent = String(game.delivered);
    ui.resCombo.textContent = `×${game.maxCombo}`;
    ui.resTrick.textContent = String(game.tricks);
    showOverlay('result');
  }

  function bumpScore() {
    ui.score.classList.remove('is-bump');
    void ui.score.offsetWidth;
    ui.score.classList.add('is-bump');
  }

  // --------------------------------------------------------------------------
  // Grab / release / scoring
  // --------------------------------------------------------------------------
  function magnetRadius() {
    return Math.max(34, reach * 0.11);
  }

  function findMagnet() {
    const e = tip();
    let best = null;
    let bd = magnetRadius();
    for (const o of orbs) {
      if (o === held) continue;
      const d = dist(e, o);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    return best;
  }

  function grab(o) {
    held = o;
    o.thrown = false;
    o.vx = 0;
    o.vy = 0;
    const tone = o.type === 'gold' ? 'gold' : o.type === 'glitch' ? 'bad' : 'accent';
    burst(o.x, o.y, 10, tone);
    ring(o.x, o.y, tone);
  }

  function releaseHeld(fling) {
    if (!held) return;
    const o = held;
    held = null;
    if (dist(o, portal) < portal.r + 8) {
      deliver(o, 'dunk');
      return;
    }
    if (fling) {
      let vx = eeVel.x * 1.15;
      let vy = eeVel.y * 1.15;
      const sp = Math.hypot(vx, vy);
      const cap = 950;
      if (sp > cap) {
        vx *= cap / sp;
        vy *= cap / sp;
      }
      o.vx = vx;
      o.vy = vy;
      o.thrown = sp > 170;
      o.from = { x: o.x, y: o.y };
    }
  }

  function pressGrip() {
    input.down = true;
    if (held) return;
    const o = findMagnet();
    if (o) grab(o);
    else ring(tip().x, tip().y, 'white');
  }

  function releaseGrip() {
    input.down = false;
    releaseHeld(true);
  }

  function deliver(o, how) {
    const i = orbs.indexOf(o);
    if (i !== -1) orbs.splice(i, 1);
    if (held === o) held = null;
    if (auto.orb === o) auto.orb = null;
    portal.pulse = 1;

    const scoring = game.phase === 'running' || (game.phase === 'free' && controller() === 'user');
    const px = portal.x;
    const py = portal.y;

    if (o.type === 'glitch') {
      if (scoring) {
        game.combo = 0;
        game.comboTimer = 0;
        if (game.phase === 'running') {
          game.timeLeft = Math.max(0, game.timeLeft - 3);
          popup(px, py - 32, '−3s  GLITCH', 'bad', 13);
        } else {
          popup(px, py - 32, 'GLITCH', 'bad', 13);
        }
        shake = 9;
      }
      burst(px, py, 18, 'bad');
      ring(px, py, 'bad');
    } else {
      const tone = o.type === 'gold' ? 'gold' : 'accent';
      if (scoring) {
        game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
        game.comboTimer = COMBO_WINDOW;
        game.maxCombo = Math.max(game.maxCombo, game.combo);
        const mult = Math.min(game.combo, MAX_MULT);
        let pts = (o.type === 'gold' ? 300 : 100) * mult;
        if (how === 'throw') {
          pts = Math.round(pts * 1.5);
          game.tricks += 1;
        }
        game.score += pts;
        game.delivered += 1;
        const head = how === 'throw' ? 'TRICK SHOT  ' : '';
        popup(px, py - 32, `${head}+${pts}${mult > 1 ? `  ×${mult}` : ''}`, how === 'throw' ? 'gold' : tone, 13);
        if (o.type === 'gold' && game.phase === 'running') {
          game.timeLeft += 2;
          popup(px, py - 52, '+2s', 'gold', 12);
        }
        if (game.combo >= 3) shake = Math.min(10, 2 + game.combo * 1.5);
        bumpScore();
        if (game.phase === 'running' && game.delivered % 4 === 0) {
          portal.idx += 1;
          placePortal(portal.idx, false);
          popup(portal.tx, portal.ty - 40, 'PORTAL SHIFT', 'white', 10);
        }
      } else {
        popup(px, py - 32, how === 'throw' ? 'NICE SHOT' : 'DELIVERED', tone, 11);
      }
      burst(px, py, o.type === 'gold' ? 26 : 16, tone);
      ring(px, py, tone);
    }
    fillOrbs();
  }

  // --------------------------------------------------------------------------
  // Autopilot (attract mode / demo)
  // --------------------------------------------------------------------------
  function autopilot(dt) {
    auto.timer += dt;
    const e = tip();
    if (!held) {
      if (!auto.orb || !orbs.includes(auto.orb)) {
        let best = null;
        let bd = Infinity;
        for (const o of orbs) {
          if (o.type === 'glitch') continue;
          const d = dist(e, o);
          if (d < bd) {
            bd = d;
            best = o;
          }
        }
        auto.orb = best;
        auto.timer = 0;
        auto.throwIt = Math.random() < 0.4;
      }
      if (!auto.orb) {
        const b = getBase();
        target.x = b.x + reach * 0.5;
        target.y = b.y - reach * 0.5;
        return;
      }
      target.x = auto.orb.x;
      target.y = auto.orb.y;
      if (dist(e, auto.orb) < 14 || auto.timer > 2.6) {
        grab(auto.orb);
        auto.timer = 0;
      }
      return;
    }

    if (auto.throwIt) {
      const b = getBase();
      const dx = b.x + reach * 0.35 - portal.x;
      const dy = b.y - reach * 0.55 - portal.y;
      const d = Math.hypot(dx, dy) || 1;
      const off = Math.min(150, d);
      const launch = clampToReach(portal.x + (dx / d) * off, portal.y + (dy / d) * off, 0.9);
      target.x = launch.x;
      target.y = launch.y;
      if (dist(e, launch) < 18 || auto.timer > 2.4) {
        const o = held;
        held = null;
        const vx = portal.x - o.x;
        const vy = portal.y - o.y;
        const vd = Math.hypot(vx, vy) || 1;
        o.vx = (vx / vd) * 560;
        o.vy = (vy / vd) * 560;
        o.thrown = true;
        o.from = { x: o.x, y: o.y };
        auto.orb = null;
        auto.timer = 0;
      }
    } else {
      target.x = portal.x;
      target.y = portal.y;
      if (auto.timer > 3.2) {
        releaseHeld(false);
        auto.orb = null;
        auto.timer = 0;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Simulation
  // --------------------------------------------------------------------------
  function solveIK(tx, ty) {
    const b = getBase();
    const c = clampToReach(tx, ty, 0.985);
    // gentle elbow-up bias keeps the arm looking natural
    for (let i = 1; i < N; i++) joints[i].y -= 0.6;
    for (let it = 0; it < 10; it++) {
      joints[N].x = c.x;
      joints[N].y = c.y;
      for (let i = N - 1; i >= 0; i--) {
        const vx = joints[i].x - joints[i + 1].x;
        const vy = joints[i].y - joints[i + 1].y;
        const d = Math.hypot(vx, vy) || 1;
        joints[i].x = joints[i + 1].x + (vx / d) * lengths[i];
        joints[i].y = joints[i + 1].y + (vy / d) * lengths[i];
      }
      joints[0].x = b.x;
      joints[0].y = b.y;
      for (let i = 1; i <= N; i++) {
        const vx = joints[i].x - joints[i - 1].x;
        const vy = joints[i].y - joints[i - 1].y;
        const d = Math.hypot(vx, vy) || 1;
        joints[i].x = joints[i - 1].x + (vx / d) * lengths[i - 1];
        joints[i].y = joints[i - 1].y + (vy / d) * lengths[i - 1];
      }
    }
  }

  function updateOrbs(dt) {
    const running = game.phase === 'running';
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      if (!o) continue;
      o.born = Math.min(1, o.born + dt * 2.6);
      if (o === held) continue;

      const sp = Math.hypot(o.vx, o.vy);
      if (o.thrown) {
        const f = Math.pow(0.42, dt);
        o.vx *= f;
        o.vy *= f;
        if (sp < 60) o.thrown = false;
      } else {
        o.vx += (Math.random() - 0.5) * 30 * dt;
        o.vy += (Math.random() - 0.5) * 30 * dt;
        const maxS = o.type === 'glitch' ? 30 : 20;
        if (Math.hypot(o.vx, o.vy) > maxS) {
          const f = Math.pow(0.3, dt);
          o.vx *= f;
          o.vy *= f;
        }
      }

      o.x += o.vx * dt;
      o.y += o.vy * dt;

      const floorY = getBase().y + 12;
      if (o.x < o.r + 4) { o.x = o.r + 4; o.vx = Math.abs(o.vx) * 0.72; }
      if (o.x > W - o.r - 4) { o.x = W - o.r - 4; o.vx = -Math.abs(o.vx) * 0.72; }
      if (o.y < o.r + 4) { o.y = o.r + 4; o.vy = Math.abs(o.vy) * 0.72; }
      if (o.y > floorY - o.r) { o.y = floorY - o.r; o.vy = -Math.abs(o.vy) * 0.72; }

      if (!o.thrown) {
        const c = clampToReach(o.x, o.y, 0.95);
        o.vx += (c.x - o.x) * 2;
        o.vy += (c.y - o.y) * 2;
      }

      const dp = dist(o, portal);
      if (o.thrown && dp < portal.r) {
        const trick = o.from && dist(o.from, portal) > portal.r + 60;
        deliver(o, trick ? 'throw' : 'dunk');
        continue;
      }
      if (!o.thrown && dp < portal.r + 28 && dp > 0.01) {
        o.vx += ((o.x - portal.x) / dp) * 140 * dt;
        o.vy += ((o.y - portal.y) / dp) * 140 * dt;
      }

      if (running && Number.isFinite(o.life)) {
        o.life -= dt;
        if (o.life <= 0) {
          orbs.splice(i, 1);
          burst(o.x, o.y, 8, 'white');
          if (o.type !== 'glitch') popup(o.x, o.y - 16, 'MISS', 'bad', 10);
          if (auto.orb === o) auto.orb = null;
          fillOrbs();
        }
      }
    }
  }

  function update(dt) {
    frame += 1;
    if (frame % 30 === 0) accent = readAccent();

    if (game.phase === 'countdown') {
      game.countdown -= dt;
      if (game.countdown <= 0) {
        game.phase = 'running';
        game.timeLeft = ROUND_SECONDS;
        orbs.forEach((o) => {
          o.life = 7 + Math.random() * 3;
          o.maxLife = o.life;
        });
        popup(W / 2, H / 2 + 10, 'GO!', 'accent', 30);
      }
    } else if (game.phase === 'running') {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        endRound();
      }
    }

    if (game.comboTimer > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) {
        game.comboTimer = 0;
        game.combo = 0;
      }
    }

    const user = controller() === 'user';
    if (user) {
      const c = clampToReach(input.x, input.y, 0.985);
      target.x = c.x;
      target.y = c.y;
      if (input.down && !held) {
        const o = findMagnet();
        if (o) grab(o);
      }
    } else {
      autopilot(dt);
    }
    magnet = !held && user ? findMagnet() : null;

    const k = 1 - Math.pow(user ? 0.00001 : 0.004, dt);
    aim.x += (target.x - aim.x) * k;
    aim.y += (target.y - aim.y) * k;

    const prev = { x: tip().x, y: tip().y };
    solveIK(aim.x, aim.y);
    const e = tip();
    const inv = 1 / Math.max(dt, 1e-3);
    eeVel.x += ((e.x - prev.x) * inv - eeVel.x) * 0.4;
    eeVel.y += ((e.y - prev.y) * inv - eeVel.y) * 0.4;
    const pj = joints[N - 1];
    wrist = Math.atan2(e.y - pj.y, e.x - pj.x);

    const closed = held || (input.down && user);
    grip += ((closed ? 0.1 : 1) - grip) * (1 - Math.pow(0.0001, dt));

    if (held) {
      held.x = e.x + Math.cos(wrist) * 16;
      held.y = e.y + Math.sin(wrist) * 16;
      if (dist(held, portal) < portal.r * 0.8) deliver(held, 'dunk');
    }

    const pk = 1 - Math.pow(0.02, dt);
    portal.x += (portal.tx - portal.x) * pk;
    portal.y += (portal.ty - portal.y) * pk;
    portal.pulse = Math.max(0, portal.pulse - dt * 2);

    updateOrbs(dt);

    trail.push({ x: e.x, y: e.y });
    if (trail.length > 26) trail.shift();
    shake = Math.max(0, shake - dt * 30);
  }

  // --------------------------------------------------------------------------
  // Rendering
  // --------------------------------------------------------------------------
  function drawBackdrop() {
    const b = getBase();
    const g = ctx.createRadialGradient(
      b.x + reach * 0.45, b.y - reach * 0.55, 10,
      b.x + reach * 0.45, b.y - reach * 0.4, Math.max(W, H)
    );
    g.addColorStop(0, `rgba(${accent.rgb}, 0.075)`);
    g.addColorStop(0.5, '#101115');
    g.addColorStop(1, '#090a0c');
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 28; x < W; x += 28) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 28; y < H; y += 28) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.moveTo(0, b.y + 19.5);
    ctx.lineTo(W, b.y + 19.5);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3, 7]);
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.16)`;
    ctx.beginPath();
    ctx.arc(b.x, b.y, reach * 0.985, -Math.PI / 2 - 0.15, 0.08);
    ctx.stroke();
    ctx.restore();
  }

  function drawPortal(sec) {
    const holding = Boolean(held);
    const pr = portal.r * (1 + portal.pulse * 0.3) * (holding ? 1.06 + Math.sin(sec * 6) * 0.03 : 1);
    const { x, y } = portal;

    const halo = ctx.createRadialGradient(x, y, 2, x, y, pr * 2.1);
    halo.addColorStop(0, `rgba(${accent.rgb}, ${0.2 + portal.pulse * 0.4 + (holding ? 0.12 : 0)})`);
    halo.addColorStop(1, `rgba(${accent.rgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, pr * 2.1, 0, TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(8, 9, 12, 0.78)';
    ctx.beginPath();
    ctx.arc(x, y, pr * 0.82, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sec * (holding ? 2.2 : 0.9));
    ctx.strokeStyle = accent.hex;
    ctx.lineWidth = holding ? 2.2 : 1.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, pr, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-sec * (holding ? 4 : 1.8));
    ctx.strokeStyle = `rgba(${accent.rgb}, 0.5)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.62, 0, Math.PI * 1.25);
    ctx.stroke();

    if (holding) {
      const pull = (sec * 1.6) % 1;
      ctx.strokeStyle = `rgba(${accent.rgb}, ${0.9 - pull * 0.8})`;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        const rr = pr * (1.75 - pull * 0.6);
        ctx.save();
        ctx.rotate(k * (Math.PI / 2) + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(rr + 5, -5);
        ctx.lineTo(rr, 0);
        ctx.lineTo(rr + 5, 5);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();

    ctx.fillStyle = accent.hex;
    ctx.font = '700 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DROP', x, y + 0.5);
  }

  function drawGuides(sec) {
    if (held && controller() === 'user') {
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.lineDashOffset = -sec * 30;
      ctx.strokeStyle = `rgba(${accent.rgb}, 0.38)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(held.x, held.y);
      ctx.lineTo(portal.x, portal.y);
      ctx.stroke();
      ctx.restore();
    }

    if (magnet) {
      const e = tip();
      const col = orbColor(magnet);
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = `rgba(${col.rgb}, 0.55)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(magnet.x, magnet.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.translate(magnet.x, magnet.y);
      ctx.rotate(sec * 2.5);
      const rr = magnet.r + 8;
      ctx.strokeStyle = col.hex;
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(0, 0, rr, k * (Math.PI / 2) + 0.2, k * (Math.PI / 2) + 0.9);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = `rgba(${col.rgb}, 0.92)`;
      ctx.font = '700 8.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(magnet.type === 'glitch' ? 'AVOID' : 'GRAB', magnet.x, magnet.y - magnet.r - 12);
    }
  }

  function drawTrail() {
    for (let i = 1; i < trail.length; i++) {
      ctx.strokeStyle = `rgba(${accent.rgb}, ${(i / trail.length) * 0.5})`;
      ctx.lineWidth = 1 + (i / trail.length) * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }
  }

  function drawOrbs(sec) {
    for (const o of orbs) {
      const col = orbColor(o);
      const isHeld = o === held;
      const s = easeOutBack(o.born);
      const r = Math.max(0.1, o.r * s * (isHeld ? 1.15 : 1 + Math.sin(sec * 3.4 + o.phase) * 0.08));
      let ox = o.x;
      let oy = o.y;
      if (o.type === 'glitch') {
        ox += (Math.random() - 0.5) * 1.6;
        oy += (Math.random() - 0.5) * 1.6;
      }

      let alpha = 1;
      if (Number.isFinite(o.life) && o.life < 2) alpha = 0.4 + 0.6 * Math.abs(Math.sin(sec * 10));

      ctx.save();
      ctx.globalAlpha = alpha;

      if (o.thrown) {
        ctx.strokeStyle = `rgba(${col.rgb}, 0.35)`;
        ctx.lineWidth = r * 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox - o.vx * 0.05, oy - o.vy * 0.05);
        ctx.lineTo(ox, oy);
        ctx.stroke();
      }

      const halo = ctx.createRadialGradient(ox, oy, 1, ox, oy, r * 2.7);
      halo.addColorStop(0, `rgba(${col.rgb}, ${isHeld ? 0.62 : o.type === 'glitch' ? 0.18 : 0.34})`);
      halo.addColorStop(1, `rgba(${col.rgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ox, oy, r * 2.7, 0, TAU);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, TAU);
      ctx.fillStyle = isHeld ? col.hex : '#15171c';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = col.hex;
      if (o.type === 'glitch') ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      if (Number.isFinite(o.life) && o.maxLife > 0) {
        const f = clamp(o.life / o.maxLife, 0, 1);
        ctx.strokeStyle = `rgba(${col.rgb}, 0.6)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ox, oy, r + 4, -Math.PI / 2, -Math.PI / 2 + f * TAU);
        ctx.stroke();
      }

      ctx.fillStyle = isHeld ? '#0a0a0a' : col.hex;
      ctx.font = '700 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, ox, oy + 0.5);
      ctx.restore();
    }
  }

  function drawMachinedLink(p1, p2, w1, w2, isWrist) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.translate(p1.x, p1.y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const grad = ctx.createLinearGradient(0, -w1, 0, w1);
    if (isWrist) {
      grad.addColorStop(0, `rgba(${accent.rgb}, 0.95)`);
      grad.addColorStop(1, `rgba(${accent.rgb}, 0.45)`);
    } else {
      grad.addColorStop(0, '#41454f');
      grad.addColorStop(0.35, '#262931');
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
    ctx.strokeStyle = isWrist ? `rgba(${accent.rgb}, 0.9)` : 'rgba(255, 255, 255, 0.2)';
    ctx.stroke();

    if (len > 28 && !isWrist) {
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(len - 10, 0);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.lineWidth = Math.max(2, w2 * 0.26);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, -w1 * 0.24);
      ctx.lineTo(len - 12, -w2 * 0.24);
      ctx.strokeStyle = `rgba(${accent.rgb}, 0.3)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawServoJoint(p, radius, rotAngle, isBase) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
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
      ctx.moveTo(Math.cos(a) * radius * 0.42, Math.sin(a) * radius * 0.42);
      ctx.lineTo(Math.cos(a) * radius * 0.8, Math.sin(a) * radius * 0.8);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, TAU);
    ctx.fillStyle = accent.hex;
    ctx.shadowColor = accent.hex;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  function drawGripper(e, angle, open) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(angle);

    if (open > 0.35) {
      const cone = ctx.createLinearGradient(0, 0, 44, 0);
      cone.addColorStop(0, `rgba(${accent.rgb}, 0.22)`);
      cone.addColorStop(1, `rgba(${accent.rgb}, 0)`);
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(44, -16 * open);
      ctx.lineTo(44, 16 * open);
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

    const spread = 3.5 + open * 7.5;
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
      ctx.arc(22, side * (spread - 3.2), 2.1, 0, TAU);
      ctx.fillStyle = accent.hex;
      ctx.fill();
    });
    ctx.restore();
  }

  function drawArm() {
    const b = getBase();
    const s = clamp(reach / 300, 0.85, 1.35);

    ctx.save();
    ctx.fillStyle = '#1a1c22';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(b.x - 30 * s, b.y + 5, 60 * s, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent.hex;
    ctx.fillRect(b.x - 17 * s, b.y + 11, 34 * s, 2.5);
    ctx.restore();

    const widths = [16, 14, 12, 10, 8].map((w) => w * s);
    for (let i = 0; i < N; i++) {
      drawMachinedLink(joints[i], joints[i + 1], widths[i], Math.max(5, widths[i] - 2.5 * s), i === N - 1);
    }
    for (let i = 0; i < N; i++) {
      const ang = Math.atan2(joints[i].y - joints[i + 1].y, joints[i + 1].x - joints[i].x);
      drawServoJoint(joints[i], (i === 0 ? 11 : Math.max(5.5, 9 - i * 0.8)) * s, -ang, i === 0);
    }
    drawGripper(tip(), wrist, grip);
  }

  function drawFx(dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += 150 * dt;
      rg.life -= dt * 2.2;
      if (rg.life <= 0) { rings.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, TAU);
      ctx.strokeStyle = `rgba(${rg.rgb}, ${rg.life * 0.75})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    const sf = Math.pow(0.04, dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= sf;
      sp.vy *= sf;
      sp.life -= dt * 1.7;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(${sp.rgb}, ${sp.life})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.2 * sp.life + 0.4, 0, TAU);
      ctx.fill();
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 36 * dt;
      p.life -= dt * 0.85;
      if (p.life <= 0) { popups.splice(i, 1); continue; }
      const age = 1 - p.life;
      const sc = 1 + 0.35 * Math.max(0, 1 - age * 8);
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.6);
      ctx.font = `800 ${Math.round(p.size * sc)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(8, 9, 12, 0.75)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = `rgb(${p.rgb})`;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  function drawReticle() {
    if (controller() !== 'user' || !input.inside) return;
    const b = getBase();
    const out = Math.hypot(input.x - b.x, input.y - b.y) > reach * 0.985 + 6 || input.y > b.y + 6;
    ctx.save();
    if (out) {
      const e = tip();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(input.x, input.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '700 8.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OUT OF REACH', input.x, input.y - 14);
    }
    const r = input.down ? 5 : 7;
    ctx.strokeStyle = input.down ? accent.hex : 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(input.x, input.y, r, 0, TAU);
    ctx.moveTo(input.x - r - 5, input.y);
    ctx.lineTo(input.x - r - 1, input.y);
    ctx.moveTo(input.x + r + 1, input.y);
    ctx.lineTo(input.x + r + 5, input.y);
    ctx.moveTo(input.x, input.y - r - 5);
    ctx.lineTo(input.x, input.y - r - 1);
    ctx.moveTo(input.x, input.y + r + 1);
    ctx.lineTo(input.x, input.y + r + 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawCountdown() {
    if (game.phase !== 'countdown') return;
    const n = Math.max(1, Math.ceil(game.countdown));
    const f = game.countdown - Math.floor(game.countdown);
    ctx.save();
    ctx.fillStyle = 'rgba(8, 9, 12, 0.35)';
    ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.globalAlpha = clamp(f * 2.2, 0, 1);
    ctx.font = `800 ${Math.round(54 + f * 26)}px ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent.hex;
    ctx.fillText(String(n), W / 2, H / 2);
    ctx.restore();
  }

  function draw(dt, sec) {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawBackdrop();
    drawPortal(sec);
    drawGuides(sec);
    drawTrail();
    drawOrbs(sec);
    drawArm();
    drawFx(dt);
    drawReticle();
    drawCountdown();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // DOM HUD sync (writes only on change)
  // --------------------------------------------------------------------------
  const cache = {};
  function put(node, key, val) {
    if (node && cache[key] !== val) {
      cache[key] = val;
      node.textContent = val;
    }
  }

  function fmtTime(s) {
    const v = Math.max(0, Math.ceil(s));
    return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
  }

  function syncUI() {
    const p = game.phase;
    const timed = p === 'running' || p === 'countdown';
    const left = p === 'countdown' ? ROUND_SECONDS : game.timeLeft;

    ui.timeWrap.classList.toggle('is-hidden', !timed);
    ui.timeWrap.classList.toggle('is-low', p === 'running' && game.timeLeft <= 8);
    put(ui.timeVal, 'time', fmtTime(left));
    const ratio = timed ? clamp(left / ROUND_SECONDS, 0, 1).toFixed(3) : '1';
    if (cache.bar !== ratio) {
      cache.bar = ratio;
      ui.timeBar.style.transform = `scaleX(${ratio})`;
    }

    const tag = timed ? 'LIVE' : p === 'free' ? t('armHudFree') : t('armHudDemo');
    put(ui.modeTag, 'tag', tag);
    ui.modeTag.classList.toggle('is-live', timed);

    put(ui.score, 'score', String(game.score));
    ui.score.classList.toggle('is-hidden', !(timed || p === 'free'));

    const showCombo = game.combo >= 2 && game.comboTimer > 0;
    ui.comboChip.classList.toggle('is-on', showCombo);
    put(ui.comboText, 'combo', `COMBO ×${Math.min(Math.max(game.combo, 1), MAX_MULT)}`);
    const cr = clamp(game.comboTimer / COMBO_WINDOW, 0, 1).toFixed(2);
    if (cache.cbar !== cr) {
      cache.cbar = cr;
      ui.comboBar.style.transform = `scaleX(${cr})`;
    }

    put(ui.statScore, 'sScore', String(game.score));
    put(ui.statCombo, 'sCombo', `×${Math.max(1, Math.min(game.combo, MAX_MULT))}`);
    put(ui.statBest, 'sBest', String(game.best));
    const user = controller() === 'user';
    let gripText = 'OPEN';
    if (held) gripText = held.type === 'gold' ? 'HOLD ★' : held.type === 'glitch' ? 'HOLD ✕' : 'HOLDING';
    else if (input.down && user) gripText = 'CLAMP';
    put(ui.statGrip, 'sGrip', gripText);
    viewport.classList.toggle('is-user', user && input.inside);
  }

  // --------------------------------------------------------------------------
  // Input
  // --------------------------------------------------------------------------
  function localPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  viewport.addEventListener('pointermove', (e) => {
    const p = localPos(e);
    input.x = p.x;
    input.y = p.y;
    input.inside = true;
  });

  viewport.addEventListener('pointerenter', (e) => {
    const p = localPos(e);
    input.x = p.x;
    input.y = p.y;
    input.inside = true;
  });

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.arm-overlay')) return;
    const p = localPos(e);
    input.x = p.x;
    input.y = p.y;
    input.inside = true;
    if (game.phase === 'demo') setMode('free');
    if (controller() !== 'user') return;
    e.preventDefault();
    if (viewport.setPointerCapture) {
      try { viewport.setPointerCapture(e.pointerId); } catch { /* noop */ }
    }
    pressGrip();
  });

  const endPointer = () => {
    if (input.down) releaseGrip();
  };
  viewport.addEventListener('pointerup', endPointer);
  viewport.addEventListener('pointercancel', endPointer);
  viewport.addEventListener('pointerleave', () => {
    input.inside = false;
    endPointer();
  });

  viewport.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-arm-action]');
    if (!btn) return;
    if (btn.dataset.armAction === 'start') startRound();
    else setMode('free');
  });

  if (seg) {
    seg.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-arm-mode]');
      if (!btn) return;
      setMode(btn.dataset.armMode);
    });
  }

  function isHot() {
    return input.inside || viewport.contains(document.activeElement) || document.activeElement === viewport;
  }

  window.addEventListener('keydown', (e) => {
    if (!isHot()) return;
    const el = e.target;
    if (el && el.closest && el.closest('input, textarea')) return;
    const onButton = el && el.closest && el.closest('button');
    if (e.code === 'Space' && !onButton) {
      e.preventDefault();
      if (!e.repeat && controller() === 'user' && !input.down) pressGrip();
    } else if (e.key === 'Enter' && !onButton && (game.phase === 'ready' || game.phase === 'over')) {
      e.preventDefault();
      startRound();
    } else if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      startRound();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && input.down) {
      e.preventDefault();
      releaseGrip();
    }
  });

  // --------------------------------------------------------------------------
  // Loop (pauses when off-screen or tab hidden)
  // --------------------------------------------------------------------------
  let last = performance.now();
  let rafId = 0;
  let visible = true;

  function loop(now) {
    rafId = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (initialized) {
      update(dt);
      draw(dt, now / 1000);
      syncUI();
    }
    if (visible && !document.hidden) rafId = requestAnimationFrame(loop);
  }

  function kick() {
    if (!rafId && visible && !document.hidden) {
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) kick();
    }, { threshold: 0.02 }).observe(stage);
  }
  document.addEventListener('visibilitychange', kick);

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  resize();
  kick();
}
