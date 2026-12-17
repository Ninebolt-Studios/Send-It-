/* Send It: freestyle skiing by Ninebolt Studios */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (isTouch) document.body.classList.add('touch');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
const hex = c => '#' + c.toString(16).padStart(6, '0');
const TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString();

/* ---------- save ---------- */
const SAVE = Object.assign({ coins: 0, color: 0, ski: 'stock', skis: ['stock'], helm: 'basic', helms: ['basic'], best: 0, wins: 0, runs: 0, big: 0, bigName: '', name: '', diff: 'normal', park: 'bluebird', mode: 'jam', tutDone: false }, JSON.parse(localStorage.getItem('sendit') || '{}'));
SAVE.set = Object.assign({ vol: 1, assist: true, tsize: 1, gfx: 'high', cam: 1 }, SAVE.set || {});
const save = () => { try { localStorage.setItem('sendit', JSON.stringify(SAVE)); } catch (e) {} try { cloudSoon(); } catch (e) {} };

/* ---------- content ---------- */
const COLORS = [0xff4d4d, 0xffb020, 0x2ad4c8, 0x3a7bff, 0x9b5cff, 0x5fd35f, 0xff6fb5, 0xf2f2f2, 0x22252e, 0xff7a1a, 0x00c2a8, 0xc81e5a, 0x7a5cff, 0xb8f03c, 0x6b4a2e, 0x8fd3ff];
const SKIS = {
  stock: { n: 'Stock', c: 0xf4f4f4, b: 0x3a7bff, p: 0 }, fire: { n: 'Inferno', c: 0xff5a1f, b: 0xffd23f, p: 400 }, zebra: { n: 'Zebra', c: 0xffffff, b: 0x111111, p: 700 },
  ice: { n: 'Glacier', c: 0x9fe8ff, b: 0x2a6aff, glow: true, p: 1200 }, gold: { n: 'Gold', c: 0xffc93c, b: 0x8a5a00, metal: true, p: 2500 }, neon: { n: 'Neon', c: 0xff3ad0, b: 0x2ee6c8, glow: true, p: 3500 },
  camo: { n: 'Camo', c: 0x5d6b3a, b: 0x2e3320, p: 600 }, sunset: { n: 'Sunset', c: 0xff7a3a, b: 0x7a2aff, p: 900 }, carbon: { n: 'Carbon', c: 0x1c1e24, b: 0xff3a3a, metal: true, p: 1600 },
  candy: { n: 'Candy', c: 0xff8fd0, b: 0xffffff, p: 1000 }, galaxy: { n: 'Galaxy', c: 0x6a3aff, b: 0x14102a, glow: true, p: 4500 },
  // playtime rewards: free once you've played this long (seconds)
  frost: { n: 'Frostbite', c: 0xdff4ff, b: 0x7cc8ff, play: 1800 }, aurora: { n: 'Aurora', c: 0x3affb0, b: 0x7a3aff, glow: true, play: 10800 }, legend: { n: 'Legend', c: 0xffd23f, b: 0xff3a3a, glow: true, metal: true, play: 36000 },
  // 🎄 free during the Christmas event, yours to keep
  holly: { n: 'Holly 🎄', c: 0xd8262e, b: 0x1e8a3a, xmas: true },
  ny27: { n: '2027 Gold 🎆', c: 0xffc93c, b: 0x15161c, ny: true },
};
const HELMS = { basic: { n: 'Classic', i: '⛑️', p: 0 }, beanie: { n: 'Pom beanie', i: '🧶', p: 300 }, chrome: { n: 'Chrome', i: '🪩', p: 900 }, horns: { n: 'Viking', i: '🐂', p: 1500 }, gold: { n: 'Gold', i: '👑', p: 2500 },
  bunny: { n: 'Bunny', i: '🐰', p: 500 }, pirate: { n: 'Pirate', i: '🏴‍☠️', p: 800 }, astro: { n: 'Astronaut', i: '🧑‍🚀', p: 1800 }, party: { n: 'Party', i: '🥳', p: 400 },
  halo: { n: 'Halo', i: '😇', play: 3600 }, flame: { n: 'Inferno Crown', i: '🔥', play: 21600 }, champ: { n: 'Champion', i: '🏆', play: 90000 },
  santa: { n: 'Santa hat', i: '🎅', xmas: true } };
const MODES = {
  jam: { n: 'Slopestyle Jam', d: 'You + 5 bots, one run' }, air: { n: 'Big Air', d: '3 hits on a monster jump' }, rail: { n: 'Rail Jam', d: 'You + 5 bots · rails & boxes score ×2' },
  send: { n: 'Game of SEND', d: 'Match the bot trick for trick' }, free: { n: 'Free Ride', d: 'Long run, no rules' },
};
const PARKS = {
  bluebird: { n: 'Bluebird Bowl', d: 'Sunny, friendly jumps', layout: 'easy', skyTop: 0x0b3fa8, skyMid: 0x3d86e6, skyHor: 0xd4e6f8, fog: 0xd8e6f6, sun: 2.7, sunCol: 0xfff3e2, hemi: 0.95, hemiSky: 0xd6e6ff, hemiGnd: 0x6a80b0, exp: 0.95 },
  summit: { n: 'Summit Line', d: 'Big kickers, long rails', layout: 'pro', skyTop: 0x23256a, skyMid: 0x7a5a9a, skyHor: 0xffbe8a, fog: 0xf0d2c0, sun: 2.4, sunCol: 0xffcf9a, hemi: 0.8, hemiSky: 0xffe2cc, hemiGnd: 0x6a6aa0, exp: 0.9, cloud: 0xffd8c0 },
  night: { n: 'Night Lights', d: 'Floodlit park under the stars', layout: 'mixed', skyTop: 0x02040e, skyMid: 0x0a1230, skyHor: 0x1c2a58, fog: 0x0e1630, sun: 0.5, sunCol: 0xa8c0ff, hemi: 0.55, hemiSky: 0x8090c0, hemiGnd: 0x202840, exp: 1.15, night: true },
  aurora: { n: 'Aurora Peak', d: 'Northern lights, long line, 6 jumps', layout: 'aurora', skyTop: 0x020814, skyMid: 0x0a2a3a, skyHor: 0x1a3a5a, fog: 0x0e2234, sun: 0.6, sunCol: 0xb0ffd8, hemi: 0.62, hemiSky: 0x8affc8, hemiGnd: 0x203048, exp: 1.2, night: true, aurora: true },
};
const DIFFS = { easy: { n: 'Chill', d: 'Spins and corks', skill: 0.55 }, normal: { n: 'Pro', d: 'Big corks and flips', skill: 0.82 }, hard: { n: 'Legend', d: 'Doubles, triples, no mercy', skill: 0.98 } };
const RIVALS = ['Kai', 'Juno', 'Remy', 'Sasha', 'Theo', 'Nova', 'Ezra', 'Lumi', 'Odin', 'Pip', 'Rex', 'Skye', 'Tess', 'Wren'];
const GRABS = ['', 'Mute', 'Safety', 'Japan', 'Tail'];

/* ---------- renderer ---------- */
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 1400);
const hemi = new THREE.HemisphereLight(0xd6e6ff, 0x6a80b0, 0.95); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
{ const c = sun.shadow.camera; c.left = c.bottom = -18; c.right = c.top = 18; c.near = 1; c.far = 140; } sun.shadow.normalBias = 0.02; scene.add(sun); scene.add(sun.target); scene.add(camera);
const gfxHi = () => SAVE.set.gfx !== 'fast';
function resize() { const dpr = Math.min(window.devicePixelRatio || 1, gfxHi() ? (isTouch ? 1.6 : 2) : 1); renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.shadowMap.enabled = gfxHi(); }
addEventListener('resize', resize); resize();
const loadJs = src => new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onload = ok; sc.onerror = () => no(new Error('load')); document.head.appendChild(sc); });
function canvasTex(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; }
const GLOW = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const SNOWTEX = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 236 + Math.random() * 19 | 0; g.fillStyle = 'rgba(' + (v - 10) + ',' + (v - 4) + ',255,.55)'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5); }
  for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(120,145,195,.09)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, y + 3, w, 1); } }, [1, 1]);

/* ---------- particles ---------- */
function makePool(n, color, size, grav, drag, additive) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), ca = new Float32Array(n * 3), vel = new Float32Array(n * 3), life = new Float32Array(n), max = new Float32Array(n), c = new THREE.Color(color);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(ca, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: GLOW, vertexColors: true, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); pts.frustumCulled = false; scene.add(pts);
  let head = 0, alive = 1; for (let i = 0; i < n; i++) pos[i * 3 + 1] = -9999;
  return {
    emit(x, y, z, vx, vy, vz, l) { const i = head; head = (head + 1) % n; pos.set([x, y, z], i * 3); vel.set([vx, vy, vz], i * 3); life[i] = max[i] = l; alive = 1; },
    update(dt) { if (!alive) return; let any = 0; const dr = Math.exp(-drag * dt);
      for (let i = 0, o = 0; i < n; i++, o += 3) { if (life[i] <= 0) continue; life[i] -= dt; if (life[i] <= 0) { pos[o + 1] = -9999; ca[o] = ca[o + 1] = ca[o + 2] = 0; continue; } any = 1;
        vel[o] *= dr; vel[o + 2] *= dr; vel[o + 1] = vel[o + 1] * dr - grav * dt; pos[o] += vel[o] * dt; pos[o + 1] += vel[o + 1] * dt; pos[o + 2] += vel[o + 2] * dt; const k = additive ? life[i] / max[i] : Math.min(1, life[i] / max[i] * 2); ca[o] = c.r * k; ca[o + 1] = c.g * k; ca[o + 2] = c.b * k; }
      alive = any; geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; },
    clear() { life.fill(0); ca.fill(0); for (let i = 0; i < n; i++) pos[i * 3 + 1] = -9999; alive = 1; }
  };
}
const spray = makePool(isTouch ? 260 : 500, 0xffffff, 0.42, 6, 1.6, false), sparks = makePool(160, 0xffd86a, 0.3, 4, 1.2, true);
// falling snow around the camera
const FLAKES = (() => { const n = 900, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = (Math.random() - 0.5) * 60; geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, map: GLOW, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.85 })); m.frustumCulled = false; scene.add(m); return { m, p, n }; })();
function stepFlakes(dt) { const { p, n, m } = FLAKES; if (!m.visible) return; for (let i = 0; i < n; i++) { const o = i * 3; p[o + 1] -= dt * (1.2 + (i % 5) * 0.25); p[o] += Math.sin(i + performance.now() * 0.0005) * dt * 0.4; if (p[o + 1] < -12) p[o + 1] += 30; } m.geometry.attributes.position.needsUpdate = true; m.position.copy(camera.position); }

/* ---------- the course: a height profile along the run (s = metres downhill), jumps are built from real ballistics ---------- */
const DS = 0.5, BASE = -0.3, HALFW = 15;
const SIZES = { S: { V: 13, ang: 0.42, rl: 7, drop: 2.2, n: 'Small', w: 8 }, M: { V: 16, ang: 0.5, rl: 9, drop: 4, n: 'Medium', w: 10 }, L: { V: 19, ang: 0.56, rl: 11, drop: 7, n: 'Large', w: 12 }, XL: { V: 23, ang: 0.62, rl: 14, drop: 12, n: 'Monster', w: 15 } };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeCourse(kind, seed) {
  const R = mulberry(seed || 1), H = [0], jumps = [], rails = [];
  const cur = () => (H.length - 1) * DS, top = () => H[H.length - 1], sm = t => t * t * (3 - 2 * t);
  const run = (len, m0, m1) => { const n = Math.max(1, Math.round(len / DS)); for (let i = 1; i <= n; i++) H.push(top() + (m0 + (m1 - m0) * sm(i / n)) * DS); };
  const jump = size => {
    const J = SIZES[size]; run(8, BASE, BASE); const rs = cur(); run(J.rl, BASE, J.ang); const lip = cur(), ly = top();
    const a = 4.9 / (J.V * J.V), b = J.ang, ds = (b + Math.sqrt(b * b + 4 * a * J.drop)) / (2 * a), mst = b - 2 * a * ds, dk = b / a;
    const n = Math.round((ds + 10) / DS);
    for (let i = 1; i <= n; i++) { const d = i * DS; let g; const deck = ly - 0.15 - 0.02 * d;
      if (d <= ds) { const tr = ly + b * d - a * d * d, c = 1.3 * Math.pow(clamp((ds - d) / (ds * 0.6), 0, 1), 1.5); g = d < dk ? deck : Math.min(deck, tr - c); } else g = ly - J.drop + mst * (d - ds);
      H.push(g); }
    run(20, mst, BASE); jumps.push({ id: jumps.length, size, rs, lip, ly, V: J.V, ang: J.ang, land: lip + ds, air: ds / J.V, end: cur(), knuckle: lip + dk, w: J.w });
  };
  const railSet = (len, list) => { run(6, BASE, BASE); const s0 = cur(); run(len, BASE, BASE); for (const [x, kind] of list) rails.push({ id: rails.length, s0, s1: cur(), x, h: kind === 'box' ? 0.45 : 0.7, kind }); run(10, BASE, BASE); };
  const start = () => { run(6, -0.08, -0.08); run(18, -0.2, BASE); };
  let finish = 0; const end = () => { run(30, BASE, BASE); finish = cur(); run(90, BASE, -0.02); };
  const pick = a => a[(R() * a.length) | 0];
  start();
  if (kind === 'easy') { run(20, BASE, BASE); railSet(12, [[-4.5, 'box'], [4.5, 'rail']]); jump('S'); jump('M'); railSet(16, [[0, 'box']]); jump('M'); jump(pick(['M', 'L'])); end(); }
  else if (kind === 'pro') { run(20, BASE, BASE); railSet(18, [[-5, 'rail'], [5, 'rail']]); jump('M'); jump('L'); railSet(24, [[0, 'rail']]); jump('L'); jump('L'); end(); }
  else if (kind === 'aurora') { run(20, BASE, BASE); jump('M'); railSet(16, [[-5.5, 'rail'], [0, 'box'], [5.5, 'rail']]); jump('L'); jump('M'); railSet(24, [[0, 'rail']]); jump('L'); jump('L'); railSet(14, [[-4, 'box'], [4, 'box']]); jump('M'); end(); }
  else if (kind === 'mixed') { run(20, BASE, BASE); railSet(14, [[-6, 'box'], [0, 'rail'], [6, 'box']]); jump('S'); jump('M'); railSet(20, [[-4, 'rail'], [4, 'box']]); jump('L'); jump('M'); end(); }
  else if (kind === 'rail') { run(20, BASE, BASE); railSet(14, [[-5, 'box'], [5, 'rail']]); railSet(18, [[0, 'rail']]); railSet(14, [[-5.5, 'rail'], [0, 'box'], [5.5, 'rail']]); jump('S'); railSet(24, [[-4, 'rail'], [4, 'rail']]); railSet(14, [[0, 'box']]); railSet(20, [[-5, 'rail'], [5, 'box']]); jump('S'); railSet(28, [[0, 'rail']]); railSet(16, [[-4.5, 'box'], [4.5, 'box']]); end(); }
  else if (kind === 'air') { run(16, BASE, -0.5); run(46, -0.5, -0.5); run(10, -0.5, BASE); jump('XL'); end(); }
  else if (kind === 'send') { run(16, BASE, -0.45); run(26, -0.45, -0.45); jump('L'); end(); }
  else if (kind === 'tut') { run(150, -0.12, -0.12); run(10, -0.12, BASE); jump('S'); run(10, BASE, BASE); jump('S'); run(10, BASE, BASE); jump('M'); railSet(14, [[0, 'box']]); jump('M'); end(); }
  else { for (let i = 0; i < 16; i++) { if (R() < 0.33) railSet(12 + (R() * 16 | 0), R() < 0.5 ? [[pick([-5, 0, 5]), pick(['box', 'rail'])]] : [[-5, pick(['box', 'rail'])], [5, pick(['box', 'rail'])]]); else jump(pick(['S', 'M', 'M', 'L', 'L'])); } end(); }
  const len = cur();
  // smoothed base for the side banks
  const n = H.length, Hb = new Float32Array(n), w = 40; let acc = 0; const pre = new Float64Array(n + 1); for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + H[i];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b2 = Math.min(n, i + w + 1); Hb[i] = (pre[b2] - pre[a]) / (b2 - a); } acc = 0;
  // beside a kicker the snow keeps going at the normal pitch until it meets the landing, so kickers are real wedges you can ride around
  const Hside = Float32Array.from(H); for (const J of jumps) { const i0 = Math.round(J.rs / DS), i1 = Math.min(n - 1, Math.round(J.end / DS)), y0 = H[i0], bl = Math.round(25 / DS);
    for (let i = i0; i <= i1; i++) Hside[i] = Math.min(H[i], y0 + BASE * (i - i0) * DS);
    // blend back into the course before the kicker zone ends, so there is never a step in the snow
    for (let i = Math.max(i0, i1 - bl); i <= i1; i++) { const t = (i - (i1 - bl)) / bl, k = t * t * (3 - 2 * t); Hside[i] = Hside[i] + (H[i] - Hside[i]) * k; } }
  return { H: Float32Array.from(H), Hb, Hside, len, jumps, rails, finish, kind, seed };
}
let C = null;
function Hs(s) { const H = C.H, f = s / DS; if (f <= 0) return H[0] + f * DS * 0.04 * -1; const i = f | 0; if (i >= H.length - 1) return H[H.length - 1] + (f - H.length + 1) * DS * -0.02; const t = f - i; return H[i] + (H[i + 1] - H[i]) * t; }
function Hbs(s) { const H = C.Hb, f = clamp(s / DS, 0, H.length - 1.001), i = f | 0, t = f - i; return H[i] + (H[i + 1] - H[i]) * t; }
function Hsd(s) { const H = C.Hside, f = s / DS; if (f <= 0 || f >= H.length - 1) return Hs(s); const i = f | 0, t = f - i; return H[i] + (H[i + 1] - H[i]) * t; }
function jumpAt(s) { for (const J of C.jumps) if (s >= J.rs - 0.5 && s <= J.end) return J; return null; }
// ground height anywhere on the course (x across, s down the hill)
function G(x, s) { const J = jumpAt(s); if (!J) return Hs(s); const h = Hs(s), sd = Hsd(s); if (h <= sd) return h; const t = clamp((Math.abs(x) - J.w / 2) / 5, 0, 1); return sd + (h - sd) * (1 - t * t * (3 - 2 * t)); }
const slopeG = (x, s) => (G(x, s) - G(x, s - 0.4)) / 0.4;
const slopeAt = s => (Hs(s) - Hs(s - 0.4)) / 0.4; // looks back up the hill, so the lip of a kicker reads as the ramp, not the drop after it
function bankY(x, s) { const ax = Math.abs(x); if (ax <= HALFW) return G(x, s); const t = clamp((ax - HALFW) / 7, 0, 1), k = t * t * (3 - 2 * t); return lerp(Hsd(s), Hbs(s) + (ax - HALFW) * 0.42, k) + (ax > 26 ? Math.sin(x * 0.13 + s * 0.05) * 1.5 + Math.sin(s * 0.021 + x * 0.07) * 3 : 0); }
const groundY = (x, s) => Math.abs(x) <= HALFW ? G(x, s) : bankY(x, s);

