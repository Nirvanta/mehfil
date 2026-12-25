/* Event status, ticket and text on scroll, and the WhatsApp enquiry. */
(() => {
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* events: only what is going on or coming up */
const now = Date.now(), list = (window.EVENTS || []).filter(e => Date.parse(e.end) > now).sort((a, b) => Date.parse(a.start) - Date.parse(b.start)), ev = list[0];
const status = document.querySelector('[data-status]'), line = document.querySelector('[data-line]');
if (ev) {
  const live = Date.parse(ev.start) <= now, d = new Date(ev.start), f = o => d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', ...o });
  const day = f({ day: 'numeric' }), month = f({ month: 'long' }), week = f({ weekday: 'long' });
  document.documentElement.classList.toggle('live', live);
  $('upTitle').textContent = status.textContent = live ? 'Going on now' : 'Upcoming';
  line.textContent = live ? ev.name : `${ev.name}, ${week} ${day} ${month}`;
  $('evDay').textContent = day; $('evMonth').textContent = month; $('evWeek').textContent = week;
  $('evName').textContent = ev.name; $('evText').textContent = ev.text; $('evWhere').textContent = ev.where; $('evWhen').textContent = ev.when; $('evEntry').textContent = ev.entry;
} else {
  line.textContent = 'The next event is being planned'; $('ticket').classList.add('none');
  $('evName').textContent = 'The next one is being planned.'; $('evText').textContent = 'The community hears about every new event first.'; document.querySelector('dl').remove(); document.querySelector('.stub p').remove();
}

/* words light up as you read */
const w = $('words'), spans = w.textContent.split(' ').map(t => { const s = document.createElement('span'); s.textContent = t; return s; });
if (!still) { w.textContent = ''; spans.forEach((s, i) => { if (i) w.append(' '); w.append(s); }); }
const onScroll = () => {
  $('nav').classList.toggle('on', scrollY > innerHeight * .45);
  if (still) return;
  const v = innerHeight, t = $('upcoming').getBoundingClientRect(); $('ticket').style.setProperty('--tp', Math.max(0, Math.min(1, (v - t.top) / (v * .75))).toFixed(3));
  const r = w.getBoundingClientRect(), p = (v * .82 - r.top) / (r.height + v * .3) * spans.length;
  spans.forEach((s, i) => s.style.setProperty('--o', Math.max(.2, Math.min(1, .2 + (p - i) * .3)).toFixed(2)));
};
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* enquiry: the button is a normal link whose message follows the form */
const build = () => {
  const v = i => $(i).value.trim(), type = document.querySelector('[name=t]:checked').value;
  const m = [`Hi Mehfil${v('fName') ? `, I'm ${v('fName')}` : ''}. I'd like to plan an event.`, `Type: ${type}`, v('fGuests') && `Guests: ${v('fGuests')}`, v('fDate') && `When: ${v('fDate')}`].filter(Boolean).join('\n');
  $('send').href = 'https://wa.me/917205966906?text=' + encodeURIComponent(m);
};
$('form').addEventListener('input', build); $('form').addEventListener('submit', e => { e.preventDefault(); $('send').click(); });
document.querySelectorAll('[data-type]').forEach(a => a.addEventListener('click', () => { document.querySelector(`[name=t][value="${a.dataset.type}"]`).checked = true; build(); }));
build();
})();
