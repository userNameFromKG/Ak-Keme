/* =========================================================
   Ак кеме — сборка сцен, параллакс, навигация
   ========================================================= */
(function () {
  'use strict';
  const S = window.Scenery;

  /* ---------------- 1. БАШКЫ БЕТ ---------------- */
  S.mount('h-clouds', S.clouds({
    id: 'hc', seed: 7, shade: '#d6e3ef', light: '#ffffff', opacity: 0.92,
    items: [[180, 150, 380, 70], [760, 95, 300, 50], [1180, 190, 460, 80], [1580, 120, 320, 55], [470, 300, 260, 40]]
  }).svg);

  S.mount('h-far', S.mountains({
    id: 'hf', seed: 11, base: 650, detail: 40,
    peaks: [[60, 320, 260, 300], [470, 400, 300, 250], [820, 300, 220, 280], [1170, 440, 330, 300], [1560, 360, 260, 260]],
    top: '#9fb7d2', bottom: '#d9e5f0', shade: '#5f7b9e', shadeA: 0.5,
    snowH: 200, snowK: 0.62, snowLit: '#ffffff', snowShade: '#c4d4e7', couloirs: 110,
    haze: '#e9f0f5', hazeH: 170, hazeA: 0.95
  }).svg);

  S.mount('h-mid', S.mountains({
    id: 'hm', seed: 23, base: 735, detail: 42,
    peaks: [[-60, 250, 240], [300, 300, 270, 220], [660, 230, 230], [980, 320, 250, 290], [1380, 270, 260], [1760, 240, 240]],
    top: '#7593b4', bottom: '#bfcfe0', shade: '#3f5d82', shadeA: 0.55,
    snowH: 205, snowK: 0.8, snowLit: '#fbfdff', snowShade: '#b3c6dd', couloirs: 90,
    haze: '#e3ecf2', hazeH: 130, hazeA: 0.9
  }).svg);

  const hills = S.mountains({
    id: 'hh', seed: 31, base: 800, detail: 16, floor: 52, exp: 1.05,
    peaks: [[60, 130, 300], [460, 80, 260], [820, 110, 320], [1230, 150, 280], [1620, 110, 260]],
    top: '#6a8a84', bottom: '#a3bbb2', shade: '#35514f', shadeA: 0.45,
    trees: 900, treeColor: '#3f5f59', treeA: 0.7, treeH: 11, treeTh: -0.25,
    haze: '#dbe7ea', hazeH: 60, hazeA: 0.55
  });
  S.mount('h-hills', hills.svg);

  const LAKE_Y = 752;
  S.mount('h-lake', S.lake({
    id: 'hl', y: LAKE_Y, reflect: hills.R, reflectColor: '#3f6466',
    stops: [[0, '#d3e5ee'], [0.08, '#a9cadd'], [0.4, '#7fb0cd'], [1, '#4f88ae']]
  }).svg);

  S.mount('h-lakefx', S.lakeFx({ id: 'hx', y: LAKE_Y, sunX: 330, glints: 170 }).svg);

  S.mount('h-shore', S.forest({
    id: 'hs', seed: 41, base: 905, detail: 10, floor: 6,
    peaks: [[-120, 175, 420, 380], [260, 80, 260], [1500, 120, 360, 300], [1800, 190, 380]],
    zones: [[-260, 330, 60, 40, 120], [1280, 1860, 70, 40, 130]], sub: 0,
    top: '#56756f', bottom: '#46625e', treeA: '#4e6e69', treeB: '#3e5a57', sink: 40
  }).svg);

  S.mount('h-front', S.forest({
    id: 'hfr', seed: 53, base: 930, detail: 8, floor: 20,
    peaks: [[-150, 230, 520, 420], [700, 60, 460], [1300, 180, 470, 300], [1760, 230, 380]],
    zones: [[-260, 160, 16, 170, 430], [1600, 1860, 12, 170, 420]], sub: 0,
    top: '#2f4a46', bottom: '#223835', treeA: '#2d4744', treeB: '#22393a', sink: 24,
    grass: 260, grassColor: '#36524d', rim: '#5d7d74'
  }).svg);

  /* ---------------- 2. ЧЫГАРМА ---------------- */
  S.mount('w-clouds', S.clouds({
    id: 'wc', seed: 3, shade: '#efe6d8', light: '#fffdf8', opacity: 0.85,
    items: [[260, 180, 360, 60], [1300, 140, 420, 70], [800, 260, 240, 40]]
  }).svg);
  S.mount('w-far', S.mountains({
    id: 'wf', seed: 61, base: 800, detail: 24,
    peaks: [[100, 300, 280], [520, 360, 300, 260], [940, 280, 240], [1320, 380, 320, 280], [1720, 300, 260]],
    top: '#c9d4df', bottom: '#efebe4', shade: '#93a6ba', shadeA: 0.4,
    snowH: 200, snowK: 0.6, snowLit: '#ffffff', snowShade: '#dde5ee', couloirs: 80,
    haze: '#f6f1e8', hazeH: 160, hazeA: 1
  }).svg);
  S.mount('w-near', S.mountains({
    id: 'wn', seed: 67, base: 880, detail: 18, floor: 30,
    peaks: [[200, 150, 340], [700, 110, 300], [1150, 170, 320], [1650, 130, 300]],
    top: '#b9c8c3', bottom: '#ece8de', shade: '#7f968f', shadeA: 0.35,
    trees: 600, treeColor: '#8ea49d', treeA: 0.55, treeH: 10,
    haze: '#f4efe6', hazeH: 90, hazeA: 1
  }).svg);
  S.mount('w-ship', `<defs>${S.shipShape('wship')}</defs><use href="#wship" class="w-ship-use"/>`);

  /* ---------------- 3. КААРМАНДАР (ночь) ---------------- */
  S.mount('c-far', S.mountains({
    id: 'cf', seed: 71, base: 790, detail: 24,
    peaks: [[0, 300, 260], [420, 360, 300, 260], [880, 250, 240], [1260, 210, 340, 300], [1700, 300, 260]],
    top: '#2f4366', bottom: '#22324f', shade: '#121c30', shadeA: 0.6,
    snowH: 220, snowK: 0.55, snowLit: '#a9bcda', snowShade: '#5f7398', couloirs: 90,
    haze: '#24375a', hazeH: 120, hazeA: 0.8
  }).svg);
  S.mount('c-near', S.forest({
    id: 'cn', seed: 79, base: 920, detail: 12, floor: 30,
    peaks: [[-100, 200, 480], [700, 90, 420], [1600, 210, 460]],
    zones: [[-260, 380, 50, 60, 220], [1300, 1860, 50, 60, 230], [500, 1100, 30, 30, 70]], sub: 0,
    top: '#162238', bottom: '#0f1828', treeA: '#142035', treeB: '#0e1829', sink: 30
  }).svg);

  /* ---------------- 4. АВТОР ---------------- */
  S.mount('a-clouds', S.clouds({
    id: 'ac', seed: 19, shade: '#e4ebf0', light: '#ffffff', opacity: 0.9,
    items: [[300, 130, 320, 55], [1200, 100, 380, 60]]
  }).svg);
  S.mount('a-far', S.mountains({
    id: 'af', seed: 83, base: 760, detail: 26,
    peaks: [[80, 330, 280], [500, 280, 260], [900, 390, 320, 280], [1340, 300, 260], [1720, 360, 280]],
    top: '#a8bdd1', bottom: '#e8eef2', shade: '#6c87a4', shadeA: 0.45,
    snowH: 200, snowK: 0.65, snowLit: '#ffffff', snowShade: '#cfdcea', couloirs: 90,
    haze: '#f3f2ec', hazeH: 150, hazeA: 1
  }).svg);
  S.mount('a-poplars', S.poplars({
    id: 'ap', seed: 89,
    rows: [[820, 34, 70, 110, -200, 1800], [880, 22, 120, 190, -200, 1800]],
    leafA: '#8fa898', leafB: '#738e80', trunk: '#6b6455', ground: ['#d6dcc6', '#e9e6d6']
  }).svg);

  /* ---------------- СЛАЙДЫ ---------------- */
  const track = document.querySelector('main');
  const sections = Array.from(track.children);
  const COUNT = sections.length;
  const header = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('[data-nav]');
  const counter = document.querySelector('.slide-counter b');
  const prevBtn = document.querySelector('.slide-prev');
  const nextBtn = document.querySelector('.slide-next');
  const progress = document.querySelector('.slide-progress i');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let index = 0;          // текущий слайд (цель)
  let pos = 0;            // анимированная позиция (в слайдах)
  let anim = null;        // {from, to, start, dur}
  const DUR = reduce ? 10 : 1150;
  const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

  function goTo(i, instant) {
    i = Math.max(0, Math.min(COUNT - 1, i));
    if (i === index && !instant) return false;
    index = i;
    if (instant) { pos = i; anim = null; }
    else anim = { from: pos, to: i, start: performance.now(), dur: DUR };
    setActive();
    return true;
  }
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  function setActive() {
    const id = sections[index].id;
    sections.forEach((s, k) => s.classList.toggle('is-active', k === index));
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    document.body.dataset.section = id;
    header.classList.toggle('scrolled', index > 0);
    if (counter) counter.textContent = String(index + 1).padStart(2, '0');
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === COUNT - 1;
    if (progress) progress.style.transform = `scaleX(${(index + 1) / COUNT})`;
    history.replaceState(null, '', '#' + id);
  }

  /* --- колесо мыши: один жест = один слайд --- */
  let lastWheel = 0, gestureUsed = false;
  function canScrollInside(el, dir) {
    const box = el && el.closest('.container');
    if (!box || box.scrollHeight <= box.clientHeight + 2) return false;
    return dir > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 2;
  }
  window.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const now = performance.now();
    if (now - lastWheel > 220) gestureUsed = false;   // пауза → новый жест
    lastWheel = now;
    // если внутри слайда есть прокручиваемый блок (маленький экран) — даём ему прокрутиться
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && canScrollInside(e.target, Math.sign(d))) return;
    e.preventDefault();
    if (Math.abs(d) < 3 || anim || gestureUsed) return;
    gestureUsed = true;
    d > 0 ? next() : prev();
  }, { passive: false });

  /* --- клавиатура --- */
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' && e.target.closest && e.target.closest('button, a')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(COUNT - 1); }
  });

  /* --- свайп на сенсорных экранах --- */
  let tx0 = 0, ty0 = 0;
  window.addEventListener('touchstart', (e) => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) dx < 0 ? next() : prev();
  }, { passive: true });

  /* --- ссылки меню, точки, кнопки --- */
  navLinks.forEach((a) => a.addEventListener('click', (e) => {
    const k = sections.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (k < 0) return;
    e.preventDefault();
    header.classList.remove('open');
    goTo(k);
  }));
  document.querySelectorAll('a[href^="#"]:not([data-nav])').forEach((a) => a.addEventListener('click', (e) => {
    const k = sections.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (k < 0) return;
    e.preventDefault();
    goTo(k);
  }));
  prevBtn && prevBtn.addEventListener('click', prev);
  nextBtn && nextBtn.addEventListener('click', next);
  const burger = document.querySelector('.burger');
  burger && burger.addEventListener('click', () => header.classList.toggle('open'));

  /* ---------------- ПАРАЛЛАКС ---------------- */
  const layers = Array.from(document.querySelectorAll('[data-speed]')).map((el) => ({
    el,
    speed: parseFloat(el.dataset.speed) || 0,
    mx: parseFloat(el.dataset.mx || 0),
    drift: parseFloat(el.dataset.drift || 0),
    i: sections.indexOf(el.closest('section'))
  }));
  const heroContent = document.querySelector('.hero-content');
  const hint = document.querySelector('.scroll-hint');

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = e.clientX / innerWidth - 0.5;
    mouse.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const boat = document.getElementById('hx-boat');
  const SHIP_DUR = 95000;

  function frame(t) {
    if (anim) {
      const k = Math.min(1, (performance.now() - anim.start) / anim.dur);
      pos = anim.from + (anim.to - anim.from) * ease(k);
      if (k >= 1) { pos = anim.to; anim = null; }
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const vw = innerWidth;

    track.style.transform = `translate3d(${(-pos * vw).toFixed(2)}px,0,0)`;

    for (const L of layers) {
      const off = (pos - L.i) * vw;              // смещение слайда относительно экрана
      if (Math.abs(off) > vw * 1.05) continue;   // слайд вне экрана
      let x = off * L.speed + mouse.x * L.mx;
      const y = mouse.y * L.mx * 0.4;
      if (L.drift && !reduce) x += Math.sin(t * 0.00004 * L.drift) * 70;
      L.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    }

    if (heroContent && pos < 1.05) {
      heroContent.style.transform = `translate3d(${(pos * vw * 0.45).toFixed(1)}px,0,0)`;
      heroContent.style.opacity = Math.max(0, 1 - pos * 1.6).toFixed(3);
      if (hint) hint.style.opacity = Math.max(0, 1 - pos * 4).toFixed(3);
    }

    if (boat && pos < 1.05) {
      const p = ((t + SHIP_DUR * 0.32) % SHIP_DUR) / SHIP_DUR;
      const x = -300 + p * 2200;
      const bob = Math.sin(t * 0.0012) * 0.8;
      boat.setAttribute('transform', `translate(${x.toFixed(1)},${(778 + bob).toFixed(2)}) scale(.52)`);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- МААНИЛҮҮ ОКУЯЛАР ---------------- */
  const evBtns = Array.from(document.querySelectorAll('.events-line button'));
  const evText = document.querySelector('.events-text');
  function showEvent(btn) {
    evBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
    evText.textContent = btn.dataset.text;
    evText.style.animation = 'none'; void evText.offsetWidth; evText.style.animation = '';
  }
  evBtns.forEach((b) => b.addEventListener('click', () => showEvent(b)));
  if (evBtns.length) showEvent(evBtns[0]);

  /* браузер не должен сам прокручивать страницу (якоря, фокус по Tab) */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const resetScroll = () => {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    sections.forEach((s) => { if (s.scrollLeft || s.scrollTop) { s.scrollLeft = 0; s.scrollTop = 0; } });
  };
  window.addEventListener('scroll', resetScroll, true);
  // Tab-фокус на элементе другого слайда → переходим на этот слайд
  document.addEventListener('focusin', (e) => {
    const k = sections.findIndex((s) => s.contains(e.target));
    if (k >= 0 && k !== index) goTo(k);
    resetScroll();
  });

  /* ---------------- СТАРТ ---------------- */
  const start = sections.findIndex((s) => '#' + s.id === location.hash);
  resetScroll();
  goTo(start > 0 ? start : 0, true);
  window.addEventListener('load', resetScroll);
  window.addEventListener('load', () => document.body.classList.add('loaded'));
  requestAnimationFrame(frame);
})();
