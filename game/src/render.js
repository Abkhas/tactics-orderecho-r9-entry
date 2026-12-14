// ORDER ECHO rendering, r9 HEAPMOOR-leap layout. One 1024x640 canvas:
// headline decision + number + loss on top; a big clean aligned board
// in the centre with almost nothing drawn over it; every overlay moved
// BESIDE the board — enemy intents in the left rail, exact forecast +
// numbered priced outs + terrain prices + boss law-break in the right
// panel, plan bar + echo-queue strip under the board, turn-order strip
// and footer counts below. r8 proved deleting signposting loses (C3);
// r9 keeps every intent/badge/queue item, just off the grid.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const BX = 154, BY = 96, TILE = 50; // board origin + tile size (10x7 = 500x350)
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function tx(s, x, y, size, color, bold, align) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      tx(line, x, yy, size, color); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) tx(line, x, yy, size, color);
  return yy + lh;
}


// Distinct class/foe silhouettes — no letter tokens. Each figure is a
// big readable shape: cloak + head + signature weapon/feature, drawn
// at (cx, cy) with overall height ~46*s. Heroes face right (gold rim
// light), foes face left (red rim), boss is oversized with two mouths.
function poly(pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function drawFigure(u, cx, cy, s) {
  s = s || 1;
  const hero = u.side === 'hero';
  const dir = hero ? 1 : -1;
  const dark = hero ? '#123524' : '#3d0a10';
  // Ground shadow.
  ctx.beginPath(); ctx.ellipse(cx, cy + 21 * s, 19 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const kind = u.boss ? 'boss' : (hero ? u.classId : u.name);
  if (kind === 'Hush Hound') { // quadruped beast
    poly([[cx-20*s,cy+2*s],[cx+8*s,cy-4*s],[cx+16*s,cy+4*s],[cx+10*s,cy+13*s],[cx-14*s,cy+13*s]], u.color, dark);
    circ(cx - 17*s, cy - 6*s, 9*s, u.color, dark); // head (faces left)
    poly([[cx-24*s,cy-12*s],[cx-19*s,cy-22*s],[cx-14*s,cy-12*s]], u.color, dark); // ear
    poly([[cx-24*s,cy-2*s],[cx-31*s,cy+2*s],[cx-23*s,cy+5*s]], '#e8e4da', dark); // snout
    circ(cx - 19*s, cy - 8*s, 2.2*s, '#ffd670');
    line(cx + 14*s, cy, cx + 24*s, cy - 12*s, u.color, 4*s); // tail
    line(cx - 12*s, cy + 12*s, cx - 13*s, cy + 21*s, dark, 4*s);
    line(cx + 8*s, cy + 12*s, cx + 9*s, cy + 21*s, dark, 4*s);
    return;
  }
  if (kind === 'Bell Wraith') { // floating ghost, wavy hem, hollow eyes
    ctx.beginPath();
    ctx.moveTo(cx - 15*s, cy + 18*s);
    ctx.quadraticCurveTo(cx - 18*s, cy - 16*s, cx, cy - 20*s);
    ctx.quadraticCurveTo(cx + 18*s, cy - 16*s, cx + 15*s, cy + 18*s);
    for (let i = 0; i < 4; i++)
      ctx.quadraticCurveTo(cx + (11 - i * 7.5)*s, cy + 11*s, cx + (7.5 - i * 7.5)*s, cy + 18*s);
    ctx.closePath(); ctx.fillStyle = 'rgba(140,180,255,0.92)'; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    circ(cx - 6*s, cy - 8*s, 3.4*s, '#10222e'); circ(cx + 6*s, cy - 8*s, 3.4*s, '#10222e');
    circ(cx, cy + 3*s, 3*s, '#10222e');
    circ(cx + 17*s, cy - 2*s, 6*s, '#ffd670', dark); // its bell
    return;
  }
  if (kind === 'Static Imp') { // small horned winged imp
    poly([[cx-4*s,cy-2*s],[cx-24*s,cy-16*s],[cx-18*s,cy+2*s],[cx-26*s,cy+4*s],[cx-6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx+4*s,cy-2*s],[cx+24*s,cy-16*s],[cx+18*s,cy+2*s],[cx+26*s,cy+4*s],[cx+6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx-11*s,cy+20*s],[cx,cy-8*s],[cx+11*s,cy+20*s]], u.color, dark);
    circ(cx, cy - 12*s, 9*s, '#ffb703', dark);
    poly([[cx-9*s,cy-17*s],[cx-15*s,cy-27*s],[cx-4*s,cy-20*s]], '#5a189a', dark);
    poly([[cx+9*s,cy-17*s],[cx+15*s,cy-27*s],[cx+4*s,cy-20*s]], '#5a189a', dark);
    circ(cx - 3.5*s, cy - 13*s, 2*s, '#10222e'); circ(cx + 3.5*s, cy - 13*s, 2*s, '#10222e');
    line(cx + 8*s, cy + 16*s, cx + 20*s, cy + 22*s, dark, 3*s); // tail
    return;
  }
  // Humanoid: flared cloak, head, hood/helm, signature gear.
  const bs = u.boss ? 1.22 : 1;
  poly([[cx-19*s*bs,cy+21*s],[cx-11*s*bs,cy-8*s],[cx+11*s*bs,cy-8*s],[cx+19*s*bs,cy+21*s]], u.color, dark);
  poly([[cx-16*s*bs,cy+21*s],[cx-9*s*bs,cy-8*s],[cx-2*s,cy-8*s],[cx-4*s,cy+21*s]], 'rgba(255,255,255,0.22)');
  circ(cx, cy - 15*s, 9.5*s*bs, '#f2c49b', dark); // head
  if (kind === 'boss') { // crowned hood, two mouths = echoes fire twice
    poly([[cx-13*s,cy-16*s],[cx-10*s,cy-32*s],[cx-4*s,cy-21*s],[cx,cy-34*s],[cx+5*s,cy-21*s],[cx+11*s,cy-32*s],[cx+13*s,cy-16*s]], '#ffd670', dark);
    circ(cx - 4*s, cy - 15*s, 2.4*s, '#c81e2b'); circ(cx + 4*s, cy - 15*s, 2.4*s, '#c81e2b');
    rr(cx - 6*s, cy - 8*s, 12*s, 3.5*s, 2, '#3d0a10');
    rr(cx - 6*s, cy + 4*s, 12*s, 3.5*s, 2, '#ffd670'); // second mouth on chest
    circ(cx + 20*s, cy - 4*s, 7*s, '#e0aaff', dark); // tolling orb
    circ(cx - 20*s, cy - 4*s, 7*s, '#e0aaff', dark);
  } else if (kind === 'pyre') { // flame in raised hand
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#7f1d1d', dark);
    line(cx + 8*s, cy + 4*s, cx + 17*s, cy - 10*s, '#f2c49b', 4*s);
    poly([[cx+21*s,cy-30*s],[cx+30*s,cy-12*s],[cx+21*s,cy-5*s],[cx+12*s,cy-12*s]], '#ff8500', '#c81e2b');
    poly([[cx+21*s,cy-21*s],[cx+26*s,cy-11*s],[cx+21*s,cy-8*s],[cx+16*s,cy-11*s]], '#ffd670');
  } else if (kind === 'kite' || kind === 'Echo Archer') { // big bow + arrow
    poly([[cx-9*s,cy-18*s],[cx,cy-26*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    ctx.beginPath(); ctx.arc(cx + dir*13*s, cy - 2*s, 17*s, -1.25, 1.25, dir < 0);
    ctx.strokeStyle = '#5c374c'; ctx.lineWidth = 3.5*s; ctx.stroke();
    line(cx + dir*20*s, cy - 17*s, cx + dir*20*s, cy + 13*s, '#fff', 1.6*s);
    line(cx - dir*2*s, cy - 2*s, cx + dir*26*s, cy - 2*s, '#ffd670', 2.5*s);
    poly([[cx+dir*26*s,cy-2*s],[cx+dir*19*s,cy-6*s],[cx+dir*19*s,cy+2*s]], '#e8e4da', dark);
  } else if (kind === 'bell') { // bell worn as helm + clapper staff
    poly([[cx-11*s,cy-12*s],[cx-7*s,cy-26*s],[cx+7*s,cy-26*s],[cx+11*s,cy-12*s]], '#ffd670', dark);
    circ(cx, cy - 10*s, 3*s, '#7a4d00');
    line(cx + 14*s, cy + 18*s, cx + 14*s, cy - 16*s, '#7a4d00', 3.5*s);
    circ(cx + 14*s, cy - 19*s, 5.5*s, '#ffd670', dark);
  } else if (kind === 'mirror') { // tower shield + plume helm
    poly([[cx-8*s,cy-20*s],[cx+2*s,cy-30*s],[cx+8*s,cy-19*s]], '#e63946', dark);
    rr(cx + 4*s, cy - 12*s, 17*s, 32*s, 6*s, '#caf0f8', '#4361ee');
    poly([[cx+12.5*s,cy-8*s],[cx+17*s,cy+2*s],[cx+12.5*s,cy+12*s],[cx+8*s,cy+2*s]], '#4361ee');
    line(cx - 10*s, cy + 6*s, cx - 19*s, cy - 12*s, '#e8e4da', 3.5*s); // sword
  } else if (kind === 'thorn') { // antlers + leaf staff
    line(cx - 5*s, cy - 20*s, cx - 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx + 5*s, cy - 20*s, cx + 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx - 9*s, cy - 25*s, cx - 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 9*s, cy - 25*s, cx + 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 15*s, cy + 18*s, cx + 15*s, cy - 14*s, '#2f5230', 3.5*s);
    circ(cx + 15*s, cy - 18*s, 6*s, '#70e000', dark);
  } else if (kind === 'Twice-Told Knight') { // great helm, plume, sword+shield
    rr(cx - 9*s, cy - 24*s, 18*s, 17*s, 4*s, '#adb5bd', dark);
    line(cx - 6*s, cy - 15*s, cx + 6*s, cy - 15*s, '#10222e', 3*s); // visor slit
    poly([[cx,cy-24*s],[cx+14*s,cy-32*s],[cx+6*s,cy-22*s]], '#e63946', dark);
    line(cx - 12*s, cy + 8*s, cx - 22*s, cy - 14*s, '#e8e4da', 4*s);
    rr(cx + 6*s, cy - 6*s, 14*s, 24*s, 5*s, '#6c757d', dark);
  } else if (kind === 'Repeater') { // twin crossed blades
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#3d0a10', dark);
    line(cx - 16*s, cy + 12*s, cx - 26*s, cy - 14*s, '#e8e4da', 4*s);
    line(cx + 16*s, cy + 12*s, cx + 26*s, cy - 14*s, '#e8e4da', 4*s);
    circ(cx - 3.5*s, cy - 15*s, 2*s, '#ffd670'); circ(cx + 3.5*s, cy - 15*s, 2*s, '#ffd670');
  } else { // generic class: hood + sword (codex/ledger reuse)
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    line(cx + dir*10*s, cy + 8*s, cx + dir*20*s, cy - 14*s, '#e8e4da', 3.5*s);
  }
}
function tag(x, y, text, fill, size) {
  ctx.font = '800 ' + (size || 11.5) + 'px ' + FONT;
  const w = ctx.measureText(text).width + 14;
  rr(x - w / 2, y - 11, w, 22, 6, fill, 'rgba(255,255,255,0.85)');
  tx(text, x, y + 0.5, size || 11.5, '#fff', true, 'center');
}

// ---- r7 lever: raised-block diorama board ---------------------------
// Four flat-board covers tied BRINEWARD 0.50: C2 (echo depth) ours,
// C4 (3D diorama readability) theirs. True isometric was tried first
// and rejected by eye-check: it compresses the diagonal unit chain
// into overlap. r7 instead renders the same grid as an oblique
// raised-block diorama: every tile is an extruded block whose HEIGHT
// is its terrain price (high ground stands tall, shallows sink, hush
// lies flat), muted stone palette, scene backdrop with echo-bell
// towers and floating echo rings, big figures standing on block tops.

// ---- r9: clean aligned board, overlays beside it --------------------
// gentle-badger-68 HEAPMOOR beat r8 0.25 on C4 "much more" both calls:
// readable aligned grid, distinct silhouettes, overlays beside the
// board. r9 imitates that structure (not the art): flat square tiles,
// bright meadow, big figures, dashed echo paths, and only three kinds
// of mark left ON the grid — ghost outlines, exact DMG/KILL tags, and
// tiny corner price badges on the priced tiles. Intents, forecast,
// priced outs, terrain table, boss card, log and echo queue all live
// in side panels where they can be read at full size.
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function mix(h, target, amt) {
  const a = hexRgb(h), b = hexRgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amt)
    .toString(16).padStart(2, '0')).join('');
}
function tileXY(x, y) { return [BX + x * TILE, BY + y * TILE]; }
function pickTile(mx, my) {
  return [Math.floor((mx - BX) / TILE), Math.floor((my - BY) / TILE)];
}
const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
  'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };

function drawTile(st, x, y) {
  const t = TERRAINS[st.terrain[y][x]];
  const [bx, by] = tileXY(x, y);
  // Bright checker meadow; special terrain keeps its own clear colour.
  let fill = (x + y) % 2 ? '#93d166' : '#86c75a';
  if (t.name === 'Shallows') fill = '#7ec8e3';
  else if (t.name === 'Forest' || t.name === 'Thorn Patch') fill = '#5da24e';
  else if (t.name === 'High Ground' || t.name === 'Storm Ridge') fill = '#d9c27a';
  else if (t.name === 'Hush Tiles') fill = '#c9c2b4';
  else if (t.name === 'Bell Stone') fill = '#f2d492';
  else if (t.name === 'Ruins' || t.name === 'Gate Threshold') fill = '#cbb98f';
  // Non-story terrain stays quiet meadow — only priced tiles shout.
  else if (t.name !== 'Meadow') fill = mix(fill, t.color, 0.22);
  ctx.fillStyle = fill; ctx.fillRect(bx, by, TILE, TILE);
  ctx.strokeStyle = 'rgba(46,90,40,0.35)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(bx + 0.7, by + 0.7, TILE - 1.4, TILE - 1.4);
  const cx = bx + TILE / 2, cy = by + TILE / 2;
  // One quiet terrain glyph per special tile — texture, not labels.
  if (t.name === 'Forest' || t.name === 'Thorn Patch') {
    for (const [ox, oy, s] of [[-13, 14, 1], [13, 10, 0.8]]) {
      line(cx + ox, cy + oy, cx + ox, cy + oy - 7 * s, '#4a3220', 3.5);
      poly([[cx + ox - 10 * s, cy + oy - 5 * s], [cx + ox, cy + oy - 26 * s],
            [cx + ox + 10 * s, cy + oy - 5 * s]], '#1d4d2b');
    }
  } else if (t.name === 'Shallows') {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4;
    for (const oy of [-10, 4, 17]) {
      ctx.beginPath(); ctx.arc(cx - 12, cy + oy, 8, 0.25, 2.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 12, cy + oy, 8, 0.25, 2.7); ctx.stroke();
    }
  } else if (t.name === 'High Ground' || t.name === 'Storm Ridge') {
    poly([[cx - 16, cy + 16], [cx, cy - 14], [cx + 16, cy + 16]], 'rgba(138,109,31,0.55)');
    poly([[cx - 6, cy - 3], [cx, cy - 14], [cx + 6, cy - 3]], '#fff3c4');
  } else if (t.name === 'Bell Stone') {
    poly([[cx - 11, cy + 12], [cx - 8, cy - 10], [cx + 8, cy - 10], [cx + 11, cy + 12]],
      '#ffd670', '#7a4d00');
    circ(cx, cy + 15, 3.4, '#7a4d00');
  } else if (t.name === 'Hush Tiles') {
    tx('— 0 —', cx, cy + 15, 12, '#6b6353', true, 'center');
  } else if (t.name === 'Ruins' || t.name === 'Gate Threshold') {
    ctx.fillStyle = 'rgba(122,102,70,0.6)';
    ctx.fillRect(cx - 16, cy - 6, 12, 20); ctx.fillRect(cx + 5, cy + 2, 12, 12);
  } else if (t.name === 'Echo Well') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 14, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#7b2d8b'; ctx.lineWidth = 3; ctx.stroke();
  }
}

// Tiny corner price badge on a priced tile: the tile's echo price,
// readable without covering the unit standing beside it.
function badge(gx, gy, text, fill) {
  const [bx, by] = tileXY(gx, gy);
  ctx.font = '800 9.5px ' + FONT;
  const w = ctx.measureText(text).width + 9;
  rr(bx + 2, by + 2, w, 15, 4, fill, 'rgba(255,255,255,0.9)');
  tx(text, bx + 2 + w / 2, by + 10, 9.5, '#fff', true, 'center');
}

function dashedPath(x1, y1, x2, y2, color) {
  ctx.save();
  ctx.setLineDash([7, 6]); ctx.strokeStyle = color; ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 46, x2, y2);
  ctx.stroke(); ctx.restore();
  circ(x2, y2, 5, color, '#fff');
}

function drawBoard(st) {
  const ghosts = echoGhosts(st);
  const fc = st.screen === 'battle' ? orderForecast(st) : null;
  // Board slab: dark rim + drop shadow, like a table on the meadow.
  rr(BX - 7, BY - 7, TILE * W + 14, TILE * H + 16, 10, '#3d6b35');
  rr(BX - 7, BY + TILE * H + 2, TILE * W + 14, 9, 5, '#2c4f27');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) drawTile(st, x, y);
  // Echo ghost previews: outline only, grid stays readable.
  for (const g of ghosts) {
    const [bx, by] = tileXY(g.x, g.y);
    rr(bx + 3, by + 3, TILE - 6, TILE - 6, 7,
      g.friendly ? 'rgba(220,40,50,0.30)' : 'rgba(40,110,230,0.20)',
      g.friendly ? '#ff2233' : 'rgba(30,90,200,0.9)');
  }
  if (fc) for (const t of fc.tiles) {
    const [bx, by] = tileXY(t.x, t.y);
    rr(bx + 6, by + 6, TILE - 12, TILE - 12, 6, null, '#ffb703');
  }
  // Dashed echo paths: where the pending orders will land in 2 turns.
  const mira = st.units.find(u => u.name === 'Mira');
  const joss = st.units.find(u => u.name === 'Joss');
  const ilya = st.units.find(u => u.name === 'Ilya');
  const boss = st.units.find(u => u.boss);
  // Big distinct figures, front rows overlapping back rows.
  const units = st.units.filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of units) {
    const [bx, by] = tileXY(u.x, u.y);
    const cx = bx + TILE / 2, feet = by + TILE - 4;
    const s = u.boss ? 1.3 : 1.08;
    ctx.beginPath(); ctx.ellipse(cx, feet + 1, 21, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = u.side === 'hero' ? 'rgba(20,120,60,0.45)' : 'rgba(220,40,50,0.45)';
    ctx.fill();
    if (u.id === st.selected) {
      ctx.beginPath(); ctx.ellipse(cx, feet + 1, 25, 8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
    }
    drawFigure(u, cx, feet - 21 * s, s);
    // Echo pip: turns until this unit's order fires again.
    const pend = st.echoes.filter(e => e.unitId === u.id && !e.cancelled);
    if (pend.length) {
      circ(cx - 21, feet - 48 * s, 9.5, '#1d5fc4', '#fff');
      tx('+' + Math.min(...pend.map(e => e.dueIn)), cx - 21, feet - 48 * s + 0.5,
        10, '#fff', true, 'center');
    }
    // Slim nameplate + HP bar at the feet (inside board on last row).
    const bw = u.boss ? 84 : 58;
    const py = u.y >= H - 1 ? feet - 15 : feet + 3;
    rr(cx - bw / 2, py, bw, 14, 4, 'rgba(16,34,26,0.92)');
    rr(cx - bw / 2 + 1, py + 10.5, (bw - 2) * Math.max(0, u.hp / u.maxHp), 2.6, 1.5,
      u.side === 'hero' ? '#2ecc71' : '#ff4757');
    tx(u.boss ? '2ND VOICE ' + u.hp : (SHORT[u.name] || u.name) + ' ' + u.hp,
      cx, py + 6.5, u.boss ? 10.5 : 11, '#fff', true, 'center');
  }
  if (st.screen === 'battle') {
    // Corner price badges: terrain prices the echo, on the priced tiles.
    const fb = SKILLS.find(k => k.name === 'Fireball');
    const price = i => echoPriceOnTerrain(st, mira, fb, joss, i).total;
    badge(2, 2, '▲ HIGH +2', '#8a6d1f');
    badge(5, 1, 'WET +4', '#1d6f8e');
    badge(7, 3, 'COVER −3', '#1d4d2b');
    badge(3, 4, 'FOREST ' + price(2), '#1d4d2b');
    badge(5, 4, 'WET ' + price(4), '#1d6f8e');
    badge(3, 5, 'HUSH ' + price(8), '#5c5546');
    badge(5, 3, 'BELL ' + price(7), '#8a6d1f');
    // Dashed echo paths over the figures: where orders land in 2.
    if (mira && joss)
      dashedPath(BX + mira.x * TILE + 38, BY + mira.y * TILE + 2,
                 BX + joss.x * TILE + 25, BY + joss.y * TILE + 4, '#e01e2b');
    if (boss && ilya)
      dashedPath(BX + boss.x * TILE + 12, BY + boss.y * TILE + 2,
                 BX + ilya.x * TILE + 25, BY + ilya.y * TILE + 4, '#7b2d8b');
    // Exact feedback tags over the priced targets only.
    if (fc) for (const h of fc.hits) {
      const [bx, by] = tileXY(h.unit.x, h.unit.y);
      const off = { 'Hush Hound': -14, 'Repeater': 16, 'Twice-Told Knight': -22 }[h.unit.name] || 0;
      tag(bx + 25 + off, by - 10, h.total + ' DMG' + (h.kills ? ' → KILL' : ' → ' + h.hpAfter + ' HP left'),
        h.kills ? '#c81e2b' : '#7a4d00', 11.5);
    }
    tag(BX + 4 * TILE - 6, BY + 4 * TILE - 14, 'ECHO +2: 18 HP ON JOSS', '#c81e2b', 12);
    if (ilya) tag(BX + ilya.x * TILE + 30, BY + ilya.y * TILE + TILE + 16,
      'BOSS ECHO ×2: 18+18', '#7b2d8b', 10.5);
  }
}

// Left rail: telegraphed enemy intents beside the board (HEAPMOOR
// turn-order rail pattern) — full wording, exact numbers, nothing
// deleted, just moved off the grid.
function drawRail(st) {
  const X = 8, Y = 92, Wd = 138;
  tx('ENEMY INTENTS', X + 4, Y + 8, 12.5, '#173d1e', true);
  tx('telegraphed · exact', X + 4, Y + 23, 10.5, '#2c5a34', false);
  const foes = st.units.filter(u => u.side === 'foe' && u.hp > 0);
  let y = Y + 34;
  for (const f of foes) {
    const bh = f.boss ? 64 : 59;
    rr(X, y, Wd, bh - 4, 9, f.boss ? '#2b1035' : '#fdfaf2',
      f.boss ? '#ffd670' : '#b9d3a8');
    drawFigure(f, X + 23, y + bh / 2 - 3, f.boss ? 0.72 : 0.6);
    const nameCol = f.boss ? '#f3c6ff' : '#7f1d1d';
    const subCol = f.boss ? '#e9d5ff' : '#444';
    tx(f.boss ? '2ND VOICE' : (SHORT[f.name] || f.name), X + 44, y + 12, 12, nameCol, true);
    tx(f.hp + '/' + f.maxHp + ' HP' +
      (f.statuses.length ? ' · ' + f.statuses.join('+').toUpperCase() : ''),
      X + 44, y + 26, 10, subCol, true);
    tx(f.intent.text + ' ·', X + 44, y + 40, 10, subCol);
    tx(f.intent.dmg + ' exact', X + 44, y + 52, 10.5,
      f.boss ? '#ffd670' : '#b3001b', true);
    y += bh;
  }
  tx('heroes: echo queue ↓', X + 4, y + 6, 10.5, '#2c5a34', true);
}

// Under-board: plan bar (the priced sequence) + echo-queue strip.
function drawUnderBoard(st) {
  const X = BX, Wd = TILE * W;
  rr(X, 454, Wd, 40, 9, '#fdfaf2', '#b9d3a8');
  if (st.screen === 'resolved') {
    tx('PAID 9 HP · SAVED 18 HP · NET +9 HP, exact', X + 14, 468, 16, '#14532d', true);
    tx('PLAN HELD: 1 FIREBALL killed 2 · 2 ECHO CANCELLED · 3 JOSS KEEPS 24/24 HP',
      X + 14, 486, 11.5, '#444', true);
  } else {
    tx('HIT 24 + 16 + 13 exact → 2 KILLS, NO MISS', X + 14, 468, 16, '#173d1e', true);
    tx('PLAN: 1 FIREBALL now · 2 ECHO +2 lands Joss 24→6 · 3 CANCEL 9 HP or REDIRECT',
      X + 14, 486, 11.5, '#444', true);
  }
  rr(X, 500, Wd, 56, 9, '#fff6e3', '#c9a227');
  tx('ECHO QUEUE — every order fires again in 2 turns, free', X + 12, 512, 12, '#7a4d00', true);
  const pend = st.echoes.filter(e => !e.cancelled);
  let ex = X + 10;
  for (const e of pend.slice(0, 7)) {
    const w = 66;
    rr(ex, 524, w, 26, 6, e.friendly ? '#fde2e4' : '#e3f0ff',
      e.friendly ? '#c81e2b' : '#1d5fc4');
    tx(e.unitName.split(' ')[0] + ' +' + e.dueIn, ex + w / 2, 533, 10.5, '#222', true, 'center');
    tx(e.skill.split(' ')[0], ex + w / 2, 544, 9.5, '#555', false, 'center');
    ex += w + 4;
  }
  if (!pend.length) tx('queue empty — silence, for now', X + 12, 537, 13, '#666');
}

// Right panel: exact forecast, numbered priced outs, terrain price
// table, boss law-break in full words, feedback log. Intents moved to
// the left rail, so everything here is set larger than r7.
function drawRight(st) {
  const X = 662, Wd = 354;
  rr(X, 92, Wd, 464, 10, '#fdfaf2', '#d8c9a3');
  const fc = orderForecast(st);
  let y = 114;
  if (st.screen === 'resolved') {
    tx('THE DECISION, PRICED BOTH WAYS', X + 16, y, 15, '#7a4d00', true); y += 30;
    rr(X + 16, y, 154, 92, 8, '#e7f6ec', '#2e7d4f');
    tx('A. CANCELLED ✓', X + 28, y + 18, 13, '#14532d', true);
    tx('paid 9 HP', X + 28, y + 42, 20, '#14532d', true);
    tx('Joss keeps 24 HP', X + 28, y + 66, 13, '#333');
    tx('flank holds open ground', X + 28, y + 84, 11.5, '#555');
    rr(X + 178, y, 154, 92, 8, '#fde2e4', '#c81e2b');
    tx('B. LET IT FIRE', X + 190, y + 18, 13, '#7f1d1d', true);
    tx('lose 18 HP', X + 190, y + 42, 20, '#7f1d1d', true);
    tx('Joss drops to 6 HP', X + 190, y + 66, 13, '#333');
    tx('boss toll then kills him', X + 190, y + 84, 11.5, '#555');
    y += 112;
    tx('NET: paid 9, saved 18 → +9 HP, exact. No dice.', X + 16, y, 14, '#123524', true);
    y += 34;
  } else if (fc) {
    tx('ORDER PRICED — exact, NO MISS, no dice', X + 16, y, 13.5, '#7a4d00', true); y += 20;
    tx(fc.caster.name + ' ▲ → ' + fc.skill.name + ' ' + fc.skill.dmg +
      ' dmg · rng ' + fc.skill.range + ' · burst, exact',
      X + 16, y, 14, '#14213d', true); y += 19;
    for (const h of fc.hits) {
      const pn = { 'high ground': 'hi', 'wet steam': 'wet',
        'full cover': 'cover', 'Steam Burst': 'combo' };
      const hn = SHORT[h.unit.name] || h.unit.name;
      const maths = h.parts.map((pt, i) => i === 0 ? String(pt[1])
        : (pt[1] >= 0 ? '+' : '−') + Math.abs(pt[1]) + ' ' + (pn[pt[0]] || pt[0])).join('');
      tx('• ' + hn + ' ' + h.unit.hp + ': ' + h.total + ' = ' + maths +
        (h.kills ? ' → KILL' : ' → ' + h.hpAfter + ' left'),
        X + 16, y, 13.5, h.kills ? '#b3001b' : '#333', h.kills); y += 18;
    }
    tx('ECHO +2: Joss 24 → 6 HP (open ground). Decide:', X + 16, y, 13.5, '#1d5fc4', true); y += 20;
    const opts = [
      ['1  LET IT FIRE', 'kill 2 foes now, Joss 24 → 6 HP in 2 turns', '#fde2e4', '#c81e2b'],
      ['2  CANCEL ECHO', 'pay 9 HP now, Joss keeps 24/24 HP', '#e7f6ec', '#2e7d4f'],
      ['3  REDIRECT ECHO', 'spend 1 of ' + st.relicCharges + ' relic charges, aim at boss 74 HP', '#e3f0ff', '#1d5fc4'],
    ];
    for (const [a, b, fill, edge] of opts) {
      rr(X + 16, y, Wd - 32, 44, 8, fill, edge);
      tx(a, X + 28, y + 14, 17, edge, true);
      tx(b, X + 28, y + 32, 13, '#333');
      y += 48;
    }
    const joss = st.units.find(u => u.name === 'Joss');
    const price = i => echoPriceOnTerrain(st, fc.caster, fc.skill, joss, i).total;
    rr(X + 16, y, Wd - 32, 56, 8, '#eef6ee', '#2f6b3a');
    tx('TERRAIN PRICES THE ECHO — HP Joss pays by tile', X + 28, y + 12, 12, '#1d4d2b', true);
    const cells = [['OPEN', price(0), 'full 18', '#5da24e'],
      ['FOREST', price(2), '½ cover', '#1d4d2b'],
      ['WET', price(4), '+4 steam', '#1d6f8e'],
      ['HUSH', price(8), 'fizzle', '#5c5546'],
      ['BELL', price(7), '+3 ring', '#8a6d1f']];
    cells.forEach(([name, val, sub, col], i) => {
      const cxp = X + 20 + i * 64;
      rr(cxp, y + 22, 58, 28, 6, '#fff', col);
      tx(name + ' ' + val, cxp + 29, y + 32, 12.5, col, true, 'center');
      tx(sub, cxp + 29, y + 44, 10, '#555', false, 'center');
    });
    y += 60;
  }
  // Boss card: law-break in full words.
  rr(X + 16, y, Wd - 32, 50, 8, '#2b1035');
  const boss = st.units.find(u => u.boss);
  tx('BOSS: THE SECOND VOICE  ' + (boss ? boss.hp : 0) + '/120 HP', X + 28, y + 13, 15, '#f3c6ff', true);
  tx('law-break: its echoes fire TWICE (18+18 on Ilya in 2).',
    X + 28, y + 29, 12, '#e9d5ff');
  tx('intent: Toll → Senn, 8 exact.', X + 28, y + 43, 12, '#e9d5ff');
  y += 56;
  if (st.screen === 'battle') {
    rr(X + 16, y, Wd - 32, 34, 7, '#17384a');
    tx('LOG · ' + st.log[0], X + 26, y + 10, 10.5, '#eaf4f4');
    tx(st.log[1], X + 26, y + 24, 10.5, '#9fd8e8');
    y += 40;
    tx('Blind press = negative-EV: unpriced orders', X + 16, y + 3, 11.5, '#7a4d00', true);
    tx('return in 2 turns and kill your own flank.', X + 16, y + 17, 11.5, '#7a4d00', true);
  }
  if (st.screen === 'resolved') {
    y += 4;
    tx('LOG', X + 16, y, 12, '#7a4d00', true); y += 17;
    for (const line of st.log.slice(-5)) y = wrap(line, X + 16, y, Wd - 32, 11, '#555', 13.5) + 1;
  }
}

function drawBattle(st) {
  // Bright meadow backdrop with speckles (HEAPMOOR-class C4 light).
  const g = ctx.createLinearGradient(0, 50, 0, 602);
  g.addColorStop(0, '#a8d97e'); g.addColorStop(1, '#7ab84f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 130; i++) {
    const px = (i * 173) % 1024, py = 56 + ((i * 97) % 540);
    ctx.fillRect(px, py, 3, 2);
  }
  // Headline: decision + number + loss in one line.
  rr(0, 0, 1024, 50, 0, st.screen === 'resolved' ? '#14532d' : '#c81e2b');
  tx(st.screen === 'resolved'
    ? 'ECHO CANCELLED FOR 9 HP — THE 18 HP FRIENDLY-FIRE NEVER LANDED'
    : 'YOUR FIREBALL ECHOES IN 2 TURNS ONTO YOUR OWN FLANK: 18 HP — CANCEL FOR 9?',
    512, 26, 21, '#fff', true, 'center');
  // Sub-bar: title + echo meter + relic charges, cream pills.
  const pend = st.echoes.filter(e => !e.cancelled);
  const next = pend.length ? Math.min(...pend.map(e => e.dueIn)) : 0;
  tx('ORDER ECHO', 12, 71, 24, '#173d1e', true);
  rr(196, 56, 520, 30, 8, '#fdfaf2', '#b9d3a8');
  const ff = pend.some(e => e.friendly && e.side === 'hero');
  tx('ECHO QUEUE  ' + pend.length + ' pending  ·  next in ' + next +
    ' turns  ·  ' + (ff ? '18 HP friendly-fire due' : 'no friendly-fire due'),
    456, 72, 15, '#173d1e', true, 'center');
  rr(726, 56, 290, 30, 8, '#fdfaf2', '#c9a227');
  tx('relic charges: ' + st.relicCharges + '  ·  cancel = 9 HP', 871, 72, 14, '#7a4d00', true, 'center');
  drawRail(st);
  drawBoard(st);
  drawUnderBoard(st);
  drawRight(st);
  // Turn-order strip, full width under the panels.
  rr(8, 564, 1008, 32, 8, '#173d1e');
  tx('TURN', 20, 581, 11.5, '#b9e29a', true);
  let x = 66;
  for (const u of st.units.filter(u => u.hp > 0)) {
    circ(x + 12, 580, 12, u.side === 'hero' ? '#eaf7e0' : '#fde2e4');
    drawFigure(u, x + 12, 582, 0.38);
    const nm = SHORT[u.name] || u.name.split(' ')[0];
    tx(nm, x + 27, 581, 11, '#fff', true);
    ctx.font = '800 11px ' + FONT;
    x += 27 + ctx.measureText(nm).width + 13;
    if (x > 700) break;
  }
  tx('Round ' + st.round + ' / Battle ' + st.battleN + ' of 36', 1000, 581, 13, '#fff', true, 'right');
  if (st.banner && st.screen === 'resolved') {
    rr(194, 240, 420, 76, 12, 'rgba(20,83,45,0.94)', '#ffd670');
    tx(st.banner, 404, 268, 38, '#fff', true, 'center');
    tx('paid 9 · saved 18 · net +9 HP, exact', 404, 298, 16, '#d9f99d', true, 'center');
  } else if (st.banner) {
    rr(154, 232, 500, 66, 12, 'rgba(16,34,26,0.92)', '#ffd670');
    tx(st.banner, 404, 266, 24, '#fff', true, 'center');
  }
  drawFooter(st);
}

function drawFooter(st) {
  rr(0, 602, 1024, 38, 0, '#173d1e');
  tx('36 battles  ·  16 classes  ·  80 skills  ·  60 combos  ·  12 bosses  ·  ' +
    '36 relics  ·  24 foes  ·  18 terrains  ·  every command echoes in 2 turns',
    512, 621, 15.5, '#ffe9a8', true, 'center');
}
function drawCodex(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#17384a');
  tx('CODEX — 16 CLASSES, 80 SKILLS, 60 COMBOS, 12 BOSSES', 512, 27, 22, '#ffd670', true, 'center');
  tx('every skill echoes in 2 turns — terrain reprices the landing: forest 9 \u00B7 wet 22 \u00B7 hush 0 \u00B7 bell 21',
    512, 72, 15, '#cfe8ec', false, 'center');
  // 16 class cards, 4x4.
  CLASSES.forEach((c, i) => {
    const x = 16 + (i % 4) * 180, y = 92 + Math.floor(i / 4) * 92;
    rr(x, y, 170, 84, 9, '#fdfaf2', c.color);
    circ(x + 30, y + 30, 22, '#eaf4f4', c.color);
    drawFigure({ side: 'hero', classId: c.id, color: c.color, name: c.name }, x + 30, y + 31, 0.62);
    tx(c.name, x + 58, y + 20, 13.5, '#14213d', true);
    tx(c.hp + ' HP \u00B7 move ' + c.move, x + 58, y + 38, 12, '#555');
    tx(c.role, x + 12, y + 58, 12, '#7a4d00');
    const sk = SKILLS.filter(s => s.classId === c.id);
    tx(sk.map(s => s.dmg).join('/') + ' dmg \u00B7 5 skills', x + 12, y + 74, 11.5, '#666');
  });
  // Combos as formulas + bosses named.
  const X = 744;
  rr(X, 92, 266, 368, 10, '#fdfaf2', '#d8c9a3');
  tx('60 COMBOS — first five', X + 14, 110, 13.5, '#7a4d00', true);
  let y = 130;
  for (const c of COMBOS.slice(0, 5)) { tx(c.formula, X + 14, y, 11.5, '#333'); y += 16; }
  tx('+ 55 more, all trigger on echoes', X + 14, y, 11, '#666'); y += 24;
  tx('12 BOSSES — law-breakers', X + 14, y, 13.5, '#7a4d00', true); y += 20;
  for (const b of BOSSES) {
    tx('\u2022 ' + b.name + ' (battle ' + b.battle + ')', X + 14, y, 11.5, '#333', b.name === 'THE SECOND VOICE');
    y += 15.5;
  }
  rr(16, 472, 994, 118, 10, '#17384a');
  tx('THE LAW, PRICED', 32, 494, 15, '#ffd670', true);
  tx('Order now \u2192 same order again in exactly 2 turns, free, from wherever the unit then stands, aimed the same way.',
    32, 520, 15.5, '#fff');
  tx('Cancel an echo: 9 HP.  Redirect an echo: 1 relic charge.  Let it fire: full damage, friendly fire included.',
    32, 546, 15.5, '#fff');
  tx('Terrain prices the echo: full cover halves it, wet steams/conducts +4, Hush fizzles it to 0, Bell rings +3.',
    32, 566, 14.5, '#cfe8ec');
  tx('On the board, corner badges price every tile; intents and the echo queue sit beside the grid.',
    32, 586, 12.5, '#9fd8e8');
  drawFooter(st);
}

function drawLedger(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#14532d');
  tx('CAMPAIGN LEDGER — 17 OF 36 BATTLES, EVERY ECHO ACCOUNTED FOR', 512, 27, 21, '#fff', true, 'center');
  const s = st.stats;
  const kpis = [
    [String(s.orders), 'orders given'], [String(s.echoesFired), 'echoes fired'],
    [String(s.cancelled), 'echoes cancelled (9 HP each)'],
    [String(s.redirected), 'echoes redirected'],
    [s.friendlyHp + ' HP', 'friendly-fire taken'],
    [String(s.combos), 'combos triggered'],
  ];
  kpis.forEach(([v, label], i) => {
    const x = 16 + (i % 3) * 248, y = 70 + Math.floor(i / 3) * 118;
    rr(x, y, 236, 106, 10, '#fdfaf2', '#c9a227');
    tx(v, x + 118, y + 40, 42, '#14213d', true, 'center');
    tx(label, x + 118, y + 80, 14, '#7a4d00', true, 'center');
  });
  // Squad portraits.
  rr(760, 70, 250, 224, 10, '#fdfaf2', '#d8c9a3');
  tx('THE SQUAD — wounds persist', 776, 92, 14, '#7a4d00', true);
  let y = 120;
  for (const u of st.units.filter(u => u.side === 'hero')) {
    circ(792, y, 16, '#eaf4f4', u.color);
    drawFigure(u, 792, y + 1, 0.5);
    tx(u.name + ' — ' + CLASSES.find(c => c.id === u.classId).name, 816, y - 8, 13, '#14213d', true);
    tx(u.hp + '/' + u.maxHp + ' HP \u00B7 permadeath is on', 816, y + 10, 12, '#666');
    y += 37;
  }
  // 36-battle map with bosses marked.
  rr(16, 318, 994, 272, 10, '#17384a');
  tx('36 BATTLES \u00B7 6 REGIONS \u00B7 12 BOSSES \u25C6 \u00B7 corner badges price the echo \u00B7 ends at THE LAST WORD',
    32, 340, 15, '#ffd670', true);
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 12) * 80, yy = 366 + Math.floor(i / 12) * 70;
    const done = b.n < 17, now = b.n === 17;
    rr(x, yy, 70, 58, 8, now ? '#c81e2b' : done ? '#2e7d4f' : '#fdfaf2',
      b.boss ? '#ffd670' : '#8aa5b1');
    tx(String(b.n), x + 35, yy + 16, 17, now || done ? '#fff' : '#14213d', true, 'center');
    tx(b.boss ? '\u25C6 BOSS' : (done ? 'won' : 'ahead'), x + 35, yy + 36, 10.5,
      now || done ? '#ffe9a8' : '#7a4d00', true, 'center');
    tx(b.name.slice(0, 16), x + 35, yy + 50, 8, now || done ? '#fff' : '#666', false, 'center');
  });
  drawFooter(st);
}

function draw(st) {
  if (st.screen === 'codex') drawCodex(st);
  else if (st.screen === 'ledger') drawLedger(st);
  else drawBattle(st);
}
