/* The scroll story: 48 people are the guests, the one in red is you.
   A page lists its scenes in <div class="story" data-scenes="...">, one per [data-scene] section, and scroll moves between them.
   Home: strangers trip table stage. The detail pages build their event step by step: call, plan, set-up, the night. */
(() => {
const cv = document.getElementById('c'), g = cv.getContext('2d'), N = 48, TAU = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
const CH = [230, 210, 180], RED = [255, 34, 40], BLUE = [160, 184, 214], ROSE = [232, 150, 140], WARM = [255, 190, 110];

/* ---- who is where: p(x, z, facing point, legs, arms, extra) ---- */
const at = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const p = (x, z, th, leg = 'stand', act = 'idle', o = {}) => ({ x, z, th, leg, act, y: 0, v: 1, ...o });
const hide = () => p((rnd() - .5) * 16, 7 + rnd() * 6, Math.PI, 'stand', 'idle', { v: 0 });
const road = t => [-6.5 + 13 * t + Math.sin(t * 7) * 1.5, -4.5 + 13 * t];
const tables = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) tables.push([(c - 1.5) * 3.3 + (r ? .6 : -.6), r * 3.3 - 1.2]);
const each = f => Array.from({ length: N }, (_, i) => f(i) || hide());
const pair = (x, z, a, k, acts) => { const d = k ? 1 : -1, X = x + Math.cos(a) * .42 * d, Z = z + Math.sin(a) * .42 * d; return p(X, Z, at(X, Z, x, z), 'stand', acts[k]); };
const WHO = {
  strangers: () => each(() => 0), // strangers: placed around the headline in placeHero()
  trip: () => each(i => { // the trip: round the fire, two more arriving on the road
    if (i < 12) { const a = i / 12 * TAU - 1.9, r = i === 5 || i === 9 ? 2.35 : 2, x = 1 + Math.cos(a) * r, z = Math.sin(a) * r;
      return p(x, z, at(x, z, 1, 0), i === 5 || i === 9 ? 'dance' : 'floor', ['warm', 'talk', 'clap', 'drink', 'guitar', 'raise', 'clap', 'warm', 'talk', 'clap', 'drink', 'clap'][i]); }
    if (i < 15) return p(0, 0, 0, 'walk', 'swing', { road: (i - 12) * .036, pack: 1 }); }),
  table: () => each(i => { // the business table: you are being introduced in front of it
    if (i === 0) return p(.1, -3.5, 1.15, 'stand', 'shake');
    if (i === 1) return p(.76, -3.2, 1.15 - Math.PI, 'stand', 'shake');
    if (i === 2) return p(.12, -2.6, 2.7, 'stand', 'present');
    if (i < 17) { const k = i - 3, z = k < 7 ? 1.12 : -1.12; return p((k % 7 - 3) * 1.12, z, k < 7 ? Math.PI : 0, 'sit', ['talk', 'table', 'drink', 'table', 'talk', 'clap', 'table'][(k * 3) % 7], { chair: 1 }); }
    if (i < 19) { const x = i === 17 ? -4.5 : 4.5; return p(x, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 'sit', i === 17 ? 'talk' : 'drink', { chair: 1 }); } }),
  stage: () => each(i => { // the company night: you are on stage with the award
    if (!i) return p(.35, 5.9, Math.PI, 'stand', 'trophy', { y: .4 });
    if (i === 8) return p(-.55, 6, 2.5, 'stand', 'clap', { y: .4 });
    const T = tables[i % 8], k = (i / 8) | 0, a = k / 6 * TAU + .3, x = T[0] + Math.cos(a) * 1.1, z = T[1] + Math.sin(a) * 1.1;
    return p(x, z, at(x, z, T[0], T[1]), 'sit', ['clap', 'talk', 'clap', 'raise', 'clap', 'drink'][(k + i) % 6], { chair: 1 }); }),
  call: () => each(i => i < 2 && p(i ? 1.75 : -1.75, 0, i ? 3.7 : 2.6, 'stand', 'phone')), // you and us, far apart, on the phone
  send: () => each(i => i < 2 && p(i ? 1.75 : -1.75, 0, i ? 3.7 : 2.6, 'stand', 'text')), // your application travels to us
  join: () => each(i => { // the community: you in the middle, everyone reading the same news
    if (!i) return p(0, -.9, 2.9, 'stand', 'text');
    if (i < 15) { const a = i * 2.4, r = 1.35 + (i % 5) * .5, x = Math.cos(a) * r * 1.15, z = .6 + Math.sin(a) * r; return p(x, z, Math.PI + Math.sin(i * 3) * .9, 'stand', i % 4 ? 'text' : 'wave'); } }),
  pick: () => each(i => { // many applied, twelve are chosen
    if (i < 35) { const c = i % 7, r = (i / 7) | 0, on = !i || picked(i), k = i ? i : 17, C = i === 17 ? 0 : k % 7, R = i === 17 ? 0 : (k / 7) | 0; return p((C - 3) * 1.25, (R - 2) * 1.25, Math.PI + .2, 'stand', on ? (i % 3 ? 'idle' : 'wave') : 'idle', { v: on ? 1 : .22, on }); } }),
  march: () => each(i => i < 9 && p(0, 0, 0, 'walk', 'swing', { road: ((i + 4) % 9) * .075, loop: .675, pack: 1 })), // the group on the road
  tablePlan: () => each(i => i < 3 && p([-1.2, -.35, 3.6][i], [-3.3, -3.1, -2.9][i], [.5, .1, -.7][i], 'stand', ['idle', 'present', 'text'][i])),
  stagePlan: () => each(i => i < 3 && p([-1.2, -.3, 4.4][i], [-4.1, -3.9, -3.4][i], [.5, .1, -.7][i], 'stand', ['idle', 'present', 'text'][i])),
  tableSet: () => each(i => crew(i, [[-1.1, -3.6], [-.35, -3.3]], [[1.9, -2.3], [-3.3, -2.2], [2.6, 2.5], [-2, 2.7]], [[4.9, 1.5], [-4.9, 1.6]])),
  stageSet: () => each(i => crew(i, [[-1.4, -4.2], [-.6, -3.9]], [[2.8, -3.2], [-4.4, -3], [4.6, .5], [-2.2, .6], [1.6, 4.3]], [[-1.9, 5.9], [.2, 6], [2.2, 5.9]], .4))
};
const picked = i => [2, 5, 8, 12, 15, 19, 22, 25, 27, 30, 33].includes(i);
const crew = (i, us, carry, lift, y = 0) => { if (i < 2) return p(...us[i], i ? .2 : .6, 'stand', i ? 'present' : 'idle'); i -= 2; if (i < carry.length) return p(...carry[i], 0, 'walk', 'carry', { inplace: 3 }); i -= carry.length; if (i < lift.length) return p(...lift[i], Math.PI, 'stand', 'raise', { y }); };
const BIG = { strangers: 1.3, trip: 1.25, table: 1.28, stage: 1.2, call: 1.5, send: 1.5, join: 1.3, pick: 1.2, march: 1.25, tablePlan: 1.3, stagePlan: 1.35, tableSet: 1.28, stageSet: 1.25 };
/* camera: yaw, pitch, distance, look-at x, height */
const CAM = { strangers: [-.12, .34, 13, 0, .6], trip: [.16, .2, 12, .7, 1.5], table: [-.42, .46, 14.6, .3, .2], stage: [.24, .54, 18.6, .2, .4], call: [-.1, .2, 8.6, 0, 1.15], send: [-.1, .2, 8.6, 0, 1.15], join: [.14, .5, 11.4, 0, .5], pick: [-.3, .62, 14.6, 0, .2], march: [-.3, .3, 12.5, -.2, 1.3],
  tablePlan: [-.3, .82, 17.2, .1, -.2], stagePlan: [.2, .86, 21.5, .1, .3], tableSet: [-.34, .56, 15, .2, .1], stageSet: [.2, .6, 19, .2, .4] };
const SKIN = ['#d19a72', '#b57d57', '#e3b38c', '#96623f'], HAIR = ['#3b211d', '#2c1816', '#4b2c20'];
const TOP = ['#ead9bb', '#c76a78', '#8ea3c6', '#d8a35c', '#f3eee6', '#a34a5e', '#7fa79a', '#d9b7a8'], LEG = ['#8c7a68', '#6d5a63', '#5f6e8a', '#93566a', '#7d6d60'];
const P = Array.from({ length: N }, (_, i) => ({ d: rnd() * .32, ph: rnd() * TAU, dr: rnd() * TAU, a: 0, c: CH, skin: SKIN[(i * 7 + (i >> 3)) % 4], hair: HAIR[i % 3], style: i ? [0, 1, 0, 2, 3][(i * 3 + (i >> 3)) % 5] : 1, top: i ? TOP[(i * 5 + (i >> 3) * 3) % 8] : '#f0121f', leg: i ? LEG[i * 3 % 5] : '#a30b17', tall: .94 + rnd() * .12 }));

/* ---- a body: 11 joints in units of the person's height, [forward, up, side] ----
   0 hip 1 neck 2 head | 3 elbow 4 hand 5 elbow 6 hand | 7 knee 8 foot 9 knee 10 foot */
const body = (leg, act, t, ph) => {
  let hip = [0, .5, 0], lean = .015, K, Ft; const b = t * 1.3 + ph;
  if (leg === 'walk') { const a = Math.sin(ph), c = Math.cos(ph); hip = [0, .5 + Math.abs(a) * -.02, 0]; lean = .035; Ft = [-1, 1].map(q => [.2 * a * q, Math.max(0, c * q) * .08, .045 * q]); K = [-1, 1].map(q => [.1 * a * q + .035 + Math.max(0, c * q) * .06, .265 + Math.max(0, c * q) * .02, .05 * q]); }
  else if (leg === 'sit') { hip = [-.03, .28, 0]; K = [-1, 1].map(q => [.2, .3, .07 * q]); Ft = [-1, 1].map(q => [.2 + .03 * q, .015, .065 * q]); lean = .03 + Math.sin(b) * .012; }
  else if (leg === 'floor') { hip = [-.06, .07, 0]; K = [-1, 1].map(q => [.13, .21, .13 * q]); Ft = [-1, 1].map(q => [.27, .02, .05 * q]); lean = .04 + Math.sin(b) * .015; }
  else if (leg === 'dance') { const a = Math.sin(t * 5 + ph), j = Math.abs(Math.sin(t * 5 + ph)) * .05; hip = [0, .47 + j, a * .045]; K = [-1, 1].map(q => [.06, .25 + j * .6, .1 * q + a * .03]); Ft = [-1, 1].map(q => [0, Math.max(0, a * q) * .06, .1 * q]); }
  else { hip = [0, .5, Math.sin(b * .6) * .012]; K = [-1, 1].map(q => [.015, .26, .06 * q]); Ft = [-1, 1].map(q => [.01, .01, .075 * q]); }
  const n = [hip[0] + lean, hip[1] + .33, hip[2] * .4], hd = [n[0] + .015 + (act === 'talk' ? Math.sin(t * 3 + ph) * .008 : 0), n[1] + .115, n[2] + Math.sin(b * .8) * .012];
  const w = Math.sin(t * 6 + ph), slow = Math.sin(t * 2.2 + ph), rest = q => [[-.01, -.17, .13 * q], [.045, -.32, .125 * q]];
  let L = rest(-1), R = rest(1);
  if (act === 'swing') { const a = Math.sin(ph); [L, R] = [-1, 1].map(q => [[-.09 * a * q - .01, -.17, .13 * q], [-.15 * a * q + .05, -.3, .12 * q]]); }
  if (act === 'talk') R = [[.05, -.17, .15], [.19 + slow * .03, -.13 + slow * .06, .15 + w * .015]];
  if (act === 'present') { R = [[.05, -.13, .18], [.13, -.1 + slow * .02, .32]]; L = [[.05, -.13, -.18], [.13, -.1 - slow * .02, -.32]]; }
  if (act === 'clap') { const o = .018 + Math.abs(Math.sin(t * 6.5 + ph)) * .075; [L, R] = [-1, 1].map(q => [[.08, -.17, .14 * q], [.21, -.09, o * q]]); }
  if (act === 'raise') [L, R] = [-1, 1].map(q => [[.02, .04, .18 * q], [.03, .2 + w * .025 * q, (.17 + w * .03) * q]]);
  if (act === 'trophy') { R = [[.05, .05, .14], [.07, .21 + slow * .015, .07]]; L = [[.05, .05, -.12], [.07, .21 + slow * .015, .0]]; }
  if (act === 'shake') R = [[.11, -.17, .1], [.27, -.17 + Math.sin(t * 5) * .018, .03]];
  if (act === 'wave') R = [[.03, .0, .19], [.05, .16, .21 + w * .06]];
  if (act === 'drink') { const u = Math.max(0, Math.sin(t * .8 + ph) - .55) * 2.1; R = [[.09, -.16 + u * .06, .14], [mix(.2, .13, u), mix(-.13, .06, u), mix(.12, .03, u)]]; }
  if (act === 'table') [L, R] = [-1, 1].map(q => [[.09, -.17, .14 * q], [.22, -.16 + (q > 0 ? Math.max(0, slow) * .05 : 0), .08 * q]]);
  if (act === 'warm') [L, R] = [-1, 1].map(q => [[.1, -.15, .13 * q], [.25, -.09 + slow * .01, .07 * q]]);
  if (act === 'guitar') { L = [[.07, -.13, -.18], [.15, -.08, -.28]]; R = [[.03, -.17, .17], [.15, -.19 + w * .025, .03]]; }
  if (act === 'phone') R = [[.03, -.15, .17], [.075, .06 + slow * .006, .085]];
  if (act === 'text') [L, R] = [-1, 1].map(q => [[.07, -.17, .13 * q], [.19, -.1 + slow * .004, .025 * q]]);
  if (act === 'carry') [L, R] = [-1, 1].map(q => [[.08, -.18, .13 * q], [.24, -.15, .07 * q]]);
  const j = v => [n[0] + v[0], n[1] + v[1], n[2] + v[2]];
  return [hip, n, hd, j(L[0]), j(L[1]), j(R[0]), j(R[1]), K[0], Ft[0], K[1], Ft[1]];
};
const blend = (A, B, t) => t <= 0 ? A : t >= 1 ? B : A.map((v, i) => [mix(v[0], B[i][0], t), mix(v[1], B[i][1], t), mix(v[2], B[i][2], t)]);
const turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
/* a place in one scene right now: position, facing and pose */
const live = (q, m) => { let { x, z, th } = q, ph = m.ph;
  if (q.stroll) { const r = q.stroll, w = time * .5 / r * q.dir + m.dr; x += Math.cos(w) * r; z += Math.sin(w) * r; th = Math.atan2(-Math.sin(w) * q.dir, Math.cos(w) * q.dir); ph = time * 3.6 + m.ph; }
  if (q.road !== undefined) { const n = q.loop || .15, c = (time * .008 + (q.loop ? q.road : 0)) % n, u = q.loop ? .12 + c : .1 + c + q.road; q.v = sm(c * 40) * sm((n - c) * 40); const a = road(u), b = road(u + .01); x = a[0]; z = a[1]; th = at(x, z, b[0], b[1]); ph = time * 4 + m.ph; }
  if (q.inplace) { const w = time * .5 + m.dr; x -= Math.sin(w) * .3 * q.inplace; ph = time * 3.4 + m.ph; th = 1.6 * Math.max(-1, Math.min(1, -Math.cos(w) * 5)); }
  return { x, z, th, y: q.y, j: body(q.leg, q.act, time, ph) }; };

/* ---- glow sprites ---- */
const sprite = c => { const s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64), k = o => `rgba(${c[0]},${c[1]},${c[2]},${o})`;
  r.addColorStop(0, k(.95)); r.addColorStop(.14, k(.55)); r.addColorStop(.4, k(.14)); r.addColorStop(1, k(0)); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return s; };