/* ---------- world building ---------- */
const world = new THREE.Group(); scene.add(world);
/* ---------- 🎄 Christmas event (Dec 14 – Jan 2, Central time): falling snow, decorated trees with presents, and a free holiday item that stays yours ---------- */
const XMAS = (() => { try { const q = new URLSearchParams(location.search).get('xmas'); if (q) return q === '1'; } catch (e) {} const d = new Date(Date.now() - 6 * 3600e3), m = d.getUTCMonth(), day = d.getUTCDate(); return (m === 11 && day >= 14) || (m === 0 && day <= 2); })();
const XM = (() => {
  const lit = [0xff3a4a, 0x3aff6a, 0xffd23f, 0x3ac8ff].map(c => new THREE.MeshBasicMaterial({ color: c })), base = lit.map(m => m.color.clone());
  const green = new THREE.MeshStandardMaterial({ color: 0x1e6a34, roughness: 0.85 }), trunk = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.9 }), star = new THREE.MeshBasicMaterial({ color: 0xffe36a });
  const gift = [0xd02a2a, 0x2a8a3a, 0x3a6ad0, 0xf4f1e8, 0xb06aff].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })), ribbon = new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: 0.4, metalness: 0.4 });
  const snowM = new THREE.MeshStandardMaterial({ color: 0xf6f9ff, roughness: 0.8 }), coal = new THREE.MeshStandardMaterial({ color: 0x15161c }), carrot = new THREE.MeshStandardMaterial({ color: 0xff7a1a });
  const G = { cone: new THREE.ConeGeometry(1, 1, 9), cyl: new THREE.CylinderGeometry(1, 1, 1, 8), orb: new THREE.SphereGeometry(1, 8, 6), ball: new THREE.SphereGeometry(1, 14, 10), box: new THREE.BoxGeometry(1, 1, 1), star: new THREE.OctahedronGeometry(1, 0) };
  const add = (g, geo, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); g.add(o); return o; };
  // a decorated tree with lights, a star and presents; s = scale (1 is about 6 units tall)
  function tree(s = 1, gifts = true) {
    const g = new THREE.Group(); add(g, G.cyl, trunk, 0, 0.4 * s, 0, 0.25 * s, 0.8 * s, 0.25 * s);
    for (let k = 0; k < 3; k++) { const r = (1.5 - k * 0.38) * s, h = 1.7 * s, y = (0.8 + k * 0.95) * s; add(g, G.cone, green, 0, y + h / 2, 0, r, h, r).castShadow = true;
      const n = 8 - k * 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + k; add(g, G.orb, lit[(i + k) % 4], Math.cos(a) * r * 0.72, y + h * 0.28, Math.sin(a) * r * 0.72, 0.1 * s); } }
    add(g, G.star, star, 0, 4.4 * s, 0, 0.26 * s, 0.34 * s, 0.12 * s).userData.spin = 1;
    if (gifts) for (let i = 0; i < 3; i++) { const w = (0.42 + (i % 2) * 0.2) * s, a = i * 2.1 + 0.5, b = new THREE.Group(); add(b, G.box, gift[(i * 2 + (s * 10 | 0)) % gift.length], 0, 0, 0, w);
      add(b, G.box, ribbon, 0, 0, 0, w * 1.03, w * 1.03, w * 0.18); add(b, G.box, ribbon, 0, 0, 0, w * 0.18, w * 1.03, w * 1.03); b.position.set(Math.cos(a) * 1.55 * s, w / 2, Math.sin(a) * 1.55 * s); b.rotation.y = a; g.add(b); }
    return g;
  }
  function snowman(s = 1) {
    const g = new THREE.Group(); add(g, G.ball, snowM, 0, 0.6 * s, 0, 0.6 * s).castShadow = true; add(g, G.ball, snowM, 0, 1.45 * s, 0, 0.42 * s); add(g, G.ball, snowM, 0, 2.1 * s, 0, 0.3 * s);
    for (const x of [-0.1, 0.1]) add(g, G.orb, coal, x * s, 2.18 * s, 0.26 * s, 0.04 * s); const n = add(g, G.cone, carrot, 0, 2.1 * s, 0.38 * s, 0.05 * s, 0.24 * s, 0.05 * s); n.rotation.x = Math.PI / 2;
    add(g, G.cyl, coal, 0, 2.42 * s, 0, 0.2 * s, 0.26 * s, 0.2 * s); add(g, G.cyl, coal, 0, 2.3 * s, 0, 0.32 * s, 0.03 * s, 0.32 * s); add(g, G.cyl, lit[0], 0, 1.78 * s, 0, 0.3 * s, 0.07 * s, 0.3 * s);
    return g;
  }
  // a present on its own (s = size)
  function present(s = 1, i = 0) { const b = new THREE.Group(); add(b, G.box, gift[i % gift.length], 0, s / 2, 0, s); add(b, G.box, ribbon, 0, s / 2, 0, s * 1.03, s * 1.03, s * 0.18); add(b, G.box, ribbon, 0, s / 2, 0, s * 0.18, s * 1.03, s * 1.03); return b; }
  // falling snow that wraps around the camera (in world space, so it doesn't move with you)
  let snow = null;
  function addSnow(range = 45, n = 1400, size = 0.3) {
    if (snow || typeof GLOW === 'undefined') return; const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() * 2 - 1) * range; p[i * 3 + 1] = Math.random() * range; p[i * 3 + 2] = (Math.random() * 2 - 1) * range; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: GLOW, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.9 })); snow.frustumCulled = false; snow.userData.r = range; scene.add(snow);
  }
  let t = 0;
  function tick(dt, cam) {
    t += dt; lit.forEach((m, i) => m.color.copy(base[i]).multiplyScalar(0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.7))));
    if (!snow || !cam) return; const a = snow.geometry.attributes.position.array, r = snow.userData.r, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, r2 = r * 2;
    for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (1.6 + (i % 7) * 0.25); a[i] += Math.sin(t * 0.8 + i) * dt * 0.5;
      if (a[i + 1] < cy - r * 0.5) a[i + 1] += r; else if (a[i + 1] > cy + r * 0.5) a[i + 1] -= r;
      if (a[i] < cx - r) a[i] += r2; else if (a[i] > cx + r) a[i] -= r2; if (a[i + 2] < cz - r) a[i + 2] += r2; else if (a[i + 2] > cz + r) a[i + 2] -= r2; }
    snow.geometry.attributes.position.needsUpdate = true;
  }
  return { tree, snowman, present, addSnow, tick, lit };
})();
// 🎆 New Year event: Dec 31 – Jan 2 (Central). ?ny=1 / ?ny=0 to force.
const NY = (() => { try { const q = new URLSearchParams(location.search).get('ny'); if (q) return q === '1'; } catch (e) {} const d = new Date(Date.now() - 6 * 3600e3), m = d.getUTCMonth(), day = d.getUTCDate(); return (m === 11 && day === 31) || (m === 0 && day <= 2); })();
const FW = (() => {
  const MAX = 1800, rp = new Float32Array(MAX * 3), pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3), vel = new Float32Array(MAX * 3), base = new Float32Array(MAX * 3), life = new Float32Array(MAX), life0 = new Float32Array(MAX);
  for (let i = 0; i < MAX; i++) pos[i * 3 + 1] = -1e5;
  const PAL = [[1, 0.12, 0.22], [1, 0.72, 0.05], [0.15, 0.65, 1], [0.2, 1, 0.3], [0.75, 0.25, 1], [1, 0.4, 0.05], [1, 0.2, 0.75]];
  let pts = null, geo = null, head = 0, next = 0.6, R = 60, H = 40, S = 1, rockets = [], el = null, elT = 0, ctx = null;
  const take = () => { const i = head; head = (head + 1) % MAX; return i; };
  function spawn(x, y, z, vx, vy, vz, c, l) { const i = take(), j = i * 3; rp[j] = x; rp[j + 1] = y; rp[j + 2] = z; vel[j] = vx; vel[j + 1] = vy; vel[j + 2] = vz; base[j] = c[0]; base[j + 1] = c[1]; base[j + 2] = c[2]; life[i] = life0[i] = l; return i; }
  function boom(x, y, z) {
    const c = PAL[Math.random() * PAL.length | 0], c2 = Math.random() < 0.35 ? PAL[Math.random() * PAL.length | 0] : c, n = 60 + (Math.random() * 40 | 0), sp = (9 + Math.random() * 6) * S, ring = Math.random() < 0.25;
    for (let k = 0; k < n; k++) { let u = Math.random() * 2 - 1, a = Math.random() * 6.283; if (ring) u = (Math.random() - 0.5) * 0.12; const r = Math.sqrt(1 - u * u), s = sp * (ring ? 1 : 0.6 + Math.random() * 0.4); spawn(x, y, z, Math.cos(a) * r * s, u * s, Math.sin(a) * r * s, k % 2 ? c : c2, 1.3 + Math.random() * 0.9); }
    pop(0.05 + Math.random() * 0.03);
  }
  function pop(v) { try { if (!ctx) return; if (ctx.state !== 'running') return; const len = 0.35, b = ctx.createBuffer(1, ctx.sampleRate * len | 0, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(); } catch (e) {} }
  const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
  function launch(cam) { const d = R * (0.8 + Math.random() * 0.5); let x, y, z; if (cam && cam.isPerspectiveCamera) { cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); _r.crossVectors(_f, _u).normalize(); const vh = 2 * d * Math.tan(cam.fov * Math.PI / 360), vw = vh * (cam.aspect || 1.6), up = vh * (0.08 + Math.random() * 0.3), sd = vw * (Math.random() - 0.5) * 0.8; x = cam.position.x + _f.x * d + _u.x * up + _r.x * sd; y = cam.position.y + _f.y * d + _u.y * up + _r.y * sd; z = cam.position.z + _f.z * d + _u.z * up + _r.z * sd; } else { const a = Math.random() * 6.283; x = Math.cos(a) * d; z = Math.sin(a) * d; y = H; } const t = 0.9 + Math.random() * 0.2, rise = H * 0.6, vy = rise / t, i = spawn(x, y - rise, z, (Math.random() - 0.5) * 2 * S, vy, (Math.random() - 0.5) * 2 * S, [1, 0.85, 0.6], t + 0.3); rockets.push({ i, t, vy }); }
  function target() { const d = new Date(Date.now() - 6 * 3600e3), y = d.getUTCFullYear(), ny = d.getUTCMonth() === 11 ? y + 1 : y; return { ny, ms: Date.UTC(ny, 0, 1) + 6 * 3600e3 - Date.now() }; }
  function label() { if (!el) return; const { ny, ms } = target(); if (ms > 0) { const s = Math.ceil(ms / 1000), d = s / 86400 | 0, h = s % 86400 / 3600 | 0, m = s % 3600 / 60 | 0, ss = s % 60, p = n => String(n).padStart(2, '0'); el.textContent = '🎆 ' + ny + ' in ' + (d ? d + 'd ' : '') + (d || h ? h + 'h ' : '') + p(m) + 'm ' + p(ss) + 's'; el.classList.toggle('nyBig', s <= 60); } else { el.textContent = ms > -600e3 ? '🎉 HAPPY NEW YEAR ' + ny + '! 🎉' : '🎆 Happy New Year ' + ny + '!'; el.classList.toggle('nyBig', ms > -600e3); } }
  function init(scene, o = {}) {
    if (pts) return; R = o.r || R; H = o.h || H; S = o.s || S;
    geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 32, 32);
    const mat = new THREE.PointsMaterial({ size: o.size || 1.2, map: new THREE.CanvasTexture(cv), vertexColors: true, transparent: true, depthWrite: false, fog: false });
    pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
    try { const st = document.createElement('style'); st.textContent = '#nyPill{position:fixed;left:50%;top:' + (o.top || 'calc(env(safe-area-inset-top,0px) + 6px)') + ';transform:translateX(-50%);z-index:60;pointer-events:none;padding:4px 12px;border-radius:999px;background:rgba(10,10,20,.62);color:#ffe08a;font:700 12px/1.3 system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;box-shadow:0 0 14px rgba(255,200,80,.35);transition:font-size .3s}#nyPill.nyBig{font-size:20px;padding:8px 18px;top:18%;color:#fff;background:rgba(40,20,60,.7);box-shadow:0 0 30px rgba(255,90,200,.6)}'; document.head.appendChild(st); el = document.createElement('div'); el.id = 'nyPill'; document.body.appendChild(el); label(); addEventListener('pointerdown', () => { try { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } if (ctx && ctx.state !== 'running') ctx.resume(); } catch (e) {} }, { passive: true }); } catch (e) {}
  }
  function tick(dt, cam) {
    if (!pts) return; dt = Math.min(dt, 0.05);
    if ((elT -= dt) <= 0) { elT = 0.25; label(); }
    const ms = target().ms, fin = ms <= 0 && ms > -600e3 || ms > 0 && ms < 10e3;
    if ((next -= dt) <= 0) { launch(cam); if (fin || Math.random() < 0.2) launch(cam); next = fin ? 0.15 + Math.random() * 0.2 : 0.5 + Math.random() * 1.1; }
    for (let k = rockets.length - 1; k >= 0; k--) { const r = rockets[k]; vel[r.i * 3 + 1] = r.vy / Math.pow(0.35, dt) + 5 * S * dt; if ((r.t -= dt) <= 0) { const j = r.i * 3; boom(rp[j], rp[j + 1], rp[j + 2]); life[r.i] = 0; pos[j + 1] = -1e5; rockets.splice(k, 1); } }
    const g = 5 * S * dt, drag = Math.pow(0.35, dt);
    for (let i = 0; i < MAX; i++) { const j = i * 3; if (life[i] <= 0) { if (pos[j + 1] > -1e4) pos[j + 1] = -1e5; continue; } life[i] -= dt; vel[j] *= drag; vel[j + 1] = vel[j + 1] * drag - g; vel[j + 2] *= drag; rp[j] += vel[j] * dt; rp[j + 1] += vel[j + 1] * dt; rp[j + 2] += vel[j + 2] * dt; const f = life[i] / life0[i]; if (life[i] <= 0 || f < 0.4 && Math.random() < 0.5) { pos[j + 1] = -1e5; continue; } pos[j] = rp[j]; pos[j + 1] = rp[j + 1]; pos[j + 2] = rp[j + 2]; col[j] = base[j]; col[j + 1] = base[j + 1]; col[j + 2] = base[j + 2]; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  }
  return { init, tick, boom, get live() { let n = 0; for (let i = 0; i < MAX; i++) if (life[i] > 0) n++; return n; } };
})();
try { window.__fw = FW; } catch (e) {}
const MAT = {}; const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0 }, o))); };
let PARK = null;
function clearWorld() { for (const o of [...world.children]) { world.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); } }
function skyTexture(P) { return canvasTex(P.aurora ? 1024 : 4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, hex(P.skyTop)); gr.addColorStop(0.45, hex(P.skyMid || P.skyTop)); gr.addColorStop(0.6, hex(P.skyHor)); gr.addColorStop(1, hex(P.skyHor)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (P.aurora) { g.globalCompositeOperation = 'lighter'; // 🌌 northern lights: soft wavy curtains of green and violet
    for (let b = 0; b < 5; b++) { const y0 = 70 + b * 28, amp = 20 + b * 6, fq = (2 + b) * Math.PI * 2 / w, ph = b * 1.7, colA = b % 2 ? '120,90,255' : '60,255,160';
      for (let x = 0; x < w; x += 2) { const y = y0 + Math.sin(x * fq + ph) * amp + Math.sin(x * fq * 2.3 + ph * 2) * amp * 0.4, len = 60 + 40 * Math.sin(x * fq * 0.7 + b), a = 0.18 + 0.14 * Math.sin(x * fq * 3 + b * 3);
        const cg = g.createLinearGradient(0, y - len, 0, y + 10); cg.addColorStop(0, 'rgba(' + colA + ',0)'); cg.addColorStop(0.75, 'rgba(' + colA + ',' + a.toFixed(3) + ')'); cg.addColorStop(1, 'rgba(' + colA + ',0)'); g.fillStyle = cg; g.fillRect(x, y - len, 2, len + 10); } }
    g.globalCompositeOperation = 'source-over'; }
}); }
const STARS = (() => { const n = 700, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = Math.random() * TAU, ph = Math.acos(Math.random() * 0.85 + 0.12); a.set([Math.sin(ph) * Math.cos(th) * 900, Math.cos(ph) * 900, Math.sin(ph) * Math.sin(th) * 900], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 })); m.frustumCulled = false; scene.add(m); return m; })();
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(skyDome);
const CLOUDTEX = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = 30 + Math.random() * (w - 60), y = 50 + Math.random() * 40, r = 18 + Math.random() * 34, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
const CLOUDS = new THREE.Group(); scene.add(CLOUDS);
for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUDTEX, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); const a = (i / 14) * TAU + Math.random() * 0.3, d = 700 + Math.random() * 150; sp.position.set(Math.cos(a) * d, 120 + Math.random() * 160, Math.sin(a) * d); sp.scale.set(420 + Math.random() * 260, 150 + Math.random() * 80, 1); CLOUDS.add(sp); }
const NETTEX = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ff6a1a'; g.lineWidth = 3; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } g.fillStyle = '#ff6a1a'; g.fillRect(0, 0, w, 6); });
NETTEX.wrapS = NETTEX.wrapT = THREE.RepeatWrapping;
function textTex(text, bg, fg, w = 1024, h = 160, font = 110) { return canvasTex(w, h, (q) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.fillStyle = fg; q.font = 'italic 900 ' + font + 'px "Arial Black", system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, w / 2, h / 2 + 6); }); }
function buildWorld(parkId, course) {
  clearWorld(); C = course; PARK = parkId; const P = PARKS[parkId], R = mulberry(course.seed * 7 + 3);
  scene.fog = new THREE.Fog(P.fog, 80, P.night ? 280 : 700); skyDome.material.map = skyTexture(P); skyDome.material.needsUpdate = true;
  hemi.intensity = P.hemi; hemi.color.setHex(P.hemiSky); hemi.groundColor.setHex(P.hemiGnd); sun.intensity = P.sun; sun.color.setHex(P.sunCol); renderer.toneMappingExposure = P.exp;
  FLAKES.m.visible = !!P.night || parkId === 'summit'; CLOUDS.visible = !P.night; STARS.visible = !!P.night; CLOUDS.children.forEach(c => c.material.color.setHex(P.cloud || 0xffffff));
  // terrain: groomed course (fine grid so the kickers are crisp) + side banks
  const XS = [-140, -100, -70, -50, -38, -30, -25, -21, -18.5, -16.5, -15.5]; for (let x = -15; x <= 15; x += 1) XS.push(x); XS.push(15.5, 16.5, 18.5, 21, 25, 30, 38, 50, 70, 100, 140);
  const step = 1, ns = Math.ceil((C.len + 140) / step) + 1, nx = XS.length, pos = new Float32Array(ns * nx * 3), uv = new Float32Array(ns * nx * 2), col = new Float32Array(ns * nx * 3), idx = [];
  const snowC = new THREE.Color(P.night ? 0xd4def6 : 0xffffff), bankC = new THREE.Color(P.night ? 0xb0bcdc : 0xf2f6fc), kickC = new THREE.Color(P.night ? 0xc8d4f0 : 0xf4f8ff), tmp = new THREE.Color();
  for (let i = 0; i < ns; i++) { const s = -40 + i * step, J = jumpAt(s); for (let j = 0; j < nx; j++) { const x = XS[j], k = (i * nx + j), y = groundY(x, s); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = -s; uv[k * 2] = x / 6; uv[k * 2 + 1] = s / 6;
    tmp.copy(Math.abs(x) <= HALFW ? (J && y > Hsd(s) + 0.05 ? kickC : snowC) : bankC); col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b; } }
  for (let i = 0; i < ns - 1; i++) for (let j = 0; j < nx - 1; j++) { const a = i * nx + j, b = a + 1, c2 = a + nx, d = c2 + 1; idx.push(a, c2, b, b, c2, d); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.setIndex(idx); tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: SNOWTEX, vertexColors: true, roughness: 0.78, metalness: 0 })); terrain.receiveShadow = true; world.add(terrain);
  // orange safety netting down both sides
  for (const sd of [-1, 1]) { const n = Math.ceil(C.len / 2) + 2, p = new Float32Array(n * 2 * 3), u = new Float32Array(n * 2 * 2), ix = []; const x = sd * (HALFW + 0.9);
    for (let i = 0; i < n; i++) { const s = -4 + i * 2, y = groundY(x, s); p.set([x, y, -s, x, y + 1.15, -s], i * 6); u.set([i, 0, i, 1], i * 4); if (i) { const a = (i - 1) * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(p, 3)); ng.setAttribute('uv', new THREE.BufferAttribute(u, 2)); ng.setIndex(ix); ng.computeVertexNormals();
    world.add(new THREE.Mesh(ng, new THREE.MeshBasicMaterial({ map: NETTEX, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3, color: P.night ? 0xb05020 : 0xffffff }))); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
  const npole = Math.floor(C.len / 8), poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 5), mat(0x30343c), npole * 2);
  for (let i = 0; i < npole; i++) for (const sd of [-1, 1]) { const s = i * 8, x = sd * (HALFW + 0.9); m4.makeTranslation(x, groundY(x, s) + 0.62, -s); poles.setMatrixAt(i * 2 + (sd > 0 ? 1 : 0), m4); }
  world.add(poles);
  // pine trees on the banks (three tiers, snow on the branches)
  const ntree = gfxHi() ? 520 : 240, tierG = new THREE.ConeGeometry(1.7, 3.2, 8), trunkG = new THREE.CylinderGeometry(0.2, 0.28, 1.6, 6), capG = new THREE.ConeGeometry(1.15, 1.2, 8);
  const tc = new THREE.InstancedMesh(tierG, mat(P.night ? 0x10261a : 0x24503a, { roughness: 0.95 }), ntree * 3), tt = new THREE.InstancedMesh(trunkG, mat(0x4a3424), ntree), ts = new THREE.InstancedMesh(capG, mat(P.night ? 0xc8d4f0 : 0xf7faff, { roughness: 0.9 }), ntree * 2);
  for (let i = 0; i < ntree; i++) { const s = R() * (C.len + 120) - 30, sd = R() < 0.5 ? -1 : 1, x = sd * (21 + Math.pow(R(), 1.5) * 110), y = groundY(x, s), k = 0.75 + R() * 1.0; q.setFromAxisAngle(VY, R() * 6);
    sc.set(k, k, k); p3.set(x, y + 0.7 * k, -s); m4.compose(p3, q, sc); tt.setMatrixAt(i, m4);
    for (let t = 0; t < 3; t++) { const f = 1 - t * 0.27; sc.set(k * f, k * (0.95 - t * 0.12), k * f); p3.set(x, y + (2.1 + t * 1.55) * k, -s); m4.compose(p3, q, sc); tc.setMatrixAt(i * 3 + t, m4); if (t < 2) { sc.set(k * f * 0.98, k * 0.5, k * f * 0.98); p3.set(x, y + (2.55 + t * 1.55) * k, -s); m4.compose(p3, q, sc); ts.setMatrixAt(i * 2 + t, m4); } } }
  tc.castShadow = gfxHi(); world.add(tc, tt, ts);
  // big mountains all around
  const peakG = new THREE.ConeGeometry(1, 1, 7), peakM = mat(P.night ? 0x2a3252 : 0xe6edf8, { roughness: 1, flatShading: true }), rockM = mat(P.night ? 0x1a1e30 : 0x8a94a8, { roughness: 1, flatShading: true });
  for (let i = 0; i < 34; i++) { const sd = i % 2 ? 1 : -1, s = (i / 34) * (C.len + 700) - 300, h = 150 + R() * 230, pk = new THREE.Mesh(peakG, i % 3 ? peakM : rockM); const rad = h * (0.8 + R() * 0.5); pk.scale.set(rad, h, rad); pk.rotation.y = R() * 6; pk.position.set(sd * Math.max(230 + R() * 260, rad + 70), // keep every mountain's base well clear of the course
    Hbs(clamp(s, 0, C.len)) - 50 + h / 2, -s); world.add(pk); }
  for (let i = 0; i < 6; i++) { const h = 260 + R() * 200, pk = new THREE.Mesh(peakG, peakM); pk.scale.set(h, h, h); pk.position.set((i - 2.5) * 260, Hs(C.len) - 120 + h / 2, -(C.len + 220 + h + R() * 200)); world.add(pk); }
  // kickers: blue lip dye, red landing line, corner sticks and banners
  for (const J of C.jumps) {
    const lipLine = new THREE.Mesh(new THREE.PlaneGeometry(J.w, 0.32), new THREE.MeshBasicMaterial({ color: 0x1f6fff })); lipLine.rotation.x = -Math.PI / 2 + Math.atan(J.ang); lipLine.position.set(0, J.ly + 0.03, -J.lip + 0.25); world.add(lipLine);
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(HALFW * 2 - 2, 0.45), new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.7 })); sw.rotation.x = -Math.PI / 2 - Math.atan(slopeAt(J.land)); sw.position.set(0, Hs(J.land) + 0.05, -J.land); world.add(sw);
    for (const sd of [-1, 1]) { for (const [ss, c] of [[J.rs, 0xff6a1a], [J.lip, 0x1f6fff]]) { const f = flag(c); f.position.set(sd * (J.w / 2 + 0.3), G(sd * (J.w / 2 + 0.3), ss), -ss); world.add(f); }
      const b = billboard(['SEND IT', 'NINEBOLT', J.n || SIZES[J.size].n.toUpperCase()][(J.id + (sd > 0 ? 1 : 0)) % 3]); const bx = sd * (HALFW + 3.5), bs = J.lip + 6; b.position.set(bx, bankY(bx, bs), -bs); b.rotation.y = -sd * 0.5; world.add(b); }
  }
  for (const r of C.rails) world.add(railMesh(r));
  // start hut + gates, finish crowd
  world.add(arch(Hs(16), -16, 'SEND IT', 0xff4d4d)); world.add(arch(Hs(C.finish), -C.finish, 'FINISH', 0x1f6fff));
  { const hut = new THREE.Group(), wall = new THREE.Mesh(new THREE.BoxGeometry(4, 2.6, 3.2), mat(0x7a4a2a)), roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.6, 4), mat(0xf4f8ff)); wall.position.y = 1.3; roof.position.y = 3.4; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; wall.castShadow = true; hut.add(wall, roof);
    const x = -(HALFW + 5); hut.position.set(x, bankY(x, 4), -4); world.add(hut); }
  crowd(P, R);
  if (XMAS) for (let s = 40, k = 0; s < C.len; s += 38, k++) { const sd = k % 2 ? 1 : -1, x = sd * (HALFW + 6 + (k % 3) * 2.5), o = k % 4 === 3 ? XM.snowman(1.2) : XM.tree(1.1 + (k % 3) * 0.25); o.position.set(x, bankY(x, s), -s); o.rotation.y = k; world.add(o); } // 🎄 decorated trees and snowmen down the run
  if (P.night) for (let s = 30; s < C.len; s += 70) for (const sd of [-1, 1]) { const g = new THREE.Group(), x = sd * (HALFW + 4), y = bankY(x, s); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 12, 6), mat(0x40444c)); pole.position.y = 6; g.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); lamp.position.y = 12; g.add(lamp); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff0c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(9, 9, 1); glow.position.y = 12; g.add(glow);
    const pl = new THREE.PointLight(0xfff0d0, 1.4, 60, 1.6); pl.position.set(-sd * 3, 11, 0); g.add(pl); g.position.set(x, y, -s); world.add(g); }
}
function billboard(text) { const g = new THREE.Group(), tex = textTex(text, '#ff3a3a', '#ffffff', 1024, 256, 150), b = new THREE.Mesh(new THREE.BoxGeometry(6, 1.5, 0.15), [mat(0xd02a2a), mat(0xd02a2a), mat(0xd02a2a), mat(0xd02a2a), new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.y = 2.1; b.castShadow = true; g.add(b);
  for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 5), mat(0x30343c)); p.position.set(sd * 2.6, 1.1, 0); g.add(p); } return g; }
