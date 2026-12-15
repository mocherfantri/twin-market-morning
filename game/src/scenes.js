// The five pictures. Every scene is drawn twice from the same code with the
// same clock, so the panels can only differ where a level's diff list says
// they do: the right panel is drawn with `alt` holding every diff id, the
// left with none, and each drawing checks A(id) at exactly the spot where
// that difference lives. Ambient motion (birds, smoke, sparkle, flags) uses
// the shared time `t`, identical in both panels, so it never fakes a diff.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

function sky(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, 492);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, 584, 492);
}

function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 13 * s, fill);
  ell(c, x - 22 * s, y + 4 * s, 24 * s, 10 * s, fill);
  ell(c, x + 24 * s, y + 4 * s, 26 * s, 11 * s, fill);
  ell(c, x + 2 * s, y - 8 * s, 22 * s, 12 * s, fill);
}

function bird(c, x, y, s, col, flap) {
  const w = Math.sin(flap) * 5 * s;
  c.beginPath();
  c.moveTo(x - 11 * s, y + w);
  c.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 11 * s, y + w);
  c.strokeStyle = col;
  c.lineWidth = 2.2 * s;
  c.lineCap = 'round';
  c.stroke();
}

function lantern(c, x, y, col, r = 13) {
  line(c, x, y - r - 12, x, y - r, 'rgba(60,40,30,.55)', 1.6);
  ell(c, x, y, r * 0.82, r, col);
  c.strokeStyle = 'rgba(90,40,20,.35)';
  c.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(k) * r * 0.82 + 2, r, 0, 0, Math.PI * 2);
    c.stroke();
  }
  rr(c, x - 5, y - r - 3, 10, 5, 2);
  c.fillStyle = '#7a4a21';
  c.fill();
  line(c, x, y + r, x, y + r + 9, '#c94f38', 2);
  circ(c, x, y + r + 11, 2.6, '#e8b64c');
}

function basket(c, x, y, fruit, n = 7) {
  const r = rng(x * 7 + y);
  for (let i = 0; i < n; i++) {
    const fx = x - 26 + (i % 4) * 17 + r() * 4;
    const fy = y - 12 - Math.floor(i / 4) * 15;
    circ(c, fx, fy, 9.5, fruit);
    circ(c, fx - 3, fy - 3, 3, 'rgba(255,255,255,.45)');
    line(c, fx, fy - 9, fx + 3, fy - 14, '#5d7a35', 2);
  }
  poly(c, [[x - 40, y], [x + 40, y], [x + 31, y + 34], [x - 31, y + 34]], '#a97a45');
  c.strokeStyle = 'rgba(90,58,28,.5)';
  c.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) line(c, x - 38 + i * 3, y + i * 9, x + 38 - i * 3, y + i * 9, 'rgba(90,58,28,.45)', 1.6);
  rr(c, x - 42, y - 5, 84, 9, 4);
  c.fillStyle = '#8a5f33';
  c.fill();
}

function jar(c, x, y, col, lid = '#7a4a21') {
  ell(c, x, y + 16, 17, 19, col);
  rr(c, x - 10, y - 12, 20, 12, 3);
  c.fillStyle = col;
  c.fill();
  rr(c, x - 12, y - 17, 24, 7, 3);
  c.fillStyle = lid;
  c.fill();
  ell(c, x - 6, y + 8, 4.5, 9, 'rgba(255,255,255,.4)');
}

function tree(c, x, y, s, leaf, trunk = '#6d4a2f') {
  poly(c, [[x - 6 * s, y], [x + 6 * s, y], [x + 3 * s, y - 62 * s], [x - 3 * s, y - 62 * s]], trunk);
  line(c, x, y - 48 * s, x - 26 * s, y - 78 * s, trunk, 5 * s);
  line(c, x, y - 52 * s, x + 28 * s, y - 84 * s, trunk, 5 * s);
  const blobs = [[0, -104, 44], [-36, -82, 32], [36, -86, 34], [-14, -122, 30], [18, -124, 28]];
  for (const [dx, dy, r] of blobs) circ(c, x + dx * s, y + dy * s, r * s, leaf);
  const r = rng(x + y);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 52 * s;
    circ(c, x + Math.cos(a) * d, y - 100 * s + Math.sin(a) * d * 0.72, 4.5 * s, 'rgba(255,255,255,.14)');
  }
}

function person(c, x, y, s, shirt, skin = '#b97a4e', hat = null) {
  // a small market-goer: head, torso, sarong skirt, arms
  circ(c, x, y - 58 * s, 10 * s, skin);
  poly(c, [[x - 12 * s, y - 48 * s], [x + 12 * s, y - 48 * s], [x + 15 * s, y - 12 * s], [x - 15 * s, y - 12 * s]], shirt);
  poly(c, [[x - 15 * s, y - 14 * s], [x + 15 * s, y - 14 * s], [x + 18 * s, y], [x - 18 * s, y]], '#54406e');
  line(c, x - 11 * s, y - 44 * s, x - 20 * s, y - 20 * s, skin, 5.5 * s);
  line(c, x + 11 * s, y - 44 * s, x + 20 * s, y - 20 * s, skin, 5.5 * s);
  if (hat) {
    ell(c, x, y - 66 * s, 19 * s, 5 * s, hat);
    ell(c, x, y - 69 * s, 10 * s, 6 * s, hat);
  } else {
    c.beginPath();
    c.arc(x, y - 60 * s, 10 * s, Math.PI, Math.PI * 2);
    c.fillStyle = '#2c2118';
    c.fill();
  }
}

function grain(c, seed, n, col) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) circ(c, r() * 584, r() * 492, 1 + r() * 1.6, col);
}