const SP = new Map([CH, RED, BLUE, ROSE, WARM].map(c => [c, sprite(c)]));

/* ---- camera and drawing helpers ---- */
let W, H, F, cx, cy, sy, cyw, sp, cp, D, TX, TY, time = 0;
const pr = (x, y, z) => { x -= TX; y -= TY; const X = x * cyw - z * sy, Z0 = x * sy + z * cyw, Y = y * cp + Z0 * sp, Z = Math.max(.4, Z0 * cp - y * sp + D); return [cx + F * X / Z, cy - F * Y / Z, F / Z]; };
const poly = (pts, fill, line, w = 1.5, close = true) => { g.beginPath(); pts.forEach((p, i) => { const q = pr(p[0], p[1], p[2]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
const glow = (c, x, y, z, r, o) => { const q = pr(x, y, z), s = r * q[2]; g.globalAlpha *= o; g.drawImage(SP.get(c), q[0] - s, q[1] - s, 2 * s, 2 * s); g.globalAlpha /= o; };
const pool = (c, x, z, r, o) => { const q = pr(x, 0, z), s = r * q[2]; const A = g.globalAlpha; g.globalAlpha = A * o; g.drawImage(SP.get(c), q[0] - s, q[1] - s * (.25 + sp * .8), 2 * s, 2 * s * (.25 + sp * .8)); g.globalAlpha = A; };
const LINE = 'rgba(230,210,180,.5)', DIM = 'rgba(230,210,180,.22)';
const box = (x, z, w, d, h, top = '#4d1423', side = '#260a11', line = LINE) => { const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2;
  const f = [[[b, e], [a, e]], [[a, e], [a, c]], [[b, c], [b, e]], [[a, c], [b, c]]];
  f.forEach(([p, q]) => poly([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], side)); poly([[a, h, c], [b, h, c], [b, h, e], [a, h, e]], top, line); };
const ringP = (x, z, r, h, n = 36) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, h, z + Math.sin(i / n * TAU) * r]);
const disc = (x, z, r, h) => { poly(ringP(x, z, r, 0), '#1c070c'); for (let k = 1; k < 5; k++) poly(ringP(x, z, r, h * k / 5), '#260a11'); poly(ringP(x, z, r, h), '#4d1423', LINE); };
const candle = (x, y, z) => { glow(WARM, x, y + .12, z, .42 + Math.sin(time * 7 + x * 9) * .03, .9); };
const hills = [9, 13, 18].map((z, k) => Array.from({ length: 34 }, (_, i) => [(i - 16.5) * 1.9, Math.max(.1, (1.1 + k * 1.15) * (1 + .75 * Math.sin(i * .83 + k * 2.1) + .5 * Math.sin(i * 1.9 + k))), z]));

/* ---- the scenery of each scene, drawn behind the guests ---- */
const land = () => { // hills and the road
    [2, 1, 0].forEach(k => { const h = hills[k]; poly([...h, [h[33][0], 0, h[33][2]], [h[0][0], 0, h[0][2]]], ['#2b0b13', '#380e19', '#471321'][k]); poly(h, 0, ['rgba(230,210,180,.5)', DIM, 'rgba(230,210,180,.14)'][k], 1.5, false); });
    const L = [], R = [], M = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = road(t), b = road(t + .01), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), w = .42; L.push([a[0] - dz / l * w, 0, a[1] + dx / l * w]); R.push([a[0] + dz / l * w, 0, a[1] - dx / l * w]); M.push([a[0], 0, a[1]]); }
    poly([...L, ...R.reverse()], '#1a070b'); poly(L, 0, DIM, 1.5, false); poly(R, 0, DIM, 1.5, false);
    for (let i = 0; i < 43; i += 2) poly([M[i], M[i + 1]], 0, 'rgba(230,210,180,.65)', 2, false);
};
const stageBox = () => box(0, 6.1, 7.2, 1.7, .4, '#5c1525', '#a60019');
const sheet = (w, z0, z1) => { poly([[-w, 0, z0], [w, 0, z0], [w, 0, z1], [-w, 0, z1]], 'rgba(60,16,27,.55)', LINE); for (let x = -w + 1; x < w; x++) poly([[x, 0, z0], [x, 0, z1]], 0, 'rgba(230,210,180,.07)', 1, false); for (let z = z0 + 1; z < z1; z++) poly([[-w, 0, z], [w, 0, z]], 0, 'rgba(230,210,180,.07)', 1, false); };
const seat = (x, z, c) => poly(ringP(x, z, .19, 0, 14), c);
const INK = 'rgba(241,226,200,.9)', DEPT = ['#d8a35c', '#8ea3c6', '#7fa79a', '#c76a78'];
const arc = (a, b, h, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(a[0], b[0], t), a[1] + Math.sin(t * Math.PI) * h, mix(a[2], b[2], t)]; });
const SET = {
  trip: () => { // car, tents, fire
    const car = (still ? .55 : time * .045 % 1), q = road(car); if (car > .03) { const n = road(car + .012); box(q[0], q[1], .5, .5, .34, '#a60019', '#5a000f'); glow(WARM, n[0], .22, n[1], .7, .9); }
    [[-1.7, 2.3], [3.9, 2.2], [4.9, .3]].forEach(([x, z]) => { poly([[x - .8, 0, z], [x + .8, 0, z], [x, 1.25, z]], '#6a1828', LINE); poly([[x - .16, 0, z - .01], [x + .22, 0, z - .01], [x, .85, z - .01]], '#ffbf72'); pool(WARM, x, z - .5, 1.3, .3); });
    pool(WARM, 1, 0, 4.4, .6); },
  table: () => { pool(WARM, 0, 0, 7, .42); pool(WARM, .5, -3.4, 2.6, .34); }, // the table itself is in ITEMS
  stage: () => { // light beams
    pool(WARM, 0, 6, 2.6, .5);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.7, s = Math.sin(time * .6 + i * 1.3) * 1.4, a = pr(x, 4.6, 6.6), b = pr(x + s - .75, .4, 6), c = pr(x + s + .75, .4, 6), G = g.createLinearGradient(a[0], a[1], b[0], b[1]); G.addColorStop(0, 'rgba(255,214,160,.55)'); G.addColorStop(1, 'rgba(255,90,70,.04)'); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.fillStyle = G; g.fill(); glow(WARM, x, 4.6, 6.6, .5, .9); }
    tables.forEach(([x, z]) => pool(WARM, x, z, 2.1, .34)); },
  call: () => { pool(RED, -1.75, 0, 2.2, .5); pool(WARM, 1.75, 0, 2.2, .5); // the line between two phones
    const A = arc([-1.45, 1.45, 0], [1.45, 1.45, 0], .85); A.forEach((a, i) => { const q = pr(...a); g.fillStyle = 'rgba(230,210,180,.75)'; g.beginPath(); g.arc(q[0], q[1], .022 * q[2], 0, TAU); g.fill(); });
    const u = (1 - Math.cos(time * 1.1)) / 2 * 26, n = Math.min(25, u | 0), a = A[n], b = A[n + 1], t = u - n; glow(WARM, mix(a[0], b[0], t), mix(a[1], b[1], t), 0, .3, 1); },
  join: () => { pool(RED, 0, -.9, 2.6, .5); for (let k = 0; k < 3; k++) { const u = (time * .16 + k / 3) % 1; poly(ringP(0, .4, .5 + u * 4, 0, 48), 0, `rgba(230,210,180,${(.5 * (1 - u)).toFixed(3)})`, 1.5); } }, // the news going round
  pick: () => S[order.indexOf('pick')].forEach((q, i) => { if (q.on) { pool(i ? WARM : RED, q.x, q.z, 1.1, .7); poly(ringP(q.x, q.z, .44, 0, 28), 0, i ? 'rgba(230,210,180,.85)' : 'rgba(255,70,70,.95)', 2); } }),
  tablePlan: () => { sheet(5.6, -2, 2); poly([[-4, 0, -.68], [4, 0, -.68], [4, 0, .68], [-4, 0, .68]], 'rgba(230,210,180,.1)', INK, 2);
    chairs.table.forEach(([x, z], i) => seat(x, z, i === 3 ? '#ff2228' : '#e6d2b4'));
    [[3, 9], [1, 12], [5, 8], [14, 0], [6, 15]].forEach(([a, b], i) => { const A = chairs.table[a], B = chairs.table[b], u = cl(((still ? 9 : time * .5 % 5) - i * .5)); if (u > 0) poly(arc([A[0], 0, A[1]], [mix(A[0], B[0], u), 0, mix(A[1], B[1], u)], .0), 0, 'rgba(255,60,60,.95)', 2.5, false); }); }, // red lines: who should meet whom
  stagePlan: () => { sheet(6.9, -2.9, 7.2); poly([[-3.6, 0, 5.2], [3.6, 0, 5.2], [3.6, 0, 6.9], [-3.6, 0, 6.9]], 'rgba(230,210,180,.1)', INK, 2);
    tables.forEach(([x, z]) => poly(ringP(x, z, .66, 0), 'rgba(230,210,180,.1)', INK, 2)); chairs.stage.forEach(([x, z], i) => seat(x, z, DEPT[(i + (i / 6 | 0)) % 4])); }, // each colour is a department
  tableSet: () => { pool(WARM, 0, 0, 7, .3); pool(WARM, -.7, -3.4, 2, .3); },
  stageSet: () => { pool(WARM, 0, 5, 5, .3); pool(WARM, -1, -4, 2, .3); [-3.4, -1.7, 0, 1.7, 3.4].forEach((x, i) => glow(WARM, x, 4.6, 6.6, .4, i % 2 ? .25 : .9)); }
};
SET.send = SET.call;
/* what stays standing while one step turns into the next */
const BASE = { trip: ['land', land], march: ['land', land], stage: ['hall', stageBox], stageSet: ['hall', stageBox], table: ['long', () => {}], tableSet: ['long', () => {}] };
/* ---- furniture that people sit behind and in front of: [x, z, draw] ---- */
const chairs = { table: Array.from({ length: 16 }, (_, k) => k < 14 ? [(k % 7 - 3) * 1.12, k < 7 ? 1.12 : -1.12] : [k < 15 ? -4.5 : 4.5, 0]), stage: tables.flatMap(([x, z]) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU + .3; return [x + Math.cos(a) * 1.1, z + Math.sin(a) * 1.1]; })) };
const seats = k => chairs[k].map(([x, z]) => [x, z, () => box(x, z, .36, .36, .3, '#48121f', '#220910', DIM), 1]); // empty until the guests come
const longTable = Array.from({ length: 8 }, (_, i) => [i - 3.5, 0, () => { const a = i - 4, b = i - 3, h = .5;
    [[.68, .68], [-.68, -.68]].forEach(([z]) => poly([[a, h - .1, z], [b, h - .1, z], [b, h, z], [a, h, z]], '#2c0c14')); if (!i || i === 7) { const x = i ? 4 : -4; poly([[x, 0, -.68], [x, 0, .68], [x, h, .68], [x, h, -.68]], '#260a11'); }
    poly([[a, 0, -.68], [b + .01, 0, -.68], [b + .01, h, -.68], [a, h, -.68]], '#2b0c14'); poly([[a, h, -.68], [b + .02, h, -.68], [b + .02, h, .68], [a, h, .68]], '#5a182a'); [-.68, .68].forEach(z => poly([[a, h, z], [b, h, z]], 0, LINE, 1.5, false));
    [-.42, .42].forEach(z => poly(ringP(a + .5, z, .15, h + .01, 14), '#efe3cf')); if (i % 2) { const x = a + .02; poly([[x - .05, h, 0], [x + .05, h, 0], [x + .05, h + .26, 0], [x - .05, h + .26, 0]], '#f1e2c8'); candle(x, h + .28, 0); } }]), rounds = tables.map(([x, z]) => [x, z, () => { disc(x, z, .66, .46); candle(x, .5, z); }]);