function crowd(P, R) {
  const n = gfxHi() ? 70 : 30, body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.28, 1.1, 8), new THREE.MeshStandardMaterial({ roughness: 0.7 }), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xf2f2f2), n), m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, s = C.finish - 30 + R() * 50, x = sd * (HALFW + 2 + R() * 6), y = bankY(x, s); m4.makeTranslation(x, y + 0.55, -s); body.setMatrixAt(i, m4); body.setColorAt(i, c.setHex(COLORS[i % COLORS.length])); m4.makeTranslation(x, y + 1.3, -s); head.setMatrixAt(i, m4); }
  body.castShadow = true; world.add(body, head);
  for (const [sd, cl] of [[-1, 0xff3a3a], [1, 0xffd23f]]) { const g = new THREE.Group(), top = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), mat(cl)), x = sd * (HALFW + 11), s = C.finish - 8; top.position.y = 3.1; top.rotation.y = Math.PI / 4; g.add(top); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 5), mat(0xdddddd)); l.position.set(a * 2.1, 1.25, b * 2.1); g.add(l); } g.position.set(x, bankY(x, s), -s); world.add(g); }
}
function flag(c) { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 5), mat(0xeeeeee)); p.position.y = 0.95; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide })); f.position.set(0.35, 1.65, 0); g.add(f); return g; }
function railMesh(r) {
  const g = new THREE.Group(), len = r.s1 - r.s0, n = Math.ceil(len / 2);
  const pts = []; for (let i = 0; i <= n; i++) { const s = r.s0 + len * i / n; pts.push(new THREE.Vector3(r.x, Hs(s) + r.h, -s)); }
  if (r.kind === 'rail') { const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.07, 8, false), mat(0xc8ccd4, { metalness: 0.9, roughness: 0.25 })); tube.castShadow = true; g.add(tube);
    for (let i = 0; i <= n; i += 2) { const p = pts[i], leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, r.h, 6), mat(0x50545c)); leg.position.set(p.x, p.y - r.h / 2, p.z); g.add(leg); } }
  else { for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m = new THREE.Mesh(new THREE.BoxGeometry(0.6, r.h, a.distanceTo(b) + 0.02), mat(i % 2 ? 0xffb020 : 0x22252e, { roughness: 0.5 })); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - r.h / 2, (a.z + b.z) / 2); m.lookAt(b.x, b.y - r.h / 2, b.z); m.castShadow = true; g.add(m); } }
  return g;
}
function arch(y, z, text, c) {
  const g = new THREE.Group(); for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6, 0.6), mat(c)); p.position.set(sd * (HALFW - 0.5), 3, 0); g.add(p); }
  const tex = canvasTex(1024, 128, (q, w, h) => { q.fillStyle = hex(c); q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '900 92px "Arial Black", system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text + '  ·  NINEBOLT  ·  ' + text, w / 2, h / 2 + 4); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(HALFW * 2, 1.4, 0.4), [mat(c), mat(c), mat(c), mat(c), new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]); b.position.y = 6; g.add(b);
  g.position.set(0, y, z); return g;
}

/* ---------- riders: jointed skiers (hips, knees, elbows) posed every frame ---------- */
const GEO = {}; const geo = (k, f) => GEO[k] || (GEO[k] = f());
function limb(len, r0, r1, m) { const g = new THREE.Group(), c = new THREE.Mesh(geo('c' + len + r0 + r1, () => new THREE.CylinderGeometry(r0, r1, len, 10)), m), j = new THREE.Mesh(geo('s' + r0, () => new THREE.SphereGeometry(r0, 10, 8)), m); c.position.y = -len / 2; c.castShadow = j.castShadow = true; g.add(c, j); return g; }
const PANTS = [0x1c2233, 0x2b2f38, 0x3a2a4a, 0x1d3a34, 0xe8e2d4, 0x5a3a24];
function makeRider(o) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const jacket = mat(o.color, { roughness: 0.62 }), pants = mat(PANTS[(COLORS.indexOf(o.color) + 2 + (o.name || '').length) % PANTS.length], { roughness: 0.85 }), glove = mat(0x15171c, { roughness: 0.7 }), bootM = mat(0x22252c, { roughness: 0.4 }), skin = mat(0xe8b898, { roughness: 0.8 });
  const sk = SKIS[o.ski] || SKIS.stock, skiM = sk.glow ? new THREE.MeshBasicMaterial({ color: sk.c }) : mat(sk.c, { metalness: sk.metal ? 0.9 : 0.1, roughness: sk.metal ? 0.3 : 0.35 }), skiB = mat(sk.b, { roughness: 0.4 });
  const mesh = (gm, m, x, y, z, par) => { const b = new THREE.Mesh(gm, m); b.position.set(x, y, z); b.castShadow = true; (par || body).add(b); return b; };
  // twin-tip skis
  for (const sd of [-1, 1]) { const x = sd * 0.12; mesh(geo('ski', () => new THREE.BoxGeometry(0.095, 0.022, 1.42)), skiM, x, 0.011, 0); mesh(geo('skst', () => new THREE.BoxGeometry(0.035, 0.024, 1.1)), skiB, x, 0.014, 0);
    const tip = mesh(geo('tip', () => new THREE.BoxGeometry(0.095, 0.02, 0.28)), skiM, x, 0.05, -0.82); tip.rotation.x = 0.36; const tail = mesh(geo('tip', () => 0), skiM, x, 0.045, 0.8); tail.rotation.x = -0.3;
    mesh(geo('bind', () => new THREE.BoxGeometry(0.1, 0.035, 0.32)), mat(0x30343c), x, 0.035, 0.02); }
  // legs: hip -> knee -> boot
  const legs = [-1, 1].map(sd => { const hip = new THREE.Group(); hip.position.set(sd * 0.1, 0.9, 0); body.add(hip); const thigh = limb(0.43, 0.085, 0.07, pants); hip.add(thigh); const knee = new THREE.Group(); knee.position.y = -0.43; thigh.add(knee);
    const shin = limb(0.43, 0.072, 0.065, pants); knee.add(shin); const ankle = new THREE.Group(); ankle.position.y = -0.43; shin.add(ankle); mesh(geo('boot', () => new THREE.BoxGeometry(0.13, 0.17, 0.3)), bootM, 0, -0.03, -0.03, ankle); return { hip, thigh, knee, ankle }; });
  // torso, jacket, head
  const torso = new THREE.Group(); body.add(torso);
  mesh(geo('pelvis', () => new THREE.BoxGeometry(0.3, 0.17, 0.21)), pants, 0, 0.03, 0, torso);
  const jk = mesh(geo('jacket', () => new THREE.CylinderGeometry(0.175, 0.2, 0.56, 12)), jacket, 0, 0.33, 0, torso); jk.scale.z = 0.72;
  const stripe = mesh(geo('stripe', () => new THREE.CylinderGeometry(0.178, 0.19, 0.07, 12)), mat(0xffffff, { roughness: 0.5 }), 0, 0.2, 0, torso); stripe.scale.z = 0.74;
  mesh(geo('collar', () => new THREE.CylinderGeometry(0.09, 0.12, 0.08, 10)), jacket, 0, 0.64, 0, torso);
  const head = new THREE.Group(); head.position.y = 0.76; torso.add(head);
  const hm = o.helm || 'basic', helmM = hm === 'santa' ? mat(0xd8262e, { roughness: 0.75 }) : hm === 'chrome' ? mat(0xd8dde6, { metalness: 1, roughness: 0.15 }) : hm === 'gold' || hm === 'champ' ? mat(0xffc93c, { metalness: 0.9, roughness: 0.25 }) : hm === 'astro' ? mat(0xfafafa, { roughness: 0.25 }) : hm === 'pirate' ? mat(0x1a1a1f, { roughness: 0.8 }) : hm === 'flame' ? mat(0x2a0e06, { roughness: 0.5 }) : hm === 'beanie' ? mat(o.color, { roughness: 0.95 }) : mat(0xf4f4f4, { roughness: 0.3 });
  mesh(geo('face', () => new THREE.SphereGeometry(0.1, 10, 8)), skin, 0, -0.03, -0.03, head);
  const hel = mesh(geo('helm', () => new THREE.SphereGeometry(0.135, 16, 12, 0, TAU, 0, Math.PI * 0.62)), helmM, 0, 0.02, 0.01, head); hel.scale.set(1, 1.05, 1.12);
  const gog = mesh(geo('gog', () => new THREE.CylinderGeometry(0.128, 0.128, 0.075, 16, 1, true, -1.2, 2.4)), new THREE.MeshStandardMaterial({ color: 0xffa030, metalness: 0.95, roughness: 0.08, emissive: 0x3a1600, side: THREE.DoubleSide }), 0, 0.0, 0.0, head); gog.rotation.y = Math.PI; gog.scale.z = 1.12;
  mesh(geo('strap', () => new THREE.TorusGeometry(0.133, 0.012, 6, 20)), mat(0x15171c), 0, 0.0, 0.01, head).rotation.x = Math.PI / 2;
  if (hm === 'santa') { const fur = mat(0xf6f6f2, { roughness: 0.9 }); mesh(geo('sfur', () => new THREE.TorusGeometry(0.138, 0.03, 8, 20)), fur, 0, 0.03, 0.01, head).rotation.x = Math.PI / 2; const c = mesh(geo('scone', () => new THREE.ConeGeometry(0.11, 0.24, 12)), helmM, 0, 0.2, 0.05, head); c.rotation.x = 0.5; mesh(geo('spom', () => new THREE.SphereGeometry(0.04, 8, 6)), fur, 0, 0.3, 0.12, head); }
  if (hm === 'beanie') mesh(geo('pom', () => new THREE.SphereGeometry(0.06, 8, 6)), mat(0xffffff), 0, 0.16, 0.02, head);
  if (hm === 'bunny') for (const sd of [-1, 1]) { const e = mesh(geo('ear', () => new THREE.CylinderGeometry(0.025, 0.035, 0.22, 8)), mat(0xffffff), sd * 0.06, 0.24, 0.02, head); e.rotation.z = -sd * 0.18; mesh(geo('eari', () => new THREE.BoxGeometry(0.02, 0.15, 0.01)), mat(0xff9ac8), sd * 0.06, 0.25, -0.01, head).rotation.z = -sd * 0.18; }
  if (hm === 'pirate') { mesh(geo('pbrim', () => new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16)), mat(0x1a1a1f), 0, 0.12, 0, head).scale.z = 0.6; mesh(geo('pskull', () => new THREE.SphereGeometry(0.03, 8, 6)), mat(0xffffff), 0, 0.12, -0.13, head); }
  if (hm === 'astro') { mesh(geo('visor', () => new THREE.SphereGeometry(0.11, 14, 10, -1.2, 2.4, 0.9, 1.1)), new THREE.MeshStandardMaterial({ color: 0xffc93c, metalness: 1, roughness: 0.05 }), 0, 0.0, 0.0, head).rotation.y = Math.PI; mesh(geo('ant', () => new THREE.CylinderGeometry(0.006, 0.006, 0.14, 4)), mat(0xcccccc), 0.09, 0.2, 0.04, head); }
  if (hm === 'party') { mesh(geo('pcone', () => new THREE.ConeGeometry(0.08, 0.22, 12)), mat(0xff4d9a), 0, 0.24, 0.01, head); mesh(geo('ppom', () => new THREE.SphereGeometry(0.03, 8, 6)), mat(0xffd23f), 0, 0.36, 0.01, head); }
  if (hm === 'halo') mesh(geo('halo', () => new THREE.TorusGeometry(0.12, 0.015, 8, 24)), new THREE.MeshBasicMaterial({ color: 0xfff2a0 }), 0, 0.26, 0.01, head).rotation.x = Math.PI / 2;
  if (hm === 'flame') for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; const f = mesh(geo('flame', () => new THREE.ConeGeometry(0.04, 0.16, 6)), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xffd23f : 0xff5a1f }), Math.cos(a) * 0.09, 0.2, Math.sin(a) * 0.09, head); f.rotation.z = Math.cos(a) * 0.3; }
  if (hm === 'champ') { const l = mesh(geo('laurel', () => new THREE.TorusGeometry(0.14, 0.02, 6, 20, Math.PI * 1.6)), mat(0x3a9a4a), 0, 0.08, 0.01, head); l.rotation.x = Math.PI / 2; l.rotation.z = Math.PI * 0.7; }
  if (hm === 'horns') for (const sd of [-1, 1]) { const h = mesh(geo('horn', () => new THREE.ConeGeometry(0.035, 0.2, 6)), mat(0xf4ecd8), sd * 0.14, 0.1, 0, head); h.rotation.z = -sd * 0.9; }
  // arms: shoulder -> elbow -> glove + pole
  const arms = [-1, 1].map(sd => { const sh = new THREE.Group(); sh.position.set(sd * 0.215, 0.56, 0); torso.add(sh); const up = limb(0.29, 0.065, 0.055, jacket); sh.add(up); const el = new THREE.Group(); el.position.y = -0.29; up.add(el);
    const fo = limb(0.26, 0.055, 0.05, jacket); el.add(fo); const hand = new THREE.Group(); hand.position.y = -0.27; fo.add(hand); mesh(geo('glove', () => new THREE.SphereGeometry(0.058, 8, 6)), glove, 0, 0, 0, hand);
    const pole = new THREE.Group(); hand.add(pole); const shaft = mesh(geo('pole', () => new THREE.CylinderGeometry(0.011, 0.011, 1.15, 5)), mat(0xb8bec8, { metalness: 0.8, roughness: 0.3 }), 0, -0.55, 0, pole); mesh(geo('basket', () => new THREE.CylinderGeometry(0.05, 0.05, 0.01, 8)), mat(0x15171c), 0, -1.05, 0, pole);
    return { sh, el, pole, sd }; });
  return { g, body, torso, legs, arms, head, crouch: 0, grab: 0 };
}
const Q = { a: new THREE.Quaternion(), b: new THREE.Quaternion(), c: new THREE.Quaternion(), d: new THREE.Quaternion(), e: new THREE.Quaternion(), f: new THREE.Quaternion() };
const VX = new THREE.Vector3(1, 0, 0), VY = new THREE.Vector3(0, 1, 0), OFFAX = new THREE.Vector3(1, 0, -1).normalize(), OFFAX2 = new THREE.Vector3(1, 0, 1).normalize();
function riderQuat(r, out) {
  Q.a.setFromAxisAngle(VY, -r.hd); Q.b.setFromAxisAngle(VX, Math.atan(r.tilt)); Q.c.setFromAxisAngle(VY, r.sw ? Math.PI : 0);
  Q.d.setFromAxisAngle(r.spinDir >= 0 ? OFFAX : OFFAX2, r.off * (r.spinDir >= 0 ? 1 : -1)); Q.e.setFromAxisAngle(VY, r.spin + (r.rail && r.slide ? r.slide : 0)); Q.f.setFromAxisAngle(VX, r.flip);
  return out.copy(Q.a).multiply(Q.b).multiply(Q.c).multiply(Q.d).multiply(Q.e).multiply(Q.f);
}
// arm pose presets: [shoulder x, shoulder z, elbow x] for left/right
const ARMP = { ride: [[0.5, -0.32, 0.75], [0.5, 0.32, 0.75]], air: [[0.35, -0.95, 0.45], [0.35, 0.95, 0.45]], 1: [[1.45, 0.35, 0.25], [0.25, 1.05, 0.4]], 2: [[0.35, -0.95, 0.45], [0.55, 0.22, 0.95]], 3: [[1.5, 0.25, 0.3], [1.5, -0.25, 0.3]], 4: [[-0.9, -0.3, 0.35], [0.35, 0.95, 0.45]], crash: [[2.2, -1.2, 0.2], [2.4, 1.3, 0.1]] };
function poseRider(V, crouch, grab, crashT, t, air) {
  const c = clamp(crouch, 0, 1), hipY = (grab ? 0.56 : 0.93 - 0.3 * c), L = 0.43, d = clamp(hipY - 0.12, 0.3, 0.855), a = Math.acos(d / (2 * L));
  for (const l of V.legs) { l.hip.position.y = hipY; l.thigh.rotation.x = a + (grab ? 0.25 : 0); l.knee.rotation.x = -2 * a; l.ankle.rotation.x = a - (grab ? 0.25 : 0); }
  V.torso.position.y = hipY; V.torso.position.z = 0.04 * c; V.torso.rotation.x = -0.22 - 0.5 * c - (grab ? 0.45 : 0); V.head.rotation.x = 0.25 + 0.4 * c;
  const P = crashT > 0 ? ARMP.crash : grab ? ARMP[grab] : air ? ARMP.air : ARMP.ride, sw = Math.sin(t * 2.2) * 0.06;
  V.arms.forEach((A, i) => { const p = P[i]; A.sh.rotation.set(p[0] + (grab || crashT > 0 ? 0 : (i ? -sw : sw)), 0, p[1]); A.el.rotation.x = p[2]; A.pole.rotation.x = grab ? 0.6 : -1.15 + c * 0.2; A.pole.visible = true; });
  if (crashT > 0) V.torso.rotation.x = -1.3;
}