// ---------------------------------------------------------------- market
function market(c, A, t) {
  sky(c, [[0, '#f7c873'], [0.45, '#f9dfa8'], [0.72, '#f3e3bd'], [1, '#e8d3a8']]);
  circ(c, 502, 66, 30, '#fff3c4');
  circ(c, 502, 66, 22, '#ffdf7e');
  cloud(c, 110, 58, 1, 'rgba(255,248,230,.85)');
  cloud(c, 330, 42, 0.75, 'rgba(255,248,230,.7)');
  bird(c, 190 + Math.sin(t * 0.7) * 6, 96, 0.9, '#7a5a3a', t * 6);
  bird(c, 236 + Math.sin(t * 0.7 + 1) * 6, 112, 0.7, '#7a5a3a', t * 6 + 2);
  // volcano shoulder + rooftops behind the stalls
  poly(c, [[0, 210], [120, 118], [250, 210]], '#9a7d8f');
  poly(c, [[96, 142], [120, 118], [146, 144], [132, 138], [120, 148], [108, 137]], '#e9e2ee');
  poly(c, [[330, 214], [470, 132], [584, 214]], '#8d7089');
  for (const [x, w, col] of [[8, 92, '#b06a4a'], [96, 80, '#9c5a44'], [404, 88, '#a86448'], [488, 90, '#96553f']]) {
    c.fillStyle = '#e5cfa5';
    c.fillRect(x, 196, w, 44);
    poly(c, [[x - 6, 198], [x + w / 2, 168], [x + w + 6, 198]], col);
  }
  // lantern string across the top
  c.beginPath();
  c.moveTo(6, 44);
  c.quadraticCurveTo(292, 104, 578, 40);
  c.strokeStyle = 'rgba(80,55,35,.6)';
  c.lineWidth = 2;
  c.stroke();
  const lanternCols = ['#e2543e', '#e8a13c', '#3e9c8a', '#e2543e', '#e8a13c'];
  [70, 182, 292, 402, 512].forEach((x, i) => {
    if (i === 2 && A('lantern')) return; // the middle lantern is gone
    const y = 62 + Math.sin((x / 584) * Math.PI) * 26;
    lantern(c, x, y, lanternCols[i], 13);
  });
  // ground
  c.fillStyle = '#cbb086';
  c.fillRect(0, 398, 584, 94);
  const r = rng(41);
  for (let i = 0; i < 46; i++) ell(c, r() * 584, 406 + r() * 80, 16 + r() * 18, 5, 'rgba(150,118,78,.35)');

  // left stall
  c.fillStyle = '#7d5a38';
  c.fillRect(52, 214, 10, 196);
  c.fillRect(252, 214, 10, 196);
  c.fillStyle = '#a97a45';
  c.fillRect(40, 338, 238, 16);
  c.fillRect(48, 354, 222, 54);
  c.fillStyle = 'rgba(90,58,28,.35)';
  for (let i = 0; i < 5; i++) c.fillRect(48, 362 + i * 10, 222, 2);
  // striped awning (diff: teal stripes turn plum)
  for (let i = 0; i < 8; i++) {
    const x = 34 + i * 31;
    poly(c, [[x, 216], [x + 31, 216], [x + 24, 158], [x + 7, 158]], i % 2 ? '#f6ecd7' : (A('awning') ? '#8a4f9e' : '#2e8b7a'));
    circ(c, x + 15.5, 216, 8, i % 2 ? '#f6ecd7' : (A('awning') ? '#8a4f9e' : '#2e8b7a'));
  }
  // goods on the left counter
  basket(c, 104, 368, A('apples') ? '#8fbf4d' : '#d64541');
  basket(c, 182, 372, '#f2a03d', 6);
  jar(c, 232, 318, A('jar') ? '#e8c33c' : '#3c6fb5');
  jar(c, 262, 322, '#b5522f');
  // hanging scale + sacks
  line(c, 66, 232, 66, 262, '#6d4a2f', 2.5);
  line(c, 44, 262, 88, 262, '#6d4a2f', 3);
  poly(c, [[44, 262], [58, 262], [51, 280]], '#c9a45c');
  poly(c, [[74, 262], [88, 262], [81, 280]], '#c9a45c');
  ell(c, 306, 442, 26, 30, '#c8a468');
  ell(c, 306, 416, 15, 8, '#a9824f');
  ell(c, 340, 452, 22, 24, '#b8935a');

  // centre sign board (diff: stall number 07 -> 09)
  rr(c, 318, 104, 168, 46, 8);
  c.fillStyle = '#5d3d24';
  c.fill();
  rr(c, 324, 110, 156, 34, 6);
  c.fillStyle = '#f6ecd7';
  c.fill();
  c.fillStyle = '#5d3d24';
  c.font = '700 20px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('PASAR PAGI', 378, 136);
  circ(c, 456, 126, 15, '#c94f38');
  c.fillStyle = '#fff6e0';
  c.font = '700 15px Georgia, serif';
  c.fillText(A('badge') ? '09' : '07', 456, 132);
  line(c, 340, 104, 340, 84, '#5d3d24', 4);
  line(c, 464, 104, 464, 84, '#5d3d24', 4);

  // right stall
  c.fillStyle = '#7d5a38';
  c.fillRect(336, 228, 10, 182);
  c.fillRect(532, 228, 10, 182);
  c.fillStyle = '#a97a45';
  c.fillRect(326, 344, 238, 16);
  c.fillRect(334, 360, 222, 50);
  c.fillStyle = 'rgba(90,58,28,.35)';
  for (let i = 0; i < 4; i++) c.fillRect(334, 368 + i * 10, 222, 2);
  for (let i = 0; i < 8; i++) {
    const x = 320 + i * 31;
    poly(c, [[x, 230], [x + 31, 230], [x + 24, 174], [x + 7, 174]], i % 2 ? '#f6ecd7' : '#c95f38');
    circ(c, x + 15.5, 230, 8, i % 2 ? '#f6ecd7' : '#c95f38');
  }
  basket(c, 392, 376, '#7a4f9e', 6);
  basket(c, 512, 378, '#d64541', 5);
  jar(c, 452, 326, '#3e9c8a');
  // banana bunch hanging from the right awning (diff: gone)
  if (!A('bananas')) {
    line(c, 472, 232, 472, 246, '#5d7a35', 3);
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(472, 246);
      c.quadraticCurveTo(472 + i * 11, 262, 472 + i * 13, 284);
      c.strokeStyle = '#f2c53d';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.stroke();
    }
  }
  // shoppers
  person(c, 296, 462, 1.05, '#c94f38');
  person(c, 548, 466, 0.95, '#2e8b7a', '#a56a3e', '#e8c33c');
  ell(c, 322, 430, 14, 17, '#a97a45'); // woven bag
  // the market cat on a crate (diff: wandered off)
  c.fillStyle = '#8a5f33';
  c.fillRect(30, 458, 74, 30);
  c.strokeStyle = 'rgba(70,45,20,.5)';
  c.lineWidth = 2;
  c.strokeRect(30, 458, 74, 30);
  line(c, 30, 473, 104, 473, 'rgba(70,45,20,.5)', 2);
  if (!A('cat')) {
    ell(c, 62, 444, 20, 14, '#e8863c');
    circ(c, 80, 430, 11, '#e8863c');
    poly(c, [[72, 422], [74, 411], [80, 420]], '#e8863c');
    poly(c, [[82, 420], [88, 411], [90, 422]], '#e8863c');
    c.beginPath();
    c.moveTo(44, 448);
    c.quadraticCurveTo(28, 440, 34, 420 + Math.sin(t * 2.4) * 3);
    c.strokeStyle = '#e8863c';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.stroke();
    circ(c, 84, 429, 1.8, '#33241a');
    line(c, 52, 436, 52, 450, 'rgba(150,80,30,.6)', 3);
    line(c, 62, 434, 62, 452, 'rgba(150,80,30,.6)', 3);
  }
  grain(c, 7, 90, 'rgba(120,85,45,.10)');
}

