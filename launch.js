/* Launch show. Runs only at /mehfil/launch (or /mehfil/#launch). Everyone else gets the normal website.
   Launch button > 3, 2, 1 > lights gather into the logo > boom > the stage opens and the real website is behind it. */
(() => {
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const css = document.createElement('style');
css.textContent = `
html.prelaunch{overflow:hidden;scroll-behavior:auto}
html.prelaunch body>:not(#launch){visibility:hidden}
#launch{position:fixed;inset:0;z-index:100;overflow:hidden;color:#f1f1f3;text-align:center}
#launch>*{position:absolute}
#launch .side{top:0;bottom:0;width:50.2%;background:#0b0607;overflow:hidden;transition:transform 1.5s cubic-bezier(.75,0,.2,1)}
#launch .side::before{content:"";position:absolute;inset:0;width:200%;background:radial-gradient(55% 60% at 50% 52%,#5a0a18,#240810 55%,#0b0607)}
#launch .l{left:0}#launch .r{right:0}#launch .r::before{left:-100%}
#launch .side::after{content:"";position:absolute;top:0;bottom:0;width:3px;background:linear-gradient(transparent,#ffd9c0 25%,#fff 50%,#ffd9c0 75%,transparent);box-shadow:0 0 40px 12px #e80617;opacity:0;transition:opacity .25s}
#launch .l::after{right:0}#launch .r::after{left:0}
#launch.open .l{transform:translateX(-103%)}#launch.open .r{transform:translateX(103%)}#launch.open .side::after{opacity:1}
#launch canvas{inset:0;width:100%;height:100%;pointer-events:none}
#launch .start{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;transition:opacity .3s,transform .5s cubic-bezier(.6,0,1,.5)}
#launch.go .start{opacity:0;transform:scale(.2);pointer-events:none}
#launch button.big{position:relative;width:min(300px,62vmin);aspect-ratio:1;border:0;border-radius:50%;cursor:pointer;color:#fff;font:400 clamp(48px,11vmin,78px)/1 IS,Georgia,serif;background:radial-gradient(circle at 50% 28%,#ff4a4a,#e80617 42%,#8a0014);box-shadow:inset 0 3px 0 #ffffff66,inset 0 -14px 30px #5a000c,0 0 0 10px #3c101b,0 0 0 13px #e6d2b4,0 0 90px 10px #e80617aa;animation:lbeat 1.7s ease-in-out infinite;transition:filter .2s}
#launch button.big:hover{filter:brightness(1.12)}#launch button.big:active{animation:none;transform:scale(.94)}
#launch .start p{font-size:clamp(18px,3vmin,28px);color:#e6d2b4;margin-top:14px}
@keyframes lbeat{50%{transform:scale(1.045);box-shadow:inset 0 3px 0 #ffffff66,inset 0 -14px 30px #5a000c,0 0 0 10px #3c101b,0 0 0 13px #e6d2b4,0 0 150px 30px #e80617cc}}
#launch .num{inset:0;display:grid;place-items:center;font:400 min(62vmin,620px)/1 IS,Georgia,serif;opacity:0;pointer-events:none;text-shadow:0 0 70px #e80617}
#launch .num.hit{animation:lnum 1s both}
@keyframes lnum{0%{opacity:0;transform:scale(2.6)}16%{opacity:1;transform:scale(1)}70%{opacity:1;transform:scale(.95)}100%{opacity:0;transform:scale(.6)}}
#launch .logo{left:0;top:0;transform-origin:0 0;opacity:0;pointer-events:none;filter:drop-shadow(0 0 5px rgba(255,70,60,.5)) drop-shadow(0 0 40px rgba(232,6,23,.6))}
#launch .logo img{width:100%;height:100%}
#launch .logo i{position:absolute;inset:0;background:linear-gradient(105deg,transparent 42%,#fff 50%,transparent 58%) 130% 0/260% 100% no-repeat;-webkit-mask:url(logo.webp) center/contain no-repeat;mask:url(logo.webp) center/contain no-repeat}
#launch .logo.shine i{animation:lshine 1.2s ease-in-out both}@keyframes lshine{to{background-position:-40% 0}}
#launch .tag{left:0;right:0;font:400 clamp(30px,6.4vmin,76px)/1.1 IS,Georgia,serif;pointer-events:none;padding:0 16px;transition:opacity .4s}
#launch .tag span{display:inline-block;opacity:0;transform:translateY(24px);transition:opacity .6s,transform .7s cubic-bezier(.2,.8,.2,1)}#launch .tag em{font-style:italic;color:#e6d2b4}
#launch .tag.in span{opacity:1;transform:none}#launch .tag.in span+span{transition-delay:.55s}
#launch .flash{inset:0;background:radial-gradient(circle,#fff,#ffb9a0 30%,#e80617);opacity:0;pointer-events:none}
#launch.boom .flash{animation:lflash .9s ease-out}@keyframes lflash{0%{opacity:.95}100%{opacity:0}}
#launch.boom{animation:lshake .5s linear}@keyframes lshake{15%{transform:translate(9px,-7px)}30%{transform:translate(-8px,6px)}50%{transform:translate(5px,5px)}70%{transform:translate(-3px,-3px)}}
#launch .snd{right:16px;bottom:16px;min-height:44px;padding:0 18px;border:0;border-radius:99px;background:#3c101b;color:#e6d2b4;font:700 15px MR,system-ui,sans-serif;cursor:pointer;transition:opacity .3s}
#launch.go .snd{opacity:0;pointer-events:none}`;
document.head.append(css);

const box = document.createElement('div'); box.id = 'launch'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Launch the Mehfil website');
box.innerHTML = `<div class="side l"></div><div class="side r"></div><canvas></canvas>
<div class="start"><button class="big">Launch</button><p>Mehfil website</p></div><div class="num" aria-hidden="true"></div>
<div class="logo"><img src="logo.webp" alt="Mehfil"><i></i></div><div class="tag"><span>Strangers today.</span> <span><em>Stories tomorrow.</em></span></div>
<div class="flash"></div><button class="snd" aria-pressed="true">Sound on</button>`;
document.body.append(box); root.classList.add('prelaunch');
try { history.scrollRestoration = 'manual'; } catch (e) {} scrollTo(0, 0);
const q = s => box.querySelector(s), cv = q('canvas'), g = cv.getContext('2d'), logo = q('.logo'), img = q('.logo img'), btn = q('.big');
btn.focus({ preventScroll: true });

/* size and the logo's place on stage */
let W, H, D, L = { x: 0, y: 0, w: 1, h: 1 }, dots = [], pts = [];
const RATIO = 764 / 1200;
function size() {
  D = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
  L.w = Math.min(W * .86, H * .92, 980); L.h = L.w * RATIO; L.x = (W - L.w) / 2; L.y = H * .44 - L.h / 2;
  if (t0 === null || T < 7.8) { logo.style.width = L.w + 'px'; logo.style.height = L.h + 'px'; logo.style.transform = `translate(${L.x}px,${L.y}px)`; q('.tag').style.top = L.y + L.h + H * .035 + 'px'; }
}
/* points and colours taken from the real logo, so the lights land exactly on it */
function sample() {
  const w = 300, h = Math.round(w * RATIO), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h); const a = x.getImageData(0, 0, w, h).data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 120) pts.push([(i / 4 % w) / w, Math.floor(i / 4 / w) / h, a[i], a[i + 1], a[i + 2]]);
}
const rnd = (a, b) => a + Math.random() * (b - a);
function seed() {
  const n = Math.min(1900, Math.round(W * H / 420) + 500);
  for (let i = 0; i < n; i++) {
    const p = pts.length ? pts[Math.floor(Math.random() * pts.length)] : [Math.random(), Math.random(), 232, 6, 23], up = v => Math.min(255, Math.round(v * 1.15 + 40));
    dots.push({ u: p[0], v: p[1], c: `rgb(${up(p[2])},${up(p[3])},${up(p[4])})`, a: rnd(0, 6.283), r: rnd(.16, .78), s: rnd(.5, 1.25), d: rnd(0, .55), z: rnd(1, 2.6), k: rnd(0, 6.28), e: rnd(90, 760), b: rnd(0, 6.283), g: rnd(60, 260) });
  }
}