/* ---------- rider physics (players, bots and online riders all use this) ---------- */
const G0 = 9.8; let GRAV = G0;
const SPIN = 8.2, FLIP = 6.2, OFF_K = 0.55;
function newRider(o) {
  return Object.assign({ s: 2, x: 0, y: 0, v: 6, hd: 0, vy: 0, ground: true, sw: false, tilt: 0, spin: 0, flip: 0, off: 0, spinV: 0, flipV: 0, offV: 0, spinDir: 1, tgt: {},
    crouch: 0, charge: 0, charged: false, grab: 0, grabT: [0, 0, 0, 0, 0], airT: 0, maxH: 0, takeY: 0, takeSw: false, popT: 0, rail: null, slide: 0, railT: 0, railSw: false, crash: 0, done: false, doneT: 0,
    score: 0, tricks: [], recent: [], line: 0, lineT: -99, inp: { steer: 0, fwd: 0, back: 0, jump: false, grab: 0 }, prevJump: false, attempt: 1, best: 0, vis: null, t: 0, groundT: 0, lastTrick: null, hit: null, frames: null }, o);
}
function resetRider(r, s) { Object.assign(r, { s, x: r.lane || 0, y: G(r.lane || 0, s), v: 9, hd: 0, vy: 0, ground: true, sw: false, spin: 0, flip: 0, off: 0, spinV: 0, flipV: 0, offV: 0, tgt: {}, crouch: 0, charge: 0, grab: 0, rail: null, crash: 0, airT: 0 }); r.grabT.fill(0); }
function axisStep(r, key, held, inV, rate, period, dt, accel) {
  const a = key, v = key + 'V';
  if (held) { r.tgt[key] = null; r[v] = approach(r[v], inV * rate, accel * dt); r[a] += r[v] * dt; return; }
  if (!SAVE.set.assist && r.isMe) { r[v] = approach(r[v], 0, 10 * dt); r[a] += r[v] * dt; return; }
  if (r.tgt[key] == null) { const f = r[a] / period; r.tgt[key] = (r[v] > 0.6 ? Math.ceil(f - 0.25) : r[v] < -0.6 ? Math.floor(f + 0.25) : Math.round(f)) * period; }
  const rem = r.tgt[key] - r[a]; if (Math.abs(rem) < 0.004) { r[a] = r.tgt[key]; r[v] = 0; return; }
  const sp = Math.min(Math.max(Math.abs(r[v]), key === 'spin' ? 4.6 : 6.4), Math.abs(rem) * 9 + 0.6); r[v] = Math.sign(rem) * sp; r[a] += clamp(r[v] * dt, -Math.abs(rem), Math.abs(rem));
}
function nearJump(s) { for (const J of C.jumps) if (s > J.rs - 34 && s < J.lip + 1) return J; return null; }
function stepRider(r, dt) {
  r.t += dt; const inp = r.inp;
  if (r.crash > 0) { r.crash -= dt; r.v = approach(r.v, 0, 9 * dt); r.s += r.v * dt; r.y = G(r.x, r.s); r.spin += dt * 5; r.flip = Math.sin(r.t * 7) * 0.6;
    if (r.crash <= 0) { const s = r.s + 1; resetRider(r, s); r.x = clamp(r.x, -HALFW + 1, HALFW - 1); r.v = 8; } return; }
  const jumpPressed = inp.jump && !r.prevJump, jumpReleased = !inp.jump && r.prevJump; r.prevJump = inp.jump;
  if (r.rail) { stepRail(r, dt, jumpReleased); return; }
  if (r.ground) {
    const m = slopeG(r.x, r.s), steer = inp.steer, tuck = inp.fwd > 0.3 && !inp.jump, brake = inp.back > 0.3;
    r.hd = clamp(r.hd + steer * (tuck ? 1.2 : 1.8) * dt, -1.25, 1.25); if (Math.abs(steer) < 0.1) r.hd = approach(r.hd, 0, 0.35 * dt);
    const a = G0 * (-m) / Math.sqrt(1 + m * m) * Math.cos(r.hd) - 0.5 - (tuck ? 0.0011 : 0.0026) * r.v * r.v - (brake ? 7 : 0) - Math.abs(steer) * 0.6;
    r.v = clamp(r.v + a * dt, 0, 32);
    const J = nearJump(r.s); if (J && !r.done && Math.abs(r.x) < J.w / 2 + 1) { const tv = (J.V + (tuck ? 0.5 : 0) - (brake ? 2.5 : 0)) / Math.max(0.5, Math.cos(r.hd)); r.v = approach(r.v, tv, 6 * dt); r.hd = approach(r.hd, 0, (r.s > J.rs - 6 ? 1.6 : 0.3) * dt); }
    if (r.done) r.v = approach(r.v, 0, 5 * dt);
    if (r.v < 4 && !r.done && r.s > 20) r.v = approach(r.v, 4, 3 * dt);
    r.crouch = approach(r.crouch, inp.jump ? 1 : tuck ? 0.7 : 0.15, 5 * dt); r.charge = inp.jump ? r.charge + dt : 0;
    const vs = r.v * Math.cos(r.hd), vx = r.v * Math.sin(r.hd);
    const s0 = r.s; r.s += vs * dt; r.x += vx * dt;
    if (J && s0 < J.lip && r.s >= J.lip && !r.done && Math.abs(r.x) < J.w / 2 - 0.6) { r.s = J.lip; r.y = J.ly; let up = vs * J.ang, popped = false; if (r.lipPop && J.lip - r.lipPop.s < 6) { up += r.lipPop.v; popped = true; if (r.isMe && r.lipPop.ch > 0.6 && J.lip - r.lipPop.s < 3) toast('⚡ PERFECT POP'); } r.lipPop = null; takeoff(r, up, popped); return; }
    if (Math.abs(r.x) > HALFW - 0.6) { r.x = Math.sign(r.x) * (HALFW - 0.6); r.hd *= -0.3; r.v *= 0.97; }
    r.tilt = lerp(r.tilt, slopeG(r.x, r.s), 1 - Math.exp(-12 * dt));
    const yN = r.y + vs * m * dt, gN = G(r.x, r.s); let vy = vs * slopeG(r.x, r.s);
    if (jumpReleased && r.charge0 > 0.05) { const ch = Math.min(1, r.charge0 / 0.55); r.charged = r.charge0 > 0.4; r.pops = (r.pops || 0) + 1;
      if (J && r.s > J.rs - 1) { r.lipPop = { v: 0.6 + 1.0 * ch, s: r.s, ch }; } // on a kicker the pop is saved and released at the lip
      else { vy += 2.6 + 1.9 * ch; takeoff(r, vy, true); return; } }
    r.charge0 = r.charge;
    if (yN > gN + 0.06 && r.s > 3) { let up = vs * m, popped = false; if (r.lipPop && r.s - r.lipPop.s < 6) { up += r.lipPop.v; popped = true; if (r.isMe && r.lipPop.ch > 0.6 && r.s - r.lipPop.s < 3) toast('⚡ PERFECT POP'); } r.lipPop = null; takeoff(r, up, popped); return; }
    r.y = gN; r.vy = vy; r.groundT += dt;
    if (Math.abs(steer) > 0.4 && r.v > 6 && Math.random() < dt * 30) spray.emit(r.x - Math.sign(steer) * 0.3, r.y + 0.1, -r.s + 0.6, -Math.sign(steer) * 2 * Math.random(), 1.5 + Math.random() * 2, 1 + Math.random(), 0.6);
    return;
  }
  // airborne
  r.airT += dt; const vs = r.v * Math.cos(r.hd), vx = r.v * Math.sin(r.hd);
  r.vy -= GRAV * dt; r.s += vs * dt; r.x = clamp(r.x + vx * dt, -HALFW + 0.4, HALFW - 0.4); r.y += r.vy * dt; r.maxH = Math.max(r.maxH, r.y - G(r.x, r.s));
  r.tilt = lerp(r.tilt, 0, 1 - Math.exp(-1.5 * dt));
  const spinIn = -inp.steer, fIn = inp.back > 0.35 || inp.cork ? 1 : inp.fwd > 0.35 ? -1 : 0, k = r.charged ? 1.15 : 1;
  if (r.flipLock && !fIn) r.flipLock = false; const fx = r.flipLock ? 0 : fIn;
  const spinHeld = Math.abs(spinIn) > 0.3; if (spinHeld) r.spinDir = Math.sign(spinIn);
  axisStep(r, 'spin', spinHeld, Math.sign(spinIn), SPIN * k, Math.PI, dt, 34);
  if (spinHeld && fx) { axisStep(r, 'off', true, fx, SPIN * OFF_K * k, TAU, dt, 26); axisStep(r, 'flip', false, 0, 0, TAU, dt, 0); }
  else { axisStep(r, 'off', false, 0, 0, TAU, dt, 0); axisStep(r, 'flip', !!fx, fx, FLIP * k, TAU, dt, 26); }
  r.grab = inp.grab | 0; if (r.grab) r.grabT[r.grab] += dt;
  r.crouch = approach(r.crouch, r.grab ? 1 : 0.35, 6 * dt);
  // rails: land on top of one
  if (r.vy < 1) for (const rl of C.rails) { if (r.s < rl.s0 || r.s > rl.s1 - 1.5 || Math.abs(r.x - rl.x) > 0.85) continue; const top = Hs(r.s) + rl.h; if (r.y >= top - 0.45 && r.y <= top + 0.7) { onRail(r, rl); return; } }
  const g = G(r.x, r.s); if (r.y <= g) land(r, g);
}
function takeoff(r, vy, popped) {
  r.ground = false; r.vy = vy; r.airT = 0; r.maxH = 0; r.takeY = r.y; r.takeSw = r.sw; r.grabT.fill(0); r.spin = r.flip = r.off = 0; r.flipV = r.offV = 0; r.tgt = {}; r.feat = nearJumpLip(r.s);
  r.flipLock = r.inp.fwd > 0.35 && !popped; // holding tuck off a lip shouldn't start a frontflip
  const spinIn = -r.inp.steer; r.spinV = Math.abs(spinIn) > 0.3 ? Math.sign(spinIn) * SPIN * 0.55 : 0; if (r.spinV) r.spinDir = Math.sign(spinIn);
  if (!popped) r.charged = r.charge > 0.4; r.charge = 0; r.lipPop = null;
  if (r.feat && r.isMe) { sfx('pop'); }
}
function nearJumpLip(s) { for (const J of C.jumps) if (Math.abs(s - J.lip) < 2.5) return J; return null; }
function land(r, g) {
  const m = slopeG(r.x, r.s), vs = r.v * Math.cos(r.hd);
  if (r.airT < 0.22 && Math.abs(r.spin) < 1 && Math.abs(r.flip) < 1 && Math.abs(r.off) < 1) { r.ground = true; r.y = g; r.vy = vs * m; r.spin = r.flip = r.off = 0; r.spinV = r.flipV = r.offV = 0; r.grab = 0; return; }
  const impact = (m * vs - r.vy) / Math.sqrt(1 + m * m); // >0 = coming down harder than the snow
  const halves = Math.round(r.spin / Math.PI), es = Math.abs(r.spin - halves * Math.PI), ef = Math.abs(r.flip - Math.round(r.flip / TAU) * TAU), eo = Math.abs(r.off - Math.round(r.off / TAU) * TAU);
  const err = Math.max(es * 0.9, ef, eo), grabbing = !!r.grab;
  let grade = err < 0.16 ? 3 : err < 0.42 ? 2 : err < 0.85 ? 1 : 0; if (impact > 12) grade = 0; else if (impact > 7.5) grade = Math.min(grade, 1); if (grabbing) grade = Math.min(grade, 1);
  r.ground = true; r.y = g; r.vy = vs * m;
  if (grade === 0) { crash(r, impact > 12 ? 'Flat landing' : 'Under-rotated'); return; }
  if (halves % 2) r.sw = !r.sw;
  r.v = r.v * (grade === 3 ? 1 : grade === 2 ? 0.95 : 0.82);
  if (r.isMe) { sfx('land', grade); haptic(grade === 3 ? 18 : 30); }
  for (let i = 0; i < 14; i++) spray.emit(r.x + (Math.random() - 0.5) * 0.8, g + 0.1, -r.s, (Math.random() - 0.5) * 4, 1 + Math.random() * 2.5, -2 * Math.random(), 0.7);
  scoreAir(r, grade, halves);
  r.spin = r.flip = r.off = 0; r.spinV = r.flipV = r.offV = 0; r.grab = 0; r.charged = false; r.groundT = 0;
}
function crash(r, why) {
  r.crash = 1.7; r.line = 0; r.grab = 0; r.ground = true; r.y = G(r.x, r.s); r.spinV = r.flipV = r.offV = 0;
  for (let i = 0; i < 40; i++) spray.emit(r.x + (Math.random() - 0.5), r.y + 0.3, -r.s, (Math.random() - 0.5) * 6, 1 + Math.random() * 4, -3 * Math.random(), 1);
  const res = { name: why, pts: 0, grade: 0, crash: true }; r.lastTrick = res; r.hit = res;
  if (r.isMe) { sfx('crash'); haptic([40, 30, 60]); showTrick(res); }
  onAttempt(r, res);
}
function onRail(r, rl) {
  r.rail = rl; r.ground = true; r.railT = 0; r.railSw = r.sw; const halves = Math.round(r.spin / Math.PI);
  if (Math.abs(halves) >= 1 && r.airT > 0.2) { const sp = r.spin; scoreAir(r, 2, halves, true); r.spin = sp; }
  const sideways = Math.abs(Math.sin(r.spin)) > 0.6; if (Math.abs(r.flip) > 0.9 || Math.abs(r.off) > 0.9) { r.rail = null; crash(r, 'Bailed on the rail'); return; }
  if (Math.round(r.spin / Math.PI) % 2 && !sideways) r.sw = !r.sw;
  r.slide = sideways ? Math.sign(Math.sin(r.spin)) * Math.PI / 2 : 0; r.spin = r.flip = r.off = 0; r.spinV = r.flipV = r.offV = 0; r.grab = 0; r.tgt = {};
  if (r.isMe) sfx('rail');
}
function stepRail(r, dt, jumpReleased) {
  const rl = r.rail, m = slopeAt(r.s), vs = Math.max(5, r.v * Math.cos(r.hd)); r.hd = approach(r.hd, 0, 4 * dt);
  if (Math.abs(r.inp.steer) > 0.5 && !r.slide) r.slide = Math.sign(-r.inp.steer) * Math.PI / 2;
  r.s += vs * dt; r.x = approach(r.x, rl.x, 4 * dt); r.y = Hs(r.s) + rl.h; r.vy = vs * m; r.tilt = lerp(r.tilt, m, 0.2); r.railT += dt; r.crouch = approach(r.crouch, 0.55, 4 * dt);
  if (r.isMe && Math.random() < dt * 25) sparks.emit(r.x, r.y, -r.s + 0.2, (Math.random() - 0.5) * 2, Math.random() * 2, 2 + Math.random() * 2, 0.4);
  const leave = r.s >= rl.s1 || jumpReleased;
  if (leave) { const pts = 900 * r.railT * (r.slide ? 1.3 : 1) * (r.railSw ? 1.2 : 1) + 200, name = (r.railSw ? 'Switch ' : '') + (r.slide ? (rl.kind === 'box' ? 'Box slide' : 'Rail slide') : '50-50') + (rl.kind === 'box' && !r.slide ? ' (box)' : '');
    r.spin = r.slide; r.slide = 0; r.rail = null; r.ground = false; takeoff(r, r.vy + (jumpReleased ? 3.2 : 1.2), jumpReleased); r.spin = 0;
    addTrick(r, { name, pts, grade: 2, rail: true, airT: 0, base: name }); }
}

/* ---------- scoring: rotation is worth more the further you go, grabs and clean landings multiply it, lines stack up ---------- */
const AB = { 180: '1', 360: '3', 540: '5', 720: '7', 900: '9', 1080: '10', 1260: '12', 1440: '14', 1620: '16', 1800: '18', 1980: '19', 2160: '21' };
function describe(r, halves) {
  const D = Math.abs(halves) * 180, dir = r.spinDir > 0 ? 'Left' : 'Right'; let flips = Math.round(r.flip / TAU), offs = Math.round(r.off / TAU);
  if (offs && D < 360) { flips += offs; offs = 0; }
  const gl = []; let best = 0, bestG = 0; for (let i = 1; i <= 4; i++) if (r.grabT[i] >= 0.25) { gl.push(i); if (r.grabT[i] > best) { best = r.grabT[i]; bestG = i; } }
  let core; const ab = AB[D] || String(D), n = (x, a) => { const k = Math.abs(x), pre = ['', '', 'Double ', 'Triple ', 'Quad '][k]; return (pre !== undefined ? pre : k + 'x ') + a; };
  if (offs) core = n(offs, offs > 0 ? 'Cork ' : 'Bio ') + ab;
  else if (flips && D >= 360) core = n(flips, flips > 0 ? 'Rodeo ' : 'Misty ') + ab;
  else if (flips) core = n(flips, flips > 0 ? 'Backflip' : 'Frontflip') + (D ? ' ' + D : '');
  else if (D) core = (D >= 360 ? dir + ' ' : '') + D;
  else core = 'Straight air';
  const base = (r.takeSw ? 'Switch ' : '') + core;
  return { D, flips, offs, gl, best, bestG, base, dir: r.spinDir, name: base + (bestG ? ' ' + GRABS[bestG] : '') + (gl.length > 1 ? ' + ' + GRABS[gl.find(g => g !== bestG)] : '') };
}
function scoreAir(r, grade, halves, toRail) {
  if (!r.feat && !halves && !toRail && (r.airT < 0.9 || Math.abs(r.flip) < 3)) return; // hops on the flats and off rails don't count
  const d = describe(r, halves), rot = d.D / 360 + Math.abs(d.flips) * 0.75 + Math.abs(d.offs) * 0.3;
  let pts = rot > 0 ? 1500 * Math.pow(rot, 1.75) : 350;
  pts *= 1 + 0.15 * (Math.abs(d.flips) + Math.abs(d.offs)); if (r.takeSw && d.D) pts *= 1.2;
  if (d.best >= 0.25) pts *= 1 + 0.3 * Math.min(1, d.best); if (d.gl.length > 1) pts *= 1.1;
  pts += 170 * r.airT + 40 * r.maxH;
  if (toRail) d.name += ' to rail';
  pts *= grade === 3 ? 1.25 : grade === 2 ? 1.08 : 0.6; pts += grade === 3 ? 600 : grade === 2 ? 300 : 0;
  addTrick(r, { name: d.name, base: d.base, pts, grade, airT: r.airT, d, feat: r.feat ? r.feat.id : -1 });
}
function addTrick(r, t) {
  const rep = r.recent.filter(n => n === t.base).length, mult = [1, 0.7, 0.45, 0.3][Math.min(3, rep)];
  r.recent.push(t.base); if (r.recent.length > 4) r.recent.shift();
  if (r.t - r.lineT < 4.5 && r.line > 0) r.line++; else r.line = 1; r.lineT = r.t;
  const lm = Math.min(2, 1 + 0.2 * (r.line - 1));
  t.raw = t.pts; t.pts = Math.round(t.pts * mult * lm * (GM && GM.cfg.mode === 'rail' && t.rail ? 2 : 1)); t.rep = rep; t.lm = lm; r.score += t.pts; r.tricks.push(t); r.lastTrick = t; r.hit = t;
  if (r.isMe) { showTrick(t); onMyTrick(t); if (r.frames) t.f1 = r.frames.length; }
  onAttempt(r, t);
}

/* ---------- bots ---------- */
function botPlan(r, J, skill, force) {
  const T = J ? J.air : 1.6, plans = [];
  for (const D of [0, 180, 360, 540, 720, 900, 1080, 1260, 1440]) for (const fl of [0, 1, 2]) for (const ty of ['spin', 'cork', 'flip']) {
    if (ty === 'cork' && (D < 360 || fl !== Math.max(1, Math.round(D / 360 * OFF_K)))) continue; if (ty === 'flip' && (!fl || D > 180)) continue; if (ty === 'spin' && fl) continue;
    const need = D * Math.PI / 180 / SPIN + (ty === 'flip' ? fl * TAU / FLIP : 0) + 0.55; if (need > T * (0.92 + skill * 0.12)) continue;
    plans.push({ D, fl: ty === 'spin' ? 0 : fl, ty, diff: D / 360 + fl * 0.8 });
  }
  if (force) return force;
  plans.sort((a, b) => a.diff - b.diff); const top = plans.length - 1, i = clamp(Math.round(top * (skill * 0.95 + Math.random() * 0.2 - 0.06)), 0, top);
  const p = Object.assign({}, plans[i] || { D: 0, fl: 0, ty: 'spin' }); p.dir = Math.random() < 0.5 ? 1 : -1; p.grab = 1 + (Math.random() * 4 | 0); p.flipDir = Math.random() < 0.8 ? 1 : -1;
  if (Math.random() > 0.62 + skill * 0.37) p.D += Math.random() < 0.5 ? -180 : 180; // sometimes they over/under-rotate and slam
  p.D = Math.max(0, p.D); return p;
}
function botThink(r, dt) {
  const b = r.bot, inp = r.inp; inp.steer = 0; inp.fwd = 0; inp.back = 0; inp.grab = 0;
  if (r.crash > 0 || r.done) { inp.jump = false; return; }
  if (r.ground && !r.rail) {
    const J = nearJump(r.s); let tx = b.lane;
    const rl = C.rails.find(q => q.s0 - r.s > 0 && q.s0 - r.s < 45); if (rl && b.rails[rl.id] == null) b.rails[rl.id] = Math.random() < 0.35 + b.skill * 0.4;
    if (rl && b.rails[rl.id]) tx = rl.x; else if (rl) tx = rl.x + (b.lane > rl.x ? 3 : -3);
    if (J) tx = clamp(b.lane * 0.3, -(J.w / 2 - 1.6), J.w / 2 - 1.6);
    inp.steer = clamp((tx - r.x) * 0.35 - r.hd * 2.2, -1, 1); inp.fwd = J ? 0 : 0.6;
    if (J) { const d = J.lip - r.s; inp.jump = d < 7 && d > 0.9; if (d < 0.9 || d > 7) inp.jump = false; if (!b.plan || b.planFor !== J.id) { b.plan = r.sendPlan || botPlan(r, J, b.skill); b.planFor = J.id; } }
    else if (rl && b.rails[rl.id]) { const d = rl.s0 - r.s, lead = r.v * 0.42; inp.jump = d > lead && d < lead + r.v * 0.55; b.plan = { D: 0, fl: 0, ty: 'spin', grab: 0 }; b.planFor = -1; }
    else inp.jump = false;
    return;
  }
  if (r.rail) { inp.jump = false; inp.steer = b.skill > 0.5 && r.railT < 0.1 && Math.random() < 0.5 ? (Math.random() < 0.5 ? 1 : -1) : 0; return; }
  inp.jump = false; const p = b.plan || { D: 0, fl: 0, ty: 'spin' }, T = r.feat ? r.feat.air : 0.8;
  const tgtSpin = p.D * Math.PI / 180;
  if (Math.abs(r.spin) < tgtSpin - 0.95) inp.steer = -p.dir;
  if (p.ty === 'cork' && Math.abs(r.spin) < tgtSpin - 0.95) { inp.back = p.flipDir > 0 ? 1 : 0; inp.fwd = p.flipDir < 0 ? 1 : 0; }
  if (p.ty === 'flip' && Math.abs(r.flip) < p.fl * TAU - 1.2) { if (p.flipDir > 0) inp.back = 1; else inp.fwd = 1; }
  if (p.grab && r.airT > T * 0.22 && r.airT < T * 0.72) inp.grab = p.grab;
}