// ---------------------------------------------------------------- harbour
function harbour(c, A, t) {
  sky(c, [[0, '#3d3468'], [0.42, '#8a5a7d'], [0.62, '#e88a5a'], [0.72, '#f2b879'], [1, '#f2b879']]);
  // moon (diff: crescent -> full)
  circ(c, 88, 72, 24, '#f7ead0');
  if (!A('moon')) circ(c, 100, 64, 20, '#55457a');
  const r = rng(99);
  for (let i = 0; i < 40; i++) circ(c, r() * 584, r() * 170, 1.4, 'rgba(255,240,210,.75)');
  cloud(c, 240, 84, 0.9, 'rgba(90,60,95,.55)');
  cloud(c, 420, 56, 0.7, 'rgba(90,60,95,.45)');
  bird(c, 300, 108, 1, '#3a2c4a', t * 6);
  if (!A('gull')) bird(c, 352, 92, 0.9, '#3a2c4a', t * 6 + 1.4); // diff: this gull flew away
  // distant headland + sea
  poly(c, [[0, 300], [150, 246], [300, 300]], '#5d4a72');
  const sea = c.createLinearGradient(0, 296, 0, 492);
  sea.addColorStop(0, '#e89a6a');
  sea.addColorStop(0.25, '#7a6a9a');
  sea.addColorStop(1, '#33456e');
  c.fillStyle = sea;
  c.fillRect(0, 296, 584, 196);
  for (let i = 0; i < 42; i++) {
    const y = 306 + r() * 150;
    const x = r() * 584;
    const w = 12 + r() * 30;
    const shimmer = 0.16 + 0.14 * Math.sin(t * 2 + i * 1.7);
    line(c, x, y, x + w, y, `rgba(255,205,150,${Math.max(0.05, shimmer)})`, 2.4);
  }
  // lighthouse on its rock (diff: red stripes -> teal)
  poly(c, [[440, 360], [552, 360], [530, 316], [462, 316]], '#4a3d5e');
  const stripe = A('lighthouse') ? '#2e8b7a' : '#c94f38';
  for (let i = 0; i < 4; i++) {
    const y = 318 - i * 34;
    const w = 30 - i * 3;
    poly(c, [[496 - w / 2, y], [496 + w / 2, y], [496 + (w - 3) / 2, y - 34], [496 - (w - 3) / 2, y - 34]], i % 2 ? '#f3ead8' : stripe);
  }
  rr(c, 482, 168, 28, 22, 3);
  c.fillStyle = '#3a2c4a';
  c.fill();
  circ(c, 496, 179, 7, '#ffe9a3');
  poly(c, [[478, 168], [514, 168], [496, 148]], '#3a2c4a');
  const beam = 0.10 + 0.05 * Math.sin(t * 1.3);
  poly(c, [[496, 179], [330, 140], [330, 214]], `rgba(255,233,163,${beam})`);
  // big fishing boat, left
  poly(c, [[70, 352], [300, 352], [268, 392], [104, 392]], '#7a4632');
  c.fillStyle = '#96604a';
  c.fillRect(70, 342, 230, 12);
  line(c, 186, 342, 186, 128, '#5d3d24', 5);
  line(c, 186, 132, 96, 342, 'rgba(60,40,30,.65)', 2);
  line(c, 186, 132, 282, 342, 'rgba(60,40,30,.65)', 2);
  // sail with a patch (diff: patch gone)
  poly(c, [[192, 146], [192, 330], [272, 330]], '#f3ead8');
  poly(c, [[180, 158], [180, 330], [110, 330]], '#e8dcc2');
  if (!A('patch')) {
    rr(c, 214, 196, 34, 34, 3);
    c.fillStyle = '#c95f38';
    c.fill();
    c.strokeStyle = 'rgba(90,40,20,.6)';
    c.setLineDash([4, 4]);
    c.strokeRect(218, 200, 26, 26);
    c.setLineDash([]);
  }
  // pennant at the masthead (diff: red -> gold)
  const sway = Math.sin(t * 3) * 4;
  poly(c, [[186, 128], [186, 146], [262 + sway, 137]], A('flag') ? '#e8c33c' : '#c94f38');
  // small boat, centre
  poly(c, [[318, 384], [446, 384], [424, 412], [340, 412]], '#2e6b7a');
  line(c, 382, 384, 382, 292, '#5d3d24', 4);
  poly(c, [[388, 300], [388, 378], [436, 378]], '#f3ead8');
  person(c, 356, 384, 0.8, '#e8a13c', '#a56a3e', '#e8c33c');
  // dock foreground
  c.fillStyle = '#5d4530';
  c.fillRect(0, 430, 584, 62);
  c.fillStyle = 'rgba(40,26,16,.45)';
  for (let i = 0; i < 9; i++) c.fillRect(i * 68, 430, 3, 62);
  c.fillRect(0, 430, 584, 5);
  // barrels (diff: front barrel teal -> plum)
  for (const [x, col] of [[92, A('barrel') ? '#8a4f9e' : '#2e8b7a'], [140, '#a97a45'], [472, '#96604a'], [518, '#a97a45']]) {
    rr(c, x - 21, 414, 42, 52, 9);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = 'rgba(50,32,18,.55)';
    c.fillRect(x - 21, 428, 42, 4);
    c.fillRect(x - 21, 450, 42, 4);
    ell(c, x, 414, 21, 6, 'rgba(255,255,255,.18)');
  }
  // crates with fish
  c.fillStyle = '#8a5f33';
  c.fillRect(196, 438, 66, 40);
  c.strokeStyle = 'rgba(60,40,20,.6)';
  c.lineWidth = 2;
  c.strokeRect(196, 438, 66, 40);
  line(c, 196, 458, 262, 458, 'rgba(60,40,20,.6)', 2);
  for (let i = 0; i < 3; i++) {
    ell(c, 214 + i * 18, 434, 13, 6, '#b8c8d4', -0.4);
    poly(c, [[226 + i * 18, 434], [236 + i * 18, 428], [236 + i * 18, 440]], '#8fa8ba');
  }
  // dock lamp (diff: lit -> out)
  line(c, 404, 452, 404, 368, '#3a2c4a', 5);
  line(c, 404, 368, 404, 356, '#3a2c4a', 5);
  if (!A('lamp')) circ(c, 404, 382, 26, 'rgba(255,220,140,.35)');
  rr(c, 392, 368, 24, 28, 4);
  c.fillStyle = '#3a2c4a';
  c.fill();
  circ(c, 404, 382, 8, A('lamp') ? '#6a5a72' : '#ffe9a3');
  poly(c, [[388, 368], [420, 368], [404, 354]], '#3a2c4a');
  person(c, 300, 478, 0.95, '#3c6fb5');
  grain(c, 12, 70, 'rgba(30,20,50,.12)');
}