/* sound, made in the browser */
let ac = null, out = null, sound = true;
q('.snd').onclick = e => { sound = !sound; e.target.textContent = sound ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', sound); };
function audio() {
  if (!sound) return;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .8; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
    const n = ac.currentTime + .05;
    const tone = (f0, f1, at, len, vol, type = 'sine') => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, n + at); o.frequency.exponentialRampToValueAtTime(f1, n + at + len); a.gain.setValueAtTime(.0001, n + at); a.gain.exponentialRampToValueAtTime(vol, n + at + .012); a.gain.exponentialRampToValueAtTime(.0001, n + at + len); o.connect(a); a.connect(out); o.start(n + at); o.stop(n + at + len + .05); };
    const buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), bd = buf.getChannelData(0); for (let i = 0; i < bd.length; i++) bd[i] = Math.random() * 2 - 1;
    const air = (f0, f1, at, len, v0, v1, type) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = buf; f.type = type; f.frequency.setValueAtTime(f0, n + at); f.frequency.exponentialRampToValueAtTime(f1, n + at + len); a.gain.setValueAtTime(v0, n + at); a.gain.exponentialRampToValueAtTime(v1, n + at + len); s.connect(f); f.connect(a); a.connect(out); s.start(n + at); s.stop(n + at + len); };
    [.3, 1.3, 2.3].forEach((t, i) => { tone(130, 42, t, .5, .9); tone(130, 42, t + .22, .35, .45); tone(440 * (1 + i * .125), 440 * (1 + i * .125), t, .5, .1, 'triangle'); });
    air(250, 7000, 3.1, 1.75, .002, .34, 'bandpass'); tone(70, 420, 3.1, 1.75, .12, 'sawtooth');
    tone(150, 28, 4.9, 1.9, 1, 'sine'); air(6000, 120, 4.9, 1.7, .8, .001, 'lowpass');
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, f, 5.05 + i * .11, 2.6, .13, 'triangle'));
    air(300, 5000, 7.9, 1.3, .004, .2, 'bandpass'); [783.99, 1046.5, 1567.98].forEach((f, i) => tone(f, f, 9 + i * .1, 2, .1, 'triangle'));
    [8.7, 9.4, 10.2].forEach(t => { tone(110, 38, t, .5, .4); air(5000, 500, t + .03, .7, .16, .001, 'highpass'); });
  } catch (e) {}
}

