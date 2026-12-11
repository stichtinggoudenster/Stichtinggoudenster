/* Stichting Gouden Ster – gedeeld script. Geen externe bibliotheken. */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Laadanimatie: alleen bij het eerste bezoek in deze sessie */
  const intro = document.getElementById('intro');
  if (intro) {
    let seen = false;
    try { seen = sessionStorage.getItem('gs-intro') === '1'; sessionStorage.setItem('gs-intro', '1'); } catch (e) {}
    if (seen || reduce) intro.remove();
    else setTimeout(() => { intro.classList.add('done'); setTimeout(() => intro.remove(), 700); }, 1050);
  }

  /* Header: transparant bovenaan, vast en wit tijdens scrollen */
  const hdr = document.getElementById('hdr');
  const menuBtn = document.getElementById('menuBtn');
  const onScrollHdr = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 24);
  onScrollHdr();
  if (menuBtn && hdr) {
    const close = () => { hdr.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
    menuBtn.addEventListener('click', () => {
      const open = hdr.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && hdr.classList.contains('open')) { close(); menuBtn.focus(); } });
    hdr.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', close));
  }

  /* De gouden ster beweegt mee met het scrollen */
  const star = document.querySelector('.star-bg .s');
  const keys = [ // p, x (deel van schermbreedte min ster), y, rotatie, schaal, zichtbaarheid
    [0.00, 0.92, 0.04, -8, 1.00, .30],
    [0.22, -0.30, 0.16, 18, 0.82, .22],
    [0.45, 0.78, 0.30, 38, 0.70, .20],
    [0.70, -0.18, 0.08, 56, 0.92, .22],
    [1.00, 0.50, 0.50, 72, 0.95, .30]
  ];
  let cur = null, raf = 0;
  const closingEl = document.querySelector('.closing h2');
  const target = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / max));
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = (p - a[0]) / (b[0] - a[0]);
    const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const L = (u, v) => u + (v - u) * e;
    const W = star.offsetWidth;
    const fx = L(a[1], b[1]), fy = L(a[2], b[2]);
    const out = { x: fx * (innerWidth - W), y: fy * (innerHeight - W), r: L(a[3], b[3]), k: L(a[4], b[4]), o: L(a[5], b[5]) };
    /* Bij de slotzin komt de ster precies achter de tekst te staan */
    if (closingEl) {
      const c = closingEl.getBoundingClientRect(), cy = c.top + c.height / 2;
      const w = Math.max(0, Math.min(1, 1.25 - Math.abs(cy - innerHeight / 2) / (innerHeight * .7)));
      const m = w * w * (3 - 2 * w);
      out.x += (innerWidth / 2 - W / 2 - out.x) * m;
      out.y += (cy - W / 2 - out.y) * m;
      out.r += (72 - out.r) * m; out.k += (.9 - out.k) * m; out.o += (.34 - out.o) * m;
    }
    return out;
  };
  const apply = s => {
    star.style.setProperty('--x', s.x.toFixed(1) + 'px');
    star.style.setProperty('--y', s.y.toFixed(1) + 'px');
    star.style.setProperty('--r', s.r.toFixed(2) + 'deg');
    star.style.setProperty('--k', s.k.toFixed(3));
    star.style.setProperty('--o', s.o.toFixed(3));
  };
  const tick = () => {
    const t = target();
    if (!cur || reduce) cur = t;
    else for (const k in t) cur[k] += (t[k] - cur[k]) * 0.09;
    apply(cur);
    const moving = Object.keys(t).some(k => Math.abs(t[k] - cur[k]) > .05);
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { onScrollHdr(); if (star && !raf) raf = requestAnimationFrame(tick); };
  if (star) { tick(); addEventListener('resize', kick, { passive: true }); }
  addEventListener('scroll', kick, { passive: true });

  /* Onthullen bij scrollen */
  const rv = document.querySelectorAll('[data-r]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* Tellers (ambities) */
  const counters = document.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = +el.dataset.count; if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), d = 1400;
    const step = now => { const t = Math.min(1, (now - t0) / d); el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }), { threshold: .6 });
    counters.forEach(c => co.observe(c));
  }

  /* Interactieve Moedbox */
  document.querySelectorAll('[data-mb]').forEach(mb => {
    const tabs = [...mb.querySelectorAll('[role=tab]')], panels = [...mb.querySelectorAll('[role=tabpanel]')];
    const show = (i, focus) => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, j) => { p.hidden = i !== j; if (i === j) { p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); } });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', e => {
        const n = tabs.length;
        if (['ArrowDown', 'ArrowRight'].includes(e.key)) { e.preventDefault(); show((i + 1) % n, true); }
        if (['ArrowUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); show((i - 1 + n) % n, true); }
      });
    });
    show(0);
  });

  /* Doneerkaart */
  const give = document.querySelector('[data-give]');
  if (give) {
    const T = 'https://tikkie.me/pay/Stichti7823/';
    const once = [
      ['€5', 'u4HtUAKxYofCmom11FrAYB', 'Samen met dertien anderen maak je één complete Moedbox mogelijk.'],
      ['€10', 'hi59KDygEDJDmjHpjnKQiN', 'Samen met zes anderen maak je één complete Moedbox mogelijk.'],
      ['€25', 'sz7gCqP7v6yyCw5EyxDMMw', 'Samen met twee anderen maak je één complete Moedbox mogelijk.'],
      ['€50', 'tBVSYUcP6xVcQHW37wXrm8', 'Samen met één ander maak je één complete Moedbox mogelijk.'],
      ['€66,70', 'nAbMg3TpSYDmmoRSc5b1b', 'Precies één complete Moedbox voor één kind.', 'wide'],
      ['€100', 'rbHzNfcBE6vBHeacNuscKv', 'Eén complete Moedbox, en een begin aan de volgende.'],
      ['Anders', 'gBe5bdafXnq56cTjtQLdXi', 'Kies zelf je bedrag. Iedere bijdrage telt.']
    ];
    const month = [
      ['€5', '', '€60 per jaar: bijna één complete Moedbox per jaar.'],
      ['€10', '', '€120 per jaar: bijna twee complete Moedboxen per jaar.'],
      ['€25', '', '€300 per jaar: ruim vier complete Moedboxen per jaar.'],
      ['Anders', '', 'Kies zelf je maandbedrag. We regelen het persoonlijk met je.']
    ];
    const chips = give.querySelector('.chips'), what = give.querySelector('.what span'), btn = give.querySelector('.go'),
      fine = give.querySelector('.fine'), calc = give.querySelector('.calc'), bO = give.querySelector('[data-f=once]'), bM = give.querySelector('[data-f=month]');
    let mode = 'once';
    const pick = i => {
      const [a, id, d] = (mode === 'once' ? once : month)[i];
      chips.querySelectorAll('.chip').forEach((c, j) => c.setAttribute('aria-pressed', String(i === j)));
      what.textContent = d;
      if (mode === 'once') {
        btn.href = T + id; btn.firstChild.textContent = a === 'Anders' ? 'Doneer je eigen bedrag ' : 'Doneer ' + a + ' ';
      } else {
        const amt = a === 'Anders' ? 'een eigen bedrag' : a;
        btn.href = 'mailto:info@stichtinggoudenster.nl?subject=' + encodeURIComponent('Maandelijks doneren') + '&body=' + encodeURIComponent('Hallo Stichting Gouden Ster,\n\nIk wil graag maandelijks ' + amt + ' doneren. Willen jullie contact met mij opnemen?\n\nMet vriendelijke groet,\n');
        btn.firstChild.textContent = a === 'Anders' ? 'Word maandelijkse donateur ' : 'Geef ' + a + ' per maand ';
      }
    };
    const render = () => {
      const list = mode === 'once' ? once : month;
      chips.innerHTML = list.map(([a, , , w], i) => `<button type="button" class="chip ${w || ''}" data-i="${i}" aria-pressed="false">${a}</button>`).join('');
      fine.innerHTML = mode === 'once' ? '<span>iDEAL | Wero</span><span>Geverifieerde ontvanger</span><span>Via Tikkie van ABN AMRO</span>' : '<span>Persoonlijk geregeld</span><span>Altijd op te zeggen</span>';
      bO.setAttribute('aria-pressed', String(mode === 'once')); bM.setAttribute('aria-pressed', String(mode === 'month'));
      if (calc) calc.hidden = false;
      pick(mode === 'once' ? 2 : 0);
    };
    chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) pick(+c.dataset.i); });
    bO.addEventListener('click', () => { mode = 'once'; render(); });
    bM.addEventListener('click', () => { mode = 'month'; render(); });
    render();
  }

  /* Vaste doneerknop op de telefoon */
  const sticky = document.getElementById('sticky');
  if (sticky) {
    const anchor = document.querySelector('[data-sticky-after]');
    const upd = () => {
      const after = anchor ? anchor.getBoundingClientRect().bottom < 0 : scrollY > innerHeight * .8;
      const nearEnd = innerHeight + scrollY > document.documentElement.scrollHeight - 220;
      sticky.classList.toggle('show', after && !nearEnd);
    };
    upd(); addEventListener('scroll', upd, { passive: true });
  }

  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
