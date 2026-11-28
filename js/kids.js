/* Kids layer v2: Lenis (smooth scroll), Motion (animation), Howler (sound), React Bits-style effects (click spark, magnet, shiny text) in vanilla JS */
const PLANETS = [
  { n: 'Sun', k: 'sun', s: 'the Sun', fact: 'I am a giant ball of hot, glowing gas. More than a million Earths could fit inside me!' },
  { n: 'Mercury', k: 'mercury', d: 170, t: 9, sz: 22, fact: 'I am the smallest planet and the closest to the Sun. My year lasts only 88 Earth days!' },
  { n: 'Venus', k: 'venus', d: 240, t: 14, sz: 30, fact: 'I am the hottest planet, hotter than a pizza oven. I also spin backwards!' },
  { n: 'Earth', k: 'earth', d: 310, t: 20, sz: 32, fact: 'This is our home! It is the only planet we know that has living things, and water covers most of me.' },
  { n: 'Mars', k: 'mars', d: 380, t: 28, sz: 26, fact: 'I am the Red Planet because of rusty dust. I have the tallest volcano in the solar system!' },
  { n: 'Jupiter', k: 'jupiter', d: 460, t: 40, sz: 56, fact: 'I am the biggest planet. My Great Red Spot is a storm bigger than Earth!' },
  { n: 'Saturn', k: 'saturn', d: 540, t: 52, sz: 62, fact: 'My beautiful rings are made of ice and rock. I am so light I could float in a giant bathtub!' },
  { n: 'Uranus', k: 'uranus', d: 610, t: 64, sz: 38, fact: 'I spin on my side like a rolling ball, and I am pale blue-green and icy cold!' },
  { n: 'Neptune', k: 'neptune', d: 680, t: 80, sz: 38, fact: 'I am the farthest planet and super windy. One year on me is 165 Earth years!' },
];
const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const M = window.Motion;
const ICONS = { 128640: 'rocket', 127776: 'star', 127775: 'star', 127909: 'camera', 127911: 'headphones', 129680: 'planet', 128752: 'satellite', 127757: 'earth', 128218: 'book', 11013: 'arrow-l', 10145: 'arrow-r', 128172: 'chat' };
const FACTS = ['A day on Venus is longer than its year', 'Sunlight takes about 8 minutes to reach Earth', 'Saturn\u2019s rings are mostly ice', 'Jupiter spins so fast its day is about 10 hours', 'Space is silent because it has no air', 'Neptune is the windiest planet', 'The Sun is a star'];

/* ---- Howler: little tones made in code ---- */
function toneUrl(freq, dur = 0.28) {
  const sr = 22050, n = Math.floor(sr * dur), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * freq * i / sr) * 12000 * (1 - i / n) ** 2, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
let pop, chime, muted = false;
if (window.Howl) { pop = new Howl({ src: [toneUrl(520)], format: ['wav'], volume: .5 }); chime = new Howl({ src: [toneUrl(880, .4)], format: ['wav'], volume: .5 }); }
const play = (h, r = 1) => { if (h && !muted) { h.rate(r); h.play(); } };
document.addEventListener('click', (e) => { if (e.target.closest('button,a')) play(pop, 1 + Math.random() * .5); });
let voiceToken = 0;
function say(text, onend) {
  const tok = ++voiceToken;
  if (!('speechSynthesis' in window) || muted) { if (onend) setTimeout(() => tok === voiceToken && onend(), 7000); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.25;
  u.onend = () => tok === voiceToken && onend && onend(); u.onerror = u.onend; speechSynthesis.speak(u);
}
const hush = () => { voiceToken++; if ('speechSynthesis' in window) speechSynthesis.cancel(); };

/* ---- Lenis + scroll progress ---- */
let lenis;
if (window.Lenis && !reduce) { lenis = new Lenis({ duration: 1.2 }); (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0); }
const scrollToEl = (el, off = -140) => (lenis ? lenis.scrollTo(el, { offset: off }) : el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); scrollToEl(el, -80); } }));
addEventListener('scroll', () => { const h = document.documentElement; $('progress').style.transform = `scaleX(${scrollY / Math.max(1, h.scrollHeight - innerHeight)})`; }, { passive: true });

/* ---- Click spark (React Bits style) ---- */
const cols = ['#ffd23f', '#ff6b6b', '#4ee1b6', '#5cc8ff', '#fff'];
function burst(x, y, n, d) {
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i'); s.className = 'spark'; s.style.cssText = `left:${x}px;top:${y}px;background:${cols[k % 5]}`; document.body.append(s);
    const a = Math.random() * 6.28, r = d * (.5 + Math.random());
    s.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => s.remove();
  }
}

