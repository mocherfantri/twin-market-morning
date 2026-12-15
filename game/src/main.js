// Twin Market Morning — a spot-the-difference game in five pictures.
// Two near-identical panels, seven differences each. Click either panel
// (a ghost cursor mirrors you on the twin), or steer the crosshair with
// the arrow keys and press Enter. H spends a hint, P pauses, M mutes.

import { LEVELS, PANEL, VIEW, HINTS_PER_LEVEL, SCORE } from './config.js';
import { drawScene } from './scenes.js';
import { Sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new Sound();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  state: 'title', // title | play | paused | complete | campaign
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  wrongMarks: [],
  particles: [],
  score: 0,
  campaignScore: 0,
  mistakes: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintUntil: 0,
  hintId: null,
  startedAt: 0,
  elapsed: 0,
  lastFindAt: 0,
  combo: 0,
  message: '',
  messageUntil: 0,
  completed: new Set(),
  stars: new Map(),
  mouse: { x: -99, y: -99, panel: null, px: 0, py: 0 },
  cross: { panel: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false },
  shakeUntil: 0,
  finalTime: 0,
  finalBonus: 0,
};

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  view.scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  view.ox = (canvas.width - VIEW.w * view.scale) / 2;
  view.oy = (canvas.height - VIEW.h * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

const level = () => LEVELS[game.levelIndex];
const remaining = () => level().diffs.length - game.found.size;
const now = () => performance.now() / 1000;

function announce(text) {
  statusEl.textContent = text;
}

function startLevel(index, keepCampaign = true) {
  game.levelIndex = index;
  game.state = 'play';
  game.found = new Set();
  game.foundAt = new Map();
  game.wrongMarks = [];
  game.particles = [];
  game.score = 0;
  if (!keepCampaign) game.campaignScore = 0;
  game.mistakes = 0;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.hintId = null;
  game.elapsed = 0;
  game.startedAt = now();
  game.lastFindAt = 0;
  game.combo = 0;
  game.message = `${level().name} — find ${level().diffs.length} differences`;
  game.messageUntil = now() + 3.2;
  game.cross = { panel: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false };
  announce(game.message);
}

function panelAt(x, y) {
  for (const [i, px] of [PANEL.leftX, PANEL.rightX].entries()) {
    if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      return { panel: i, px: x - px, py: y - PANEL.y };
    }
  }
  return null;
}

function burst(px, py, panel) {
  const ox = panel === 0 ? PANEL.leftX : PANEL.rightX;
  const cols = ['#ffd166', '#ef7fae', '#3ee6c8', '#fff6e0', '#e2543e'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    game.particles.push({
      x: ox + px, y: PANEL.y + py,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.85, age: 0, col: cols[i % cols.length], r: 2.4 + Math.random() * 3,
    });
  }
}

function pick(px, py, panel) {
  if (game.state !== 'play') return;
  sound.wake();
  const hit = level().diffs.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r,
  );
  if (hit) {
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now());
    const quick = game.lastFindAt && now() - game.lastFindAt < 8;
    game.combo = quick ? game.combo + 1 : 0;
    const gained = SCORE.find + game.combo * SCORE.combo;
    game.score += gained;
    game.lastFindAt = now();
    if (game.hintId === hit.id) game.hintId = null;
    burst(hit.x, hit.y, 0);
    burst(hit.x, hit.y, 1);
    sound.find(game.found.size - 1);
    game.message = game.combo
      ? `${hit.label}  +${gained} (combo ×${game.combo + 1})`
      : `${hit.label}  +${gained}`;
    game.messageUntil = now() + 2.8;
    announce(`${hit.label}. ${remaining()} differences remain.`);
    if (remaining() === 0) finishLevel();
  } else {
    // clicking an already-found difference is not a mistake
    const already = level().diffs.some(
      (d) => game.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r,
    );
    if (already) return;
    game.mistakes++;
    game.combo = 0;
    game.score = Math.max(0, game.score + SCORE.wrong);
    game.wrongMarks.push({ px, py, panel, at: now() });
    game.shakeUntil = now() + 0.28;
    sound.wrong();
    game.message = `Not there — ${SCORE.wrong} points. Look again…`;
    game.messageUntil = now() + 1.8;
    announce('Not a difference.');
  }
}