// ---------------------------------------------------------------- terraces
function terraces(c, A, t) {
  sky(c, [[0, '#8fd0e8'], [0.5, '#cdeecf'], [1, '#e8f3c8']]);
  circ(c, 76, 64, 26, '#fff3c4');
  circ(c, 76, 64, 19, '#ffdf7e');
  cloud(c, 230, 56, 0.9, 'rgba(255,255,255,.9)');
  cloud(c, 500, 110, 0.7, 'rgba(255,255,255,.8)');
  bird(c, 330, 120, 0.8, '#4a6a72', t * 6);
  // kite (diff: diamond -> triangle)
  const kx = 420 + Math.sin(t * 1.1) * 7;
  const ky = 84 + Math.cos(t * 1.4) * 5;
  if (A('kite')) poly(c, [[kx, ky - 22], [kx + 22, ky + 16], [kx - 22, ky + 16]], '#c94f38');
  else poly(c, [[kx, ky - 24], [kx + 18, ky], [kx, ky + 26], [kx - 18, ky]], '#c94f38');
  poly(c, [[kx, ky - 24], [kx + 18, ky], [kx, ky]], '#e8a13c');
  c.beginPath();
  c.moveTo(kx, ky + 24);
  c.quadraticCurveTo(kx - 16, ky + 60, kx - 40, ky + 96);
  c.strokeStyle = 'rgba(70,80,90,.6)';
  c.lineWidth = 1.6;
  c.stroke();
  // volcano
  poly(c, [[150, 238], [330, 84], [500, 238]], '#6a8a72');
  poly(c, [[292, 122], [330, 84], [370, 124], [348, 112], [330, 128], [312, 112]], '#f2f5ee');
  poly(c, [[150, 238], [330, 84], [360, 238]], 'rgba(255,255,255,.10)');
  // terrace bands: curved flooded steps down the hill
  const bands = [
    [232, '#a8d86a'], [268, '#8fce5e'], [306, '#bfe08a'], [346, '#7cc24e'], [388, '#a8d86a'], [432, '#8fce5e'],
  ];
  bands.forEach(([y, col], i) => {
    c.beginPath();
    c.moveTo(0, y + 26);
    c.quadraticCurveTo(190, y - 18, 380, y + 8);
    c.quadraticCurveTo(500, y + 22, 584, y + 2);
    c.lineTo(584, 492);
    c.lineTo(0, 492);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.moveTo(0, y + 26);
    c.quadraticCurveTo(190, y - 18, 380, y + 8);
    c.quadraticCurveTo(500, y + 22, 584, y + 2);
    c.strokeStyle = 'rgba(240,255,220,.75)';
    c.lineWidth = 4;
    c.stroke();
    // rice seedlings in rows
    const r = rng(300 + i);
    c.strokeStyle = 'rgba(46,110,46,.55)';
    c.lineWidth = 1.8;
    for (let k = 0; k < 34; k++) {
      const x = r() * 584;
      const yy = y + 14 + r() * 26;
      line(c, x, yy, x - 3, yy - 8, 'rgba(46,110,46,.55)', 1.8);
      line(c, x, yy, x + 3, yy - 9, 'rgba(46,110,46,.55)', 1.8);
    }
    void i;
  });
  // irrigation stream winding down
  c.beginPath();
  c.moveTo(470, 250);
  c.quadraticCurveTo(420, 320, 452, 392);
  c.quadraticCurveTo(472, 440, 440, 492);
  c.strokeStyle = 'rgba(150,215,235,.85)';
  c.lineWidth = 13;
  c.lineCap = 'round';
  c.stroke();
  c.beginPath();
  c.moveTo(470, 250);
  c.quadraticCurveTo(420, 320, 452, 392);
  c.strokeStyle = 'rgba(255,255,255,.5)';
  c.lineWidth = 3;
  c.stroke();
  // hut on stilts (diff: thatch roof turns terracotta)
  c.fillStyle = '#7d5a38';
  c.fillRect(76, 258, 8, 44);
  c.fillRect(162, 258, 8, 44);
  c.fillStyle = '#c8a468';
  c.fillRect(66, 214, 114, 48);
  c.fillStyle = 'rgba(120,85,45,.4)';
  for (let i = 0; i < 4; i++) c.fillRect(66, 224 + i * 11, 114, 2);
  rr(c, 104, 226, 34, 36, 3);
  c.fillStyle = '#5d3d24';
  c.fill();
  rr(c, 74, 226, 20, 20, 2);
  c.fillStyle = '#8fd0e8';
  c.fill();
  poly(c, [[50, 218], [196, 218], [162, 172], [84, 172]], A('roof') ? '#c95f38' : '#a9824f');
  c.strokeStyle = 'rgba(90,58,28,.45)';
  c.lineWidth = 2;
  for (let i = 0; i < 5; i++) line(c, 62 + i * 8, 214 - i * 9, 184 - i * 8, 214 - i * 9, 'rgba(90,58,28,.4)', 2);
  // palm (diff: one coconut fewer)
  c.beginPath();
  c.moveTo(500, 330);
  c.quadraticCurveTo(486, 240, 486, 168);
  c.strokeStyle = '#7d5a38';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + i * (Math.PI * 0.95 / 6);
    const sway = Math.sin(t * 1.6 + i) * 3;
    c.beginPath();
    c.moveTo(486, 164);
    c.quadraticCurveTo(486 + Math.cos(a) * 52, 164 + Math.sin(a) * 40 - 14, 486 + Math.cos(a) * 86, 164 + Math.sin(a) * 52 + 26 + sway);
    c.strokeStyle = '#3e8b4e';
    c.lineWidth = 6;
    c.stroke();
  }
  const nuts = A('coconuts') ? [[474, 176], [498, 178]] : [[474, 176], [486, 186], [498, 178]];
  for (const [x, y] of nuts) circ(c, x, y, 9, '#6d8a3a');
  // scarecrow (diff: hat gone)
  line(c, 298, 348, 298, 268, '#7d5a38', 6);
  line(c, 262, 292, 334, 284, '#7d5a38', 5);
  poly(c, [[278, 272], [318, 272], [326, 330], [270, 330]], '#c95f38');
  poly(c, [[278, 272], [318, 272], [320, 296], [276, 296]], '#e8a13c');
  circ(c, 298, 256, 15, '#e8d3a8');
  circ(c, 293, 254, 2, '#33241a');
  circ(c, 303, 254, 2, '#33241a');
  c.beginPath();
  c.arc(298, 260, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#33241a';
  c.lineWidth = 2;
  c.stroke();
  if (!A('scarecrow')) {
    ell(c, 298, 244, 27, 7, '#e8c33c');
    ell(c, 298, 238, 15, 9, '#e8c33c');
    line(c, 283, 242, 313, 242, '#c94f38', 4);
  }
  for (let i = 0; i < 6; i++) line(c, 272 + i * 10, 330, 270 + i * 10, 344, '#e8c33c', 3);
  // farmer (diff: hat colour)
  person(c, 384, 356, 1.0, '#3c6fb5', '#a56a3e', A('farmer') ? '#c94f38' : '#e8c33c');
  line(c, 402, 322, 428, 352, '#7d5a38', 4); // hoe
  poly(c, [[424, 346], [440, 358], [428, 364]], '#8a8f96');
  // flower patch (diff: pink -> white)
  const fr = rng(55);
  for (let i = 0; i < 26; i++) {
    const x = 388 + fr() * 84;
    const y = 388 + fr() * 34;
    line(c, x, y + 8, x, y, '#3e8b4e', 2);
    circ(c, x, y, 4.6, A('flowers') ? '#ffffff' : '#ef7fae');
    circ(c, x, y, 1.8, '#e8c33c');
  }
  // duck pond foreground (diff: one duck fewer)
  ell(c, 176, 448, 150, 38, '#9fd8e8');
  ell(c, 176, 442, 138, 30, '#b8e4f0');
  const ducks = A('duck') ? [[120, 446], [238, 452]] : [[120, 446], [176, 440], [238, 452]];
  for (const [x, y] of ducks) {
    const bob = Math.sin(t * 2.2 + x) * 2;
    ell(c, x, y + bob, 21, 12, '#ffffff');
    circ(c, x + 17, y - 10 + bob, 8.5, '#ffffff');
    poly(c, [[x + 24, y - 11 + bob], [x + 36, y - 8 + bob], [x + 24, y - 5 + bob]], '#f2a03d');
    circ(c, x + 19, y - 12 + bob, 1.8, '#33241a');
    ell(c, x - 4, y - 3 + bob, 12, 6, '#e4e9ec', -0.3);
    c.beginPath();
    c.ellipse(x, y + 12 + bob, 26, 5, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,.65)';
    c.lineWidth = 2;
    c.stroke();
  }
  tree(c, 40, 392, 0.72, '#4e9c5a');
  grain(c, 21, 70, 'rgba(60,110,60,.10)');
}