/* ---------- game state ---------- */
let state = 'menu', GM = null, last = performance.now();
function rosterOffline(mode) {
  const names = RIVALS.slice().sort(() => Math.random() - 0.5), me = { name: SAVE.name || 'You', color: COLORS[SAVE.color], ski: SAVE.ski, helm: SAVE.helm };
  const nb = mode === 'jam' || mode === 'rail' ? 5 : mode === 'air' ? 3 : mode === 'send' ? 1 : 0;
  return [me, ...Array.from({ length: nb }, (_, i) => ({ name: names[i], color: COLORS[(SAVE.color + 2 + i * 3) % COLORS.length], ski: Object.keys(SKIS)[(i * 2 + 1) % 6], helm: Object.keys(HELMS)[i % 5], bot: true }))];
}
function startRun(cfg, roster, meIdx) {
  audio(); hideAllOv(); clearRiders(); camera.clearViewOffset();
  const kind = cfg.mode === 'rail' ? 'rail' : cfg.mode === 'air' ? 'air' : cfg.mode === 'send' ? 'send' : cfg.mode === 'free' ? 'free' : cfg.mode === 'tut' ? 'tut' : PARKS[cfg.park].layout;
  const course = makeCourse(kind, cfg.seed || (Math.random() * 1e9 | 0)); buildWorld(cfg.park, course);
  GM = { cfg, t: 0, phase: 'count', count: 3.2, riders: [], me: meIdx, ended: false, send: null, tut: cfg.mode === 'tut' ? { step: 0, prog: 0 } : null, evq: [] };
  roster.forEach((o, i) => { const r = newRider({ id: i, name: o.name, color: o.color, ski: o.ski, helm: o.helm, pid: o.pid, isBot: !!o.bot, remote: !!o.remote, isMe: i === meIdx, lane: [0, -6, 6, -3, 3, -9, 9, -1.5][i % 8] });
    if (o.bot) r.bot = { skill: clamp(DIFFS[cfg.diff || 'normal'].skill + (Math.random() - 0.5) * 0.12, 0.1, 1), lane: r.lane, rails: {}, plan: null };
    resetRider(r, 2 - (i % 3) * 0.8); r.x = r.lane; r.frames = r.isMe ? [] : null; if (o.bot && (cfg.mode === 'jam' || cfg.mode === 'rail') && NET.role === 'off') r.headStart = 4 + (roster.length - 1 - i) * 3.2; r.vis = makeRider(o); world.add(r.vis.g); GM.riders.push(r); });
  for (const r of GM.riders) if (r.headStart) { const sv = C; for (let t = 0; t < r.headStart; t += 1 / 60) { botThink(r, 1 / 60); stepRider(r, 1 / 60); } }
  if (cfg.mode === 'send') { GM.send = { turn: 0, setter: 0, setTrick: null, letters: [0, 0], active: 0, phase: 'set', log: [] }; for (const r of GM.riders) r.vis.g.visible = r.id === 0; sendMsg(); }
  state = 'play'; $('menu').classList.add('hide'); $('hud').classList.remove('hide'); $('touch').classList.toggle('hide', !isTouch);
  $('tutBox').classList.toggle('hide', !GM.tut); document.body.classList.toggle('tut', !!GM.tut); if (GM.tut) tutShow();
  camSnap = true; last = performance.now(); $('board').classList.toggle('hide', GM.riders.length < 2 || cfg.mode === 'send');
}
function clearRiders() { $('tags').textContent = ''; if (!GM) return; for (const r of GM.riders) if (r.vis) world.remove(r.vis.g); }
function activeRiders() { return GM.send ? [GM.riders[GM.send.active]] : GM.riders; }
function stepGame(dt) {
  if (!GM) return; GM.t += dt;
  if (GM.phase === 'count') { GM.count -= dt; if (GM.count <= 0) { GM.phase = 'run'; msg('SEND IT!', '', 1); sfx('go'); } else { const c = Math.ceil(GM.count); if (c !== GM.lastC) { GM.lastC = c; if (c <= 3) { msg(String(c), GM.send ? '' : MODES[GM.cfg.mode] ? MODES[GM.cfg.mode].n.toUpperCase() : 'TUTORIAL', 0.9); sfx('beep'); } } } }
  const me = GM.riders[GM.me];
  readLocalInput(dt);
  for (const r of activeRiders()) {
    if (r.remote) continue;
    if (r.bot) botThink(r, dt);
    if (GM.phase !== 'run') { r.inp.steer = r.inp.fwd = r.inp.back = 0; r.inp.jump = false; continue; }
    stepRider(r, dt);
    if (!r.done && r.s >= C.finish) finishRider(r);
    if (r.done) { r.doneT += dt; if ((GM.cfg.mode === 'air' || GM.send) && r.doneT > 1.2) nextAttempt(r); }
  }
  if (me && me.frames && GM.phase === 'run' && (GM.frameT = (GM.frameT || 0) + dt) > 1 / 30) { GM.frameT = 0; recordFrame(me); }
  if (GM.tut) stepTut(dt);
  if (!GM.ended && NET.role !== 'client') checkEnd();
}
function finishRider(r) {
  r.done = true; r.doneT = 0; r.best = Math.max(r.best, r.score); if (GM.cfg.mode === 'air') (r.scoreRuns || (r.scoreRuns = [])).push(r.score);
  if (r.isMe && GM.cfg.mode !== 'air' && !GM.send && !GM.tut) { msg('FINISH', fmt(r.score) + ' POINTS', 2); sfx('finish'); }
}
function nextAttempt(r) {
  if (GM.send) { sendResolve(r); return; }
  if (r.attempt >= 3) return; r.attempt++; r.done = false; if (r.bot) { r.bot.plan = null; r.bot.planFor = -2; } resetRider(r, 2); r.x = r.lane; r.score = 0; r.line = 0; r.recent = [];
  if (r.isMe) { camSnap = true; msg('HIT ' + r.attempt + ' / 3', 'BEST ' + fmt(Math.max(...r.scoreRuns)), 1.4); }
}
function onAttempt(r, t) { if (!t.rail) r.attemptTrick = t; }
function totalOf(r) { if (GM.cfg.mode === 'air') { const s = (r.scoreRuns || []).concat(r.done ? [] : [r.score]).sort((a, b) => b - a); return (s[0] || 0) + (s[1] || 0); } return r.score; }
function riderFinished(r) { if (GM.cfg.mode === 'air') return r.attempt >= 3 && r.done && r.doneT > 1; return r.done; }
function checkEnd() {
  if (GM.send || GM.tut) return; const me = GM.riders[GM.me];
  if (GM.cfg.mode === 'free') { if (me.done && me.doneT > 2.5) endRun(); return; }
  if (riderFinished(me) && me.doneT > 2) {
    if (NET.role === 'host') { if (!GM.waitT) GM.waitT = GM.t; const all = GM.riders.every(r => r.bot || riderFinished(r) || (r.remote && r.netDone)); if (!all && GM.t - GM.waitT < 45) return; }
    // let any bots still riding finish instantly (simulated) so you don't have to wait
    for (const r of GM.riders) if (r.bot) { let n = 0; while (!riderFinished(r) && n++ < 20000) { botThink(r, 1 / 60); stepRider(r, 1 / 60); if (!r.done && r.s >= C.finish) finishRider(r); if (r.done) { r.doneT += 1 / 60; if (GM.cfg.mode === 'air' && r.doneT > 1.2) nextAttempt(r); } } }
    endRun();
  }
}
function standings() { return GM.riders.map(r => ({ id: r.id, name: r.name, color: r.color, score: r.remote && r.netScore != null ? r.netScore : totalOf(r), me: r.id === GM.me, big: (r.tricks || []).reduce((a, t) => !t.rail && t.pts > (a ? a.pts : 0) ? t : a, null) })).sort((a, b) => b.score - a.score); }
function endRun() {
  if (GM.ended) return; GM.ended = true; GM.phase = 'end'; const res = standings(); GM.res = res;
  if (NET.role === 'host') netSend({ t: 'end', res: res.map(x => ({ id: x.id, name: x.name, color: x.color, score: x.score })) });
  awardRun(res); setTimeout(() => showResults(res), 600);
}
function awardRun(res) {
  const me = GM.riders[GM.me], my = res.find(x => x.me), place = res.indexOf(my) + 1, solo = res.length < 2, sc = my.score;
  let coins = Math.round(sc / 600) + (solo ? 0 : place === 1 ? 70 : place <= 3 ? 30 : 10); coins = Math.min(coins, 350); // tuned down: coins were too easy
  SAVE.coins += coins; SAVE.runs++; if (!solo && place === 1) SAVE.wins++; if (sc > SAVE.best) SAVE.best = Math.round(sc);
  for (const t of me.tricks) if (!t.rail && t.d && t.pts > SAVE.big) { SAVE.big = t.pts; SAVE.bigName = t.name; }
  META.bump('runs'); if (!solo && place === 1) META.bump('jamWins'); if (NET.role !== 'off') META.bump('online'); META.check();
  GM.coins = coins; GM.place = place; save();
}
function showResults(res) {
  state = 'results'; exitLock(); const me = GM.riders[GM.me], mode = GM.cfg.mode;
  $('resTitle').textContent = mode === 'free' ? 'Run complete' : GM.place === 1 && res.length > 1 ? '🏆 You won the ' + (mode === 'air' ? 'Big Air' : mode === 'rail' ? 'Rail Jam' : 'jam') + '!' : 'Results';
  const l = $('resList'); l.textContent = ''; res.forEach((x, i) => { const d = document.createElement('div'); d.className = x.me ? 'me' : ''; d.innerHTML = '<b></b><i></i><span></span><span></span><span></span>'; d.children[0].textContent = (i + 1) + '.'; d.children[1].style.background = hex(x.color); d.children[2].textContent = x.name; d.children[3].textContent = fmt(x.score); d.children[4].textContent = x.big ? x.big.name : ''; l.appendChild(d); });
  $('resInfo').textContent = '+◎ ' + GM.coins + (mode === 'air' ? ' · Big Air score = your best 2 hits' : '') + (me.score >= SAVE.best && me.score > 0 ? ' · 🎉 New personal best!' : '');
  const tl = $('resTricks'); tl.textContent = ''; const list = me.tricks.slice().sort((a, b) => b.pts - a.pts).slice(0, 6);
  for (const t of list) { const d = document.createElement('div'); d.innerHTML = '<span></span><b></b>'; d.children[0].textContent = (t.grade === 3 ? '💯 ' : '') + t.name + (t.lm > 1 ? ' · line ×' + t.lm : ''); d.children[1].textContent = fmt(t.pts); tl.appendChild(d); }
  const best = me.tricks.filter(t => t.f1 && !t.rail).sort((a, b) => b.pts - a.pts)[0];
  if (best) { const b = document.createElement('button'); b.className = 'go alt'; b.type = 'button'; b.textContent = '🎬 Replay: ' + best.name; b.style.marginTop = '8px'; b.onclick = () => startReplay(best); tl.appendChild(b); }
  $('resOv').classList.remove('hide');
}

/* ---------- Game of SEND (like S.K.A.T.E.): the setter lands a trick, the other rider has to match it or take a letter ---------- */
function sendMsg() { const S = GM.send, r = GM.riders[S.active], who = r.isMe ? 'YOU' : r.name.toUpperCase(); const L = i => 'SEND'.slice(0, S.letters[i]) || '-';
  $('hint').textContent = 'You: ' + L(0) + '  ·  ' + GM.riders[1].name + ': ' + L(1);
  if (S.phase === 'set') msg(who + ' SET' + (r.isMe ? '' : 'S'), r.isMe ? 'land any trick (360 or a flip) to set it' : 'watch and get ready to match', 2.2);
  else msg(who + ' MATCH' + (r.isMe ? '' : 'ES'), S.setTrick.base.toUpperCase(), 2.6); }
function sendResolve(r) {
  const S = GM.send, t = r.attemptTrick, ok = t && !t.crash && t.d && (t.d.D >= 360 || t.d.flips || t.d.offs);
  if (S.phase === 'set') { if (ok) { S.setTrick = t; S.phase = 'match'; S.active = 1 - S.active; } else { toast(r.isMe ? 'No trick set: your opponent sets now' : r.name + ' missed: you set'); S.active = 1 - S.active; } }
  else { const matched = t && !t.crash && t.base === S.setTrick.base; if (!matched) { S.letters[S.active]++; toast((r.isMe ? 'You' : r.name) + ' missed it: ' + 'SEND'.slice(0, S.letters[S.active])); sfx('crash'); } else { toast('Matched!'); sfx('land', 3); }
    S.phase = 'set'; S.active = 1 - S.active; }
  if (S.letters.some(x => x >= 4)) { endSend(); return; }
  for (const q of GM.riders) { q.vis.g.visible = q.id === S.active; resetRider(q, 2); q.done = false; q.attemptTrick = null; q.score = 0; }
  const nx = GM.riders[S.active]; if (nx.bot) nx.sendPlan = S.phase === 'match' ? planFrom(S.setTrick, nx.bot.skill) : null; if (nx.bot) nx.bot.plan = null;
  GM.phase = 'count'; GM.count = 2.2; GM.lastC = 0; camSnap = true; $('trick').className = ''; trickT = 0; sendMsg();
}
function planFrom(t, skill) { const d = t.d, ty = d.offs ? 'cork' : d.flips ? 'flip' : 'spin', p = { D: d.D, fl: Math.abs(d.offs || d.flips), ty, dir: d.dir || 1, flipDir: (d.offs || d.flips) < 0 ? -1 : 1, grab: 0 }; if (Math.random() > 0.5 + skill * 0.42) p.D += 180; return p; }
function endSend() { GM.ended = true; const S = GM.send, won = S.letters[1] >= 4; if (won) { SAVE.wins++; META.bump('sendWins'); } SAVE.coins += won ? 140 : 25; GM.coins = won ? 140 : 25; SAVE.runs++; META.check(); save();
  const res = [{ id: 0, name: GM.riders[0].name, color: GM.riders[0].color, score: 4 - S.letters[0], me: true }, { id: 1, name: GM.riders[1].name, color: GM.riders[1].color, score: 4 - S.letters[1] }].sort((a, b) => b.score - a.score);
  GM.place = won ? 1 : 2; state = 'results'; exitLock(); $('resTitle').textContent = won ? '🏆 You won the Game of SEND!' : GM.riders[1].name + ' wins: you got SEND';
  const l = $('resList'); l.textContent = ''; res.forEach((x, i) => { const d = document.createElement('div'); d.className = x.me ? 'me' : ''; d.innerHTML = '<b></b><i></i><span></span><span></span><span></span>'; d.children[0].textContent = (i + 1) + '.'; d.children[1].style.background = hex(x.color); d.children[2].textContent = x.name; d.children[3].textContent = 'SEND'.slice(0, 4 - x.score) || 'clean'; l.appendChild(d); });
  $('resInfo').textContent = '+◎ ' + GM.coins; $('resTricks').textContent = ''; $('resOv').classList.remove('hide'); }
function onMyTrick(t) { if (GM.tut) tutTrick(t); try { onMyTrickStats(t); } catch (e) {} }

/* ---------- replay of your best trick (recorded at 30 fps, played back in slow motion) ---------- */
const RQ = new THREE.Quaternion();
function recordFrame(r) { riderQuat(r, RQ); r.frames.push([r.x, r.y, -r.s, RQ.x, RQ.y, RQ.z, RQ.w, r.crouch, r.grab]); if (r.frames.length > 30 * 240) r.frames.splice(0, 30 * 60); }
let RP = null;
function startReplay(t) { const me = GM.riders[GM.me], f1 = Math.min(me.frames.length - 1, t.f1 + 25), f0 = Math.max(0, t.f1 - Math.round(t.airT * 30) - 30); RP = { me, f0, f1, i: f0, t: 0, name: t.name, pts: t.pts }; $('resOv').classList.add('hide'); state = 'replay'; msg('', '', 0); $('hint').textContent = '🎬 ' + t.name + ' · tap to skip'; for (const r of GM.riders) r.vis.g.visible = r.isMe; }
function stepReplay(dt) { RP.t += dt * 30 * 0.45; const i = Math.min(RP.f1, RP.f0 + Math.floor(RP.t)), f = RP.me.frames[i], V = RP.me.vis; V.g.position.set(f[0], f[1], f[2]); V.body.quaternion.set(f[3], f[4], f[5], f[6]); poseRider(V, f[7], f[8], 0, RP.t);
  const a = RP.t * 0.02 + 0.6; camera.position.set(f[0] + Math.cos(a) * 9, f[1] + 2.5, f[2] + Math.sin(a) * 9); camera.lookAt(f[0], f[1] + 0.8, f[2]); if (i >= RP.f1) endReplay(); }
function endReplay() { if (!RP) return; RP = null; state = 'results'; $('hint').textContent = ''; for (const r of GM.riders) r.vis.g.visible = true; $('resOv').classList.remove('hide'); }
canvas.addEventListener('pointerdown', () => { if (state === 'replay') endReplay(); });

/* ---------- visuals for riders + camera ---------- */
const QT = new THREE.Quaternion();
function syncVis(dt) {
  const time = performance.now() / 1000;
  for (const r of GM.riders) { const V = r.vis; if (!V) continue;
    if (r.remote) { if (r.net) { V.g.position.lerp(r.net.p, 1 - Math.exp(-14 * dt)); V.body.quaternion.slerp(r.net.q, 1 - Math.exp(-14 * dt)); poseRider(V, r.net.c, r.net.g, r.net.cr ? 1 : 0, time); r.s = -V.g.position.z; } continue; }
    V.g.position.set(r.x, r.y, -r.s); riderQuat(r, QT); V.body.quaternion.copy(QT); poseRider(V, r.crouch, r.grab, r.crash, time, !r.ground && !r.rail); }
  // name tags
  const tags = $('tags'); if (tags.children.length !== GM.riders.length) { tags.textContent = ''; for (const r of GM.riders) { const d = document.createElement('div'); d.className = 'tag'; d.innerHTML = '<b></b><span></span>'; d.children[0].textContent = r.name; d.children[0].style.color = hex(r.color); tags.appendChild(d); r.tag = d; } }
  for (const r of GM.riders) if (!r.isMe && r.vis && (!GM.send || r.id === GM.send.active)) r.vis.g.visible = r.vis.g.position.distanceTo(camera.position) > 3.2;
  const v = new THREE.Vector3(); for (const r of GM.riders) { if (!r.tag) continue; if (r.isMe || !r.vis.g.visible) { r.tag.style.display = 'none'; continue; } v.copy(r.vis.g.position); v.y += 2.2; const dist = v.distanceTo(camera.position); v.project(camera);
    if (v.z > 1 || dist > 90) { r.tag.style.display = 'none'; continue; } r.tag.style.display = ''; r.tag.style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * innerWidth) + 'px,' + ((-v.y * 0.5 + 0.5) * innerHeight) + 'px) translate(-50%,-100%)';
    r.tag.children[1].textContent = r.hit && r.t - (r.hitT || 0) < 2.5 ? r.hit.crash ? '💥' : '+' + fmt(r.hit.pts) : ''; if (r.hit && r.hit !== r.shownHit) { r.shownHit = r.hit; r.hitT = r.t; } }
}
let camSnap = true; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function followCam(dt) {
  const r = GM.send ? GM.riders[GM.send.active] : GM.riders[GM.me], V = r.vis; if (!V) return; const p = V.g.position;
  const back = [4.6, 6.2, 8.5][SAVE.set.cam | 0] || 6.2, airUp = r.ground ? 0 : Math.min(1.6, r.airT * 0.8), dirX = r.remote ? 0 : Math.sin(r.hd) * 0.6;
  const tx = p.x * 0.85 - dirX * back, tz = p.z + back, ty = Math.max(p.y + 2.2 + airUp, groundY(tx, -tz) + 1.2);
  const k = camSnap ? 1 : 1 - Math.exp(-6 * dt); camSnap = false;
  camPos.set(lerp(camera.position.x, tx, k), lerp(camera.position.y, ty, Math.min(1, k * 1.6)), lerp(camera.position.z, tz, Math.min(1, k * 3))); camPos.y = Math.max(camPos.y, groundY(camPos.x, -camPos.z) + 1.1, groundY(camPos.x, -camPos.z - 2) + 0.9); camera.position.copy(camPos);
  camLook.set(p.x, p.y + 0.7, p.z - 6); camera.lookAt(camLook);
  camera.fov = lerp(camera.fov, 64 + clamp((r.v - 10) * 0.45, 0, 7), 1 - Math.exp(-3 * dt)); camera.updateProjectionMatrix();
  sun.position.set(p.x - 18, p.y + 60, p.z + 26); sun.target.position.copy(p);
}

/* ---------- HUD ---------- */
let trickT = 0, msgT = 0, toastT = 0;
function msg(t, sub, d) { $('msg').innerHTML = ''; $('msg').textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; $('msg').appendChild(s); } msgT = d; }
function toast(t) { $('toast').textContent = t; toastT = 2.4; }
function showTrick(t) {
  $('trName').textContent = t.name; $('trPts').textContent = t.crash ? '' : '+' + fmt(t.pts);
  $('trGrade').textContent = t.crash ? 'BAIL' : (t.grade === 3 ? '💯 PERFECT' : t.grade === 2 ? 'CLEAN' : 'SKETCHY') + (t.lm > 1 ? '  ·  LINE ×' + t.lm : '') + (t.rep ? '  ·  REPEAT' : '');
  const el = $('trick'); el.className = t.crash ? 'bail show' : t.grade === 3 ? 'perfect show' : 'show'; trickT = 2.6;
  if (!t.crash && t.pts > 12000) sfx('cheer');
}
function hud(dt) {
  const me = GM.riders[GM.me], r = GM.send ? GM.riders[GM.send.active] : me;
  $('hScore').textContent = fmt(GM.cfg.mode === 'air' ? totalOf(me) : me.score); $('hSub').textContent = GM.cfg.mode === 'air' ? 'BEST 2 HITS · HIT ' + me.attempt + '/3' : GM.send ? 'GAME OF SEND' : GM.tut ? 'TUTORIAL' : 'POINTS';
  $('hSpeed').textContent = Math.round(r.v * 3.6);
  const p = clamp(r.s / C.finish, 0, 1); $('progMe').style.left = (p * 100) + '%';
  if (!r.ground && !r.crash && !r.rail && r.airT > 0.25) { const D = Math.round(Math.abs(r.spin) * 180 / Math.PI / 10) * 10, fl = Math.abs(r.flip + r.off) / TAU; $('live').textContent = (D ? D + '°' : '') + (fl > 0.25 ? '  ' + (r.off ? '🌀' : '🔄') + fl.toFixed(1) : '') + (r.grab ? '  ' + GRABS[r.grab].toUpperCase() : ''); }
  else if (r.rail) $('live').textContent = '🛤️ ' + fmt(900 * r.railT * (r.slide ? 1.3 : 1));
  else $('live').textContent = '';
  if (trickT > 0) { trickT -= dt; if (trickT <= 0) $('trick').className = ''; }
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').textContent = ''; }
  if (GM.riders.length > 1 && !GM.send) { GM.boardT = (GM.boardT || 0) - dt; if (GM.boardT <= 0) { GM.boardT = 0.4; const b = $('board'); b.textContent = ''; for (const x of standings()) { const d = document.createElement('div'); d.className = x.me ? 'me' : ''; d.innerHTML = '<span><i></i></span><b></b>'; d.querySelector('i').style.background = hex(x.color); d.children[0].append(x.name); d.children[1].textContent = fmt(x.score); b.appendChild(d); } } }
}

