(() => {
  'use strict';
  const C = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ================= DATOS ================= */
  function mesesJuntos() {
    const a = new Date(C.fechaInicio + 'T00:00:00');
    const h = new Date();
    let m = (h.getFullYear() - a.getFullYear()) * 12 + (h.getMonth() - a.getMonth());
    if (h.getDate() < a.getDate()) m--;
    return Math.max(1, m || 1);
  }
  const MESES = mesesJuntos();
  const TXT_MES = C.textoMeses || (MESES === 1 ? '1 mes' : `${MESES} meses`);
  const hoy = new Date();
  const FECHA = [hoy.getDate(), hoy.getMonth() + 1, hoy.getFullYear()]
    .map((n) => String(n).padStart(2, '0')).join(' · ');

  $$('[data-ella]').forEach((e) => (e.textContent = C.ella));
  $$('[data-yo]').forEach((e) => (e.textContent = C.yo));
  $$('[data-meses]').forEach((e) => (e.textContent = TXT_MES));

  /* ================= LA CANCIÓN ================= */
  const CAN = C.cancion;
  const cancion = new Audio(CAN.archivo);
  cancion.loop = true;
  cancion.preload = 'auto';
  cancion.volume = C.volumenCancion ?? 0.4;
  let sonando = false, abierta = false;

  cancion.addEventListener('play', () => { sonando = true; actualizarUI(); });
  cancion.addEventListener('pause', () => { sonando = false; actualizarUI(); });

  function tocar() {
    cancion.play().catch(() => { /* si el celular la bloquea, queda el botón de play */ });
  }
  function pausar() {
    cancion.pause();
  }
  function alternar() {
    if (sonando) pausar(); else tocar();
  }

  function actualizarUI() {
    $('#sonandoTxt').textContent = sonando ? `♪ ${CAN.titulo}` : abierta ? 'shh... en pausa' : ' ';
    $('#playPausa').textContent = sonando ? '❚❚ pausa' : '▶ play';
    $('#miniTxt').textContent = sonando ? 'pausa' : 'play';
    $('#mini .ondas').classList.toggle('on', sonando);
  }

  $('#mini').addEventListener('click', alternar);
  $('#playPausa').addEventListener('click', alternar);

  /* ================= CORAZONES Y FLORES ================= */
  const capa = $('#capa');
  const COLORES = ['#b794e6', '#8a5cc4', '#ecd28b', '#cfa64a', '#f2e8dc'];
  const CORA = (c) => `<svg viewBox="0 0 20 18"><path d="M10 17C2 11 0 7 0 4.8 0 2 2.2 0 5 0c2 0 3.8 1.2 5 3 1.2-1.8 3-3 5-3 2.8 0 5 2 5 4.8C20 7 18 11 10 17z" fill="${c}"/></svg>`;
  const FLOR = (c) => `<svg viewBox="0 0 20 20"><g fill="${c}">${[0, 72, 144, 216, 288]
    .map((a) => `<ellipse cx="10" cy="5" rx="3.4" ry="4.8" transform="rotate(${a} 10 10)"/>`).join('')}</g><circle cx="10" cy="10" r="2.6" fill="#cfa64a"/></svg>`;
  const azar = (a) => a[Math.floor(Math.random() * a.length)];

  function particula(x, y, fuerza = 1) {
    const e = document.createElement('span');
    e.className = 'part';
    const c = azar(COLORES);
    e.innerHTML = Math.random() < 0.55 ? CORA(c) : FLOR(c === '#cfa64a' ? '#b794e6' : c);
    const s = 12 + Math.random() * 20;
    e.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;` +
      `--x:${(Math.random() - 0.5) * 300 * fuerza}px;--y:${-(120 + Math.random() * 340) * fuerza}px;` +
      `--r:${(Math.random() - 0.5) * 320}deg;--d:${2.4 + Math.random() * 2.2}s`;
    capa.append(e);
    setTimeout(() => e.remove(), 5200);
  }
  function rafaga(el, n, fuerza = 1) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      setTimeout(() => particula(
        r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.5,
        r.top + r.height * 0.4, fuerza), i * 40);
    }
  }

  /* ================= INTRO CON VIDEO ================= */
  const intro = $('#intro'), video = $('#video'), btnPlay = $('#playVideo'), btnSaltar = $('#saltar');
  video.src = C.video;
  video.volume = C.volumenVideo ?? 0.5;
  btnPlay.addEventListener('click', () => {
    video.play().then(() => {
      btnPlay.hidden = true;
      setTimeout(() => btnSaltar.classList.add('ver'), 6000);
    }).catch(() => btnSaltar.classList.add('ver'));
  });
  video.addEventListener('click', () => {
    if (video.paused) { video.play(); btnPlay.hidden = true; } else { video.pause(); btnPlay.hidden = false; }
  });
  video.addEventListener('ended', terminarIntro);
  video.addEventListener('error', () => {
    $('#sinVideo').hidden = false;
    btnPlay.hidden = true;
    btnSaltar.classList.add('ver');
  });
  btnSaltar.addEventListener('click', terminarIntro);
  // abrir con  ...index.html#sin-video  salta directo a la cajita
  if (location.hash === '#sin-video') setTimeout(terminarIntro, 0);

  let introFuera = false;
  function terminarIntro() {
    if (introFuera) return;
    introFuera = true;
    video.pause();
    intro.classList.add('fuera');
    document.body.classList.remove('bloqueado');
    window.scrollTo(0, 0);
    setTimeout(() => intro.remove(), 1000);
  }

  /* ================= LA CAJITA ================= */
  const caja = $('#caja');
  function abrirCaja() {
    if (abierta) return;
    abierta = true;
    tocar(); // se llama dentro del toque para que el celular deje sonar
    caja.classList.add('abierta');
    $('#tocaHint').classList.add('fuera');
    $('#mini').classList.add('ver');
    // clin-clin de la tapa
    setTimeout(() => rafaga(caja, 38, 1.1), 450);
    $('#playPausa').classList.add('ver');
    actualizarUI();
  }
  caja.addEventListener('click', () => {
    if (!abierta) abrirCaja();
    else rafaga(caja, 12, 0.8);
  });

  // mientras suena, la cajita suelta corazoncitos
  let cajaVisible = true;
  new IntersectionObserver(([e]) => (cajaVisible = e.isIntersecting)).observe(caja);
  setInterval(() => {
    if (sonando && abierta && cajaVisible) rafaga(caja, 1, 0.6);
  }, 700);

  /* ================= DIVISORES (ondas) ================= */
  $$('.divisor').forEach((d, k) => {
    let s = '';
    const n = 40;
    for (let i = 0; i < n; i++) {
      const x = 4 + i * 6;
      if (i === n / 2) {
        s += `<path transform="translate(${x - 6} 12) scale(.6)" d="M10 17C2 11 0 7 0 4.8 0 2 2.2 0 5 0c2 0 3.8 1.2 5 3 1.2-1.8 3-3 5-3 2.8 0 5 2 5 4.8C20 7 18 11 10 17z" fill="#b794e6"/>`;
        continue;
      }
      const h = 3 + Math.abs(Math.sin(i * 0.55 + k) * Math.cos(i * 0.21 + k * 2)) * 30;
      s += `<rect x="${x}" y="${20 - h / 2}" width="2.4" height="${h}" rx="1.2" fill="#cfa64a"/>`;
    }
    d.innerHTML = `<svg viewBox="0 0 244 40" aria-hidden="true">${s}</svg>`;
  });

  /* ================= DIBUJO ================= */
  $('#spideyTxt').textContent = C.spidey;

  /* ================= RAZONES ================= */
  let bolsa = [], nRazon = 0;
  const razonEl = $('#razon');
  $('#razonBtn').addEventListener('click', (ev) => {
    if (!bolsa.length) {
      bolsa = C.razones.map((_, i) => i).sort(() => Math.random() - 0.5);
    }
    nRazon++;
    razonEl.classList.remove('pop');
    void razonEl.offsetWidth;
    razonEl.innerHTML = `<small>razón #${nRazon}</small>`;
    razonEl.append(C.razones[bolsa.pop()]);
    razonEl.classList.add('pop');
    rafaga(ev.currentTarget, 8, 0.6);
  });

  /* ================= CARTA ================= */
  $('#cartaSaludo').textContent = C.carta.saludo;
  C.carta.parrafos.forEach((p) => {
    const el = document.createElement('p');
    el.textContent = p;
    $('#cartaTexto').append(el);
  });
  $('#cartaDespedida').textContent = C.carta.despedida;
  $('#cartaFirma').textContent = C.carta.firma;
  $('#sobre').addEventListener('click', (ev) => {
    rafaga(ev.currentTarget, 14, 0.8);
    ev.currentTarget.hidden = true;
    $('#carta').hidden = false;
  });

})();
