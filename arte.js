// Todo lo que se dibuja: retratos por piezas (SVG) y terreno pintado (canvas).
{
  let serie = 0;
  const mezcla = (h, q) => { const n = parseInt(h.slice(1), 16), f = q < 0 ? 0 : 255, t = Math.abs(q), c = d => Math.round(((n >> d) & 255) * (1 - t) + f * t); return `rgb(${c(16)},${c(8)},${c(0)})`; };

  // ---- Retratos. La luz entra por la izquierda; media cara queda en sombra.
  function retrato(a) {
    const R = D.RAZA[a.raza] || D.RAZA.humano, i = 'r' + (++serie), piel = R.piel[a.piel % R.piel.length], h = D.TINTE[a.color], r = D.ROPA[a.ropa], N = '#0c0806';
    const pO = mezcla(piel, -.5), pL = mezcla(piel, .16), hL = mezcla(h, .22), hO = mezcla(h, -.45), rO = mezcla(r, -.55), rL = mezcla(r, .16);
    const ancho = { enano: 1.16, orco: 1.14, mediano: 1.04, elfo: .93 }[a.raza] || 1, capucha = a.tocado === 1, barba = a.barba || a.raza === 'enano';
    const metal = `url(#${i}m)`;
    const arma = ['',
      `<path d="M80 100V74h5v26z" fill="#3b271a"/><path d="M75 74h15v-3H75z" fill="#a8843f"/><path d="M79.500 71V52l3-8 3 8v19z" fill="${metal}"/>`,
      `<path d="M84 100 82 26h4l2 74z" fill="#3d2a1c"/><path d="M84 28q-9-6-5-15 1 6 5 7 4-1 5-7 4 9-5 15z" fill="#5a3f28"/><circle cx="84" cy="14" r="4.500" fill="#8fd0c4"/><circle cx="84" cy="14" r="10" fill="#8fd0c4" opacity=".22"/>`,
      `<path d="M81 100V66h5v34z" fill="#3b271a"/><path d="M72 66h23v-3.500H72z" fill="#a8843f"/><path d="M80 62.500V14l3.500-8L87 14v48.500z" fill="${metal}"/><path d="M83.500 62V12" stroke="#4a5054" stroke-width="1"/>`,
      `<path d="M74 6q22 40 2 92" fill="none" stroke="#4a3220" stroke-width="4"/><path d="M74 6q22 40 2 92" fill="none" stroke="#8a6238" stroke-width="1.200"/><path d="M74 6l2 92" stroke="#cbbf9f" stroke-width=".6"/>`,
      `<path d="M83 100V14h4v86z" fill="#3d2a1c"/><path d="M83 18Q66 10 64 34q-1 5 2 9 6-10 17-9z" fill="${metal}"/><path d="M64 34q-1 5 2 9l2-3q-2-3-1-8z" fill="#eee"/>`][a.arma] || '';
    const T = (x, y, s) => `transform="translate(${x} ${y}) scale(${s} 1) translate(${-x} ${-y})"`;
    // Pelo de atrás, mechones y frente
    const detras = capucha ? '' : { 2: `<path d="M35 30Q28 54 30 78q20 8 40 0 2-24-5-48z" fill="${hO}"/><path d="M34 40q-4 20-2 36M66 40q4 20 2 36" stroke="${h}" stroke-width="2" fill="none"/>`, 3: `<path d="M60 32q12 10 10 28t-6 26l-6-2q6-14 5-26t-7-20z" fill="${hO}"/><path d="M66 50l4 5-6 5 5 6-6 5 4 6" stroke="${h}" stroke-width="1.800" fill="none"/>`, 5: `<g fill="${hO}"><circle cx="35" cy="36" r="8"/><circle cx="65" cy="36" r="8"/><circle cx="33" cy="47" r="7"/><circle cx="67" cy="47" r="7"/><circle cx="35" cy="57" r="6"/><circle cx="65" cy="57" r="6"/></g>` }[a.pelo] || '';
    const cuero = [
      `<path d="M37 34q0-13 13-13t13 13q-4-6-13-6t-13 6z" fill="${h}" opacity=".28"/>`,
      `<path d="M36 40q-3-22 14-22t14 22q-2-7-5-10-8 3-16-1-5 4-7 11z" fill="${h}"/><path d="M39 31q4-9 12-10M45 29q3-6 9-7" stroke="${hL}" stroke-width="1" fill="none"/>`,
      `<path d="M35 52q-5-35 15-35t15 35q-2-14-6-21-5-4-9-6-5 2-9 6-4 7-6 21z" fill="${h}"/><path d="M50 19q-9 3-12 18M48 21q-7 5-9 20M52 20q9 4 11 18" stroke="${hL}" stroke-width=".9" fill="none"/>`,
      `<path d="M36 38q-2-20 14-20t14 20q-3-8-14-10-11 2-14 10z" fill="${h}"/><path d="M39 32q5-9 13-11M45 28q4-5 11-5" stroke="${hL}" stroke-width=".9" fill="none"/>`,
      `<path d="M46 28q-3-15 6-20 0 4 3 7 0 7-3 13z" fill="${h}"/><path d="M49 26q-1-9 3-14" stroke="${hL}" stroke-width="1" fill="none"/>`,
      `<g fill="${h}"><circle cx="40" cy="27" r="6"/><circle cx="48" cy="22" r="6.500"/><circle cx="57" cy="23" r="6"/><circle cx="62" cy="30" r="5"/><circle cx="37" cy="34" r="4"/></g><path d="M38 26q3-3 5 0M46 21q3-3 5 0M56 22q3-2 4 1" stroke="${hL}" stroke-width="1" fill="none"/>`][a.pelo];
    const orejas = capucha ? '' : a.raza === 'elfo' ? `<path d="M38 41 23 27q2 13 15 21z" fill="${pL}"/><path d="M36 42 27 32q3 7 9 12z" fill="${pO}"/><path d="M62 41 77 27q-2 13-15 21z" fill="${pO}"/>` : `<path d="M38 39q-5-2-4 4t5 6z" fill="${piel}"/><path d="M62 39q5-2 4 4t-5 6z" fill="${pO}"/>`;
    const barbas = barba ? `<path d="M37.500 45q1 7 5 8 3-2 7.500-2t7.500 2q4-1 5-8 2 14-3 21-4 7-9.500 ${a.raza === 'enano' ? 19 : 9}-5.500-${a.raza === 'enano' ? 12 : 2}-9.500-9-5-7-3-21z" fill="${h}"/><path d="M41 53q1 9 6 16M46 56q0 8 3 15M55 56q1 7-3 14M59 53q0 8-5 15" stroke="${hL}" stroke-width=".8" fill="none"/><path d="M50 56h9l3-10q2 13-3 20-4 6-9 8z" fill="${N}" opacity=".35"/>` : '';
    const cuernos = a.raza === 'tiefling' ? `<path d="M41 27Q27 22 27 6q-8 20 9 30z" fill="#4a3a35"/><path d="M59 27q14-5 14-21 8 20-9 30z" fill="#2a1f1d"/><path d="M28 14l-4 3M30 20l-5 4M34 25l-4 5" stroke="#8b7568" stroke-width="1"/>` : '';
    const colmillos = a.raza === 'orco' ? `<path d="M43.500 57l1-6 2 6zM56.500 57l-1-6-2 6z" fill="#e4d8b8"/>` : '';
    const ojo = capucha || a.raza === 'tiefling' ? '#f0c060' : a.raza === 'elfo' ? '#a9d3c0' : a.raza === 'orco' ? '#d9a441' : '#d8cdb6';
    const cara = `<g ${T(50, 40, ancho)}>${orejas}<path d="M37 37q0-15 13-15t13 15l-1.300 11Q59 58 50 63 41 58 38.300 48z" fill="${piel}"/>
      <path d="M50 22q13 0 13 15l-1.300 11Q59 58 50 63l2-9 1-5-2.500-1L50 38z" fill="${N}" opacity=".5"/><path d="M38.500 45q3 2 5 8l2 7q-6-4-7-12z" fill="${N}" opacity=".22"/><path d="M40 33q3-7 9-8-2 5-2 9z" fill="${pL}" opacity=".6"/>
      <path d="M38.500 38.500q5-3 10 .8l-.8 4q-4-2-8-.8zM61.500 38.500q-5-3-10 .8l.8 4q4-2 8-.8z" fill="${N}" opacity=".62"/><ellipse cx="44.300" cy="41" rx="1.700" ry=".95" fill="${ojo}"/><ellipse cx="55.700" cy="41" rx="1.600" ry=".85" fill="${ojo}" opacity=".85"/><circle cx="44.500" cy="41" r=".75" fill="${N}"/><circle cx="55.500" cy="41" r=".7" fill="${N}"/>
      <path d="M39 37q5-2.500 9.500.6M61 37q-5-2.500-9.500.6" stroke="${hO}" stroke-width="1.500" fill="none"/><path d="M49.500 40l-1.800 8.500q1.500 1.500 3 1" stroke="${pO}" stroke-width="1" fill="none"/>
      <path d="M45.500 54.800q4.500-1.300 9 0" stroke="${N}" stroke-width="1.200" fill="none"/><path d="M47.500 57.200q2.500.8 5 0" stroke="${pO}" stroke-width=".9" fill="none"/>${colmillos}${barbas}${capucha ? '' : cuero}</g>`;
    const tocado = ['',
      `<path d="M50 5Q24 9 25 44q0 15 7 27l8 2q-7-14-6-28 2-19 16-19t16 19q1 14-6 28l8-2q7-12 7-27Q76 9 50 5z" fill="${r}"/><path d="M50 5q26 4 25 39 0 15-7 27l-8 2q7-14 6-28-2-19-16-19z" fill="${N}" opacity=".45"/><path d="M34 45q2-19 16-19t16 19q-1-3-3-6-6-4-13-4t-13 4q-2 3-3 6z" fill="${N}" opacity=".78"/><path d="M47 8Q30 13 29 40" stroke="${rL}" stroke-width="1.200" fill="none"/>`,
      `<path d="M34 41q-1-25 16-26 17 1 16 26l-5-3-8-2v14l-3 4-3-4V36l-8 2z" fill="${metal}"/><path d="M50 15q17 1 16 26l-5-3-8-2v14l-3 4z" fill="${N}" opacity=".42"/><path d="M34 37q16-7 32 0" stroke="#a8843f" stroke-width="1.800" fill="none"/><path d="M50 15v21" stroke="#dfe4e6" stroke-width="1"/>`,
      `<path d="M20 36q9-6 18-7Q40 10 55 3q-2 6 2 10 5 6 5 16 10 1 18 7-14 4-30 4t-30-4z" fill="${rO}"/><path d="M38 29Q40 10 55 3q-4 8-6 25z" fill="${rL}" opacity=".55"/><path d="M38 29q12 4 24 0l.5 3q-12 4-25 0z" fill="#a8843f"/><path d="M36 38q14 5 28 0l-1 5q-13-3-26 0z" fill="${N}" opacity=".5"/>`,
      `<path d="M36.500 34q13.500-6 27 0" stroke="#c9a25a" stroke-width="2" fill="none"/><path d="M50 26l3 4-3 5-3-5z" fill="#a3231f" stroke="#e2c27c" stroke-width=".7"/>`][a.tocado] || '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200" aria-hidden="true"><defs><radialGradient id="${i}f" cx=".32" cy=".35" r=".8"><stop offset="0" stop-color="#6e5238"/><stop offset=".55" stop-color="#2e2018"/><stop offset="1" stop-color="#0f0a08"/></radialGradient><linearGradient id="${i}m" x1="0" x2="1"><stop offset="0" stop-color="#d9dcda"/><stop offset=".5" stop-color="#878e90"/><stop offset="1" stop-color="#454b4e"/></linearGradient><linearGradient id="${i}r" x1="0" x2="1" y2=".4"><stop offset="0" stop-color="${rL}"/><stop offset=".5" stop-color="${r}"/><stop offset="1" stop-color="${rO}"/></linearGradient><filter id="trazo" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.700"/></filter></defs>
      <rect width="100" height="100" fill="url(#${i}f)"/><g filter="url(#trazo)">${arma}${detras}<path d="M42 54h16v18H42z" fill="${pO}"/><path d="M6 104q1-26 20-30l16-6q8 7 16 0l16 6q19 4 20 30z" fill="url(#${i}r)"/><path d="M42 68q8 7 16 0l5 3q-13 16-26 0z" fill="${rO}"/><path d="M27 75q-6 12-5 28M36 73q4 14 3 30M73 75q6 12 5 28M62 74q-3 14-2 30" stroke="${N}" stroke-width="1.300" opacity=".5" fill="none"/><path d="M10 88q5-12 17-13" stroke="${rL}" stroke-width="1.300" fill="none"/><circle cx="50" cy="78" r="3.200" fill="#a8843f"/><circle cx="49.300" cy="77.300" r="1.300" fill="#ecd08c"/>${cuernos}${cara}<g ${T(50, 40, ancho)}>${tocado}</g></g></svg>`;
  }
  const calavera = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><defs><radialGradient id="f" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#7d1d18"/><stop offset="1" stop-color="#1c0705"/></radialGradient></defs><rect width="100" height="100" fill="url(#f)"/><path d="M50 16q-29 0-29 28 0 13 9 19l2 13q18 8 36 0l2-13q9-6 9-19 0-28-29-28z" fill="#d8caa6"/><path d="M50 16q29 0 29 28 0 13-9 19l-2 13q-9 4-18 4z" fill="#0c0806" opacity=".32"/><path d="M29 45q8-6 16 1-1 11-9 11-7-1-7-12zM71 45q-8-6-16 1 1 11 9 11 7-1 7-12zM50 55l-5 9h10z" fill="#160b08"/><path d="M38 69v8M44 70v9M50 71v9M56 70v9M62 69v8" stroke="#160b08" stroke-width="1.800"/></svg>`;

  // ---- Terreno
  let grano = null;
  function textura() {
    if (grano) return grano;
    const n = 192, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n), r = L.azar(77), v = [];
    for (const k of [6, 16, 48]) v.push([k, Array.from({ length: k * k }, () => r())]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let s = r() * .5; for (const [k, m] of v) { const a = x / n * k, b = y / n * k, i = a | 0, j = b | 0, u = a - i, w = b - j, q = (p, t) => m[(t % k) * k + p % k]; s += (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; }
      const z = (s / 3.5 - .5) * 2, p = (y * n + x) * 4; d.data[p] = d.data[p + 1] = d.data[p + 2] = z > 0 ? 255 : 0; d.data[p + 3] = Math.min(255, Math.abs(z) * 105);
    }
    g.putImageData(d, 0, 0); return grano = c;
  }
  const SUELO = { cueva: '#74634f', calabozo: '#77705f', salon: '#8a7c68', dormitorio: '#70492b', patio: '#7d7562', bosque: '#4d5a33' };
  const ROCA = { cueva: '#2a211b', calabozo: '#211e1c', salon: '#241a18', dormitorio: '#21160f', patio: '#262b1d', bosque: '#26301b' };

  function pieza(g, o, s, r) {
    // Dibuja en una casilla de 1x1 con la luz arriba a la izquierda
    const F = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); }, S = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    const C = (x, y, q) => { g.moveTo(x + q, y); g.arc(x, y, q, 0, 7); }, B = (x, y, w, h, q = .04) => g.roundRect(x, y, w, h, q), P = l => { l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const esfera = (x, y, q, a, b) => { const d = g.createRadialGradient(x - q * .4, y - q * .4, q * .1, x, y, q); d.addColorStop(0, a); d.addColorStop(1, b); return d; };
    const sombra = f => { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = s * .16; g.shadowOffsetX = s * .07; g.shadowOffsetY = s * .09; f(); g.restore(); };
    const lin = (x0, y0, x1, y1, a, b) => { const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, a); d.addColorStop(1, b); return d; };
    const luz = (x, y, q, c) => { g.save(); g.globalCompositeOperation = 'lighter'; const d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, c); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); g.restore(); };
    const H = {
      columna() { sombra(() => F('#8f8676', () => B(.08, .08, .84, .84, .05))); F(lin(.1, .1, .9, .9, '#b0a68f', '#5f574a'), () => B(.11, .11, .78, .78, .04)); F(esfera(.5, .5, .33, '#efe6cf', '#736a59'), () => C(.5, .5, .33)); S('rgba(30,22,16,.6)', .02, () => C(.5, .5, .25)); },
      arbol() { const l = (q, n) => { for (let i = 0; i <= 36; i++) { const a = i / 36 * 6.283, z = q * (1 + .1 * Math.sin(a * n) + .07 * Math.sin(a * 11 + n)); g.lineTo(.5 + Math.cos(a) * z, .5 + Math.sin(a) * z); } }; const n = 5 + Math.floor(r() * 3); sombra(() => F('#1f2c14', () => l(.47, n))); F(esfera(.5, .5, .42, '#6d8038', '#2b3c1a'), () => l(.4, n + 1)); for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = r() * .3; F(r() < .5 ? 'rgba(150,165,80,.35)' : 'rgba(12,20,6,.35)', () => C(.5 + Math.cos(a) * d, .5 + Math.sin(a) * d, .03 + r() * .05)); } },
      roca() { const l = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = .34 + r() * .1; l.push([.5 + Math.cos(a) * q, .5 + Math.sin(a) * q * .92]); } sombra(() => F('#5a5147', () => P(l))); F(lin(.15, .1, .85, .9, '#a89c88', '#453d35'), () => P(l)); const c = [.44, .42]; F('rgba(235,225,200,.25)', () => P([c, l[4], l[5], l[6]])); F('rgba(10,6,4,.32)', () => P([c, l[0], l[1], l[2]])); S('rgba(15,10,6,.55)', .018, () => { for (const k of [1, 3, 6]) { g.moveTo(...c); g.lineTo(...l[k]); } }); },
      estalagmita() { for (const [x, y, q] of [[.4, .42, .32], [.7, .7, .2]]) { sombra(() => F('#4b4036', () => C(x, y, q))); for (let i = 0; i < 4; i++) F(['#64574a', '#83745f', '#a3937a', '#d8c9a8'][i], () => C(x - i * .015, y - i * .015, q * (1 - i * .27))); } },
      mesa() { sombra(() => F('#50321c', () => B(.08, .18, .84, .64))); F(lin(0, .2, 0, .8, '#9a6a3c', '#643f22'), () => B(.1, .2, .8, .6, .03)); S('rgba(35,18,8,.6)', .015, () => { for (const y of [.35, .5, .65]) { g.moveTo(.1, y); g.lineTo(.9, y); } }); F('#d8caa6', () => B(.24, .3, .2, .16, .01)); F('#a8843f', () => C(.68, .56, .07)); F('#5e1512', () => C(.68, .56, .045)); },
      cama() { sombra(() => F('#3f2614', () => B(.14, .05, .72, .9))); F('#d9ccb0', () => B(.19, .1, .62, .8)); F('#efe5cd', () => B(.26, .13, .48, .19, .06)); F(lin(.2, 0, .8, 0, '#8f2b24', '#4d110e'), () => B(.19, .38, .62, .53)); F('#c4b694', () => B(.19, .36, .62, .08, .02)); S('rgba(20,5,4,.45)', .02, () => { g.moveTo(.35, .46); g.quadraticCurveTo(.4, .7, .32, .9); g.moveTo(.62, .46); g.quadraticCurveTo(.55, .7, .66, .9); }); },
      cofre() { sombra(() => F('#4b2d17', () => B(.13, .24, .74, .54, .06))); F(lin(0, .24, 0, .78, '#99653a', '#4d2e18'), () => B(.15, .26, .7, .5, .05)); F('#c9a25a', () => { B(.22, .24, .08, .54, .01); B(.7, .24, .08, .54, .01); }); S('#23140a', .025, () => { g.moveTo(.15, .47); g.lineTo(.85, .47); }); F('#e2c27c', () => B(.43, .4, .14, .17, .02)); F('#23140a', () => C(.5, .48, .025)); },
      altar() { sombra(() => F('#4a443b', () => B(.05, .18, .9, .64))); F(lin(0, .2, 0, .8, '#a59b86', '#5e564a'), () => B(.08, .21, .84, .56, .02)); F('rgba(105,14,10,.85)', () => { C(.5, .47, .13); C(.58, .56, .07); B(.51, .55, .035, .25, .01); }); S('rgba(30,22,16,.7)', .018, () => C(.5, .48, .21)); for (const x of [.18, .82]) { F('#efe3bf', () => C(x, .34, .05)); F('#ffcf6a', () => C(x, .34, .022)); luz(x, .34, .75, 'rgba(190,95,25,.4)'); } },
      barril() { for (const [x, y, q] of [[.32, .33, .23], [.7, .42, .21], [.42, .72, .22]]) { sombra(() => F('#3f2614', () => C(x, y, q))); F(esfera(x, y, q, '#b07c48', '#5b3a20'), () => C(x, y, q * .88)); S('#2b2520', .03, () => C(x, y, q * .8)); S('rgba(35,18,8,.55)', .012, () => { for (const d of [-.3, 0, .3]) { g.moveTo(x + d * q, y - q * .7); g.lineTo(x + d * q, y + q * .7); } }); } },
      escombro() { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, d = i ? .27 : 0, x = .5 + Math.cos(a) * d, y = .5 + Math.sin(a) * d, q = .1 + r() * .08, t = r() * 3, l = [0, 1, 2, 3, 4].map(k => [x + Math.cos(t + k * 1.257) * q, y + Math.sin(t + k * 1.257) * q]); sombra(() => F('#5b5346', () => P(l))); F(lin(x - q, y - q, x + q, y + q, '#aa9f8a', '#544b40'), () => P(l)); } },
      estanteria() { sombra(() => F('#2f1c0f', () => B(.04, .2, .92, .56))); F('#5f3d22', () => B(.06, .22, .88, .52, .02)); F('#1c100a', () => B(.1, .28, .8, .38, .01)); let x = .11; const T = ['#7d211c', '#2f4a3a', '#8a6a34', '#33405c', '#5b3550', '#a08c60']; while (x < .84) { const w = .045 + r() * .045; F(T[Math.floor(r() * 6)], () => B(x, .3, w, .34, .008)); x += w + .008; } },
      trono() { sombra(() => F('#3a2410', () => B(.14, .06, .72, .84, .06))); F(lin(.1, 0, .9, 1, '#e2c27c', '#6d4b1e'), () => B(.16, .08, .68, .8, .05)); F(lin(0, .3, 0, .8, '#9d2a22', '#4d100c'), () => B(.29, .3, .42, .5, .04)); F('#3a2410', () => B(.24, .13, .52, .1, .02)); F('#c0392b', () => C(.5, .18, .045)); },
      pozo() { sombra(() => F('#6d6455', () => C(.5, .5, .45))); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; F(['#a0947d', '#857a66', '#948870'][i % 3], () => { g.arc(.5, .5, .44, a + .03, a + .6); g.arc(.5, .5, .29, a + .6, a + .03, true); }); } F('#070a0b', () => C(.5, .5, .28)); F('rgba(70,110,115,.35)', () => C(.45, .55, .14)); },
      fuego() { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; F('#4b443b', () => C(.5 + Math.cos(a) * .37, .5 + Math.sin(a) * .37, .085)); } F('#1a0d07', () => C(.5, .5, .3)); S('#4a2b15', .07, () => { g.moveTo(.32, .36); g.lineTo(.68, .64); g.moveTo(.68, .36); g.lineTo(.32, .64); }); F(esfera(.52, .52, .24, '#fff0b0', '#d3500f'), () => { for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, q = i % 2 ? .13 : .25; g.lineTo(.5 + Math.cos(a) * q, .5 + Math.sin(a) * q); } }); luz(.5, .5, 3.2, 'rgba(215,110,30,.55)'); }
    };
    H[o]();
  }

  function pintarSuelo(m, W, H, s, ox, oy, dpr) {
    const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'), r = L.azar(m.semilla), hay = (x, y) => L.celda(m, x, y);
    const hecho = !['cueva', 'bosque'].includes(m.tipo), abierto = (x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h ? false : hay(x, y) !== '#';
    g.scale(dpr, dpr); g.fillStyle = ROCA[m.tipo]; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .55; g.fillStyle = g.createPattern(textura(), 'repeat'); g.fillRect(0, 0, W, H); g.restore();
    g.translate(ox, oy); g.scale(s, s);
    const cada = f => { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) f(x, y, m.c[y][x]); };
    // Muro: sillares si es obra, peñascos si es cueva
    if (m.tipo !== 'bosque') {
      g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = s * dpr * .25;
      cada((x, y, k) => { if (k === '#') return; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!abierto(x + dx, y + dy)) {
        if (hecho) { g.fillStyle = '#5d554a'; g.fillRect(x + .5 + dx * .5 - (dx ? .16 : .5) + dx * .16, y + .5 + dy * .5 - (dy ? .16 : .5) + dy * .16, dx ? .32 : 1, dy ? .32 : 1); }
        else for (let i = 0; i < 3; i++) { const t = (i + r()) / 3 - .5, a = x + .5 + dx * .66 + (dx ? 0 : t), b = y + .5 + dy * .66 + (dy ? 0 : t), q = .15 + r() * .11; g.fillStyle = mezcla('#5e5042', (r() - .55) * .4); g.beginPath(); for (let j = 0; j < 7; j++) { const e = j / 7 * 6.283, z = q * (.8 + r() * .4); g.lineTo(a + Math.cos(e) * z, b + Math.sin(e) * z); } g.fill(); }
      } });
      g.restore();
      if (hecho) cada((x, y, k) => { if (k === '#') return; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!abierto(x + dx, y + dy)) for (let i = 0; i < 2; i++) { g.fillStyle = mezcla('#8d816d', (r() - .5) * .35); const a = dx ? x + (dx > 0 ? 1.03 : -.29) : x + i * .5 + .02, b = dy ? y + (dy > 0 ? 1.03 : -.29) : y + i * .5 + .02; g.fillRect(a, b, dx ? .26 : .46, dy ? .26 : .46); g.fillStyle = 'rgba(255,240,210,.16)'; g.fillRect(a, b, dx ? .26 : .46, .035); } });
    }
    // Piso
    cada((x, y, k) => {
      if (k === '#') return; const base = SUELO[m.tipo]; g.fillStyle = mezcla(base, (r() - .5) * .1); g.fillRect(x, y, 1.02, 1.02);
      if (m.tipo === 'calabozo') { const cortes = r() < .5 ? [[0, 0, .6, .5], [.6, 0, .4, .5], [0, .5, .35, .5], [.35, .5, .65, .5]] : [[0, 0, .5, 1], [.5, 0, .5, .55], [.5, .55, .5, .45]]; for (const [a, b, w, h] of cortes) { g.fillStyle = mezcla(base, (r() - .5) * .28); g.fillRect(x + a + .02, y + b + .02, w - .04, h - .04); } }
      else if (m.tipo === 'salon') { g.fillStyle = (x + y) % 2 ? '#6b5e4d' : '#978a74'; g.fillRect(x + .015, y + .015, .97, .97); }
      else if (m.tipo === 'dormitorio') for (let i = 0; i < 4; i++) { g.fillStyle = mezcla(base, (r() - .5) * .26); g.fillRect(x, y + i * .25, 1.02, .235); if (r() < .3) { g.fillStyle = 'rgba(20,9,3,.6)'; g.fillRect(x + r() * .9, y + i * .25, .02, .235); } }
      else if (m.tipo === 'patio') for (let i = 0; i < 9; i++) { g.fillStyle = r() < .1 ? '#5d6538' : mezcla(base, (r() - .5) * .3); g.beginPath(); g.roundRect(x + (i % 3) / 3 + .02, y + Math.floor(i / 3) / 3 + .02, .29, .29, .09); g.fill(); }
      else if (m.tipo === 'bosque' && k !== ',') for (let i = 0; i < 7; i++) { g.strokeStyle = r() < .5 ? 'rgba(140,155,80,.45)' : 'rgba(20,28,10,.45)'; g.lineWidth = .025; const a = x + r(), b = y + r(); g.beginPath(); g.moveTo(a, b); g.lineTo(a + (r() - .5) * .1, b - .13); g.stroke(); }
      else if (m.tipo === 'cueva') { for (let i = 0; i < 3; i++) if (r() < .5) { g.fillStyle = r() < .5 ? 'rgba(20,13,8,.3)' : 'rgba(225,205,170,.2)'; g.beginPath(); g.arc(x + r(), y + r(), .02 + r() * .05, 0, 7); g.fill(); } if (r() < .22) { g.strokeStyle = 'rgba(20,13,8,.5)'; g.lineWidth = .025; g.beginPath(); let a = x + r(), b = y + r(); g.moveTo(a, b); for (let i = 0; i < 3; i++) g.lineTo(a += (r() - .5) * .5, b += (r() - .5) * .5); g.stroke(); } }
      if (k === ',' && m.tipo === 'salon') { g.fillStyle = '#6f1713'; g.fillRect(x, y, 1.02, 1.02); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + .3, y + .3, .4, .4); g.fillStyle = '#c0964b'; if (hay(x - 1, y) !== ',') g.fillRect(x + .06, y, .05, 1.02); if (hay(x + 1, y) !== ',') g.fillRect(x + .89, y, .05, 1.02); }
      else if (k === ',') { g.fillStyle = mezcla('#7d6442', (r() - .5) * .14); g.beginPath(); g.arc(x + .5, y + .5, .72, 0, 7); g.fill(); }
    });
    // Agua con orillas redondeadas
    const agua = (x, y) => hay(x, y) === '~';
    const charco = (x, y, e) => { const q = (a, b) => agua(x + a, y) || agua(x, y + b) ? 0 : .42; g.beginPath(); g.roundRect(x - e, y - e, 1 + 2 * e, 1 + 2 * e, [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]); g.fill(); };
    g.fillStyle = 'rgba(25,17,10,.55)'; cada((x, y, k) => { if (k === '~') charco(x, y, .06); }); g.fillStyle = '#21494c'; cada((x, y, k) => { if (k === '~') charco(x, y, -.005); });
    // Lo hondo se pinta de una vez para que no se vean círculos encimados
    g.fillStyle = 'rgba(5,20,26,.42)'; g.beginPath(); cada((x, y, k) => { if (k === '~' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => agua(x + a, y + b)).length > 2) { g.moveTo(x + 1.12, y + .5); g.arc(x + .5, y + .5, .62, 0, Math.PI * 2); } }); g.fill();
    cada((x, y, k) => { if (k !== '~') return; g.strokeStyle = 'rgba(165,210,200,.38)'; g.lineWidth = .025; for (let i = 0; i < 2; i++) { const a = x + .1 + r() * .4, b = y + .2 + r() * .6; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + .18, b - .08, a + .36, b); g.stroke(); } });
    // Grano general sobre el piso y sombra que cae del muro
    g.save(); g.beginPath(); cada((x, y, k) => { if (k !== '#') g.rect(x, y, 1.01, 1.01); }); g.clip();
    g.save(); g.scale(1 / s, 1 / s); g.globalAlpha = .7; g.fillStyle = g.createPattern(textura(), 'repeat'); g.fillRect(0, 0, m.w * s, m.h * s); g.restore();
    cada((x, y, k) => { if (k === '#' || m.tipo === 'bosque') return; for (const [dx, dy, f] of [[0, -1, .62], [-1, 0, .5], [0, 1, .3], [1, 0, .3]]) if (!abierto(x + dx, y + dy) && !(x + dx < 0 || y + dy < 0 || x + dx >= m.w || y + dy >= m.h)) { const e = .5, d = g.createLinearGradient(x + (dx > 0 ? 1 : 0), y + (dy > 0 ? 1 : 0), x + (dx > 0 ? 1 - e : dx < 0 ? e : 0), y + (dy > 0 ? 1 - e : dy < 0 ? e : 0)); d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x, y, 1.01, 1.01); } });
    g.strokeStyle = 'rgba(12,7,4,.42)'; g.lineWidth = 1.1 / s; g.beginPath(); cada((x, y, k) => { if (k !== '#') g.rect(x, y, 1, 1); }); g.stroke(); g.restore();
    // Primero lo que tapa, luego lo que ilumina
    for (const paso of [0, 1]) for (const k in m.o) { const o = m.o[k]; if ((o === 'fuego' || o === 'altar' ? 1 : 0) !== paso) continue; const [x, y] = k.split(',').map(Number); g.save(); g.translate(x, y); pieza(g, o, s * dpr, L.azar(m.semilla + x * 131 + y * 7)); g.restore(); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .38, W / 2, H / 2, Math.hypot(W, H) * .56); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,2,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    return c;
  }
  const ICONO = {
    terreno: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', grupo: '<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM12 3v18M4 11h16"/>',
    pnj: '<path d="M12 3q-7 1-7 9 0 4 2 9l3-1h4l3 1q2-5 2-9 0-8-7-9zM9 11l2 1M15 11l-2 1M10 16h4"/>', improvisar: '<path d="M12 2l9 5v10l-9 5-9-5V7zM12 7l5 8H7zM12 7V2M17 15l4 2M7 15l-4 2M12 7l9 0M12 7L3 7M12 22l5-7M12 22l-5-7"/>'
  };
  self.Arte = { retrato, calavera, pintarSuelo, ICONO };
}