/* ---------- tutorial ---------- */
const TUT = [
  ['Steer left and right', 'A / D or the joystick. Carve a few turns.', (t, dt, r) => { if (Math.abs(r.inp.steer) > 0.4) t.prog += dt / 2; }],
  ['Tuck for speed', 'Hold W (push the joystick up).', (t, dt, r) => { if (r.inp.fwd > 0.4) t.prog += dt / 1.2; }],
  ['Pop!', 'Hold SPACE / JUMP to crouch, let go to pop. Pop twice.', (t, dt, r) => { t.prog = Math.min(1, (r.pops || 0) / 2); }],
  ['Straight air', 'Ride straight off the jump and land it.', null, t => !t.crash],
  ['Spin a 360', 'In the air hold A or D (joystick left/right). Let go and you finish the spin.', null, t => t.d && t.d.D >= 360],
  ['Grab it', 'Hold a grab in the air (J or ✊ MUTE). Let go before you land!', null, t => t.d && t.d.bestG],
  ['Rail time', 'Pop onto the box and slide it.', null, t => t.rail],
  ['Cork!', 'Spin AND hold back (S / joystick down-left) at the same time. That is a cork.', null, t => t.d && t.d.offs],
];
function tutShow() { const t = GM.tut, s = TUT[Math.min(t.step, TUT.length - 1)]; $('tutStep').textContent = 'STEP ' + (t.step + 1) + ' / ' + TUT.length + ' · ' + s[0].toUpperCase(); $('tutTxt').textContent = s[1]; $('tutBar').style.width = (t.prog * 100) + '%'; }
function tutNext() { const t = GM.tut; t.step++; t.prog = 0; sfx('land', 3); if (t.step >= TUT.length) { tutDone(); return; } tutShow(); }
function stepTut(dt) { const t = GM.tut, me = GM.riders[GM.me], s = TUT[t.step]; if (!s) return; if (s[2] && GM.phase === 'run') { s[2](t, dt, me); $('tutBar').style.width = (Math.min(1, t.prog) * 100) + '%'; if (t.prog >= 1) tutNext(); }
  if (me.done && me.doneT > 0.6) { resetRider(me, t.step < 3 ? 2 : Math.max(2, C.jumps[0].rs - 40)); me.done = false; camSnap = true; toast('Again! Let’s take it from ' + (t.step < 3 ? 'the top' : 'the jumps')); } }
function tutTrick(tr) { const t = GM.tut, s = TUT[t.step]; if (s && s[3] && s[3](tr)) tutNext(); }
function tutDone() { const first = !SAVE.tutDone; SAVE.tutDone = true; if (first) SAVE.coins += 250; save(); GM.ended = true; state = 'results'; exitLock();
  $('resTitle').textContent = '🎓 Tutorial complete!'; $('resList').textContent = ''; $('resTricks').textContent = ''; $('resInfo').textContent = first ? '+◎ 250 · Now drop into a Slopestyle Jam!' : 'Nice riding!'; GM.coins = 0; GM.tutAgain = true; $('resOv').classList.remove('hide'); }

/* ---------- menu demo: a bot hucking the Big Air jump ---------- */
let DEMO = null;
function menuScene() {
  clearRiders(); GM = null; const course = makeCourse('air', 7); buildWorld(SAVE.park, course);
  const r = newRider({ id: 0, name: 'Demo', color: COLORS[SAVE.color], isBot: true, lane: 0 }); r.bot = { skill: 0.95, lane: 0, rails: {}, plan: null }; resetRider(r, 30); r.vis = makeRider({ color: COLORS[SAVE.color], ski: SAVE.ski, helm: SAVE.helm }); world.add(r.vis.g); DEMO = r;
}
function stepDemo(dt) { const r = DEMO; if (!r) return; if (!camera.view || !camera.view.enabled || camera.view.fullWidth !== innerWidth) { if (innerWidth > 820) camera.setViewOffset(innerWidth, innerHeight, innerWidth * 0.2, 0, innerWidth, innerHeight); else camera.clearViewOffset(); } botThink(r, dt); stepRider(r, dt); if (r.s > C.jumps[0].end + 40) { resetRider(r, 40); r.bot.plan = null; }
  r.vis.g.position.set(r.x, r.y, -r.s); riderQuat(r, QT); r.vis.body.quaternion.copy(QT); poseRider(r.vis, r.crouch, r.grab, r.crash, performance.now() / 1000, !r.ground);
  const back = r.ground ? 7 : 8.5, tx = r.x * 0.8 + 2.5, tz = -r.s + back, ty = Math.max(r.y + 2.6 + (r.ground ? 0 : 1), groundY(tx, -tz) + 1.4), k = 1 - Math.exp(-5 * dt); if (camera.position.distanceTo(camPos.set(tx, ty, tz)) > 30) camera.position.copy(camPos); else camera.position.lerp(camPos, k); camera.position.y = Math.max(camera.position.y, groundY(camera.position.x, -camera.position.z) + 1.1); camLook.set(r.x, r.y + 0.6, -r.s - 5); camera.lookAt(camLook); camera.fov = 62; camera.updateProjectionMatrix();
  sun.position.set(r.x - 20, r.y + 40, -r.s + 10); sun.target.position.set(r.x, r.y, -r.s); }

/* ---------- main loop ---------- */
function loop() {
  requestAnimationFrame(loop); const now = performance.now(); let dt = Math.min(0.05, (now - last) / 1000); last = now; pollPad();
  if (state === 'play' && GM) { const n = Math.ceil(dt / 0.0084); for (let i = 0; i < n; i++) stepGame(dt / n); syncVis(dt); followCam(dt); hud(dt); if (NET.role === 'host') netHostTick(dt); else if (NET.role === 'client') netClientTick(dt); playWind(); }
  else if (state === 'replay' && RP) stepReplay(dt);
  else if (state === 'menu') { stepDemo(dt); windGain(0); }
  else if (GM && (state === 'results' || state === 'paused')) { if (state === 'results') { syncVis(dt); } windGain(0); }
  spray.update(dt); sparks.update(dt); stepFlakes(dt); if (XMAS) XM.tick(dt, null); if (NY) FW.tick(dt, camera); skyDome.position.copy(camera.position); STARS.position.copy(camera.position); CLOUDS.position.set(camera.position.x, 0, camera.position.z);
  renderer.render(scene, camera);
}

/* ---------- audio ---------- */
let AC = null, MGAIN = null, WIND = null;
function audio() { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MGAIN = AC.createGain(); MGAIN.gain.value = SAVE.set.vol; MGAIN.connect(AC.destination);
  const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; const n = AC.createBufferSource(); n.buffer = b; n.loop = true; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.6; const g = AC.createGain(); g.gain.value = 0; n.connect(f); f.connect(g); g.connect(MGAIN); n.start(); WIND = { g, f }; }
  if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function windGain(v, f) { if (!WIND) return; WIND.g.gain.setTargetAtTime(v, AC.currentTime, 0.15); if (f) WIND.f.frequency.setTargetAtTime(f, AC.currentTime, 0.2); }
function playWind() { const r = GM.send ? GM.riders[GM.send.active] : GM.riders[GM.me]; windGain(Math.min(0.22, r.v / 120) * (r.ground ? 0.7 : 1.3), 300 + r.v * 30); }
function tone(f, d, type = 'sine', v = 0.12) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g); g.connect(MGAIN); o.start(); o.stop(AC.currentTime + d); }
function noise(d, f, q, v, type = 'bandpass') { if (!AC) return; const n = AC.createBufferSource(), b = AC.createBuffer(1, Math.max(1, AC.sampleRate * d | 0), AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2); n.buffer = b; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = AC.createGain(); g.gain.value = v; n.connect(fl); fl.connect(g); g.connect(MGAIN); n.start(); }
function sfx(k, a) {
  if (k === 'pop') { noise(0.12, 900, 0.8, 0.25); tone(180, 0.1, 'triangle', 0.1); }
  else if (k === 'land') { noise(0.2, 500, 0.6, 0.4); if (a === 3) { tone(660, 0.12, 'triangle', 0.1); setTimeout(() => tone(990, 0.18, 'triangle', 0.1), 90); } }
  else if (k === 'crash') { noise(0.5, 300, 0.4, 0.55); tone(110, 0.3, 'sawtooth', 0.08); }
  else if (k === 'rail') { tone(1400, 0.25, 'sawtooth', 0.03); noise(0.25, 4000, 2, 0.12, 'highpass'); }
  else if (k === 'beep') tone(520, 0.15, 'square', 0.06); else if (k === 'go') tone(1040, 0.3, 'square', 0.07);
  else if (k === 'finish') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 110)); }
  else if (k === 'cheer') { noise(1.4, 1800, 0.3, 0.18); }
}
function haptic(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

/* ---------- input ---------- */
const K = {}; let padActive = false, padPrev = [];
const T = { jump: false, grab: 0, cork: false };
addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; K[e.code] = true; if (e.code === 'Space') e.preventDefault(); audio();
  if ((e.code === 'Escape' || e.code === 'KeyP') && GM && !e.repeat) togglePause(); if (e.code === 'KeyR' && state === 'play' && !e.repeat && NET.role === 'off' && !GM.send) restartRun(); });
addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; });
const locked = () => false; function exitLock() {}
function readLocalInput() {
  if (!GM) return; const me = GM.riders[GM.me]; if (!me || me.remote) return; const inp = me.inp;
  let steer = ((K.KeyD || K.ArrowRight) ? 1 : 0) - ((K.KeyA || K.ArrowLeft) ? 1 : 0), fwd = (K.KeyW || K.ArrowUp) ? 1 : 0, back = (K.KeyS || K.ArrowDown) ? 1 : 0;
  let jump = !!K.Space, grab = K.KeyJ ? 1 : K.KeyK ? 2 : K.KeyL ? 3 : K.KeyI ? 4 : 0;
  let cork = !!(K.ShiftLeft || K.ShiftRight); // Shift / CORK button = back, but only in the air (never brakes)
  if (joy.id !== null) { steer = joy.mx; fwd = Math.max(0, -joy.my); back = Math.max(0, joy.my); }
  if (T.jump) jump = true; if (T.grab) grab = T.grab; if (T.cork) cork = true;
  const g = padActive && pad(); if (g) { const ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (Math.abs(ax) > 0.2) steer = ax; if (ay < -0.3) fwd = -ay; if (ay > 0.3) back = ay; if (btn(g, 0)) jump = true; if (btn(g, 5) || btn(g, 7)) cork = true; if (btn(g, 2)) grab = 1; if (btn(g, 3)) grab = 3; if (btn(g, 1)) grab = 2; if (btn(g, 4)) grab = 4; }
  if (GM.send && GM.send.active !== GM.me) { steer = fwd = back = 0; jump = false; grab = 0; cork = false; }
  inp.steer = clamp(steer, -1, 1); inp.fwd = fwd; inp.back = back; inp.jump = jump; inp.grab = grab; inp.cork = cork;
}
const pad = () => { const ps = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of ps) if (p && p.connected) return p; return null; };
const btn = (g, i) => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.4));
function pollPad() { const g = pad(); if (!g) { padActive = false; return; } const down = i => btn(g, i) && !padPrev[i];
  if (g.axes.some(a => Math.abs(a) > 0.3) || g.buttons.some(b => b.pressed)) padActive = true;
  if (down(0) && state === 'menu' && $('lobbyOv').classList.contains('hide')) $('playBtn').click(); else if (down(0) && state === 'results') $('againBtn').click();
  if (down(9) && GM) togglePause(); for (let i = 0; i < g.buttons.length; i++) padPrev[i] = btn(g, i); }
const joy = { id: null, mx: 0, my: 0 };
{ const zone = $('joyZone'), base = $('joy'), knob = $('knob');
  const setJ = (x, y) => { const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } knob.style.transform = 'translate(' + dx / (r.width / 150) + 'px,' + dy / (r.width / 150) + 'px)'; const m = Math.min(1, d / (R * 0.7)); joy.mx = d > 6 ? dx / (d || 1) * m : 0; joy.my = d > 6 ? dy / (d || 1) * m : 0; };
  zone.addEventListener('touchstart', e => { e.preventDefault(); audio(); const t = e.changedTouches[0]; joy.id = t.identifier; const zr = zone.getBoundingClientRect(); base.style.left = (t.clientX - zr.left) + 'px'; base.style.top = (t.clientY - zr.top) + 'px'; setJ(t.clientX, t.clientY); }, { passive: false });
  zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === joy.id) setJ(t.clientX, t.clientY); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.mx = joy.my = 0; knob.style.transform = ''; base.style.left = ''; base.style.top = ''; } }; zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  const hold = (id, on, off) => { const el = $(id); const s = e => { e.preventDefault(); audio(); el.classList.add('on'); on(); haptic(6); }, t = e => { e.preventDefault(); el.classList.remove('on'); off(); }; el.addEventListener('touchstart', s, { passive: false }); el.addEventListener('touchend', t); el.addEventListener('touchcancel', t); el.addEventListener('mousedown', s); el.addEventListener('mouseup', t); el.addEventListener('mouseleave', t); };
  hold('tJump', () => T.jump = true, () => T.jump = false); hold('tGrab', () => T.grab = 1, () => { if (T.grab === 1) T.grab = 0; }); hold('tGrab2', () => T.grab = 3, () => { if (T.grab === 3) T.grab = 0; }); hold('tCork', () => T.cork = true, () => T.cork = false); }
function fitTouch() {
  const vv = window.visualViewport, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
  for (const id of ['touch', 'hud']) { const el = $(id); if (vv) { el.style.inset = 'auto'; el.style.left = vv.offsetLeft + 'px'; el.style.top = vv.offsetTop + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px'; } }
  $('touch').style.setProperty('--s', clamp(Math.min(w / 1000, h / 640), 0.66, 1) * SAVE.set.tsize);
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fitTouch); visualViewport.addEventListener('scroll', fitTouch); }
addEventListener('resize', fitTouch); addEventListener('orientationchange', () => setTimeout(fitTouch, 300));
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('focusout', e => { if (e.target.tagName === 'INPUT') setTimeout(() => { window.scrollTo(0, 0); fitTouch(); }, 50); });
function togglePause() {
  if (!GM || GM.ended) return;
  if (state === 'play') { state = 'paused'; $('pauseOv').classList.remove('hide'); }
  else if (state === 'paused') { state = 'play'; $('pauseOv').classList.add('hide'); last = performance.now(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && NET.role === 'off') togglePause(); });
function restartRun() { if (!GM || NET.role !== 'off' || GM.send) return; const cfg = Object.assign({}, GM.cfg, { seed: C.seed }); startRun(cfg, rosterOffline(cfg.mode === 'tut' ? 'free' : cfg.mode), 0); }

/* ---------- online jams (PeerJS star: every rider simulates themselves, the host relays positions, runs bots and collects scores) ---------- */
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:global.stun.twilio.com:3478' },
  { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' }, { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' }, { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }] };
const NET = { role: 'off', peer: null, code: '', conns: new Map(), host: null, members: [], cfg: { mode: 'jam', park: 'bluebird', bots: 2, diff: 'normal' }, sendT: 0, myPid: 'host', lastSt: 0 };
const MAXP = 8, ROOM_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const peerLib = () => window.Peer ? Promise.resolve() : loadJs('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js');
const netMsg = t => { $('netMsg').textContent = t; };
const myInfo = () => ({ name: (SAVE.name || 'Rider').slice(0, 14), color: COLORS[SAVE.color], ski: SAVE.ski, helm: SAVE.helm });
async function hostRoom(tries = 0) {
  audio(); netMsg('Opening a jam…'); try { await peerLib(); } catch (e) { netMsg('Could not load online play. Check your internet.'); return; }
  let code = ''; for (let i = 0; i < 4; i++) code += ROOM_CH[(Math.random() * ROOM_CH.length) | 0];
  const peer = new Peer('nbsi-' + code, { debug: 0, config: ICE });
  peer.on('error', e => { if (e && e.type === 'unavailable-id' && tries < 4) { try { peer.destroy(); } catch (x) {} hostRoom(tries + 1); } else if (NET.role !== 'host') netMsg('Could not open a jam (' + (e && e.type || 'error') + '). Try again.'); });
  peer.on('open', () => {
    Object.assign(NET, { role: 'host', peer, code, conns: new Map(), myPid: 'host', members: [Object.assign({ pid: 'host' }, myInfo())], cfg: { mode: 'jam', park: SAVE.park, bots: 2, diff: SAVE.diff } });
    peer.on('connection', c => {
      c.on('data', d => {
        if (!d || typeof d !== 'object') return;
        if (d.t === 'qc') { qcHost(c.peer, d.k); return; }
        if (d.t === 'hi') { if (NET.members.length >= MAXP) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; } if (GM && !GM.ended) { c.send({ t: 'busy' }); setTimeout(() => c.close(), 300); return; }
          NET.conns.set(c.peer, c); NET.members = NET.members.filter(m => m.pid !== c.peer); NET.members.push({ pid: c.peer, name: String(d.name || 'Rider').slice(0, 14), color: +d.color || COLORS[0], ski: SKIS[d.ski] ? d.ski : 'stock', helm: HELMS[d.helm] ? d.helm : 'basic' }); lobbyBroadcast(); renderLobby(); tone(880, 0.1, 'triangle', 0.08); }
        else if (d.t === 'st' && GM) { const r = GM.riders.find(x => x.pid === c.peer); if (r) applyState(r, d.a); }
        else if (d.t === 'fin' && GM) { const r = GM.riders.find(x => x.pid === c.peer); if (r) { r.netDone = true; r.netScore = +d.score || 0; } }
      });
      c.on('close', () => dropPeer(c.peer)); c.on('error', () => dropPeer(c.peer));
    });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
    openLobby(); netMsg('');
  });
}
function dropPeer(pid) { if (!NET.conns.has(pid)) return; NET.conns.delete(pid); const m = NET.members.find(x => x.pid === pid); NET.members = NET.members.filter(x => x.pid !== pid); if (GM) { const r = GM.riders.find(x => x.pid === pid); if (r) { r.netDone = true; toast((m ? m.name : 'A rider') + ' left the jam'); } } lobbyBroadcast(); renderLobby(); }
function lobbyBroadcast() { netSend({ t: 'lobby', members: NET.members, cfg: NET.cfg, code: NET.code }); }
function netSend(o) { if (NET.role !== 'host') return; for (const c of NET.conns.values()) { try { if (c.open) c.send(o); } catch (e) {} } }
setInterval(() => { if (NET.role === 'host' && (!GM || GM.ended)) lobbyBroadcast(); }, 2000);
async function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) { netMsg('Jam codes are 4 letters.'); return; }
  audio(); netMsg('Joining ' + code + '…'); try { await peerLib(); } catch (e) { netMsg('Could not load online play. Check your internet.'); return; }
  const peer = new Peer(undefined, { debug: 0, config: ICE }); let opened = false;
  const fail = t => { if (opened) return; netMsg(t); try { peer.destroy(); } catch (e) {} };
  const to = setTimeout(() => fail('Could not find jam ' + code + '. Check the code, or ask the host to open it again.'), 12000);
  peer.on('error', e => { clearTimeout(to); fail(e && e.type === 'peer-unavailable' ? 'No jam called ' + code + '. Check the code.' : 'Could not connect (' + (e && e.type || 'error') + ').'); });
  peer.on('open', id => { const c = peer.connect('nbsi-' + code, { reliable: true, serialization: 'json' });
    c.on('open', () => { opened = true; clearTimeout(to); Object.assign(NET, { role: 'client', peer, code, host: c, myPid: id }); c.send(Object.assign({ t: 'hi' }, myInfo())); netMsg(''); openLobby(); });
    c.on('data', d => clientData(d));
    c.on('close', () => { if (NET.role === 'client') { netLeave(); if (state !== 'menu') quitToMenu(); netMsg('The host closed the jam.'); } }); });
}
const packState = r => { riderQuat(r, RQ); return [+r.x.toFixed(2), +r.y.toFixed(2), +(-r.s).toFixed(2), +RQ.x.toFixed(3), +RQ.y.toFixed(3), +RQ.z.toFixed(3), +RQ.w.toFixed(3), +r.crouch.toFixed(2), r.grab, r.crash > 0 ? 1 : 0, Math.round(r.score), r.hit ? r.hit.name : '', r.hit ? Math.round(r.hit.pts) : 0]; };
function applyState(r, a) { if (!Array.isArray(a)) return; if (!r.net) r.net = { p: new THREE.Vector3(a[0], a[1], a[2]), q: new THREE.Quaternion() }; r.net.p.set(+a[0] || 0, +a[1] || 0, +a[2] || 0); r.net.q.set(+a[3] || 0, +a[4] || 0, +a[5] || 0, +a[6] || 1); r.net.c = +a[7] || 0; r.net.g = +a[8] | 0; r.net.cr = !!a[9]; r.netScore = +a[10] || 0; r.score = r.netScore; if (a[11] && (!r.hit || r.hit.name !== a[11] || r.hit.pts !== a[12])) { r.hit = { name: String(a[11]).slice(0, 60), pts: +a[12] || 0, crash: !a[12] }; r.t = performance.now() / 1000; } r.t = performance.now() / 1000; }
function clientData(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'qc') { qcShow(d.n, d.k); return; }
  if (d.t === 'lobby') { NET.members = d.members || []; NET.cfg = d.cfg || NET.cfg; NET.code = d.code || NET.code; renderLobby(); }
  else if (d.t === 'full' || d.t === 'busy') { netLeave(); netMsg(d.t === 'full' ? 'That jam is full (8 riders).' : 'That jam is mid-run. Try again in a minute.'); }
  else if (d.t === 'start') { const me = d.roster.findIndex(x => x.pid === NET.myPid); const roster = d.roster.map((x, i) => Object.assign({}, x, { remote: i !== me, bot: false })); startRun(d.cfg, roster, me < 0 ? 0 : me); }
  else if (d.t === 'S' && GM) { for (const [i, a] of d.r) { const r = GM.riders[i]; if (r && r.id !== GM.me) applyState(r, a); } NET.lastSt = performance.now(); }
  else if (d.t === 'end' && GM) { GM.ended = true; GM.phase = 'end'; const res = d.res.map(x => Object.assign({}, x, { me: x.id === GM.me })); GM.res = res; awardRun(res); setTimeout(() => showResults(res), 800); }
}
function startOnline() {
  if (NET.role !== 'host') return; const roster = NET.members.slice(0, MAXP).map(m => ({ name: m.name, color: m.color, ski: m.ski, helm: m.helm, pid: m.pid })), names = RIVALS.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < NET.cfg.bots; i++) roster.push({ name: names[i] + ' 🤖', color: COLORS[(i * 3 + 2) % COLORS.length], ski: Object.keys(SKIS)[i % 6], helm: 'basic', bot: true });
  const cfg = { mode: NET.cfg.mode === 'rail' ? 'rail' : 'jam', park: NET.cfg.park, diff: NET.cfg.diff, seed: Math.random() * 1e9 | 0 };
  netSend({ t: 'start', cfg, roster: roster.map(x => ({ name: x.name, color: x.color, ski: x.ski, helm: x.helm, pid: x.pid || null })) });
  startRun(cfg, roster.map(x => Object.assign({}, x, { remote: !!x.pid && x.pid !== 'host' })), 0);
}
function netHostTick(dt) { NET.sendT -= dt; if (NET.sendT > 0 || !NET.conns.size) return; NET.sendT = 0.066; netSend({ t: 'S', r: GM.riders.filter(r => !r.remote).map(r => [r.id, packState(r)]) }); }
function netClientTick(dt) {
  NET.sendT -= dt; const me = GM.riders[GM.me];
  if (NET.sendT <= 0 && NET.host && NET.host.open) { NET.sendT = 0.066; try { NET.host.send({ t: 'st', a: packState(me) }); if (me.done && !me.sentFin) { me.sentFin = true; NET.host.send({ t: 'fin', score: Math.round(me.score) }); } } catch (e) {} }
  if (NET.lastSt && performance.now() - NET.lastSt > 9000) { NET.lastSt = 0; toast('Connection to the host lost'); setTimeout(() => { if (NET.role === 'client') { netLeave(); quitToMenu(); netMsg('Lost connection to the host.'); } }, 1500); }
}
function netLeave() { const p = NET.peer; Object.assign(NET, { role: 'off', peer: null, conns: new Map(), host: null, members: [], lastSt: 0 }); try { p && p.destroy(); } catch (e) {} $('lobbyOv').classList.add('hide'); }
function openLobby() { $('lobbyOv').classList.remove('hide'); renderLobby(); } try { presencePut(); } catch (e) {}
function renderLobby() {
  if (NET.role === 'off') return; const host = NET.role === 'host';
  $('lobTitle').textContent = host ? 'Your jam' : 'Jam'; $('lobCode').textContent = NET.code; $('lobHost').classList.toggle('hide', !host); $('lobWait').classList.toggle('hide', host);
  $('lobInfo').textContent = NET.members.length + ' / ' + MAXP + ' riders · everyone drops into the same ' + (NET.cfg.mode === 'rail' ? 'Rail Jam' : 'slopestyle') + ' course';
  const l = $('lobList'); l.textContent = ''; for (const m of NET.members) { const d = document.createElement('div'); d.innerHTML = '<i></i><span></span>'; d.children[0].style.background = hex(m.color); d.children[1].textContent = m.name + (m.pid === 'host' ? ' 👑' : '') + (m.pid === NET.myPid ? ' (you)' : ''); l.appendChild(d); }
  if (host) { chips($('lobMode'), [['jam', 'Slopestyle'], ['rail', 'Rail Jam']], NET.cfg.mode === 'rail' ? 'rail' : 'jam', v => { NET.cfg.mode = v; lobbyBroadcast(); renderLobby(); }); chips($('lobPark'), Object.entries(PARKS).map(([k, v]) => [k, v.n]), NET.cfg.park, v => { NET.cfg.park = v; lobbyBroadcast(); renderLobby(); }); chips($('lobBots'), [[0, 'None'], [2, '2'], [4, '4']], NET.cfg.bots, v => { NET.cfg.bots = v; lobbyBroadcast(); renderLobby(); }); }
}
function chips(box, opts, cur, on) { box.textContent = ''; for (const [v, n] of opts) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (cur === v ? ' on' : ''); b.textContent = n; b.style.padding = '7px 11px'; b.style.fontSize = '13px'; b.onclick = () => on(v); box.appendChild(b); } }