/* ---- Hero ---- */
const sky = $('sky');
if (sky) {
  PLANETS.slice(1).forEach((p) => {
    const o = document.createElement('div'); o.className = 'orbit'; o.style.cssText = `width:${p.d}px;height:${p.d}px;--t:${p.t}s`;
    o.innerHTML = `<i style="width:${p.sz}px;height:${p.sz}px"><img src="assets/planets/${p.k}.svg" alt="" /></i>`; sky.prepend(o);
  });
  sky.insertAdjacentHTML('afterbegin', '<img class="sunface" src="assets/planets/sun.svg" alt="" />');
  sky.addEventListener('mousemove', (e) => { const r = sky.getBoundingClientRect(); sky.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 24 + 'px'); sky.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 24 + 'px'); });
  if (M && !reduce) M.animate('#sky .txt', { opacity: [0, 1], y: [30, 0], scale: [.95, 1] }, { duration: .9, easing: [.22, 1, .36, 1] });
}

/* ---- Planet cards + lesson ---- */
const grid = $('planets'), lesson = $('lesson'); let step = -1;
if (grid) {
  grid.innerHTML = PLANETS.map((p, i) => `<button class="pcard" style="--c:${['#ffd23f', '#b9b2c9', '#ffb86b', '#4aa8ff', '#ff6b4a', '#f0b27a', '#f7dc8a', '#7de3e3', '#4d6bff'][i]}" data-i="${i}" aria-label="Meet ${p.n}"><img src="assets/planets/${p.k}.svg" alt="Cartoon ${p.n}" /><h3>${p.n}</h3><small>Tap to hear me!</small></button>`).join('');
  grid.addEventListener('click', (e) => { const b = e.target.closest('.pcard'); if (b) meet(+b.dataset.i); });
}
function meet(i) {
  const p = PLANETS[i]; step = i; closeGuide();
  document.querySelectorAll('.pcard').forEach((c, k) => c.classList.toggle('spot', k === i));
  lesson.hidden = false; $('lesson-title').textContent = `Hi! I am ${p.s || p.n}!`; $('lesson-text').textContent = p.fact; $('lesson-step').textContent = `Planet ${i + 1} of ${PLANETS.length}`;
  play(chime, .8 + i * .08); if (M) M.animate(lesson, { scale: [.9, 1], opacity: [0, 1] }, { type: 'spring', stiffness: 300, damping: 18 });
  scrollToEl(grid.children[i], -200); say($('lesson-title').textContent + ' ' + p.fact);
}
$('start-lesson')?.addEventListener('click', () => { scrollToEl($('meet'), -90); setTimeout(() => meet(0), 700); });
$('lesson-next')?.addEventListener('click', () => meet(Math.min(step + 1, 8)));
$('lesson-prev')?.addEventListener('click', () => meet(Math.max(step - 1, 0)));
$('lesson-say')?.addEventListener('click', () => say($('lesson-title').textContent + ' ' + $('lesson-text').textContent));
$('lesson-close')?.addEventListener('click', () => { lesson.hidden = true; hush(); document.querySelectorAll('.spot').forEach((c) => c.classList.remove('spot')); });
$('mute')?.addEventListener('click', (e) => { muted = !muted; e.currentTarget.innerHTML = `<img src="assets/icons/speaker${muted ? '-off' : ''}.svg" alt="" />Sound ${muted ? 'off' : 'on'}`; if (muted) hush(); });

/* ---- Stats counters, marquee, quiz ---- */
document.querySelectorAll('.stat b').forEach((b) => { const n = +b.dataset.n, d = +(b.dataset.d || 0); let done = 0;
  const run = () => { if (done++) return; if (M && !reduce) M.animate(0, n, { duration: 1.6, easing: 'ease-out', onUpdate: (v) => (b.textContent = v.toFixed(d)) }); else b.textContent = n; };
  new IntersectionObserver((en, ob) => en[0].isIntersecting && (run(), ob.disconnect()), { threshold: .5 }).observe(b); });