// ---------------------------------------------------------------- station
function station(c, A, t) {
  sky(c, [[0, '#a8d8ee'], [0.55, '#e8f0d8'], [1, '#f6e8c8']]);
  circ(c, 520, 60, 24, '#fff3c4');
  cloud(c, 140, 54, 0.9, 'rgba(255,255,255,.92)');
  cloud(c, 360, 86, 0.7, 'rgba(255,255,255,.85)');
  poly(c, [[0, 250], [150, 140], [310, 250]], '#7a9a8a');
  poly(c, [[280, 250], [450, 128], [584, 250]], '#6a8a7d');
  poly(c, [[418, 158], [450, 128], [484, 160], [466, 148], [450, 164], [434, 148]], '#f2f5ee');
  // station building
  c.fillStyle = '#f0e2c4';
  c.fillRect(36, 196, 210, 150);
  poly(c, [[22, 200], [260, 200], [226, 158], [56, 158]], '#b5522f');
  c.fillStyle = 'rgba(120,60,35,.35)';
  for (let i = 0; i < 4; i++) c.fillRect(36, 216 + i * 34, 210, 3);
  rr(c, 56, 168, 150, 30, 5);
  c.fillStyle = '#2e5a6b';
  c.fill();
  c.fillStyle = '#f6ecd7';
  c.font = '700 19px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('STASIUN KECIL', 124, 189);
  // platform number badge (diff: 2 -> 5)
  circ(c, 128, 184, 0.1, '#000');
  rr(c, 214, 168, 30, 30, 5);
  c.fillStyle = '#c94f38';
  c.fill();
  c.fillStyle = '#fff6e0';
  c.font = '700 21px Georgia, serif';
  c.fillText(A('platform') ? '5' : '2', 229, 190);
  for (const x of [58, 108, 168]) {
    rr(c, x, 222, 34, 46, 4);
    c.fillStyle = '#8fd0e8';
    c.fill();
    c.strokeStyle = '#7d5a38';
    c.lineWidth = 3;
    c.strokeRect(x, 222, 34, 46);
    line(c, x + 17, 222, x + 17, 268, '#7d5a38', 2.5);
  }
  rr(c, 196, 282, 38, 64, 4);
  c.fillStyle = '#5d3d24';
  c.fill();
  circ(c, 226, 316, 3.4, '#e8c33c');
  // clock tower (diff: hands move)
  c.fillStyle = '#e5d3ac';
  c.fillRect(272, 150, 54, 196);
  poly(c, [[262, 152], [336, 152], [299, 106]], '#2e5a6b');
  circ(c, 299, 128, 27, '#fbf4e0');
  c.beginPath();
  c.arc(299, 128, 27, 0, Math.PI * 2);
  c.strokeStyle = '#5d3d24';
  c.lineWidth = 4;
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 299 + Math.cos(a) * 21, 128 + Math.sin(a) * 21, 299 + Math.cos(a) * 24, 128 + Math.sin(a) * 24, '#5d3d24', 2);
  }
  const hourA = A('clock') ? -Math.PI / 3 : Math.PI * 0.72; // ~4:00 vs ~8:20
  const minA = A('clock') ? Math.PI / 2 : -Math.PI / 2 + 0.5;
  line(c, 299, 128, 299 + Math.cos(hourA) * 14, 128 + Math.sin(hourA) * 14, '#33241a', 4);
  line(c, 299, 128, 299 + Math.cos(minA) * 20, 128 + Math.sin(minA) * 20, '#33241a', 3);
  circ(c, 299, 128, 3.4, '#c94f38');
  rr(c, 284, 196, 30, 42, 12);
  c.fillStyle = '#8fd0e8';
  c.fill();
  // platform
  c.fillStyle = '#cbb086';
  c.fillRect(0, 346, 584, 70);
  c.fillStyle = '#a98f66';
  c.fillRect(0, 346, 584, 7);
  // tree with fruit (diff: oranges -> plums)
  tree(c, 66, 404, 0.85, '#4e9c5a');
  const fr = rng(77);
  for (let i = 0; i < 12; i++) {
    const a = fr() * Math.PI * 2;
    const d = 18 + fr() * 42;
    circ(c, 66 + Math.cos(a) * d, 404 - 86 + Math.sin(a) * d * 0.72, 6, A('fruit') ? '#7a4f9e' : '#f28c28');
  }
  // bench + suitcases (diff: suitcase colour)
  c.fillStyle = '#7d5a38';
  c.fillRect(140, 398, 96, 8);
  c.fillRect(140, 378, 96, 7);
  c.fillRect(148, 406, 8, 26);
  c.fillRect(220, 406, 8, 26);
  rr(c, 78, 420, 68, 44, 7);
  c.fillStyle = A('suitcase') ? '#3c6fb5' : '#c94f38';
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.fillRect(78, 438, 68, 5);
  rr(c, 96, 408, 32, 14, 6);
  c.strokeStyle = '#5d3d24';
  c.lineWidth = 4;
  c.stroke();
  circ(c, 96, 434, 6, '#f6ecd7');
  circ(c, 128, 452, 6, '#f6ecd7');
  rr(c, 152, 432, 52, 34, 6);
  c.fillStyle = '#2e8b7a';
  c.fill();
  person(c, 262, 440, 1.0, '#8a4f9e');
  // platform lamp (diff: lit -> out)
  line(c, 538, 416, 538, 268, '#2e5a6b', 6);
  if (!A('lamp')) circ(c, 538, 262, 30, 'rgba(255,220,140,.4)');
  circ(c, 538, 262, 13, A('lamp') ? '#9ab4ba' : '#ffe9a3');
  poly(c, [[520, 254], [556, 254], [538, 236]], '#2e5a6b');
  // train, right foreground
  const ty = 300;
  rr(c, 330, ty, 254, 96, 14);
  c.fillStyle = '#2e7a8b';
  c.fill();
  rr(c, 330, ty, 254, 22, 11);
  c.fillStyle = '#256573';
  c.fill();
  // carriage stripe (diff: gold -> pink)
  c.fillStyle = A('stripe') ? '#ef7fae' : '#e8c33c';
  c.fillRect(330, ty + 78, 254, 10);
  for (let i = 0; i < 4; i++) {
    const x = 348 + i * 60;
    rr(c, x, ty + 30, 44, 40, 6);
    c.fillStyle = '#cfeaf2';
    c.fill();
    c.strokeStyle = 'rgba(30,70,85,.6)';
    c.lineWidth = 2.5;
    c.strokeRect(x, ty + 30, 44, 40);
  }
  // passenger in the third window (diff: gone)
  if (!A('passenger')) {
    circ(c, 438, ty + 48, 11, '#b97a4e');
    poly(c, [[424, ty + 70], [452, ty + 70], [448, ty + 56], [428, ty + 56]], '#c94f38');
    c.beginPath();
    c.arc(438, ty + 45, 11, Math.PI, Math.PI * 2);
    c.fillStyle = '#2c2118';
    c.fill();
    circ(c, 434, ty + 48, 1.7, '#33241a');
    circ(c, 442, ty + 48, 1.7, '#33241a');
  }
  circ(c, 356, ty + 16, 7, '#f6ecd7');
  c.fillStyle = '#256573';
  c.font = '700 15px Georgia, serif';
  c.fillText('KERETA SENJA', 470, ty + 21);
  // wheels + rails
  for (const x of [368, 428, 506, 552]) {
    circ(c, x, ty + 104, 15, '#333a42');
    circ(c, x, ty + 104, 6, '#8a8f96');
  }
  c.fillStyle = '#8a7a66';
  c.fillRect(0, 424, 584, 68);
  const sr = rng(31);
  for (let i = 0; i < 60; i++) ell(c, sr() * 584, 430 + sr() * 56, 8 + sr() * 10, 3.4, 'rgba(90,75,60,.4)');
  line(c, 300, 420, 584, 420, '#5a6068', 5);
  line(c, 300, 436, 584, 436, '#5a6068', 5);
  for (let i = 0; i < 8; i++) c.fillRect(308 + i * 36, 414, 20, 28);
  // steam puffs, shared clock
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.35 + i * 0.25) % 1;
    cloud(c, 356 - ph * 46, ty - 24 - ph * 52, 0.42 + ph * 0.5, `rgba(255,255,255,${0.75 - ph * 0.55})`);
  }
  grain(c, 33, 70, 'rgba(90,70,45,.10)');
}