function finishLevel() {
  game.finalTime = game.elapsed;
  game.finalBonus = Math.max(0, Math.round((level().par - game.elapsed) * SCORE.timeBonusPerSecond));
  game.score += game.finalBonus;
  game.campaignScore += game.score;
  game.completed.add(level().id);
  const stars = game.elapsed <= level().par && game.mistakes <= 2 ? 3
    : game.elapsed <= level().par * 1.7 && game.mistakes <= 6 ? 2 : 1;
  game.stars.set(level().id, Math.max(stars, game.stars.get(level().id) || 0));
  game.state = game.levelIndex === LEVELS.length - 1 && game.completed.size === LEVELS.length
    ? 'campaign' : 'complete';
  sound.complete();
  announce(`${level().name} solved in ${fmtTime(game.finalTime)}.`);
}

function useHint() {
  if (game.state !== 'play' || game.hintsLeft <= 0) return;
  const left = level().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  sound.wake();
  game.hintsLeft--;
  game.score = Math.max(0, game.score + SCORE.hint);
  game.hintId = left[Math.floor(Math.random() * left.length)].id;
  game.hintUntil = now() + 1.6;
  sound.hint();
  game.message = `A hint glows on both pictures  ${SCORE.hint}`;
  game.messageUntil = now() + 1.8;
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

// ------------------------------------------------------------------ input
function toView(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (cx - view.ox) / view.scale, y: (cy - view.oy) / view.scale };
}

const buttons = []; // {x,y,w,h,action,label} rebuilt each frame

canvas.addEventListener('pointermove', (e) => {
  const p = toView(e);
  const hit = panelAt(p.x, p.y);
  game.mouse = { x: p.x, y: p.y, panel: hit ? hit.panel : null, px: hit ? hit.px : 0, py: hit ? hit.py : 0 };
  if (hit) game.cross.active = false;
});

canvas.addEventListener('pointerdown', (e) => {
  sound.wake();
  const p = toView(e);
  const btn = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) {
    sound.click();
    btn.action();
    return;
  }
  const hit = panelAt(p.x, p.y);
  if (hit && game.state === 'play') pick(hit.px, hit.py, hit.panel);
});

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  sound.wake();
  if (k === 'm') { sound.muted = !sound.muted; return; }
  if (game.state === 'title') {
    if (k === 'enter' || k === ' ') startLevel(0, false);
    const n = Number(k);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1, false);
    return;
  }
  if (k === 'p' || k === 'escape') {
    if (game.state === 'play') { game.state = 'paused'; game.pausedAt = now(); }
    else if (game.state === 'paused') { game.state = 'play'; game.startedAt += now() - game.pausedAt; }
    return;
  }
  if (game.state === 'complete' || game.state === 'campaign') {
    if (k === 'enter' || k === ' ') nextLevel();
    if (k === 'r') startLevel(game.levelIndex);
    return;
  }
  if (game.state !== 'play') return;
  const step = e.shiftKey ? 42 : 16;
  if (k.startsWith('arrow')) {
    game.cross.active = true;
    if (k === 'arrowleft') game.cross.x = Math.max(8, game.cross.x - step);
    if (k === 'arrowright') game.cross.x = Math.min(PANEL.w - 8, game.cross.x + step);
    if (k === 'arrowup') game.cross.y = Math.max(8, game.cross.y - step);
    if (k === 'arrowdown') game.cross.y = Math.min(PANEL.h - 8, game.cross.y + step);
  } else if (k === 'tab') {
    e.preventDefault();
    game.cross.active = true;
    game.cross.panel = 1 - game.cross.panel;
  } else if (k === 'enter' || k === ' ') {
    game.cross.active = true;
    pick(game.cross.x, game.cross.y, game.cross.panel);
  } else if (k === 'h') useHint();
  else if (k === 'r') startLevel(game.levelIndex);
});

function nextLevel() {
  if (game.levelIndex < LEVELS.length - 1) startLevel(game.levelIndex + 1);
  else { game.state = 'title'; }
}

// ---------------------------------------------------------------- drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(str, x, y, { size = 20, col = '#fff6e0', weight = 700, align = 'center', font = 'Georgia, serif' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}

function button(x, y, w, h, label, action, { fill = '#c94f38', col = '#fff6e0', size = 19 } = {}) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = hover ? '#e2543e' : fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,224,.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, { size, col });
  buttons.push({ x, y, w, h, action, label });
}