const mq = $('marquee-in'); if (mq) { const h = FACTS.map((f) => `<span><img src="assets/icons/star.svg" alt="" />${f}</span>`).join(''); mq.innerHTML = h + h; }
const QUIZ = [['Which planet is the biggest?', ['Mars', 'Jupiter', 'Earth', 'Venus'], 1], ['Which planet is called the Red Planet?', ['Mars', 'Neptune', 'Mercury', 'Saturn'], 0], ['What is in the middle of our solar system?', ['The Moon', 'Earth', 'The Sun', 'A comet'], 2], ['Which planet has big, beautiful rings?', ['Uranus', 'Saturn', 'Mars', 'Venus'], 1]];
let qi = 0, score = 0; const qb = $('quiz-box');
function quiz() {
  if (!qb) return;
  if (qi >= QUIZ.length) { qb.innerHTML = `<h3 class="fun" style="font-size:1.6rem">You got ${score} out of ${QUIZ.length}!</h3><p>${score === QUIZ.length ? 'Perfect! You are a super space explorer.' : 'Good try! Meet the planets again and play once more.'}</p><button class="big-btn" id="q-again">Play again</button>`;
    $('q-again').onclick = () => { qi = score = 0; quiz(); }; if (score === QUIZ.length) burst(innerWidth / 2, innerHeight / 2, 40, 220); return; }
  const [q, o, a] = QUIZ[qi]; qb.innerHTML = `<small style="font-weight:800;color:#6a63a0">Question ${qi + 1} of ${QUIZ.length}</small><h3 class="fun" style="font-size:1.5rem;margin:.3rem 0">${q}</h3>` + o.map((t, i) => `<button class="qopt" data-i="${i}">${t}</button>`).join('');
  if (M) M.animate('.qopt', { opacity: [0, 1], x: [-20, 0] }, { delay: M.stagger(.08) });
  qb.querySelectorAll('.qopt').forEach((b) => (b.onclick = () => {
    if (qb.dataset.lock) return; const ok = +b.dataset.i === a;
    if (ok) { qb.dataset.lock = 1; score++; b.classList.add('ok'); play(chime, 1.2); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 18, 90); say('Great job!'); setTimeout(() => { delete qb.dataset.lock; qi++; quiz(); }, 1300); }
    else { b.classList.add('no'); if (M) M.animate(b, { x: [0, -10, 10, -6, 0] }, { duration: .4 }); say('Try again!'); }
  }));
}
quiz();

