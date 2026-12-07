/* =====================================================================
   DSSP · SER-SEPRI — «PERÍMETRO VIVO»
   Un solo rAF global. Motor de scroll único que escribe --p (0→1).
   Todo degrada con elegancia si fallan Lenis / anime.js / IntersectionObserver.
   ===================================================================== */

/* Número de WhatsApp (formato internacional sin +). Único lugar donde vive. */
const WHATSAPP_NUMERO = "526646510717";

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  root.classList.add('motor');
  if (!rm) root.classList.add('pinh'); else root.classList.add('rm');

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
  const hayWa = /^\d{10,15}$/.test(WHATSAPP_NUMERO);

  function configurarWhatsApp() {
    const flot = $('#wa-flot');
    if (!hayWa) {
      if (flot) flot.classList.add('oculto');
      const sub = $('#f-enviar'); if (sub) sub.hidden = true;
      const av = $('#f-aviso'); if (av) av.hidden = false;
      $$('[data-wa-msg]').forEach(a => { a.setAttribute('href', '#contacto'); });
      const tel = $('[data-tel]'); if (tel) tel.parentElement.hidden = true;
      return;
    }
    $$('[data-wa-msg]').forEach(a => {
      a.setAttribute('href', waUrl(a.dataset.waMsg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    const btn = $('#wa-btn');
    if (btn) btn.setAttribute('href', waUrl('Hola, vi su página y quiero información sobre seguridad privada'));
    const tel = $('[data-tel]');
    if (tel) tel.textContent = WHATSAPP_NUMERO.replace(/^52(\d{3})(\d{3})(\d{4})$/, '+52 $1 $2 $3');
    if (flot) {
      setTimeout(() => flot.classList.add('abierta'), 4000);
      setTimeout(() => flot.classList.remove('abierta'), 10000);
    }
  }

  /* ---------- Cargador ---------- */
  function iniciarCargador() {
    const cargador = $('#cargador');
    const heroListo = () => root.classList.add('hero-listo');
    if (!cargador) { heroListo(); return; }
    const num = $('#c-num'), txt = $('#c-txt'), prog = $('#c-prog');
    const DUR = 1400;
    const t0 = performance.now();
    let hecho = false;
    function salir() {
      if (hecho) return; hecho = true;
      cargador.classList.add('salida');
      setTimeout(heroListo, 350);
      setTimeout(() => { cargador.classList.add('fin'); revelarGeo(); }, 750);
    }
    function paso(now) {
      if (hecho) return;
      const k = clamp((now - t0) / DUR, 0, 1);
      const e = 1 - Math.pow(1 - k, 2.2);
      const v = Math.round(e * 100);
      if (num) num.textContent = String(v).padStart(3, '0') + '%';
      if (prog) prog.style.strokeDashoffset = String(100 * (1 - e));
      if (txt) txt.textContent = v < 35 ? 'VERIFICANDO ACCESOS…' : v < 80 ? 'SINCRONIZANDO RONDAS…' : 'PERÍMETRO LISTO';
      if (k < 1) requestAnimationFrame(paso); else setTimeout(salir, 120);
    }
    requestAnimationFrame(paso);
    setTimeout(salir, 2200); // tope duro
  }

  /* ---------- Revelados con IntersectionObserver + respaldo por geometría ---------- */
  const revs = $$('[data-reveal]');
  let io = null;
  function mostrar(el) { el.classList.add('in'); if (io) io.unobserve(el); }
  function revelarGeo() {
    const H = window.innerHeight, W = window.innerWidth;
    revs.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < H * 0.98 && r.left < W && r.right > 0) mostrar(el);
    });
  }
  function iniciarRevelados() {
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mostrar(e.target); }),
        { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
      revs.forEach(el => io.observe(el));
    } else { revs.forEach(mostrar); }
    setTimeout(revelarGeo, 2000);
    setTimeout(revelarGeo, 3500);
  }

  /* ---------- Motor de scroll ---------- */
  const scrubs = $$('[data-scrub]');
  const hooks = {};
  let sucio = true;
  const navLinks = $$('.hd-nav a');
  const navSecs = navLinks.map(a => $(a.getAttribute('href')));
  const header = $('#hd');

  function medir() {
    const H = window.innerHeight;
    const y = window.scrollY || root.scrollTop;
    const total = Math.max(1, root.scrollHeight - H);
    root.style.setProperty('--scroll', clamp(y / total, 0, 1).toFixed(4));
    if (header) header.classList.toggle('scrolled', y > H * 0.7);

    scrubs.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -H * 0.5 || r.top > H * 1.5) {
        // fuera de rango: fija el extremo
        const extremo = r.top > 0 ? 0 : 1;
        if (el._p !== extremo && el.dataset.scrub !== 'centro') {
          el._p = extremo; el.style.setProperty('--p', String(extremo));
          if (hooks[el.id]) hooks[el.id](extremo, el);
        } else if (el.dataset.scrub === 'centro' && el._p !== extremo) {
          el._p = extremo; el.style.setProperty('--p', String(extremo));
          if (el._hook) el._hook(extremo);
        }
        return;
      }
      const modo = el.dataset.scrub;
      let p;
      if (modo === 'sticky') {
        const d = r.height - H;
        p = d > 0 ? clamp(-r.top / d, 0, 1) : 0;
      } else if (modo === 'centro') {
        p = clamp((H * 0.55 - r.top) / r.height, 0, 1);
      } else {
        p = clamp((H - r.top) / (H + r.height), 0, 1);
      }
      if (el._p === undefined || Math.abs(p - el._p) > 0.0003) {
        el._p = p;
        el.style.setProperty('--p', p.toFixed(4));
        if (hooks[el.id]) hooks[el.id](p, el);
        if (el._hook) el._hook(p);
      }
    });

    // enlace activo del nav
    if (navLinks.length) {
      let activo = -1;
      navSecs.forEach((s, i) => {
        if (!s) return;
        const r = s.getBoundingClientRect();
        if (r.top < H * 0.4 && r.bottom > H * 0.4) activo = i;
      });
      navLinks.forEach((a, i) => a.classList.toggle('activo', i === activo));
    }
    revelarGeo();
  }

  const marcar = () => { sucio = true; };
  window.addEventListener('scroll', marcar, { passive: true });
  window.addEventListener('resize', marcar);

  /* Hooks por sección */
  // Servicios: panel visible y parallax interno
  hooks['servicios'] = (p, el) => {
    const panels = $$('.srv-panel', el);
    panels.forEach((pn, i) => {
      const d = p * 2 - i;
      pn.style.setProperty('--v', clamp(1.4 - Math.abs(d) * 1.6, 0, 1).toFixed(3));
      pn.style.setProperty('--off', d.toFixed(3));
    });
    const idx = Math.round(p * 2);
    $$('.srv-rail li', el).forEach((li, i) => li.classList.toggle('on', i === idx));
  };
  // Mapa: paso activo
  hooks['mapa'] = (p, el) => {
    const idx = Math.min(3, Math.floor(p * 4));
    const stage = $('.mapa-stage', el);
    if (stage) stage.dataset.paso = String(idx + 1);
    $$('.paso', el).forEach((li, i) => li.classList.toggle('on', i === idx));
    el.classList.toggle('fin', p > 0.9);
  };
  // Presencia: guarda p para el carrusel
  let presP = 0;
  hooks['presencia'] = (p) => { presP = p; };
  // Protocolo: pasos que se encienden al cruzar el centro
  function iniciarProtocolo() {
    const lista = $('.pp-lista');
    if (!lista) return;
    const pasos = $$('.pp', lista);
    lista._hook = () => {
      const H = window.innerHeight;
      pasos.forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top < H * 0.55));
    };
    pasos.forEach((li, i) => li.classList.toggle('on', i === 0));
  }

  /* ---------- Manifiesto: palabras ---------- */
  function iniciarManifiesto() {
    const p = $('#manif-txt');
    if (!p) return;
    const frag = document.createDocumentFragment();
    let n = 0;
    let ultimo = null;
    const crear = (t, k) => {
      const s = document.createElement('span');
      s.className = 'wd' + (k ? ' k' : '');
      s.style.setProperty('--i', String(n++));
      s.textContent = t;
      frag.appendChild(s);
      frag.appendChild(document.createTextNode(' '));
      ultimo = s;
    };
    p.childNodes.forEach(nodo => {
      if (nodo.nodeType === 3) {
        let txt = nodo.textContent;
        const pun = txt.match(/^[.,;:!?]+/);
        if (pun && ultimo) { ultimo.textContent += pun[0]; txt = txt.slice(pun[0].length); }
        txt.split(/\s+/).filter(Boolean).forEach(w => crear(w, false));
      } else if (nodo.nodeType === 1) {
        crear(nodo.textContent, true);
      }
    });
    // los signos de puntuación pegados a una palabra clave viven en el siguiente texto: se unen
    p.textContent = '';
    p.appendChild(frag);
    p.style.setProperty('--n', String(n));
    // mantén el texto accesible completo
    p.setAttribute('aria-label', p.textContent.replace(/\s+/g, ' ').trim());
  }

  /* ---------- Menú móvil ---------- */
  let lenis = null;
  function iniciarMenu() {
    const hamb = $('#hamb'), menu = $('#menu');
    if (!hamb || !menu) return;
    const cerrar = () => {
      hamb.setAttribute('aria-expanded', 'false');
      hamb.setAttribute('aria-label', 'Abrir menú');
      menu.classList.remove('abierto'); menu.setAttribute('aria-hidden', 'true');
      header.classList.remove('menu-on'); root.classList.remove('bloq');
      if (lenis) lenis.start();
    };
    const abrir = () => {
      hamb.setAttribute('aria-expanded', 'true');
      hamb.setAttribute('aria-label', 'Cerrar menú');
      menu.classList.add('abierto'); menu.setAttribute('aria-hidden', 'false');
      header.classList.add('menu-on'); root.classList.add('bloq');
      if (lenis) lenis.stop();
    };
    hamb.addEventListener('click', () => hamb.getAttribute('aria-expanded') === 'true' ? cerrar() : abrir());
    $$('a', menu).forEach(a => a.addEventListener('click', cerrar));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 900) cerrar(); });
  }

  /* ---------- Anclas con Lenis ---------- */
  function iniciarAnclas() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const dest = $(id);
      if (!dest) return;
      if (a.hasAttribute('data-wa-msg') && hayWa) return; // abre WhatsApp
      e.preventDefault();
      if (lenis) lenis.scrollTo(dest, { offset: 0, duration: 1.6 });
      else dest.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
    });
    const arriba = $('#arriba');
    if (arriba) arriba.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
    });
  }

  /* ---------- FAQ ---------- */
  function iniciarFaq() {
    $$('.ac-btn').forEach(b => {
      b.addEventListener('click', () => {
        const abierto = b.getAttribute('aria-expanded') === 'true';
        $$('.ac-btn').forEach(o => { o.setAttribute('aria-expanded', 'false'); o.closest('.ac-item').classList.remove('abierto'); });
        if (!abierto) { b.setAttribute('aria-expanded', 'true'); b.closest('.ac-item').classList.add('abierto'); }
      });
    });
  }

  /* ---------- Spotlight y tilt (solo puntero fino) ---------- */
  function iniciarPuntero() {
    if (!finePointer) return;
    document.addEventListener('pointermove', e => {
      const sp = e.target.closest && e.target.closest('.spot');
      if (sp) {
        const r = sp.getBoundingClientRect();
        sp.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        sp.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
      const tl = e.target.closest && e.target.closest('[data-tilt]');
      if (tl && !rm) {
        const r = tl.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tl.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        tl.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
      }
    }, { passive: true });
    $$('[data-tilt]').forEach(t => t.addEventListener('pointerleave', () => {
      t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg');
    }));
  }

  /* ---------- Escudo 3D del hero: tilt con el puntero ---------- */
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  function iniciarTilt() {
    const hero = $('#inicio');
    if (!hero || !finePointer || rm) return;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tilt.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      tilt.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  }
  function actualizarTilt() {
    const el = $('#e-tilt');
    if (!el) return;
    tilt.x += (tilt.tx - tilt.x) * 0.08;
    tilt.y += (tilt.ty - tilt.y) * 0.08;
    el.style.setProperty('--ry', (tilt.x * 8).toFixed(2) + 'deg');
    el.style.setProperty('--rx', (-tilt.y * 8).toFixed(2) + 'deg');
    const chip = el.querySelector('.chip');
    if (chip) {
      chip.style.setProperty('--sx', (30 + tilt.x * 30).toFixed(1) + '%');
      chip.style.setProperty('--sy', (22 + tilt.y * 30).toFixed(1) + '%');
    }
  }

  /* ---------- Línea tipeada ---------- */
  function iniciarTipeo() {
    const el = $('#tipeo');
    if (!el) return;
    const frases = ['Guardias desarmados', 'Seguridad intramuros', 'Fraccionamientos y condominios'];
    if (rm) {
      let i = 0;
      setInterval(() => { i = (i + 1) % frases.length; el.textContent = frases[i]; }, 2400);
      return;
    }
    let f = 0, c = frases[0].length, borrando = false;
    function paso() {
      const frase = frases[f];
      if (!borrando) {
        c++;
        el.textContent = frase.slice(0, c);
        if (c >= frase.length) { borrando = true; return setTimeout(paso, 2400); }
        return setTimeout(paso, 55);
      }
      c -= 2;
      el.textContent = frase.slice(0, Math.max(0, c));
      if (c <= 0) { borrando = false; c = 0; f = (f + 1) % frases.length; return setTimeout(paso, 250); }
      setTimeout(paso, 25);
    }
    setTimeout(() => { borrando = true; paso(); }, 2400);
  }

  /* ---------- Canvas del hero ---------- */
  const heroState = { visible: true, ctx: null, w: 0, h: 0, dpr: 1, parts: [], off: 0 };
  function iniciarCanvas() {
    const c = $('#hero-canvas');
    if (!c || !c.getContext) return;
    const ctx = c.getContext('2d');
    heroState.ctx = ctx;
    function dim() {
      const hero = $('#inicio');
      const r = hero.getBoundingClientRect();
      heroState.dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroState.w = r.width; heroState.h = r.height;
      c.width = Math.round(r.width * heroState.dpr);
      c.height = Math.round(r.height * heroState.dpr);
      ctx.setTransform(heroState.dpr, 0, 0, heroState.dpr, 0, 0);
      const n = r.width < 700 ? 35 : 80;
      heroState.parts = Array.from({ length: n }, () => nuevaParticula(true));
      if (rm) dibujarCanvas(0);
    }
    function nuevaParticula(inicial) {
      return {
        x: Math.random() * heroState.w,
        y: inicial ? Math.random() * heroState.h : heroState.h + 10,
        v: 0.12 + Math.random() * 0.35,
        s: 1 + Math.random() * 1.5,
        t: Math.random() * 6.28,
        a: Math.random() < 0.22
      };
    }
    dim();
    window.addEventListener('resize', dim);

    const hero = $('#inicio');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        heroState.visible = es[0].isIntersecting;
        hero.classList.toggle('pausado', !heroState.visible);
        const svg = $('.plano', hero);
        if (svg && svg.pauseAnimations) heroState.visible ? svg.unpauseAnimations() : svg.pauseAnimations();
      }, { threshold: 0 }).observe(hero);
    }
  }
  function dibujarCanvas(t) {
    const { ctx, w, h } = heroState;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const hz = h * 0.58, vx = w / 2;
    // suelo en perspectiva
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(91,124,255,0.14)';
    ctx.beginPath();
    const n = 22, gap = w / 10;
    for (let i = -n; i <= n; i++) {
      ctx.moveTo(vx, hz);
      ctx.lineTo(vx + i * gap * 2.2, h);
    }
    ctx.stroke();
    const lineas = 14;
    heroState.off = (heroState.off + (rm ? 0 : 0.006)) % 1;
    for (let k = 0; k < lineas; k++) {
      const f = ((k + heroState.off) / lineas);
      const y = hz + (h - hz) * f * f;
      ctx.strokeStyle = `rgba(91,124,255,${(0.04 + 0.12 * f).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // partículas
    const ps = heroState.parts;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (!rm) { p.y -= p.v; p.x += Math.sin(t / 1800 + p.t) * 0.12; }
      if (p.y < -10) Object.assign(p, nuevaP2());
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 700 + p.t));
      ctx.fillStyle = p.a ? `rgba(255,194,26,${tw.toFixed(2)})` : `rgba(232,236,255,${(tw * 0.8).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.283); ctx.fill();
    }
    // constelación
    ctx.lineWidth = 0.6;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const dx = ps[i].x - ps[j].x, dy = ps[i].y - ps[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 8100) {
          ctx.strokeStyle = `rgba(159,170,214,${(0.22 * (1 - d2 / 8100)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(ps[i].x, ps[i].y); ctx.lineTo(ps[j].x, ps[j].y); ctx.stroke();
        }
      }
    }
  }
  function nuevaP2() {
    return { x: Math.random() * heroState.w, y: heroState.h + 10, v: 0.12 + Math.random() * 0.35, s: 1 + Math.random() * 1.5, t: Math.random() * 6.28, a: Math.random() < 0.22 };
  }

  /* ---------- Carrusel 3D ---------- */
  const car = { ang: 0, drag: 0, pausa: false, dragging: false, visible: false, ring: null, cards: [], last: 0, lx: 0 };
  function iniciarCarrusel() {
    const esc = $('#escena'), ring = $('#ring');
    if (!esc || !ring || rm) return;
    car.ring = ring; car.cards = $$('.tarjeta', ring);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { car.visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(esc);
    } else car.visible = true;
    esc.addEventListener('pointerenter', () => { if (finePointer) car.pausa = true; });
    esc.addEventListener('pointerleave', () => { if (!car.dragging) car.pausa = false; });
    esc.addEventListener('pointerdown', e => { car.dragging = true; car.pausa = true; car.lx = e.clientX; try { esc.setPointerCapture(e.pointerId); } catch (_) {} });
    esc.addEventListener('pointermove', e => {
      if (!car.dragging) return;
      car.drag += (e.clientX - car.lx) * 0.35; car.lx = e.clientX;
    });
    const fin = () => { car.dragging = false; car.pausa = false; };
    esc.addEventListener('pointerup', fin);
    esc.addEventListener('pointercancel', fin);
  }
  function actualizarCarrusel(dt) {
    if (!car.ring || !car.visible) return;
    if (!car.pausa) car.ang += dt * 0.0075; // 360° en 48 s
    const total = car.ang + presP * 140 + car.drag;
    car.ring.style.transform = `rotateY(${total.toFixed(2)}deg)`;
    car.cards.forEach((c, i) => {
      const a = ((72 * i + total) % 360) * Math.PI / 180;
      const frente = Math.cos(a);
      c.firstElementChild.style.setProperty('--sombra', (0.38 * (1 - Math.max(0, frente))).toFixed(2));
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function iniciarFormulario() {
    const form = $('#form');
    if (!form) return;
    const campos = [
      { id: 'f-nombre', err: 'e-nombre', msg: 'Escribe tu nombre para poder atenderte.' },
      { id: 'f-tipo', err: 'e-tipo', msg: 'Elige qué quieres cuidar.' },
      { id: 'f-ubi', err: 'e-ubi', msg: 'Dinos la colonia y la ciudad.' }
    ];
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!hayWa) return;
      let ok = true, primero = null;
      campos.forEach(c => {
        const inp = $('#' + c.id), er = $('#' + c.err), box = inp.closest('.campo');
        const vacio = !inp.value.trim();
        box.classList.toggle('invalido', vacio);
        inp.setAttribute('aria-invalid', vacio ? 'true' : 'false');
        er.textContent = vacio ? c.msg : '';
        if (vacio) { ok = false; if (!primero) primero = inp; }
      });
      if (!ok) { primero.focus(); return; }
      const nombre = $('#f-nombre').value.trim();
      const tipo = $('#f-tipo').value;
      const ubi = $('#f-ubi').value.trim();
      const extra = $('#f-msg').value.trim();
      const texto = `Hola, soy ${nombre}. Quiero cotizar seguridad privada para: ${tipo}. Ubicación: ${ubi}. ${extra ? extra + ' ' : ''}Los encontré en su página web.`;
      const url = waUrl(texto);
      const btn = $('#f-enviar');
      btn.firstChild.textContent = 'Abriendo WhatsApp… ';
      const fb = $('#f-fallback'), nota = $('#f-nota');
      if (fb) fb.href = url;
      if (nota) nota.hidden = false;
      window.open(url, '_blank', 'noopener');
      setTimeout(() => { btn.firstChild.textContent = 'Quiero mi cotización por WhatsApp '; }, 4000);
    });
    campos.forEach(c => {
      $('#' + c.id).addEventListener('input', () => {
        const inp = $('#' + c.id);
        if (inp.value.trim()) { inp.closest('.campo').classList.remove('invalido'); $('#' + c.err).textContent = ''; }
      });
    });
  }

  /* ---------- anime.js (opcional): trazado de calles del hero ---------- */
  function iniciarAnime() {
    if (!window.anime || rm) return;
    try {
      const rutas = $$('.plano .calle');
      window.anime({
        targets: rutas,
        strokeDashoffset: [window.anime.setDashoffset, 0],
        easing: 'easeInOutSine',
        duration: 1800,
        delay: window.anime.stagger(300, { start: 700 })
      });
    } catch (_) { /* respaldo: las calles ya son visibles */ }
  }

  /* ---------- Lenis (slow motion) ---------- */
  function iniciarLenis() {
    if (rm || !window.Lenis) return;
    try {
      lenis = new window.Lenis({ lerp: 0.09 });
      lenis.on('scroll', marcar);
    } catch (_) { lenis = null; }
  }

  /* ---------- Bucle global ---------- */
  let tPrev = 0;
  function bucle(t) {
    const dt = Math.min(64, t - tPrev || 16); tPrev = t;
    if (lenis) lenis.raf(t);
    if (sucio) { sucio = false; medir(); }
    if (heroState.visible && heroState.ctx && !rm) dibujarCanvas(t);
    if (heroState.visible) actualizarTilt();
    actualizarCarrusel(dt);
    requestAnimationFrame(bucle);
  }

  /* ---------- Arranque ---------- */
  function init() {
    configurarWhatsApp();
    iniciarManifiesto();
    iniciarProtocolo();
    iniciarMenu();
    iniciarAnclas();
    iniciarFaq();
    iniciarPuntero();
    iniciarTilt();
    iniciarTipeo();
    iniciarCanvas();
    iniciarCarrusel();
    iniciarFormulario();
    iniciarRevelados();
    iniciarLenis();
    iniciarCargador();
    medir();
    if (!rm) setTimeout(iniciarAnime, 1500);
    requestAnimationFrame(bucle);
    window.addEventListener('load', () => { sucio = true; setTimeout(revelarGeo, 300); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