const ITEMS = { trip: [[1, 0, () => { glow(WARM, 1, .45, 0, 1.5 + Math.sin(time * 9) * .07, .9); [-.1, .1, 0].forEach((o, i) => { const h = .75 + Math.sin(time * 8 + i * 2) * .16; poly([[.82 + o, 0, 0], [.92 + o, h * .5, 0], [1 + o * 1.5, h, 0], [1.1 + o, h * .45, 0], [1.18 + o, 0, 0]], ['#ff6a2a', '#ff9a3c', '#ffe0a0'][i]); }); }]], table: longTable, stage: rounds, tableSet: [...longTable, ...seats('table')], stageSet: [...rounds, ...seats('stage')] };
/* ---- one person ---- */
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${(n >> 16) * k | 0},${(n >> 8 & 255) * k | 0},${(n & 255) * k | 0})`; };
[...P].forEach(m => { m.topD = shade(m.top, .72); m.legD = shade(m.leg, .72); m.skinD = shade(m.skin, .78); });
const person = m => {
  const hgt = m.h, sn = Math.sin(m.th), cs = Math.cos(m.th), J = m.j, w = v => { const x = m.x + (v[0] * sn + v[2] * cs) * hgt, z = m.z + (v[0] * cs - v[2] * sn) * hgt, a = pr(x, m.y + v[1] * hgt, z); a[0] = pr(x, m.y, z)[0]; return a; } /* upright, whatever the camera angle */, q = J.map(w), k = q[1][2] * hgt;
  const n = J[1], sh = [-1, 1].map(o => w([n[0], n[1] - .03, n[2] + .08 * o])), hp = [-1, 1].map(o => w([J[0][0], J[0][1], J[0][2] + .05 * o]));
  const limb = (a, b, c, th, col) => { g.strokeStyle = col; g.lineWidth = th * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); };
  const dot = (a, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(a[0], a[1], r * k, 0, TAU); g.fill(); };
  g.lineCap = g.lineJoin = 'round';
  const back = cs * cyw + sn * sy > .1; // facing away from us
  const near = sh[0][2] > sh[1][2] ? 0 : 1, far = 1 - near;
  if (m.chair > .05) { const A = g.globalAlpha; g.globalAlpha = A * m.chair; box(m.x - sn * .03, m.z - cs * .03, .36, .36, .3, '#48121f', '#220910', DIM); g.globalAlpha = A; }
  if (m.pack && !back) dot(w([n[0] - .1, n[1] - .14, 0]), .11, '#8f2033');
  [far, near].forEach(o => { limb(hp[o], q[7 + o * 2], q[8 + o * 2], .072, o === near ? m.leg : m.legD); const f = w([J[8 + o * 2][0] + .05, J[8 + o * 2][1], J[8 + o * 2][2]]); limb(q[8 + o * 2], f, f, .05, '#ece0d2'); });
  const arm = o => { const e = q[3 + o * 2], h = q[4 + o * 2]; limb(sh[o], e, e, .06, o === near ? m.top : m.topD); limb(e, h, h, .048, o === near ? m.skin : m.skinD); dot(h, .034, m.skin); };
  const prop = () => { const h = q[6], c = [(q[4][0] + q[6][0]) / 2, (q[4][1] + q[6][1]) / 2];
    if (m.act === 'drink') { g.fillStyle = '#f7d9a0'; g.fillRect(h[0] - .025 * k, h[1] - .1 * k, .05 * k, .09 * k); }
    if (m.act === 'trophy') { g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(c[0] - .07 * k, c[1] - .2 * k); g.lineTo(c[0] + .07 * k, c[1] - .2 * k); g.lineTo(c[0] + .02 * k, c[1] - .07 * k); g.lineTo(c[0] - .02 * k, c[1] - .07 * k); g.fill(); g.fillRect(c[0] - .012 * k, c[1] - .09 * k, .024 * k, .07 * k); g.fillRect(c[0] - .045 * k, c[1] - .03 * k, .09 * k, .03 * k); g.drawImage(SP.get(WARM), c[0] - .3 * k, c[1] - .42 * k, .6 * k, .6 * k); }
    if (m.act === 'carry') { g.fillStyle = '#e2c79d'; g.fillRect(c[0] - .13 * k, c[1] - .15 * k, .26 * k, .19 * k); g.fillStyle = '#b98f5c'; g.fillRect(c[0] - .025 * k, c[1] - .15 * k, .05 * k, .19 * k); }
    if (m.act === 'phone') { g.fillStyle = '#ffe9c4'; g.fillRect(h[0] - .02 * k, h[1] - .06 * k, .04 * k, .1 * k); }
    if (m.act === 'text') { g.fillStyle = '#ffe9c4'; g.fillRect(c[0] - .03 * k, c[1] - .07 * k, .06 * k, .095 * k); g.drawImage(SP.get(WARM), c[0] - .16 * k, c[1] - .19 * k, .32 * k, .32 * k); }
    if (m.act === 'guitar') { const b = w([n[0] + .13, n[1] - .23, .06]), t = q[4]; limb(b, t, t, .03, '#5b2d18'); dot(b, .085, '#c67a3a'); const b2 = [mix(b[0], t[0], .28), mix(b[1], t[1], .28)]; dot(b2, .062, '#c67a3a'); dot(b, .028, '#3a1a10'); } };
  if (back) { arm(far); arm(near); if (m.pr) prop(); } else arm(far);
  const locks = () => { if (m.style & 1) { const e = w([n[0] - .05, n[1] - (back ? .03 : .01), J[2][2]]); limb(q[2], e, e, .135, m.hair); } };
  if (!back) locks();
  // torso, with a longer hem for dresses and kurtas
  g.fillStyle = g.strokeStyle = m.top; g.lineWidth = .07 * k; const hem = m.style & 1 && J[0][1] > .4 ? [-1, 1].map(o => w([J[0][0] + .01, J[0][1] - .17, J[0][2] + .078 * o])) : hp;
  g.beginPath(); g.moveTo(sh[0][0], sh[0][1]); g.lineTo(sh[1][0], sh[1][1]); g.lineTo(hem[1][0], hem[1][1]); g.lineTo(hem[0][0], hem[0][1]); g.closePath(); g.fill(); g.stroke();
  if (m.pack && back) { dot(w([n[0] - .1, n[1] - .14, 0]), .115, '#8f2033'); }
  // neck, head, hair
  const hd = q[2], up = [hd[0] - q[1][0], hd[1] - q[1][1]], L = Math.hypot(...up) || 1, ang = Math.atan2(up[1], up[0]) + Math.PI / 2; limb(q[1], hd, hd, .045, m.skinD);
  if (back) locks();
  dot(hd, .072, back ? m.hair : m.skin);
  if (!back) { const look = cl(sn * cyw - cs * sy, -1, 1); g.fillStyle = m.hair; g.beginPath(); g.arc(hd[0], hd[1], .078 * k, ang + Math.PI * (1.02 - look * .22) , ang + Math.PI * (1.98 - look * .22)); g.fill(); }
  if (m.style === 2) dot([hd[0] + up[0] / L * .075 * k, hd[1] + up[1] / L * .075 * k], .038, m.hair);
  if (!back) { arm(near); if (m.pr) prop(); }
};

/* the opening crowd: feet at [across, down] of the screen, so nobody ever covers the headline */
const WIDE = [[.2, .965, 2.7, 'wave'], [.06, .97, 1.5, 'shake'], [.11, .97, -1.5, 'shake'], [.255, .95, -2.4, 'drink'], [.755, .955, 1.5, 'talk'], [.81, .955, -1.5, 'drink'], [.875, .975, 1.4, 'talk'], [.94, .975, -1.6, 'clap'],
  [.035, .7, 1.5, 'talk'], [.08, .7, -1.5, 'idle'], [.925, .7, 1.5, 'drink'], [.97, .7, -1.5, 'talk'], [.1, .5, 0, 0], [.2, .53, 0, 0], [.235, .47, 1.5, 'talk'], [.27, .47, -1.5, 'talk'], [.74, .5, 0, 0], [.8, .53, 1.5, 'shake'], [.826, .53, -1.5, 'shake'], [.9, .49, 0, 0], [.15, .43, 0, 0], [.85, .43, 0, 0]];
const TALL = [[.5, .975, 2.9, 'wave'], [.1, .97, 1.5, 'shake'], [.236, .97, -1.5, 'shake'], [.76, .97, 1.5, 'talk'], [.9, .97, -1.5, 'drink']];
const placeHero = () => { if (!home) return; const phone = W < 901, f = phone ? H * .8 : Math.min(W * .84, H * 1.45), [yaw, pit, d, tx, ty] = CAM.strangers, a = Math.sin(pit), b = Math.cos(pit), sn = Math.sin(yaw), cs = Math.cos(yaw); let lastX = 0;
  (phone ? TALL : WIDE).forEach(([u, w, th, act], i) => { const v = (H * (phone ? .74 : .6) - w * H) / f, Z0 = (-ty * b - v * ty * a - v * d) / (v * b - a), mate = act === 'shake' && th < 0, X = mate ? lastX + .76 : (u - .5) * W * (Z0 * b + ty * a + d) / f; lastX = X;
    S[0][i] = p(tx + X * cs + Z0 * sn, -X * sn + Z0 * cs, th, act ? 'stand' : 'walk', act || 'swing', act ? { v: phone && H < 700 ? .3 : 1 } : { stroll: .55, dir: i % 2 ? 1 : -1 }); });
  for (let i = phone ? TALL.length : WIDE.length; i < N; i++) S[0][i] = { ...S[0][i], v: 0 }; };

/* ---- scroll position to scene number ---- */
const secs = [...document.querySelectorAll('[data-scene]')], hero = secs[0], story = document.querySelector('.story');
const order = story.dataset.scenes.split(' '), home = order[0] === 'strangers', S = order.map(k => WHO[k]()), LAST = order.length - 1;
let mids = [], goal = 0, s = 0, heroP = 0;
const measure = () => { const r = devicePixelRatio || 1, dpr = Math.min(r, 1.75), b = cv.getBoundingClientRect(); W = b.width; H = b.height; placeHero(); cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); mids = secs.map(e => e.offsetTop + e.offsetHeight / 2 + (W < 901 && e !== hero ? e.offsetHeight * .1 : 0)); read(); };
const read = () => { const y = scrollY + innerHeight / 2; let i = 0; while (i < mids.length - 2 && y > mids[i + 1]) i++; goal = i + sm(((y - mids[i]) / (mids[i + 1] - mids[i]) - .22) / .5); heroP = cl(scrollY / (innerHeight * .8)); document.documentElement.style.setProperty('--hp', still ? 0 : heroP.toFixed(3)); document.documentElement.style.setProperty('--sh', home ? cl(scrollY / (innerHeight * .7)).toFixed(3) : 1); };

function draw() {
  const i = Math.min(LAST - 1, s | 0), f = s - i, k = sm(f), c = CAM[order[i]].map((v, n) => mix(v, CAM[order[i + 1]][n], k)), phone = W < 901;
  const yaw = c[0] + (still ? 0 : Math.sin(time * .12) * .05) + s * .02; D = c[2]; TX = c[3]; TY = c[4];
  sy = Math.sin(yaw); cyw = Math.cos(yaw); sp = Math.sin(c[1]); cp = Math.cos(c[1]);
  const off = home ? sm(s) : 1; F = phone ? mix(H * .8, W * 1.32, off) : Math.min(W * .84, H * 1.45); cx = W * (phone ? .5 : mix(.5, .685, off)); cy = H * (phone ? mix(.74, .33, off) : mix(.6, .55, off));
  if (!phone && W < 1200) { F *= mix(1, .86, off); cx = W * mix(.5, .72, off); }
  g.clearRect(0, 0, W, H);
  const base = n => (BASE[order[n]] || [n])[0], stays = base(i) === base(i + 1);
  const soft = n => sm(1 - Math.abs(s - n) * 1.9), firm = n => stays && (n === i || n === i + 1) ? +(n === i ? f < .5 : f >= .5) : soft(n);
  order.forEach((o, n) => { const a = firm(n); if (BASE[o] && a > .01) { g.globalAlpha = a; BASE[o][1](); } });
  order.forEach((o, n) => { const a = soft(n); if (SET[o] && a > .01) { g.globalAlpha = a; SET[o](); } });
  g.globalAlpha = 1;
  P.forEach((m, n) => { const A = S[i][n], B = S[i + 1][n], t = cl((f - m.d * .6) / (1 - .32 * .6)), e = sm(t);
    if (t <= 0 || t >= 1) { const q = t <= 0 ? A : B, l = live(q, m); Object.assign(m, l); m.a = q.v; }
    else { const a = live(A, m), b = live(B, m), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), w = l > .5 ? sm(Math.min(t, 1 - t) * 6) : 0; // they walk to the next scene as you scroll
      m.x = mix(a.x, b.x, e); m.z = mix(a.z, b.z, e); m.y = mix(a.y, b.y, sm((t - .8) / .2) || 0); if (a.y > b.y) m.y = mix(a.y, b.y, sm(t / .2)); m.th = turn(turn(a.th, b.th, e), Math.atan2(dx, dz), w); m.j = blend(blend(a.j, b.j, e), body('walk', 'swing', time, e * l * 4.2 + m.ph), w); m.a = mix(A.v, B.v, e); }
    const q = t < .5 ? A : B; m.act = q.act; m.pr = Math.abs(t - .5) > .42; m.pack = q.pack && m.pr; m.chair = Math.max((A.chair || 0) * sm(1 - t * 4), (B.chair || 0) * sm(t * 4 - 3)); m.h = mix(BIG[order[i]], BIG[order[i + 1]], k) * m.tall; });
  const list = P.map(m => [pr(m.x, 0, m.z), m]);
  list.forEach(([q, m]) => { 
    if (m.a < .02) return; const you = m === P[0]; g.globalAlpha = m.a * (you ? .9 : .34); pool(you ? RED : CH, m.x, m.z, you ? 1.25 : .75, 1); g.globalAlpha = m.a * .5; const y = pr(m.x, m.y, m.z); g.fillStyle = '#090304'; g.beginPath(); g.ellipse(y[0], y[1], .24 * y[2], .24 * y[2] * (.25 + sp * .7), 0, 0, TAU); g.fill(); });
  order.forEach((o, n) => (ITEMS[o] || []).forEach(([x, z, f, fades]) => { const a = fades ? soft(n) : firm(n); if (a > .01) list.push([pr(x, 0, z), 0, f, a]); }));
  list.sort((a, b) => a[0][2] - b[0][2]).forEach(([, m, f, a]) => { if (f) { g.globalAlpha = a; f(); } else if (m.a > .02) { g.globalAlpha = m.a; person(m); } });
  g.globalAlpha = 1;
}
let last = 0, seen = true, run = false;
const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt; s = still ? Math.round(goal) : s + (goal - s) * (1 - Math.exp(-dt * 7)); s = cl(s, 0, LAST - .0001); draw(); if (seen && !document.hidden && !still) requestAnimationFrame(tick); else run = false; };
const go = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
addEventListener('scroll', () => { read(); if (still) { run = false; go(); } }, { passive: true });
addEventListener('resize', () => { measure(); go(); }); document.addEventListener('visibilitychange', go);
const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }); io.observe(story);
measure(); s = goal; go(); document.fonts?.ready.then(measure);
window.__mehfil = { draw: (v, t = 3) => { s = goal = cl(v, 0, LAST - .0001); time = t; draw(); } };
})();
