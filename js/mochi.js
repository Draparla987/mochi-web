/* Mochi — página de presentación: lo poco que se mueve.
   Sin dependencias ni peticiones a terceros. Todo funciona igual (salvo lo animado) si este archivo no carga. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;

  /* el color de la barra del navegador sigue al tema forzado con ?tema= */
  const forzado = raiz.getAttribute('data-theme');
  if (forzado) $$('meta[name="theme-color"]').forEach(m => { m.removeAttribute('media'); m.content = forzado === 'dark' ? '#17213F' : '#FFF6E6'; });

  /* ---------- menú en pantallas estrechas ---------- */
  const menuBoton = $('.menu-boton'), menu = $('#menu');
  if (menuBoton && menu) {
    const cerrar = () => { menu.classList.remove('abierto'); menuBoton.setAttribute('aria-expanded', 'false'); };
    menuBoton.addEventListener('click', () => {
      const abre = !menu.classList.contains('abierto');
      menu.classList.toggle('abierto', abre); menuBoton.setAttribute('aria-expanded', String(abre));
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('click', e => { if (!e.target.closest('.cabecera')) cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); menuBoton.focus(); } });
  }

  /* ---------- la voz de Mochi (frases grabadas; solo suena al tocar) ---------- */
  const VOZ = {
    hola: ['voz/hola.m4a', '¡Hola! Soy Mochi, tu mochila.'],
    'muy-bien': ['voz/muy-bien.m4a', '¡Muy bien!'],
    genial: ['voz/genial.m4a', '¡Genial!'],
    bravo: ['voz/bravo.m4a', '¡Bravo!'],
    fenomenal: ['voz/fenomenal.m4a', '¡Fenomenal!'],
    increible: ['voz/increible.m4a', '¡Increíble!'],
  };
  let sonando = null;
  function habla(clave, boton) {
    const v = VOZ[clave]; if (!v) return '';
    try {
      if (sonando) { sonando.pause(); sonando.currentTime = 0; }
      const a = new Audio(v[0]); sonando = a;
      if (boton) { boton.classList.add('suena'); a.addEventListener('ended', () => boton.classList.remove('suena'), { once: true }); setTimeout(() => boton.classList.remove('suena'), 2600); }
      const p = a.play(); if (p && p.catch) p.catch(() => boton && boton.classList.remove('suena'));
    } catch (e) { /* sin audio: no pasa nada */ }
    return v[1];
  }
  $$('[data-voz]').forEach(b => { if (!b.classList.contains('vdino')) b.addEventListener('click', () => habla(b.dataset.voz, b)); });

  /* ---------- Mochi grande: salta, cambia de pose y habla ---------- */
  const mochi = $('#mochi-boton'), mochiImg = $('#mochi-img'), dice = $('#mochi-dice'), bocadillo = $('.bocadillo');
  if (mochi && mochiImg && dice) {
    const ANIMOS = ['genial', 'bravo', 'fenomenal', 'muy-bien', 'increible'];
    let toques = 0;
    // la pose contenta se precarga al primer gesto para que el cambio sea inmediato
    const contento = new Image();
    mochi.addEventListener('pointerenter', () => { if (!contento.src) contento.src = 'img/mochi-happy.webp'; }, { once: true });
    mochi.addEventListener('click', () => {
      const clave = toques === 0 ? 'hola' : ANIMOS[(toques - 1) % ANIMOS.length];
      toques++;
      const texto = habla(clave);
      dice.textContent = texto;
      mochiImg.src = clave === 'hola' ? 'img/mochi-wave.webp' : 'img/mochi-happy.webp';
      mochiImg.alt = clave === 'hola' ? 'Mochi saluda con la mano' : 'Mochi salta de alegría';
      if (!quieto.matches) {
        mochi.classList.remove('salta'); void mochi.offsetWidth; mochi.classList.add('salta');
        bocadillo.classList.remove('cambia'); void bocadillo.offsetWidth; bocadillo.classList.add('cambia');
      }
    });
    mochi.addEventListener('animationend', e => { if (e.animationName === 'salta') mochi.classList.remove('salta'); });
  }

  /* ---------- las franjas (el valle, el mapa, el viaje y los talleres): cada figura dice su nombre ---------- */
  const valles = $$('.valle');
  valles.forEach(valle => {
    $$('.vdino', valle).forEach(d => {
      d.setAttribute('aria-label', d.dataset.voz ? 'Mochi: oír su saludo' : `${d.dataset.nombre}: ver su nombre`);
      let t = 0;
      d.addEventListener('click', () => {
        $$('.vdino.dice', valle).forEach(o => { if (o !== d) o.classList.remove('dice'); });
        d.classList.add('dice'); clearTimeout(t); t = setTimeout(() => d.classList.remove('dice'), 2400);
        if (d.dataset.voz) habla(d.dataset.voz);
        if (!quieto.matches) { d.classList.remove('salta'); void d.offsetWidth; d.classList.add('salta'); }
      });
      d.addEventListener('animationend', e => { if (e.animationName === 'dino-salta') d.classList.remove('salta'); });
    });
  });

  /* ---------- huevos que se abren ---------- */
  $$('.huevo').forEach(h => h.addEventListener('click', () => {
    h.setAttribute('aria-pressed', String(h.getAttribute('aria-pressed') !== 'true'));
  }));

  /* ---------- visores de capturas (pestañas) ---------- */
  /* con el tema oscuro, la pantalla de inicio y la portada se enseñan en oscuro, como las ven las apps */
  const temaOscuro = matchMedia('(prefers-color-scheme: dark)');
  const oscuro = () => forzado ? forzado === 'dark' : temaOscuro.matches;
  $$('[data-visor]').forEach(visor => {
    const img = $('.visor-img', visor), pie = $('.visor-pie', visor), tabs = $$('[role="tab"]', visor);
    const srcDe = tab => (oscuro() && tab.dataset.srcOscuro) || tab.dataset.src;
    const elige = (tab, foco) => {
      tabs.forEach(t => { const si = t === tab; t.setAttribute('aria-selected', String(si)); t.tabIndex = si ? 0 : -1; });
      if (foco) tab.focus();
      const src = srcDe(tab);
      if (img.getAttribute('src') === src) return;
      const nueva = new Image();
      img.classList.add('cargando');
      nueva.onload = nueva.onerror = () => { img.src = src; img.alt = tab.dataset.alt; img.classList.remove('cargando'); };
      nueva.src = src;
      pie.textContent = tab.dataset.pie;
    };
    const ponTema = () => { const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true'); if (sel) img.src = srcDe(sel); };
    if (oscuro()) ponTema();
    if (temaOscuro.addEventListener) temaOscuro.addEventListener('change', ponTema);
    else if (temaOscuro.addListener) temaOscuro.addListener(ponTema);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elige(t, false));
      t.addEventListener('keydown', e => {
        const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (n) { e.preventDefault(); elige(tabs[(i + n + tabs.length) % tabs.length], true); }
        else if (e.key === 'Home') { e.preventDefault(); elige(tabs[0], true); }
        else if (e.key === 'End') { e.preventDefault(); elige(tabs[tabs.length - 1], true); }
      });
    });
  });

  /* ---------- claro / oscuro ---------- */
  $$('.comparar').forEach(c => {
    const r = $('input[type="range"]', c);
    const pon = () => c.style.setProperty('--corte', r.value + '%');
    r.addEventListener('input', pon); pon();
  });

  /* ---------- lo que se ve al bajar: aparecer, el pteranodon y los vídeos ---------- */
  const videos = $$('video[data-src]');
  if (!('IntersectionObserver' in window)) {
    $$('.aparece').forEach(e => e.classList.add('visto'));
    valles.forEach(v => v.classList.add('visto'));
    videos.forEach(v => { v.src = v.dataset.src; v.controls = true; });
    return;
  }
  const ver = new IntersectionObserver(entradas => {
    entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); ver.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.aparece').forEach(e => ver.observe(e));
  valles.forEach(v => ver.observe(v));

  /* los vídeos de premio solo se descargan cuando se ven, y se paran al salir */
  const vio = new IntersectionObserver(entradas => {
    entradas.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.getAttribute('src')) { v.src = v.dataset.src; }
        if (quieto.matches) { v.controls = true; return; }
        const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; });
      } else if (!v.paused) v.pause();
    });
  }, { threshold: 0.45 });
  videos.forEach(v => vio.observe(v));
})();