/* the show */
let t0 = null, T = 0, last = 0, fired = 0, sparks = [], rings = [];
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const ring = (x, y, v, c) => rings.push({ x, y, t: T, v, c });
function burst(x, y, n, sp) { const cs = ['#fff', '#ffe0b0', '#ff5a4a', '#e6d2b4', '#ffc94d']; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = sp * Math.sqrt(Math.random()); sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(.9, 1.9), t: 0, z: rnd(1.4, 3.2), c: cs[i % 5] }); } }
const count = n => { const e = q('.num'); e.textContent = n; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); ring(W / 2, H / 2, Math.max(W, H) * .8, '232,40,50'); };
const mark = document.querySelector('.hero .mark');
const show = [
  [.3, () => count(3)], [1.3, () => count(2)], [2.3, () => count(1)],
  [4.9, () => { box.classList.add('boom'); logo.style.opacity = 1; ring(W / 2, H * .44, W * 1.1, '255,220,200'); ring(W / 2, H * .44, W * .7, '232,6,23'); burst(W / 2, H * .44, 160, Math.min(W, H) * 1.1); }],
  [5.5, () => q('.tag').classList.add('in')], [6.1, () => logo.classList.add('shine')],
  [7.9, () => {                                                                       // the stage opens, the logo flies to its place on the site
    root.classList.remove('prelaunch'); root.style.overflow = 'hidden'; if (mark) mark.style.visibility = 'hidden'; box.classList.add('open'); q('.tag').style.opacity = 0;
    const r = mark && mark.getBoundingClientRect(); if (r && r.width) { logo.style.transition = 'transform 1.5s cubic-bezier(.7,0,.2,1)'; logo.style.transform = `translate(${r.left}px,${r.top}px) scale(${r.width / L.w})`; }
  }],
  [8.7, () => burst(W * .2, H * .28, 90, Math.min(W, H) * .7)], [9.4, () => burst(W * .8, H * .24, 90, Math.min(W, H) * .7)],
  [9.5, () => { if (mark) mark.style.visibility = ''; logo.style.opacity = 0; root.style.overflow = ''; box.style.pointerEvents = 'none'; }],
  [10.2, () => burst(W * .5, H * .16, 110, Math.min(W, H) * .75)],
  [12.6, end]
];
function end() {
  if (!box.isConnected) return; if (mark) mark.style.visibility = ''; root.classList.remove('prelaunch'); root.style.overflow = ''; box.remove(); css.remove(); removeEventListener('resize', size); removeEventListener('keydown', esc);
  if (ac) setTimeout(() => ac.close().catch(() => {}), 1500);
}
function frame(now) {
  if (!box.isConnected) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T = t0 === null ? 0 : (now - t0) / 1000;
  while (t0 !== null && fired < show.length && T >= show[fired][0]) show[fired++][1]();
  if (!box.isConnected) return;
  g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${T > 3 && T < 4.9 ? .28 : .42})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  const cx = W / 2, cy = H * .5, R = Math.hypot(W, H), idle = now / 1000, beat = T > .3 && T < 3.3 ? Math.exp(-((T - .3) % 1) * 5) : 0, squeeze = 1 - .16 * [.3, 1.3, 2.3].reduce((s, b) => s + ease((T - b) / .5), 0);
  const x = T - 4.9;
  if (x < 1.7) for (const p of dots) {
    const an = p.a + idle * .06 * p.s + Math.pow(Math.min(T, 4.9), 2) * .16 * p.s, r = p.r * R * squeeze * (1 + beat * .07), ox = cx + Math.cos(an) * r, oy = cy + Math.sin(an) * r * .72;
    const k = ease((T - 3.15 - p.d) / 1.15), tx = L.x + p.u * L.w, ty = L.y + p.v * L.h; let px = ox + (tx - ox) * k, py = oy + (ty - oy) * k, al = (t0 === null ? .5 : .75) * (.55 + .45 * Math.sin(idle * 2 + p.k)) + k * .4 + beat * .3, z = p.z;
    if (x > 0) { const m = 1 - Math.exp(-3 * x); px = tx + Math.cos(p.b) * p.e * m; py = ty + Math.sin(p.b) * p.e * m + p.g * x * x * .5; al = Math.max(0, 1 - x / 1.6); }
    g.globalAlpha = Math.min(1, Math.max(0, al)); g.fillStyle = p.c; g.beginPath(); g.arc(px, py, z, 0, 6.284); g.fill();
  }
  sparks = sparks.filter(s => (s.t += dt) < s.l); for (const s of sparks) { s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 190 * dt; s.x += s.vx * dt; s.y += s.vy * dt; g.globalAlpha = 1 - s.t / s.l; g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.z, 0, 6.284); g.fill(); }
  rings = rings.filter(o => T - o.t < 1.1); for (const o of rings) { const k = (T - o.t) / 1.1; g.globalAlpha = 1; g.strokeStyle = `rgba(${o.c},${(1 - k) * .55})`; g.lineWidth = 2 + (1 - k) * 10; g.beginPath(); g.arc(o.x, o.y, o.v * (1 - Math.pow(1 - k, 3)) * .75, 0, 6.284); g.stroke(); }
  g.globalAlpha = 1; requestAnimationFrame(frame);
}
const esc = e => { if (e.key === 'Escape') { if (ac) out.gain.value = 0; end(); } };
btn.onclick = () => {
  if (t0 !== null) return; try { history.replaceState(null, '', location.pathname); } catch (e) {}                 // a refresh now shows the normal website
  if (calm) { logo.style.opacity = 1; box.classList.add('go'); setTimeout(end, 1800); t0 = Infinity; return; }
  audio(); box.classList.add('go'); t0 = performance.now(); 
};
addEventListener('resize', size); addEventListener('keydown', esc); size();
const begin = () => { try { sample(); } catch (e) {} seed(); if (!calm) requestAnimationFrame(frame); };
img.complete && img.naturalWidth ? begin() : (img.onload = begin, img.onerror = begin);
})();