/* ---------- menu ---------- */
function hideAllOv() { for (const id of ['resOv', 'pauseOv', 'lobbyOv', 'howOv']) $(id).classList.add('hide'); }
function quitToMenu() { setTimeout(() => { try { window.__nbUpd && window.__nbUpd(); } catch (e) {} }, 1200); if (NET.role !== 'off') netLeave(); hideAllOv(); clearRiders(); GM = null; RP = null; state = 'menu'; $('hud').classList.add('hide'); $('touch').classList.add('hide'); $('menu').classList.remove('hide'); $('tutBox').classList.add('hide'); document.body.classList.remove('tut'); $('hint').textContent = ''; menuScene(); renderMenu(); }
function renderMenu() {
  try { checkPlaytime(); } catch (e) {}
  if (window.__META) window.__META.renderDaily();
  $('mCoins').textContent = '◎ ' + SAVE.coins.toLocaleString(); $('stBest').textContent = fmt(SAVE.best); $('stWins').textContent = SAVE.wins; $('stBig').textContent = SAVE.bigName ? SAVE.bigName.replace(/ (Mute|Safety|Japan|Tail).*$/, '') : '-';
  $('howCard').classList.toggle('hide', !!SAVE.tutDone);
  const big = (box, list, cur, on) => { box.textContent = ''; for (const [k, n, d] of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (cur === k ? ' on' : ''); b.innerHTML = '<span></span><small></small>'; b.children[0].textContent = n; b.children[1].textContent = d || ''; b.onclick = () => on(k); box.appendChild(b); } };
  big($('modeList'), Object.entries(MODES).map(([k, m]) => [k, m.n, m.d]), SAVE.mode, k => { SAVE.mode = k; save(); renderMenu(); });
  big($('parkList'), Object.entries(PARKS).map(([k, m]) => [k, m.n, m.d]), SAVE.park, k => { SAVE.park = k; save(); renderMenu(); menuScene(); });
  big($('diffList'), Object.entries(DIFFS).map(([k, m]) => [k, m.n, m.d]), SAVE.diff, k => { SAVE.diff = k; save(); renderMenu(); });
  const cl = $('colList'); cl.textContent = ''; COLORS.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sw' + (SAVE.color === i ? ' on' : ''); b.style.background = hex(c); b.setAttribute('aria-label', 'Jacket colour ' + (i + 1)); b.onclick = () => { SAVE.color = i; save(); renderMenu(); menuScene(); }; cl.appendChild(b); });
  const shop = (box, list, owned, cur, set) => { box.textContent = ''; for (const [k, d] of Object.entries(list)) { const own = SAVE[owned].includes(k), b = document.createElement('button'); b.type = 'button'; b.className = 'hat' + (SAVE[cur] === k ? ' on' : ''); b.innerHTML = '<i></i><span></span><small></small>';
    if (d.i) b.children[0].textContent = d.i; else { b.children[0].className = 'skichip'; b.children[0].style.background = 'linear-gradient(90deg,' + hex(d.c) + ' 0 70%,' + hex(d.b) + ' 70%)'; if (d.glow) b.children[0].style.boxShadow = '0 0 12px ' + hex(d.c); }
    b.children[1].textContent = d.n; b.children[2].textContent = own ? (SAVE[cur] === k ? 'Using' : 'Owned') : d.play ? '⏱ ' + playLeft(d.play) : d.ny ? '🎆 New Year only' : d.xmas ? '🎄 Christmas only' : '◎ ' + d.p.toLocaleString();
    if (d.play) b.classList.add('playitem');
    b.onclick = () => { if (!own && d.ny) { b.children[2].textContent = '🎆 Free Dec 31 – Jan 2'; return; } if (!own && d.xmas) { b.children[2].textContent = '🎄 Free Dec 14 – Jan 2'; return; } if (!own && d.play) { b.children[2].textContent = '⏱ Play ' + fmtT(d.play) + ' to unlock'; return; } if (!own) { if (SAVE.coins < d.p) { b.children[2].textContent = 'Need ◎ ' + (d.p - SAVE.coins).toLocaleString(); return; } SAVE.coins -= d.p; SAVE[owned].push(k); tone(880, 0.15, 'triangle', 0.1); setTimeout(() => META.check(), 50); } SAVE[cur] = k; save(); renderMenu(); menuScene(); }; box.appendChild(b); } };
  shop($('skiList'), SKIS, 'skis', 'ski'); shop($('helmList'), HELMS, 'helms', 'helm');
  $('playTime').textContent = '⏱ Time riding: ' + fmtT(SAVE.playT || 0) + ' · dashed items unlock free the longer you play';
  if (document.activeElement !== $('nameIn')) $('nameIn').value = SAVE.name || '';
}
$('nameIn').addEventListener('input', () => { SAVE.name = $('nameIn').value.replace(/[<>]/g, '').slice(0, 14); save(); });
for (const id of ['nameIn', 'codeJoin', 'codeIn', 'acEmail', 'acPass']) { $(id).addEventListener('keydown', e => e.stopPropagation()); $(id).addEventListener('keyup', e => e.stopPropagation()); }
// ---------- playtime rewards: time spent riding, saved to your account ----------
function fmtT(sec) { sec = Math.max(0, sec | 0); const h = sec / 3600 | 0, m = (sec % 3600) / 60 | 0; return h ? h + 'h' + (m ? ' ' + m + 'm' : '') : Math.max(1, m) + 'm'; }
function playLeft(need) { return fmtT(need - (SAVE.playT || 0)) + ' left'; }
const SOC = { game: 'Send It', pre: 'si', rooms: true };
/* ---------- 👥 friends (one friend code for every Ninebolt game) + 💬 quick chat in online rooms ---------- */
const NB_GAMES = { ki: ['Knockout Isles', '/Knockout-Isles/'], fs: ['Four Square Smash', '/4-square-smash/'], si: ['Send It', '/Send-It-/'], br: ['Boltrush', '/Boltrush/'] };
const FR = { list: (() => { const out = []; for (const k of ['nb-friends', 'dl-cfriends']) { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(a)) for (const u of a) if (typeof u === 'string' && u.length < 64 && !out.includes(u)) out.push(u); } catch (e) {} } return out.slice(0, 60); })(), data: {} };
function frSave() { try { localStorage.setItem('nb-friends', JSON.stringify(FR.list)); localStorage.setItem('dl-cfriends', JSON.stringify(FR.list)); } catch (e) {} }
const fcodeOf = uid => (uid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase();
const frMsg = t => { const m = $('frMsg'); if (m) m.textContent = t || ''; };
function myRoom() { return SOC.rooms && NET.role !== 'off' && NET.code && state !== 'play' && state !== 'paused' ? SOC.pre + ':' + NET.code : ''; }
function presencePut() {
  if (!CLOUD.user || !CLOUD.db) return;
  CLOUD.db.collection('presence').doc(CLOUD.user.uid).set({ name: String(SAVE.name || 'Player').slice(0, 16), code: fcodeOf(CLOUD.user.uid), at: Date.now(), party: '', playing: SOC.game, room: myRoom() }).catch(() => {});
}
async function friendsRefresh() {
  if (!CLOUD.user || !CLOUD.db) { renderFriends(); return; }
  await Promise.all(FR.list.map(uid => CLOUD.db.collection('presence').doc(uid).get().then(d => { if (d.exists) FR.data[uid] = d.data(); }).catch(() => {})));
  renderFriends();
}
function renderFriends() {
  const box = $('frList'), mine = $('frMine'); if (!box) return; box.textContent = '';
  if (mine) mine.innerHTML = CLOUD.user ? 'Your friend code: <b class="fcode"></b> · the same in every Ninebolt game' : 'Sign in to your account (below) to get a friend code and see when friends are online.';
  if (CLOUD.user && mine) mine.querySelector('.fcode').textContent = fcodeOf(CLOUD.user.uid);
  if (!FR.list.length) { const e = document.createElement('div'); e.className = 'best'; e.textContent = 'No friends added yet. Swap friend codes and add each other.'; box.appendChild(e); return; }
  const rows = FR.list.map(uid => { const d = FR.data[uid] || {}; return { uid, d, on: !!(d.at && Date.now() - d.at < 150000) }; }).sort((a, b) => b.on - a.on);
  for (const { uid, d, on } of rows) {
    const row = document.createElement('div'); row.className = 'fr'; const dot = document.createElement('i'); dot.className = 'dot' + (on ? ' on' : ''); row.appendChild(dot);
    const nm = document.createElement('b'); nm.textContent = (d.name || 'Friend') + (on ? ' · ' + (d.playing ? 'in ' + d.playing : 'online') : ' · offline'); row.appendChild(nm);
    const rm = on && typeof d.room === 'string' ? d.room.match(/^(ki|fs|si|br):([A-Z]{4})$/) : null;
    if (rm) { const j = document.createElement('button'); j.type = 'button'; j.className = 'go sea'; j.textContent = rm[1] === SOC.pre ? 'Join' : 'Join in ' + NB_GAMES[rm[1]][0];
      j.onclick = () => { if (rm[1] === SOC.pre) { if (NET.role !== 'off') { frMsg('Leave your room first.'); return; } if ($('codeJoin')) $('codeJoin').value = rm[2]; joinRoom(rm[2]); } else location.href = NB_GAMES[rm[1]][1] + '?join=' + rm[2]; }; row.appendChild(j); }
    const x = document.createElement('button'); x.type = 'button'; x.className = 'go alt'; x.textContent = '✕'; x.title = 'Remove friend'; x.onclick = () => { FR.list = FR.list.filter(u => u !== uid); frSave(); renderFriends(); }; row.appendChild(x);
    box.appendChild(row);
  }
}
async function friendAdd() {
  const code = ($('frIn').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { frMsg('Friend codes are 6 letters/numbers.'); return; }
  if (!CLOUD.user || !CLOUD.db) { frMsg('Sign in first (Account, below).'); return; }
  if (code === fcodeOf(CLOUD.user.uid)) { frMsg('That’s your own code 😄'); return; }
  frMsg('Looking…');
  try { const q = await CLOUD.db.collection('presence').where('code', '==', code).limit(1).get();
    if (!q.docs.length) { frMsg('No player with that code yet (they need to sign in once).'); return; }
    const uid = q.docs[0].id; if (!FR.list.includes(uid)) { FR.list.unshift(uid); frSave(); } FR.data[uid] = q.docs[0].data(); $('frIn').value = ''; frMsg('Friend added: ' + (FR.data[uid].name || 'Player') + ' 🎉'); renderFriends();
  } catch (e) { frMsg('Could not add friend right now. Try again.'); }
}
function frOnAuth() { presencePut(); friendsRefresh(); }
setInterval(() => { if (!CLOUD.user || document.hidden) return; presencePut(); if (state === 'menu') friendsRefresh(); }, 45000);
setTimeout(() => { try { $('frAdd').onclick = friendAdd; $('frIn').addEventListener('keydown', e => { if (e.key === 'Enter') friendAdd(); }); renderFriends(); } catch (e) {} }, 0);
// 💬 quick chat: preset messages only (nothing to moderate), sent to everyone in your online room
const QC = ['👋 Hi!', 'GG 🤝', 'Nice! 🔥', "Let's go! 💪", '😂😂', 'Oops 😅', 'Rematch? 🔁', 'Good luck! 🍀', 'Wait for me ⏳', 'Ready! ✅'];
const QCS = { last: 0, peers: {} };
function qcShow(name, k) {
  const t = QC[k | 0]; if (!t) return; const f = $('qcFeed'), line = document.createElement('div'), b = document.createElement('b'); b.textContent = String(name || 'Player').slice(0, 14) + ': '; line.appendChild(b); line.appendChild(document.createTextNode(t));
  f.appendChild(line); while (f.children.length > 5) f.firstChild.remove(); setTimeout(() => line.classList.add('out'), 6000); setTimeout(() => line.remove(), 6600);
  const lob = $('qcLobFeed'); if (lob) { const l2 = line.cloneNode(true); l2.classList.remove('out'); lob.appendChild(l2); while (lob.children.length > 4) lob.firstChild.remove(); }
  try { tone(1046, 0.06, 'triangle', 0.05); } catch (e) {}
}
function qcSend(k) {
  if (!SOC.rooms || NET.role === 'off') return; const now = performance.now(); if (now - QCS.last < 1200) return; QCS.last = now;
  if (NET.role === 'host') { const n = String(SAVE.name || 'Host').slice(0, 14); qcShow(n, k); netSend({ t: 'qc', n, k }); } else { try { NET.host.send({ t: 'qc', k }); } catch (e) {} }
  $('qcBar').classList.add('hide');
}
function qcHost(pid, k) { // a player in my room said something: pass it on to everyone
  const now = performance.now(); if (now - (QCS.peers[pid] || 0) < 1000 || !QC[k | 0]) return; QCS.peers[pid] = now;
  const m = NET.members.find(x => x.pid === pid), n = String(m ? m.name : 'Player').slice(0, 14); qcShow(n, k); netSend({ t: 'qc', n, k: k | 0 });
}
setTimeout(() => { try {
  for (const id of ['qcBar', 'qcLob']) { const box = $(id); QC.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = e => { e.stopPropagation(); qcSend(i); }; box.appendChild(b); }); }
  $('qcBtn').onclick = e => { e.stopPropagation(); $('qcBar').classList.toggle('hide'); };
  setInterval(() => { const on = SOC.rooms && NET.role !== 'off' && (state === 'play' || state === 'paused'); $('qcBtn').classList.toggle('hide', !on); if (!on) $('qcBar').classList.add('hide'); }, 400);
} catch (e) {} }, 0);
// links like ?join=ABCD (from a friend's Join button in another game) open that room
setTimeout(() => { try { const j = new URLSearchParams(location.search).get('join'); if (SOC.rooms && j && /^[A-Za-z]{4}$/.test(j)) { history.replaceState(null, '', location.pathname); setTimeout(() => { if (NET.role === 'off') { if ($('codeJoin')) $('codeJoin').value = j.toUpperCase(); joinRoom(j); } }, 1500); } } catch (e) {} }, 0);
function checkPlaytime() { if (NY && !SAVE.skis.includes('ny27')) { SAVE.skis.push('ny27'); save(); setTimeout(() => { try { toast('🎆 Happy New Year! Free 2027 Gold skis'); } catch (e) {} }, 1600); } if (XMAS && !(SAVE.helms.includes('santa') && SAVE.skis.includes('holly'))) { if (!SAVE.helms.includes('santa')) SAVE.helms.push('santa'); if (!SAVE.skis.includes('holly')) SAVE.skis.push('holly'); save(); setTimeout(() => { try { toast('🎄 Merry Christmas! Free Santa hat + Holly skis'); } catch (e) {} }, 600); } let got = null; for (const [list, owned] of [[SKIS, 'skis'], [HELMS, 'helms']]) for (const [k, d] of Object.entries(list)) if (d.play && (SAVE.playT || 0) >= d.play && !SAVE[owned].includes(k)) { SAVE[owned].push(k); got = d; } if (got) { save(); try { toast('⏱ Playtime reward unlocked: ' + got.n + '!'); } catch (e) {} } }
setInterval(() => { if (state === 'play' && GM && !document.hidden) { SAVE.playT = (SAVE.playT || 0) + 5; checkPlaytime(); if (((SAVE.playT / 5) | 0) % 6 === 0) save(); } }, 5000);
const playCfg = () => ({ mode: SAVE.mode, park: SAVE.park, diff: SAVE.diff });
$('playBtn').onclick = () => { audio(); startRun(playCfg(), rosterOffline(SAVE.mode), 0); };
$('tutGo').onclick = () => { audio(); startRun({ mode: 'tut', park: 'bluebird', diff: 'easy' }, rosterOffline('free'), 0); };
$('hostBtn').onclick = () => { if (NET.role !== 'off') { openLobby(); return; } hostRoom(); };
$('joinBtn').onclick = () => { if (NET.role !== 'off') { openLobby(); return; } joinRoom($('codeJoin').value); };
$('codeJoin').addEventListener('keydown', e => { if (e.key === 'Enter') $('joinBtn').click(); });
$('lobStart').onclick = () => startOnline();
$('lobLeave').onclick = () => { netLeave(); netMsg('You left the jam.'); };
$('againBtn').onclick = () => { if (GM && GM.tutAgain) { startRun(playCfg(), rosterOffline(SAVE.mode), 0); return; } if (NET.role === 'off') { startRun(GM ? Object.assign({}, GM.cfg, { seed: 0 }) : playCfg(), rosterOffline(GM ? GM.cfg.mode : SAVE.mode), 0); return; }
  clearRiders(); GM = null; state = 'menu'; hideAllOv(); $('hud').classList.add('hide'); $('touch').classList.add('hide'); $('menu').classList.remove('hide'); menuScene(); renderMenu(); openLobby(); if (NET.role === 'host') lobbyBroadcast(); };
$('menuBtn').onclick = quitToMenu; $('quitBtn').onclick = quitToMenu; $('resumeBtn').onclick = togglePause; $('pauseBtn').onclick = togglePause; $('restartBtn').onclick = () => { $('pauseOv').classList.add('hide'); restartRun(); };
$('howGo').onclick = e => { e.preventDefault(); $('howOv').classList.remove('hide'); }; $('howClose').onclick = () => $('howOv').classList.add('hide'); $('pHowBtn').onclick = () => $('howOv').classList.remove('hide');
$('acPill').onclick = () => { const c = $('acctCard'); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.style.boxShadow = '0 0 0 2px var(--sea)'; setTimeout(() => c.style.boxShadow = '', 1400); if (!CLOUD.user) setTimeout(() => $('acEmail').focus({ preventScroll: true }), 500); };

/* ---------- settings ---------- */
const SETS = [['Sound', 'vol', [['Off', 0], ['Low', 0.4], ['Med', 0.7], ['Max', 1]]], ['Trick assist (finishes your spins)', 'assist', [['Off', false], ['On', true]]], ['Camera', 'cam', [['Close', 0], ['Normal', 1], ['Far', 2]]],
  ['Touch buttons', 'tsize', [['Small', 0.82], ['Normal', 1], ['Big', 1.15]]], ['Graphics', 'gfx', [['High', 'high'], ['Fast', 'fast']]]];
function renderSettings() { const box = $('setRows'); box.textContent = '';
  for (const [label, key, opts] of SETS) { const row = document.createElement('div'); row.className = 'setrow'; const b = document.createElement('b'); b.textContent = label; row.appendChild(b); const r = document.createElement('div'); r.className = 'row'; chips(r, opts.map(([n, v]) => [v, n]), SAVE.set[key], v => { SAVE.set[key] = v; save(); applySettings(); renderSettings(); }); row.appendChild(r); box.appendChild(row); }
  renderAdmin(); }
function applySettings() { if (MGAIN) MGAIN.gain.value = SAVE.set.vol; resize(); fitTouch(); }
$('setBtn').onclick = $('pSetBtn').onclick = () => { renderSettings(); $('setOv').classList.remove('hide'); $('codeMsg').textContent = ''; };
$('setClose').onclick = () => $('setOv').classList.add('hide');