function drawPanel(panelIndex, t) {
  const ox = panelIndex === 0 ? PANEL.leftX : PANEL.rightX;
  ctx.save();
  rr(ox - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 18);
  ctx.fillStyle = '#f6ecd7';
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ox, PANEL.y, PANEL.w, PANEL.h, 13);
  ctx.clip();
  ctx.translate(ox, PANEL.y);
  const alt = panelIndex === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set();
  drawScene(ctx, level().id, alt, t);
  ctx.restore();

  // markers on found differences, mirrored on both panels
  for (const d of level().diffs) {
    if (!game.found.has(d.id)) continue;
    const age = now() - (game.foundAt.get(d.id) || 0);
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
    const r = Math.min(d.r, 40) * pop;
    ctx.beginPath();
    ctx.arc(ox + d.x, PANEL.y + d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffcf3f';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ox + d.x, PANEL.y + d.y, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(201,79,56,.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // tick badge
    ctx.beginPath();
    ctx.arc(ox + d.x + r * 0.72, PANEL.y + d.y - r * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#2e8b7a';
    ctx.fill();
    ctx.strokeStyle = '#fff6e0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    const bx = ox + d.x + r * 0.72;
    const by = PANEL.y + d.y - r * 0.72;
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx - 1.5, by + 4);
    ctx.lineTo(bx + 5.5, by - 4.5);
    ctx.strokeStyle = '#fff6e0';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // hint glow
  if (game.hintId && now() < game.hintUntil) {
    const d = level().diffs.find((x) => x.id === game.hintId);
    if (d) {
      const pulse = 30 + Math.sin(now() * 9) * 9;
      ctx.beginPath();
      ctx.arc(ox + d.x, PANEL.y + d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(62,230,200,.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // wrong-click crosses fade out
  for (const m of game.wrongMarks) {
    if (m.panel !== panelIndex) continue;
    const age = now() - m.at;
    if (age > 0.9) continue;
    const a = 1 - age / 0.9;
    ctx.strokeStyle = `rgba(226,84,62,${a})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(ox + m.px - s, PANEL.y + m.py - s);
    ctx.lineTo(ox + m.px + s, PANEL.y + m.py + s);
    ctx.moveTo(ox + m.px + s, PANEL.y + m.py - s);
    ctx.lineTo(ox + m.px - s, PANEL.y + m.py + s);
    ctx.stroke();
  }
}

function drawCursor() {
  // ghost cursor mirrored onto the twin panel, plus keyboard crosshair
  if (game.state === 'play' && game.mouse.panel !== null) {
    const twinX = (game.mouse.panel === 0 ? PANEL.rightX : PANEL.leftX) + game.mouse.px;
    const y = PANEL.y + game.mouse.py;
    ctx.beginPath();
    ctx.arc(twinX, y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,207,63,.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(twinX, y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,207,63,.95)';
    ctx.fill();
  }
  if (game.state === 'play' && game.cross.active) {
    for (const p of [0, 1]) {
      const ox = p === 0 ? PANEL.leftX : PANEL.rightX;
      const x = ox + game.cross.x;
      const y = PANEL.y + game.cross.y;
      const main = p === game.cross.panel;
      ctx.strokeStyle = main ? '#ffcf3f' : 'rgba(255,207,63,.55)';
      ctx.lineWidth = main ? 3 : 2;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y);
      ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
      ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8);
      ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24);
      ctx.stroke();
    }
  }
}

function drawHud(t) {
  // header band
  text('TWIN MARKET MORNING', 40, 34, { size: 25, align: 'left', col: '#ffd166' });
  text(`${level().name} · ${level().place}`, 40, 66, { size: 17, align: 'left', col: '#e8dcc2', weight: 400 });
  // remaining counter — the heart of the game, big and centre
  const rem = remaining();
  rr(508, 14, 264, 66, 33);
  ctx.fillStyle = rem === 0 ? '#2e8b7a' : '#c94f38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,224,.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(rem === 0 ? 'ALL FOUND!' : `${rem} TO FIND`, 640, 40, { size: 31, col: '#fff6e0' });
  // found dots
  level().diffs.forEach((d, i) => {
    ctx.beginPath();
    ctx.arc(640 + (i - 3) * 26, 68, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(d.id) ? '#ffcf3f' : 'rgba(255,246,224,.28)';
    ctx.fill();
    if (game.found.has(d.id)) {
      ctx.strokeStyle = '#fff6e0';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  });
  text(`SCORE ${game.score}`, 1240, 30, { size: 23, align: 'right', col: '#ffd166' });
  text(`TIME ${fmtTime(game.elapsed)}   ·   MISTAKES ${game.mistakes}`, 1240, 62, { size: 16, align: 'right', col: '#e8dcc2', weight: 400 });
  // footer: message, controls, buttons
  if (now() < game.messageUntil) {
    text(game.message, 640, 632, { size: 21, col: '#ffe9a3' });
  } else {
    text('Click a difference on either picture — the gold ring mirrors you on its twin', 640, 632, { size: 17, col: '#cbbfa5', weight: 400 });
  }
  text('Arrows + Enter · H hint · P pause · R restart · M sound', 40, 680, { size: 15, align: 'left', col: '#9a8fb5', weight: 400 });
  text(`Picture ${game.levelIndex + 1} of ${LEVELS.length}`, 1240, 680, { size: 15, align: 'right', col: '#9a8fb5', weight: 400 });
  if (game.state === 'play') {
    button(852, 656, 168, 42, `Hint (${game.hintsLeft})`, useHint, { fill: game.hintsLeft ? '#2e8b7a' : '#5a5470' });
    button(1032, 656, 118, 42, 'Pause', () => { game.state = 'paused'; game.pausedAt = now(); }, { fill: '#54406e' });
  }
  void t;
}

function drawTitle(t) {
  // preview: the market twins, smaller, with three markers already found
  const saved = { found: game.found, levelIndex: game.levelIndex, foundAt: game.foundAt };
  game.levelIndex = 0;
  game.found = new Set(['awning', 'apples', 'lantern']);
  game.foundAt = new Map([...game.found].map((id) => [id, now() - 2]));
  ctx.save();
  ctx.translate(640, 452);
  ctx.scale(0.62, 0.62);
  ctx.translate(-640, -350);
  drawPanel(0, t);
  drawPanel(1, t);
  ctx.restore();
  game.found = saved.found;
  game.levelIndex = saved.levelIndex;
  game.foundAt = saved.foundAt;

  text('TWIN MARKET MORNING', 640, 74, { size: 54, col: '#ffd166' });
  text('Spot the difference · five pictures, seven secrets each', 640, 118, { size: 22, col: '#e8dcc2', weight: 400 });
  text('Two pictures look the same. They are not. Click every difference —', 640, 152, { size: 18, col: '#cbbfa5', weight: 400 });
  text('the gold ring mirrors your cursor on the twin, hints glow, combos pay.', 640, 178, { size: 18, col: '#cbbfa5', weight: 400 });
  button(520, 206, 240, 54, '▶  Play picture 1', () => startLevel(0, false), { size: 23 });
  // level select cards
  LEVELS.forEach((lv, i) => {
    const x = 110 + i * 218;
    const done = game.completed.has(lv.id);
    rr(x, 600, 196, 86, 14);
    ctx.fillStyle = done ? '#2e5a4e' : '#332657';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,224,.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(`${i + 1}. ${lv.name.replace('Twin ', '').replace('The ', '')}`, x + 98, 626, { size: 16.5, col: '#fff6e0' });
    const stars = game.stars.get(lv.id) || 0;
    text(done ? '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : lv.place.split('·')[1].trim(), x + 98, 654, { size: 16, col: done ? '#ffd166' : '#9a8fb5', weight: 400 });
    buttons.push({ x, y: 600, w: 196, h: 86, action: () => startLevel(i, false), label: lv.name });
  });
  if (game.campaignScore > 0) {
    text(`Campaign score ${game.campaignScore} · ${game.completed.size} of ${LEVELS.length} pictures solved`, 640, 282, { size: 17, col: '#3ee6c8', weight: 400 });
  }
}

function drawCard(title, lines, actions) {
  ctx.fillStyle = 'rgba(18,12,36,.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(390, 196, 500, 330, 22);
  ctx.fillStyle = '#f6ecd7';
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 26;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(title, 640, 248, { size: 36, col: '#5d3d24' });
  lines.forEach((ln, i) => text(ln, 640, 296 + i * 34, { size: 20, col: '#6d5138', weight: 400 }));
  actions.forEach((a, i) => {
    button(640 - 150, 420 + i * 0, 300, 52, a.label, a.action, { size: 21 });
    void i;
  });
}

function frame() {
  const t = now();
  buttons.length = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#171126';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  // backdrop: deep indigo with a warm vignette + faint batik diamonds
  const bg = ctx.createRadialGradient(640, 330, 120, 640, 360, 820);
  bg.addColorStop(0, '#332657');
  bg.addColorStop(1, '#171126');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(255,209,102,.05)';
  for (let x = 24; x < VIEW.w; x += 48) {
    for (let y = 20; y < VIEW.h; y += 48) {
      ctx.save();
      ctx.translate(x + ((y / 48) % 2) * 24, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }

  if (game.state === 'play') game.elapsed = t - game.startedAt;
  game.wrongMarks = game.wrongMarks.filter((m) => t - m.at < 1);

  ctx.save();
  if (t < game.shakeUntil) {
    const s = (game.shakeUntil - t) * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  if (game.state === 'title') {
    drawTitle(t);
  } else {
    drawPanel(0, t);
    drawPanel(1, t);
    drawCursor();
    drawHud(t);
  }
  ctx.restore();

  // particles
  for (const p of game.particles) {
    p.age += 1 / 60;
    p.x += p.vx / 60;
    p.y += p.vy / 60;
    p.vy += 260 / 60;
    if (p.age < p.life) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 - p.age / p.life), 0, Math.PI * 2);
      ctx.fillStyle = p.col;
      ctx.fill();
    }
  }
  game.particles = game.particles.filter((p) => p.age < p.life);

  if (game.state === 'paused') {
    drawCard('Paused', [`${level().name}`, `${remaining()} differences still hiding`], [
      { label: 'Keep looking', action: () => { game.state = 'play'; game.startedAt += now() - game.pausedAt; } },
    ]);
    button(490, 478, 300, 46, 'Back to title', () => { game.state = 'title'; }, { fill: '#54406e', size: 18 });
  } else if (game.state === 'complete') {
    const stars = game.stars.get(level().id) || 1;
    drawCard(`${level().name} solved!`, [
      '★'.repeat(stars) + '☆'.repeat(3 - stars),
      `Time ${fmtTime(game.finalTime)} · mistakes ${game.mistakes}`,
      `Score ${game.score}${game.finalBonus ? ` (time bonus +${game.finalBonus})` : ''}`,
    ], [
      { label: game.levelIndex < LEVELS.length - 1 ? `Next: ${LEVELS[game.levelIndex + 1].name}` : 'Back to title', action: nextLevel },
    ]);
    button(490, 478, 300, 46, 'Play it again', () => startLevel(game.levelIndex), { fill: '#54406e', size: 18 });
  } else if (game.state === 'campaign') {
    const totalStars = [...game.stars.values()].reduce((a, b) => a + b, 0);
    drawCard('All five pictures solved!', [
      '★'.repeat(Math.min(totalStars, 15)),
      `Campaign score ${game.campaignScore}`,
      'Every cat, gull, duck and lantern accounted for.',
    ], [
      { label: 'Back to title', action: () => { game.state = 'title'; } },
    ]);
    button(490, 478, 300, 46, 'Play the festival again', () => startLevel(LEVELS.length - 1), { fill: '#54406e', size: 18 });
  }

  requestAnimationFrame(frame);
}

// ------------------------------------------------------- screenshot stage
// ?shot=cover|terraces|festival|complete stages a real mid-game moment for
// the entry screenshots: markers found, several differences still hiding,
// the counter showing how many remain.
function stageShot() {
  const stage = (index, foundIds, score, elapsed, mistakes) => {
    startLevel(index, false);
    game.found = new Set(foundIds);
    game.foundAt = new Map(foundIds.map((id) => [id, now() - 2]));
    game.score = score;
    game.mistakes = mistakes;
    game.elapsed = elapsed;
    game.startedAt = now() - elapsed;
    game.message = '';
    game.messageUntil = 0;
    // park the ghost cursor mid-picture so the mirror ring shows
    game.mouse = { x: PANEL.leftX + 330, y: PANEL.y + 300, panel: 0, px: 330, py: 300 };
  };
  if (shot === 'cover') stage(0, ['awning', 'apples', 'lantern'], 340, 64, 1);
  else if (shot === 'terraces') stage(2, ['roof', 'duck'], 220, 48, 0);
  else if (shot === 'festival') stage(4, ['drum', 'banner', 'firework', 'lantern'], 460, 92, 2);
  else if (shot === 'complete') {
    stage(1, LEVELS[1].diffs.map((d) => d.id), 780, 88, 1);
    game.finalTime = 88;
    game.finalBonus = 64;
    game.completed.add('harbour');
    game.stars.set('harbour', 3);
    game.state = 'complete';
  } else if (shot === 'title') {
    game.state = 'title';
  }
}
if (shot) stageShot();

window.__twin = {
  game,
  startLevel,
  pick,
  useHint,
  state: () => ({
    state: game.state,
    level: level().id,
    found: game.found.size,
    remaining: remaining(),
    score: game.score,
    mistakes: game.mistakes,
    hintsLeft: game.hintsLeft,
    elapsed: Math.round(game.elapsed),
  }),
  diffScreen: (i, panel = 0) => {
    const d = level().diffs[i];
    return { x: (panel === 0 ? PANEL.leftX : PANEL.rightX) + d.x, y: PANEL.y + d.y, id: d.id };
  },
};

requestAnimationFrame(frame);