// ---------------------------------------------------------------- festival
function festival(c, A, t) {
  sky(c, [[0, '#1d1b45'], [0.55, '#3d2c63'], [1, '#5d3468']]);
  const r = rng(1234);
  for (let i = 0; i < 90; i++) {
    const tw = 0.45 + 0.4 * Math.sin(t * 2 + i * 2.3);
    circ(c, r() * 584, r() * 300, 1.5, `rgba(255,244,210,${tw})`);
  }
  // moon (diff: crescent -> full)
  circ(c, 84, 70, 23, '#f7ead0');
  if (!A('moon')) circ(c, 96, 62, 19, '#2c2760');
  // firework (diff: gold -> teal)
  const fw = A('firework') ? '#3ee6c8' : '#ffd166';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const d = 30 + 7 * Math.sin(t * 2.6 + i);
    line(c, 116 + Math.cos(a) * 10, 150 + Math.sin(a) * 10, 116 + Math.cos(a) * d, 150 + Math.sin(a) * d, fw, 3);
    circ(c, 116 + Math.cos(a) * (d + 5), 150 + Math.sin(a) * (d + 5), 2.6, fw);
  }
  circ(c, 116, 150, 4, '#fff6e0');
  // distant rooftops
  poly(c, [[0, 356], [90, 306], [190, 356]], '#2c2148');
  poly(c, [[150, 356], [270, 300], [390, 356]], '#332657');
  poly(c, [[360, 356], [480, 308], [584, 356]], '#2c2148');
  for (let i = 0; i < 16; i++) {
    rr(c, 18 + r() * 540, 322 + r() * 26, 9, 12, 2);
    c.fillStyle = 'rgba(255,205,120,.85)';
    c.fill();
  }
  // ferris wheel, right (diff: one cabin colour)
  const fx = 468;
  const fy = 196;
  const fr2 = 104;
  line(c, fx, fy, fx - 52, 392, '#8a7ab8', 6);
  line(c, fx, fy, fx + 52, 392, '#8a7ab8', 6);
  c.beginPath();
  c.arc(fx, fy, fr2, 0, Math.PI * 2);
  c.strokeStyle = '#b8a8e0';
  c.lineWidth = 5;
  c.stroke();
  c.beginPath();
  c.arc(fx, fy, fr2 * 0.62, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(184,168,224,.6)';
  c.lineWidth = 3;
  c.stroke();
  const cabinCols = ['#e2543e', '#e8a13c', '#3e9c8a', '#7a4f9e', '#e2543e', '#e8a13c', '#3e9c8a', '#7a4f9e'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2; // cabins hold still: a moving difference would be unfair
    const x = fx + Math.cos(a) * fr2;
    const y = fy + Math.sin(a) * fr2;
    line(c, fx, fy, x, y, 'rgba(184,168,224,.55)', 2.5);
    circ(c, fx + Math.cos(a) * fr2, fy + Math.sin(a) * fr2, 2.4 + Math.sin(t * 3 + i * 1.9) * 0.9, '#ffe9a3');
    const col = i === 1 && A('cabin') ? '#ef7fae' : cabinCols[i];
    // cabins hang upright below their rim point
    rr(c, x - 15, y + 4, 30, 24, 6);
    c.fillStyle = col;
    c.fill();
    rr(c, x - 10, y + 9, 20, 11, 3);
    c.fillStyle = 'rgba(255,240,200,.9)';
    c.fill();
  }
  circ(c, fx, fy, 11, '#ffe9a3');
  // lantern strings (diff: one lantern colour)
  for (const [y0, sag] of [[52, 44], [104, 36]]) {
    c.beginPath();
    c.moveTo(0, y0);
    c.quadraticCurveTo(292, y0 + sag * 2, 584, y0 - 8);
    c.strokeStyle = 'rgba(255,230,190,.4)';
    c.lineWidth = 1.8;
    c.stroke();
  }
  const stringCols = ['#e2543e', '#e8a13c', '#3e9c8a', '#ef7fae', '#e8a13c', '#e2543e', '#3e9c8a'];
  [44, 124, 198, 272, 348, 424, 504].forEach((x, i) => {
    const y = 66 + Math.sin((x / 584) * Math.PI) * 34;
    const col = i === 2 && A('lantern') ? '#7a4f9e' : stringCols[i];
    circ(c, x, y, 19, 'rgba(255,200,110,.20)');
    lantern(c, x, y, col, 12);
  });
  // banner between two poles (diff: star -> crescent)
  line(c, 238, 300, 238, 128, '#6d4a2f', 5);
  line(c, 366, 300, 366, 128, '#6d4a2f', 5);
  rr(c, 238, 126, 128, 52, 6);
  c.fillStyle = '#7a2e4a';
  c.fill();
  c.strokeStyle = '#e8c33c';
  c.lineWidth = 3;
  c.strokeRect(244, 132, 116, 40);
  if (A('banner')) {
    circ(c, 302, 152, 15, '#ffe9a3');
    circ(c, 310, 146, 12, '#7a2e4a');
  } else {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? 8 : 18;
      const x = 302 + Math.cos(a) * d;
      const y = 152 + Math.sin(a) * d;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = '#ffe9a3';
    c.fill();
  }
  circ(c, 262, 152, 4, '#ffe9a3');
  circ(c, 342, 152, 4, '#ffe9a3');
  // ground
  c.fillStyle = '#3a2a52';
  c.fillRect(0, 392, 584, 100);
  ell(c, 292, 452, 300, 42, 'rgba(255,205,130,.10)');
  // gamelan stage, left: big drum (diff: colour), gongs, players
  c.fillStyle = '#5d3d24';
  c.fillRect(36, 420, 230, 14);
  c.fillRect(44, 434, 10, 40);
  c.fillRect(248, 434, 10, 40);
  poly(c, [[24, 356], [278, 356], [240, 322], [62, 322]], '#8a3a4a');
  line(c, 44, 356, 44, 420, '#6d4a2f', 6);
  line(c, 258, 356, 258, 420, '#6d4a2f', 6);
  // big drum on a stand
  ell(c, 148, 386, 44, 34, A('drum') ? '#2e8b7a' : '#b5522f');
  ell(c, 148, 386, 30, 34, 'rgba(255,240,210,.22)');
  c.strokeStyle = 'rgba(70,40,20,.6)';
  c.lineWidth = 2.5;
  for (const dx of [-30, -14, 14, 30]) line(c, 148 + dx, 356, 148 + dx * 0.8, 416, 'rgba(70,40,20,.55)', 2.5);
  ell(c, 148, 386, 15, 34, '#e8d3a8');
  line(c, 118, 420, 104, 446, '#6d4a2f', 5);
  line(c, 178, 420, 192, 446, '#6d4a2f', 5);
  // hanging gongs
  for (const x of [72, 226]) {
    line(c, x, 356, x, 368, '#c9a45c', 2.5);
    circ(c, x, 390, 21, '#c9a45c');
    circ(c, x, 390, 13, '#e0bc72');
    circ(c, x, 390, 5.5, '#a9824f');
  }
  person(c, 96, 470, 0.9, '#e8a13c');
  person(c, 206, 470, 0.9, '#3e9c8a');
  // food stall, right (diff: sign icon)
  c.fillStyle = '#6d4a2f';
  c.fillRect(356, 420, 170, 12);
  c.fillRect(364, 432, 10, 46);
  c.fillRect(508, 432, 10, 46);
  for (let i = 0; i < 6; i++) {
    const x = 348 + i * 31;
    poly(c, [[x, 402], [x + 31, 402], [x + 24, 362], [x + 7, 362]], i % 2 ? '#f6ecd7' : '#3e9c8a');
  }
  basket(c, 404, 428, '#f2a03d', 5);
  jar(c, 492, 398, '#c94f38');
  rr(c, 406, 404, 64, 44, 6);
  c.fillStyle = '#f6ecd7';
  c.fill();
  c.strokeStyle = '#7a2e4a';
  c.lineWidth = 3;
  c.strokeRect(406, 404, 64, 44);
  if (A('sign')) {
    // a steaming bowl
    c.beginPath();
    c.arc(438, 424, 17, 0, Math.PI);
    c.fillStyle = '#c94f38';
    c.fill();
    line(c, 424, 442, 452, 442, '#7a2e4a', 3.5);
    c.beginPath();
    c.moveTo(430, 412);
    c.quadraticCurveTo(426, 404, 430, 398);
    c.moveTo(446, 412);
    c.quadraticCurveTo(442, 404, 446, 398);
    c.strokeStyle = '#8a7ab8';
    c.lineWidth = 2.5;
    c.stroke();
  } else {
    // a satay skewer fan
    for (let i = -1; i <= 1; i++) {
      line(c, 438 + i * 13, 442, 438 + i * 17, 404, '#a9824f', 3);
      for (let k = 0; k < 3; k++) circ(c, 438 + i * (14 + k), 416 + k * 9, 6, '#b5522f');
    }
  }
  person(c, 322, 478, 0.95, '#ef7fae');
  person(c, 552, 478, 0.9, '#e8c33c', '#a56a3e', '#c94f38');
  grain(c, 44, 60, 'rgba(255,230,190,.08)');
}

const SCENES = { market, harbour, terraces, station, festival };

export function drawScene(c, levelId, alt, t) {
  SCENES[levelId](c, (id) => alt.has(id), t);
}