/* ---------- codes + admin: only SHA-256 fingerprints live here, never the codes ---------- */
const H_ADMIN = '1157d1246c0893a81b8205c8bf00e303ea9d839e39dd3f75bbbc58438054262b', GIFT_SALT = '81fa3acb869e6d8d909f9f5f';
async function sha256(t) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return ''; } }
const isAdmin = () => SAVE.admin === H_ADMIN.slice(0, 16);
function unlockAll() { for (const k in SKIS) if (!SAVE.skis.includes(k)) SAVE.skis.push(k); for (const k in HELMS) if (!SAVE.helms.includes(k)) SAVE.helms.push(k); }
function applyGift(pl) { if (pl[0] === 'C' && +pl.slice(1) > 0) { const n = Math.min(100000, +pl.slice(1)); SAVE.coins += n; return '◎ ' + n.toLocaleString() + ' coins'; } if (pl === 'G') { unlockAll(); return 'all skis and helmets'; } return ''; }
async function makeGift(pl) { return 'SI-' + pl + '-' + (await sha256(GIFT_SALT + pl)).slice(0, 8).toUpperCase(); }
async function redeem() {
  const v = ($('codeIn').value || '').trim().toUpperCase().replace(/\s+/g, ''), m2 = t => { $('codeMsg').textContent = t; $('codeIn').value = ''; }; if (!v) return;
  if (await sha256(v) === H_ADMIN) { SAVE.admin = H_ADMIN.slice(0, 16); save(); m2('Admin unlocked 🛠️ (panel is just below)'); renderAdmin(); return; }
  const m = /^SI-([A-Z0-9]+)-([0-9A-F]{8})$/.exec(v);
  if (m) { const used = SAVE.gifts || (SAVE.gifts = []); if ((await sha256(GIFT_SALT + m[1])).slice(0, 8).toUpperCase() !== m[2]) { m2('That code is not valid.'); return; } if (used.includes(m[2])) { m2('That code was already used on this device.'); return; }
    const g = applyGift(m[1]); if (!g) { m2('That code is not valid.'); return; } used.push(m[2]); save(); renderMenu(); m2('🎁 Gift received: ' + g + '!'); tone(880, 0.2, 'triangle', 0.12); return; }
  m2('That code was not recognised. Check it and try again.');
}
$('codeGo').onclick = redeem; $('codeIn').addEventListener('keydown', e => { if (e.key === 'Enter') redeem(); });
function renderAdmin() { $('admBox').classList.toggle('hide', !isAdmin()); if (!isAdmin()) { GRAV = G0; return; } $('admMoon').textContent = 'Moon gravity: ' + (GRAV < G0 ? 'ON' : 'OFF');
  const gr = $('admGiftRow'); if (!gr.children.length) for (const [n, pl] of [['◎ 1,000', 'C1000'], ['◎ 5,000', 'C5000'], ['◎ 25,000', 'C25000'], ['All gear', 'G']]) { const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = n; c.onclick = async () => { $('admGiftOut').value = await makeGift(pl); }; gr.appendChild(c); } }
$('admCoins').onclick = () => { if (!isAdmin()) return; SAVE.coins += 10000; save(); renderMenu(); $('codeMsg').textContent = '+◎ 10,000'; };
$('admGear').onclick = () => { if (!isAdmin()) return; unlockAll(); save(); renderMenu(); $('codeMsg').textContent = 'All gear unlocked'; };
$('admMoon').onclick = () => { if (!isAdmin()) return; GRAV = GRAV < G0 ? G0 : 4.2; renderAdmin(); };
$('admReset').onclick = () => { if (!isAdmin() || !confirm('Reset coins, gear and stats on this device?')) return; Object.assign(SAVE, { coins: 0, skis: ['stock'], ski: 'stock', helms: ['basic'], helm: 'basic', best: 0, wins: 0, runs: 0, big: 0, bigName: '' }); save(); renderMenu(); };
$('admLeave').onclick = () => { delete SAVE.admin; save(); renderAdmin(); $('codeMsg').textContent = 'Left admin.'; };

/* ---------- account (same Firebase accounts as every Ninebolt game; progress lives in the 'si' field) ---------- */
const FB_CFG = { apiKey: 'AIzaSyAptGcd7k_mjVwkZPdnMLgR-4KPABtBOPU', authDomain: 'dustline-8da4d.firebaseapp.com', projectId: 'dustline-8da4d', storageBucket: 'dustline-8da4d.firebasestorage.app', messagingSenderId: '288529644668', appId: '1:288529644668:web:edb5d96554bc6d647eddf9' };
const CLOUD = { ready: null, auth: null, db: null, user: null, busy: false, timer: 0, last: '', seen: false };
const acMsg = t => { $('acMsg').textContent = t || ''; };
function cloudInit() {
  if (CLOUD.ready) return CLOUD.ready; const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  CLOUD.ready = loadJs(base + 'firebase-app-compat.js').then(() => Promise.all([loadJs(base + 'firebase-auth-compat.js'), loadJs(base + 'firebase-firestore-compat.js')])).then(() => {
    if (!(firebase.apps && firebase.apps.length)) firebase.initializeApp(FB_CFG); CLOUD.auth = firebase.auth(); CLOUD.db = firebase.firestore();
    CLOUD.auth.onAuthStateChanged(u => { CLOUD.user = u || null; acUI(); if (u) cloudSync(true); try { frOnAuth(); } catch (e) {} }); return true;
  }).catch(e => { CLOUD.ready = null; acMsg('Could not reach the account server. Check your internet and try again.'); throw e; });
  return CLOUD.ready;
}
function acUI() { const u = CLOUD.user; $('acPillTxt').textContent = u ? u.email + ' · saved' : 'Sign in to save your progress'; $('acPill').classList.toggle('on', !!u); $('acOut').classList.toggle('hide', !!u); $('acInBox').classList.toggle('hide', !u); if (u) $('acWho').textContent = 'Signed in as ' + u.email + '. Your progress saves automatically.'; }
const PROG = ['coins', 'skis', 'helms', 'best', 'wins', 'runs', 'big', 'bigName', 'ach', 'stats', 'playT'];
function mergeSave(a, b) { const big = (+a.big || 0) >= (+b.big || 0) ? a : b; return { playT: Math.max(+a.playT || 0, +b.playT || 0), coins: Math.max(+a.coins || 0, +b.coins || 0), best: Math.max(+a.best || 0, +b.best || 0), wins: Math.max(+a.wins || 0, +b.wins || 0), runs: Math.max(+a.runs || 0, +b.runs || 0),
  big: +big.big || 0, bigName: big.bigName || '', skis: [...new Set(['stock', ...(a.skis || []), ...(b.skis || [])])].filter(k => SKIS[k]), helms: [...new Set(['basic', ...(a.helms || []), ...(b.helms || [])])].filter(k => HELMS[k]),
  ach: Object.assign({}, b.ach || {}, a.ach || {}), stats: (() => { const o = Object.assign({}, b.stats || {}); for (const [k, v] of Object.entries(a.stats || {})) o[k] = Math.max(+v || 0, +o[k] || 0); return o; })() }; }
const progKey = o => JSON.stringify(PROG.map(k => o[k]));
async function cloudSync(startup) {
  if (!CLOUD.user || CLOUD.busy) return; CLOUD.busy = true;
  try { const ref = CLOUD.db.collection('saves').doc(CLOUD.user.uid), local = {}; for (const k of PROG) local[k] = SAVE[k];
    let cloud = null; if (startup || !CLOUD.seen) { const snap = await ref.get(); cloud = snap.exists && snap.data().si ? snap.data().si : null; CLOUD.seen = true; }
    const merged = cloud ? mergeSave(local, cloud) : mergeSave(local, local), before = progKey(local); Object.assign(SAVE, merged); if (!SAVE.skis.includes(SAVE.ski)) SAVE.ski = 'stock'; if (!SAVE.helms.includes(SAVE.helm)) SAVE.helm = 'basic';
    const key = progKey(merged); if (cloud ? progKey(cloud) !== key : key !== CLOUD.last) { await ref.set({ si: merged, siAt: Date.now() }, { merge: true }); CLOUD.last = key; }
    CLOUD.db.collection('lb_si').doc(CLOUD.user.uid).set({ name: String(SAVE.name || 'Rider').slice(0, 14), best: Math.round(+SAVE.best || 0), wins: +SAVE.wins || 0, big: Math.round(+SAVE.big || 0), bigName: String(SAVE.bigName || '').slice(0, 40), at: Date.now() }).catch(() => {});
    SAVE.cloudAt = Date.now(); try { localStorage.setItem('sendit', JSON.stringify(SAVE)); } catch (e) {}
    if (startup) acMsg(cloud ? (before !== key ? 'Loaded your account progress ✓' : 'Your progress matches your account ✓') : 'Progress on this device is now saved to your account ✓');
    if (before !== key && state === 'menu') renderMenu(); acUI();
  } catch (e) { acMsg(errText(e)); } finally { CLOUD.busy = false; }
}
function cloudSoon() { if (!CLOUD.user) return; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(() => cloudSync(false), 3000); }
const ERRS = { 'auth/invalid-email': 'That email does not look right.', 'auth/missing-password': 'Type a password.', 'auth/weak-password': 'Password needs at least 6 characters.', 'auth/email-already-in-use': 'There is already an account with that email. Tap Sign in.', 'auth/invalid-credential': 'Email or password is wrong.', 'auth/wrong-password': 'Email or password is wrong.', 'auth/user-not-found': 'No account with that email. Tap Create account.', 'auth/too-many-requests': 'Too many tries. Wait a minute and try again.', 'auth/network-request-failed': 'No internet connection.' };
const errText = e => ERRS[e && e.code] || ('Something went wrong' + (e && e.code ? ' (' + e.code + ')' : '') + '. Try again.');
{ const creds = () => [($('acEmail').value || '').trim(), $('acPass').value || ''];
  const go = async (fn, m) => { acMsg(m); try { await cloudInit(); const [e, p] = creds(); await fn(e, p); $('acPass').value = ''; acMsg('Signed in ✓ Checking your progress…'); } catch (e) { if (e && e.message !== 'load') acMsg(errText(e)); } };
  $('acIn').onclick = () => go((e, p) => CLOUD.auth.signInWithEmailAndPassword(e, p), 'Signing in…');
  $('acUp').onclick = () => go((e, p) => CLOUD.auth.createUserWithEmailAndPassword(e, p), 'Creating your account…');
  $('acForgot').onclick = async () => { const e = creds()[0]; if (!e) { acMsg('Type your email first, then tap Forgot password.'); return; } try { await cloudInit(); await CLOUD.auth.sendPasswordResetEmail(e); acMsg('Reset email sent. Check your inbox.'); } catch (x) { acMsg(errText(x)); } };
  $('acSync').onclick = async () => { acMsg('Syncing…'); await cloudSync(true); };
  $('acOutBtn').onclick = async () => { try { await cloudSync(false); } catch (e) {} try { await CLOUD.auth.signOut(); } catch (e) {} CLOUD.seen = false; CLOUD.last = ''; acMsg('Signed out. Your progress stays on this device too.'); };
  $('acPass').addEventListener('keydown', e => { if (e.key === 'Enter') $('acIn').click(); });
  setTimeout(() => cloudInit().catch(() => {}), 1500);
  document.addEventListener('visibilitychange', () => { if (document.hidden && CLOUD.user) cloudSync(false); }); }

/* ---------- installable app ---------- */
{ const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone, iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEv = null; if (!standalone && iOS) $('appBtn').classList.remove('hide');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (!standalone) $('appBtn').classList.remove('hide'); });
  $('appBtn').onclick = () => { if (installEv) { installEv.prompt(); installEv = null; $('appBtn').classList.add('hide'); } else location.href = 'SendIt.mobileconfig'; }; }

/* ---------- achievements ---------- */
const STAT_DEFAULTS = { runs: 0, jamWins: 0, sendWins: 0, online: 0, dailies: 0, railT: 0, t360: 0, back: 0, cork7: 0, dc10: 0, t1080: 0, line4: 0, run50k: 0, perfect: 0 };
const ACH = [
  { id: 'run1', ico: '⛷️', n: 'Drop in', d: 'Finish your first run', r: 50, goal: 1, val: () => SAVE.stats.runs },
  { id: 't360', ico: '🔄', n: 'Full rotation', d: 'Land a 360', r: 75, goal: 1, val: () => SAVE.stats.t360 },
  { id: 'back', ico: '🤸', n: 'Head over heels', d: 'Land a backflip', r: 100, goal: 1, val: () => SAVE.stats.back },
  { id: 'cork7', ico: '🌀', n: 'Cork 7!', d: 'Land a Cork 7 (any direction)', r: 200, goal: 1, val: () => SAVE.stats.cork7 },
  { id: 'dc10', ico: '🌪️', n: 'Double trouble', d: 'Land a Double Cork 10', r: 400, goal: 1, val: () => SAVE.stats.dc10 },
  { id: 't1080', ico: '🔥', n: '1080 club', d: 'Land 1080° of spin or more', r: 300, goal: 1, val: () => SAVE.stats.t1080 },
  { id: 'perfect', ico: '💯', n: 'Stomped', d: 'Land 25 perfect landings', r: 250, goal: 25, val: () => SAVE.stats.perfect },
  { id: 'rails', ico: '🛤️', n: 'Rail rat', d: 'Slide rails for 30 seconds in total', r: 200, goal: 30, val: () => SAVE.stats.railT },
  { id: 'line4', ico: '🔗', n: 'Line it up', d: 'Get a line multiplier of ×1.6', r: 150, goal: 1, val: () => SAVE.stats.line4 },
  { id: 'run50k', ico: '🚀', n: 'Huge run', d: 'Score 50,000 in one run', r: 300, goal: 1, val: () => SAVE.stats.run50k },
  { id: 'jam', ico: '🏆', n: 'Jam champ', d: 'Win a slopestyle jam or Big Air', r: 200, goal: 1, val: () => SAVE.stats.jamWins },
  { id: 'send', ico: '✋', n: 'SEND it', d: 'Win a Game of SEND', r: 250, goal: 1, val: () => SAVE.stats.sendWins },
  { id: 'online', ico: '🌐', n: 'Crew session', d: 'Ride an online jam', r: 100, goal: 1, val: () => SAVE.stats.online },
  { id: 'daily7', ico: '📅', n: 'Season pass holder', d: 'Claim 7 daily rewards', r: 200, goal: 7, val: () => SAVE.stats.dailies },
];
function onMyTrickStats(t) { const S = SAVE.stats; if (t.rail) return; const d = t.d; if (!d) return; if (d.D >= 360) S.t360++; if (d.flips > 0 || (d.offs > 0 && d.D < 360)) S.back++; if (Math.abs(d.offs) === 1 && d.D === 720 && d.offs > 0) S.cork7++; if (d.offs === 2 && d.D === 1080) S.dc10++; if (d.D >= 1080) S.t1080++;
  if (t.grade === 3) S.perfect++; if (t.lm >= 1.6) S.line4 = 1; META.check(); }

/* ---------- daily rewards + achievements (shared Ninebolt design) ---------- */
const META = (() => {
  const DAILY = [50, 75, 100, 150, 200, 250, 400];
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  SAVE.daily = Object.assign({ last: '', streak: 0 }, SAVE.daily || {}); SAVE.ach = SAVE.ach || {}; SAVE.stats = Object.assign({}, STAT_DEFAULTS, SAVE.stats || {});
  const pop = document.createElement('div'); pop.className = 'achpop'; pop.innerHTML = '<i></i><div><b>ACHIEVEMENT UNLOCKED</b><span></span><small></small></div>'; document.body.appendChild(pop);
  const queue = []; let busy = false;
  function showNext() { if (busy || !queue.length) return; busy = true; const a = queue.shift(); pop.children[0].textContent = a.ico; pop.querySelector('span').textContent = a.n; pop.querySelector('small').textContent = a.d + ' · +◎ ' + a.r;
    requestAnimationFrame(() => pop.classList.add('show')); try { tone(784, 0.12, 'triangle', 0.12); setTimeout(() => tone(1175, 0.2, 'triangle', 0.12), 110); } catch (e) {}
    setTimeout(() => { pop.classList.remove('show'); setTimeout(() => { busy = false; showNext(); }, 500); }, 3000); }
  function unlock(id) { const a = ACH.find(x => x.id === id); if (!a || SAVE.ach[id]) return; SAVE.ach[id] = Date.now(); SAVE.coins += a.r; save(); queue.push(a); showNext(); try { if (state === 'menu') renderMenu(); } catch (e) {} }
  function check() { for (const a of ACH) if (!SAVE.ach[a.id] && a.goal && a.val() >= a.goal) unlock(a.id); }
  function bump(stat, n = 1) { SAVE.stats[stat] = (SAVE.stats[stat] || 0) + n; check(); }
  const ov = document.createElement('div'); ov.className = 'ov hide'; ov.id = 'achOv'; ov.style.zIndex = 45;
  ov.innerHTML = '<div class="card"><h3>🏆 Achievements</h3><div class="best" id="achSum"></div><div class="achlist" id="achList"></div><button class="go" type="button" id="achClose">Done</button></div>';
  document.body.appendChild(ov); ov.querySelector('#achClose').onclick = () => ov.classList.add('hide'); ov.addEventListener('click', e => { if (e.target === ov) ov.classList.add('hide'); });
  function openList() {
    const list = ov.querySelector('#achList'); list.textContent = ''; let done = 0;
    for (const a of ACH) { const got = !!SAVE.ach[a.id]; if (got) done++; const row = document.createElement('div'); row.className = 'achrow' + (got ? ' done' : '');
      const prog = !got && a.goal > 1 ? Math.min(1, a.val() / a.goal) : 0;
      row.innerHTML = '<i></i><div><b></b><small></small>' + (prog ? '<div class="achbar"><u></u></div>' : '') + '</div><em></em>';
      row.children[0].textContent = a.ico; row.querySelector('b').textContent = a.n; row.querySelector('small').textContent = a.d + (prog ? ' (' + Math.floor(a.val()) + ' / ' + a.goal + ')' : ''); if (prog) row.querySelector('u').style.width = (prog * 100) + '%';
      row.querySelector('em').textContent = got ? '✓ Done' : '◎ ' + a.r; list.appendChild(row); }
    ov.querySelector('#achSum').textContent = done + ' of ' + ACH.length + ' unlocked · rewards add straight to your coins';
    ov.classList.remove('hide');
  }
  const card = document.createElement('div'); card.className = 'card hide'; card.id = 'dailyCard';
  card.innerHTML = '<h3>🎁 Daily reward</h3><div class="best" id="dailyTxt"></div><div class="dailyrow" id="dailyRow"></div><button class="go" type="button" id="dailyGo">Claim</button>';
  function dailyState() { const today = dayKey(), y = new Date(); y.setDate(y.getDate() - 1); const cont = SAVE.daily.last === dayKey(y);
    return { claimed: SAVE.daily.last === today, day: SAVE.daily.last === today ? SAVE.daily.streak : (cont ? SAVE.daily.streak % 7 + 1 : 1) }; }
  function renderDaily() {
    const st = dailyState(); card.classList.toggle('hide', st.claimed); if (st.claimed) return; const amt = DAILY[st.day - 1];
    card.querySelector('#dailyTxt').textContent = 'Day ' + st.day + ' of 7 · come back every day for bigger rewards' + (st.day === 1 && SAVE.daily.streak > 1 ? ' (streak restarted)' : '');
    card.querySelector('#dailyRow').innerHTML = DAILY.map((c, i) => '<div class="' + (i + 1 < st.day ? 'got' : i + 1 === st.day ? 'now' : '') + '">D' + (i + 1) + '<br>' + c + '</div>').join('');
    card.querySelector('#dailyGo').textContent = 'Claim ◎ ' + amt;
  }
  card.querySelector('#dailyGo').onclick = () => { const st = dailyState(); if (st.claimed) return; SAVE.daily = { last: dayKey(), streak: st.day }; SAVE.coins += DAILY[st.day - 1];
    bump('dailies'); save(); try { tone(660, 0.1, 'triangle', 0.12); setTimeout(() => tone(990, 0.18, 'triangle', 0.12), 90); } catch (e) {} renderDaily(); try { renderMenu(); } catch (e) {} };
  return { unlock, bump, check, openList, card, renderDaily, dayKey };
})();
window.__META = META;
$('howCard').after(META.card);
{ const ab = document.createElement('button'); ab.type = 'button'; ab.className = 'go alt'; ab.style.width = 'auto'; ab.textContent = '🏆 Achievements'; ab.onclick = () => META.openList(); $('setBtn').after(ab); }
setInterval(() => { if (state === 'play' && GM) { const me = GM.riders[GM.me]; if (me && me.rail) SAVE.stats.railT += 0.25; if (me && me.score >= 50000 && !SAVE.stats.run50k) { SAVE.stats.run50k = 1; } META.check(); } }, 250);
META.check();

/* ---------- boot ---------- */
window.__nbBusy = () => state === 'play' || state === 'paused' || NET.role !== 'off';
try { if (sessionStorage.getItem('si-upd')) { sessionStorage.removeItem('si-upd'); setTimeout(() => { try { netMsg('✨ Updated to the newest version!'); } catch (e) {} }, 2600); } } catch (e) {}
if (isTouch) $('howCtl').textContent = 'Joystick: steer + spin (up = tuck / frontflip, down = brake / backflip, diagonal down = CORK) · Hold JUMP then let go to pop · MUTE / JAPAN to grab · Trick assist finishes your spins (Settings)';
renderMenu(); fitTouch();
setTimeout(() => { if (NY) FW.init(scene, { r: 95, h: 55, size: 2.8, s: 1.4 }); try { checkPlaytime(); } catch (e) {} menuScene(); loop(); requestAnimationFrame(() => requestAnimationFrame(() => { try { window.__splashReady && window.__splashReady(); } catch (e) {} })); }, 80);
window.__si = { scene, renderer, G, ff(sec) { for (let i = 0; i < sec * 120 && GM && state === 'play'; i++) stepGame(1 / 120); }, botThink, get GM() { return GM; }, get C() { return C; }, get state() { return state; }, SAVE, startRun, rosterOffline, stepRider, describe, makeCourse, Hs, NET, hostRoom, joinRoom, T, K, botPlan, get DEMO() { return DEMO; } };
})();