/* ---- Reveal animations + shooting stars ---- */
if (M && !reduce) {
  document.querySelectorAll('main > section:not(#sky), .marquee, .site-footer').forEach((el) => { el.style.opacity = 0; M.inView(el, () => { M.animate(el, { opacity: [0, 1], y: [50, 0] }, { duration: .8, easing: [.22, 1, .36, 1] }); }, { margin: '0px 0px -12% 0px' }); });
  document.querySelectorAll('.pcard').forEach((c) => (c.style.opacity = 0)); M.inView(grid, () => M.animate('.pcard', { opacity: [0, 1], y: [40, 0], scale: [.8, 1] }, { delay: M.stagger(.07), type: 'spring', stiffness: 220, damping: 16 }));
  setInterval(() => { const s = document.createElement('i'); s.className = 'star-fall'; s.style.left = Math.random() * 100 + 'vw'; document.body.append(s);
    s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(-300px,420px)', opacity: 0 }], { duration: 1400, easing: 'ease-in' }).onfinish = () => s.remove(); }, 3500);
}

/* ---- Rocket cursor (image) ---- */
const rk = $('rocket'), rimg = $('rocket-img');
if (rk && matchMedia('(hover:hover)').matches) {
  let lx = 0, last = 0, cur = 'rocket';
  addEventListener('mousemove', (e) => {
    rk.style.transform = `translate(${e.clientX - 22}px,${e.clientY - 4}px)`; rimg.style.transform = `rotate(${Math.max(-30, Math.min(30, (e.clientX - lx) * 2))}deg)`; lx = e.clientX;
    if (e.timeStamp - last > 70) { burst(e.clientX, e.clientY + 30, 1, 26); last = e.timeStamp; }
    const t = e.target.closest('[data-cursor-emoji]'), m = t && /&#(\d+);/.exec(t.dataset.cursorEmoji), name = (m && ICONS[m[1]]) || (e.target.closest('a,button') ? 'star' : 'rocket');
    if (name !== cur) { cur = name; rimg.src = `assets/icons/${name}.svg`; }
  });
  addEventListener('click', (e) => burst(e.clientX, e.clientY, 14, 70));
  document.querySelectorAll('.big-btn').forEach((b) => { b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .3}px`; }); b.addEventListener('mouseleave', () => (b.style.translate = '')); });
}

/* ---- Pippa: step-by-step voice guide for the Interactive Lab only ---- */
const labBtns = () => [...document.querySelectorAll('#solar-lab .flex.flex-wrap.items-center.gap-2 button')];
const GUIDE = [
  { t: 'Welcome to the Space Lab!', x: 'This is a real 3D map of space from NASA. I will show you what to do, one step at a time. Press Next when you are ready.', hl: () => document.querySelector('.iframe-container') },
  { t: 'See all 8 planets', x: 'I just opened the All 8 Planets view for you. Look for Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.', hl: () => labBtns()[0], act: () => labBtns()[0]?.click() },
  { t: 'Turn the view', x: 'Now you try. Click and hold inside the picture, then drag your mouse. On a phone, slide your finger. The planets turn around!', hl: () => document.querySelector('.iframe-container') },
  { t: 'Zoom in and out', x: 'Scroll your mouse wheel to zoom close to a planet. On a phone, pinch with two fingers. Scroll back to fly away again.', hl: () => document.querySelector('.iframe-container') },
  { t: 'Meet a planet', x: 'Click any planet in the picture. A box will tell you its name and facts. Try clicking Earth, our home!', hl: () => document.querySelector('.iframe-container') },
  { t: 'Follow Voyager 1', x: 'I opened Voyager 1 for you. It is a little robot spacecraft that flew far away from Earth, and it is still travelling!', hl: () => labBtns()[1], act: () => labBtns()[1]?.click() },
  { t: 'Find faraway worlds', x: 'Now we are looking at Exoplanets. These are planets that circle other stars, very far from our Sun. Drag and zoom to explore them!', hl: () => labBtns()[2], act: () => labBtns()[2]?.click() },
  { t: 'Read more', x: 'A box asks if you want to read about planets on Wikipedia. Press Close to stay here, or Show to read it in a new tab.', hl: () => labBtns()[3], act: () => labBtns()[3]?.click() },
  { t: 'You did it, explorer!', x: 'Great job! You explored planets, a spacecraft and faraway worlds. Press All 8 Planets any time to start again.', hl: () => labBtns()[0], win: 1 },
];
const gp = $('guide-panel'), fab = $('guide-fab'); let gi = 0, auto = false;
function closeGuide() { if (!gp || gp.hidden) return; gp.hidden = true; hush(); document.querySelectorAll('.hint').forEach((e) => e.classList.remove('hint')); window.closeWikiPop?.(); labVisible(); }
function labVisible() { if (fab) fab.hidden = !(inLab && gp.hidden); }
let inLab = false;
if ($('solar-lab') && fab) new IntersectionObserver((en) => { inLab = en[0].isIntersecting; labVisible(); }, { threshold: .1 }).observe($('solar-lab'));
function guide(i) {
  gi = Math.max(0, Math.min(GUIDE.length - 1, i)); visited.add(gi); updateMissions(); const g = GUIDE[gi]; lesson.hidden = true; gp.hidden = false; fab.hidden = true; window.closeWikiPop?.();
  $('g-title').textContent = g.t; $('g-text').textContent = g.x; $('g-count').textContent = `Step ${gi + 1} of ${GUIDE.length}`;
  $('g-dots').innerHTML = GUIDE.map((_, k) => `<i class="${k <= gi ? 'on' : ''}"></i>`).join('');
  document.querySelectorAll('.hint').forEach((e) => e.classList.remove('hint')); const h = g.hl && g.hl(); h && h.classList.add('hint');
  scrollToEl($('solar-lab'), -90); if (g.act) setTimeout(g.act, 500); if (g.win) { play(chime, 1.3); burst(innerWidth / 2, innerHeight / 2, 40, 240); }
  if (M) M.animate(gp, { scale: [.94, 1], opacity: [.6, 1] }, { type: 'spring', stiffness: 300, damping: 20 });
  say(`${g.t}. ${g.x}`, () => { if (auto && gi < GUIDE.length - 1) setTimeout(() => auto && guide(gi + 1), 2500); });
}
$('tour-start')?.addEventListener('click', () => guide(0));
fab?.addEventListener('click', () => guide(gp.dataset.started ? gi : 0));
$('g-next')?.addEventListener('click', () => guide(gi + 1)); $('g-prev')?.addEventListener('click', () => guide(gi - 1));
$('g-say')?.addEventListener('click', () => guide(gi)); $('g-close')?.addEventListener('click', closeGuide);
$('g-auto')?.addEventListener('change', (e) => { auto = e.target.checked; if (auto) guide(gi); else hush(); });
$('g-form')?.addEventListener('submit', (e) => {
  e.preventDefault(); const q = $('g-q').value.toLowerCase().trim(); if (!q) return; $('g-q').value = '';
  const a = /zoom|big|close|scroll|pinch/.test(q) ? 'To zoom, scroll your mouse wheel over the picture, or pinch with two fingers.'
    : /spin|turn|rotate|drag|move/.test(q) ? 'Click and hold inside the picture, then drag to turn the view.'
    : /voyager|spacecraft|robot/.test(q) ? 'Press the Voyager 1 button to follow a spacecraft that left our solar system.'
    : /exo|star|faraway|far/.test(q) ? 'Press Exoplanets 3D to visit planets around other stars.'
    : /planet|earth|mars|jupiter|saturn/.test(q) ? 'Press All 8 Planets, then click a planet in the picture to learn about it.'
    : /wiki|read|more/.test(q) ? 'Press the Wikipedia Notice button, then Show to read a page in a new tab.'
    : 'I am your lab guide! Ask me how to zoom, turn the view, or use Voyager and Exoplanets, or press Next.';
  $('g-ans').textContent = a; say(a);
});

/* ---- v3: missions, intro, scrollspy, parallax, tilt, back-to-top ---- */
const visited = new Set(); let badgeShown = false;
const mDone = [() => visited.has(1), () => visited.has(2) || visited.has(3), () => visited.has(5), () => visited.has(6)];
function updateMissions() {
  const ms = document.querySelectorAll('.mission'); let all = true;
  ms.forEach((m, k) => { const d = mDone[k](); m.classList.toggle('done', d); all = all && d; });
  if (all && !badgeShown && ms.length) { badgeShown = true; $('badge').hidden = false; play(chime, 1.4); burst(innerWidth / 2, innerHeight / 2, 50, 260); if (M) M.animate('#badge', { scale: [.5, 1.1, 1], opacity: [0, 1] }, { duration: .6 }); }
}
document.querySelectorAll('.mission').forEach((m) => m.addEventListener('click', () => guide(+m.dataset.step)));
labBtns().forEach((b, k) => b.addEventListener('click', () => { if (k < 3) { visited.add([1, 5, 6][k]); updateMissions(); } }));
(() => { const it = $('intro'); if (!it) return; const out = () => { it.style.transition = 'opacity .6s'; it.style.opacity = 0; setTimeout(() => it.remove(), 700); };
  if (!M || reduce) return it.remove(); M.animate('#intro img', { scale: [0, 1.15, 1], rotate: [-30, 8, 0] }, { duration: .9 }); M.animate('#intro .wm', { opacity: [0, 1], y: [20, 0] }, { delay: .4, duration: .6 }); setTimeout(out, 1500); setTimeout(() => it.remove(), 3500); })();
const links = [...document.querySelectorAll('.rolex-nav-link')];
const spy = new IntersectionObserver((en) => en.forEach((e) => e.isIntersecting && links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => { const t = document.querySelector(a.getAttribute('href')); t && spy.observe(t); });
const tt = $('totop'); addEventListener('scroll', () => tt.classList.toggle('show', scrollY > 700), { passive: true });
tt.addEventListener('click', () => { if (M) M.animate(tt, { y: [0, -14, 0] }, { duration: .5 }); lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' }); });
grid?.addEventListener('mousemove', (e) => { const c = e.target.closest('.pcard'); if (!c || reduce) return; const r = c.getBoundingClientRect(); c.style.transform = `perspective(600px) rotateY(${((e.clientX - r.left) / r.width - .5) * 16}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 16}deg) translateY(-6px)`; });
grid?.addEventListener('mouseout', (e) => { const c = e.target.closest('.pcard'); c && (c.style.transform = ''); });
if (M && M.scroll && !reduce) { try {
  document.querySelectorAll('.showcase-media').forEach((el) => M.scroll(M.animate(el, { y: [-24, 24], scale: [1.08, 1.08] }, { ease: 'linear' }), { target: el, offset: ['start end', 'end start'] }));
  document.querySelectorAll('.deco').forEach((el, k) => M.scroll(M.animate(el, { y: [0, -260 - k * 120], rotate: [0, 140 + k * 60] }, { ease: 'linear' })));
} catch (err) { console.warn(err); } }
