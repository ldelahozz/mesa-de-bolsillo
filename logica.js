// Reglas y generadores. Sin DOM, para poder probarlos con Node.
(function (raiz) {
  'use strict';

  const OBJ = {
    columna: { n: 'Columna', cob: 3 }, estalagmita: { n: 'Estalagmita', cob: 3 }, arbol: { n: 'Árbol', cob: 3 },
    estanteria: { n: 'Estantería', cob: 3 }, trono: { n: 'Trono', cob: 3 },
    roca: { n: 'Roca', cob: 2 }, mesa: { n: 'Mesa', cob: 2 }, cama: { n: 'Cama', cob: 2 }, cofre: { n: 'Cofre', cob: 2 },
    altar: { n: 'Altar', cob: 2 }, barril: { n: 'Barriles', cob: 2 }, escombro: { n: 'Escombros', cob: 2 },
    fuego: { n: 'Fuego', cob: 0 }, pozo: { n: 'Pozo', cob: 2 }
  };
  // 0 nada, 2 media, 3 tres cuartos, 4 total
  const COBERTURA = { 0: 'sin cobertura', 2: 'cobertura media (+2 a CA y salvaciones de Destreza)', 3: 'cobertura de tres cuartos (+5 a CA y salvaciones de Destreza)', 4: 'cobertura total: no se le puede apuntar' };
  const TIPOS = {
    cueva: { n: 'Cueva', el: 'la cueva' }, calabozo: { n: 'Calabozo', el: 'el calabozo' }, salon: { n: 'Salón', el: 'el salón' },
    dormitorio: { n: 'Dormitorio', el: 'el dormitorio' }, patio: { n: 'Patio', el: 'el patio' }, bosque: { n: 'Bosque', el: 'el bosque' }
  };
  const TAM = { chico: [10, 10], medio: [10, 14], grande: [12, 18] };

  function azar(semilla) {
    let a = semilla >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.n = (min, max) => min + Math.floor(f() * (max - min + 1));
    f.de = l => l[Math.floor(f() * l.length)];
    f.mezcla = l => { const c = l.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
    return f;
  }
  const plano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // ---- Leer la frase del DM
  const PAL_TIPO = [
    ['cueva', /\b(cuevas?|cavernas?|grutas?|minas?|tunel(es)?|guaridas?)\b/], ['calabozo', /\b(calabozos?|mazmorras?|celdas?|criptas?|catacumbas?|prision|alcantarillas?|sotanos?|laberintos?)\b/],
    ['dormitorio', /\b(dormitorios?|habitacion(es)?|cuartos?|alcobas?|aposentos?|posadas?)\b/], ['salon', /\b(salon(es)?|salas?|comedor(es)?|bibliotecas?|templos?|capillas?|tabernas?|cocinas?|trono)\b/],
    ['patio', /\b(patios?|plazas?|murallas?|mercados?|aldeas?|pueblos?|calles?|jardin(es)?|castillos?)\b/], ['bosque', /\b(bosques?|selvas?|claros?|caminos?|pantanos?|campamentos?|praderas?)\b/]
  ];
  const PAL_COSA = [
    ['agua', /\b(agua|inundad[oa]s?|rios?|lagos?|lagunas?|charcos?|estanques?|arroyos?|pantanos?|subterraneo rio)\b/], ['altar', /\b(altar(es)?|templos?|capillas?|ritual(es)?|sacrificios?)\b/],
    ['columna', /\b(columnas?|pilares?)\b/], ['fuego', /\b(fuegos?|fogatas?|hogueras?|antorchas?|chimeneas?|campamentos?|braseros?)\b/],
    ['trono', /\btronos?\b/], ['cofre', /\b(cofres?|tesoros?|botin)\b/], ['barril', /\b(barril(es)?|cajas?|bodegas?|tabernas?|mercados?|provisiones)\b/],
    ['mesa', /\b(mesas?|comedor(es)?|tabernas?|banquetes?|cocinas?)\b/], ['estanteria', /\b(estanter?ias?|bibliotecas?|libros?)\b/], ['cama', /\b(camas?|literas?|catres?)\b/],
    ['escombro', /\b(escombros?|ruinas?|derrumb\w*|destruid[oa]s?|abandonad[oa]s?)\b/], ['roca', /\b(rocas?|piedras?|rocos[oa]s?)\b/], ['arbol', /\b(arbol(es)?|jardin(es)?)\b/],
    ['estalagmita', /\b(estalagmitas?|estalactitas?)\b/], ['pozo', /\bpozos?\b/]
  ];
  function leerFrase(frase) {
    const t = plano(frase), r = { tipo: null, cosas: [], sin: [], tam: null, cob: null };
    // "sin agua" y "sin columnas" niegan lo que sigue
    const si = t.replace(/\bsin\s+(ningun\w*\s+)?\w+/g, ' ');
    const no = (t.match(/\bsin\s+(ningun\w*\s+)?\w+/g) || []).join(' ');
    for (const [k, re] of PAL_COSA) if (re.test(no)) r.sin.push(k);
    let mejor = 1e9;
    for (const [k, re] of PAL_TIPO) { const m = re.exec(si); if (m && m.index < mejor) { mejor = m.index; r.tipo = k; } }
    for (const [k, re] of PAL_COSA) if (re.test(si) && !r.sin.includes(k)) r.cosas.push(k);
    if (/\b(grandes?|enormes?|inmens[oa]s?|ampli[oa]s?|gigantes?c?[oa]?)\b/.test(si)) r.tam = 'grande';
    else if (/\b(pequen[oa]s?|chic[oa]s?|estrech[oa]s?|diminut[oa]s?)\b/.test(si)) r.tam = 'chico';
    if (/\b(despejad[oa]s?|vaci[oa]s?|abiert[oa]s?)\b/.test(si)) r.cob = 'poca';
    return r;
  }

  // ---- Terreno
  const V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const clave = (x, y) => x + ',' + y;
  const celda = (m, x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h) ? '#' : m.c[y][x];
  const cerrada = (m, x, y) => { const o = m.o[clave(x, y)]; return celda(m, x, y) === '#' || !!(o && OBJ[o].cob); };

  function alcanzables(m, x, y) {
    const d = new Map([[clave(x, y), 0]]), cola = [[x, y]];
    for (let i = 0; i < cola.length; i++) {
      const [a, b] = cola[i], v = d.get(clave(a, b));
      for (const [dx, dy] of V4) { const k = clave(a + dx, b + dy); if (!d.has(k) && !cerrada(m, a + dx, b + dy)) { d.set(k, v + 1); cola.push([a + dx, b + dy]); } }
    }
    return d;
  }
  function libres(m) { const l = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!cerrada(m, x, y)) l.push([x, y]); return l; }
  function conectado(m) { const l = libres(m); return l.length > 0 && alcanzables(m, l[0][0], l[0][1]).size === l.length; }
  function poner(m, x, y, o) {
    const k = clave(x, y);
    if (celda(m, x, y) === '#' || m.o[k]) return false;
    m.o[k] = o;
    if (OBJ[o].cob && !conectado(m)) { delete m.o[k]; return false; }
    return true;
  }
  function regar(m, r, o, n, cond) {
    let puestos = 0;
    for (const [x, y] of r.mezcla(libres(m))) { if (puestos >= n) break; if ((!cond || cond(x, y)) && poner(m, x, y, o)) puestos++; }
    return puestos;
  }
  const junto = (m, x, y) => V4.some(([a, b]) => celda(m, x + a, y + b) === '#');
  const caja = (m, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.c[y][x] = v; };

  const FORMA = {
    cueva(m, r) {
      for (let intento = 0; intento < 40; intento++) {
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) m.c[y][x] = (x === 0 || y === 0 || x === m.w - 1 || y === m.h - 1 || r() < 0.37) ? '#' : '.';
        for (let p = 0; p < 3; p++) {
          const n = m.c.map(f => f.slice());
          for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (celda(m, x + a, y + b) === '#') s++; n[y][x] = s >= 5 ? '#' : '.'; }
          m.c = n;
        }
        const l = libres(m); let mayor = new Map();
        const vistos = new Set();
        for (const [x, y] of l) if (!vistos.has(clave(x, y))) { const z = alcanzables(m, x, y); z.forEach((_, k) => vistos.add(k)); if (z.size > mayor.size) mayor = z; }
        for (const [x, y] of l) if (!mayor.has(clave(x, y))) m.c[y][x] = '#';
        if (mayor.size >= m.w * m.h * 0.5) return;
      }
      caja(m, 1, 1, m.w - 2, m.h - 2, '.');
    },
    calabozo(m, r) {
      // Rejilla de cuartos unidos por pasillos: siempre queda conectado
      const filas = m.h >= 18 ? 4 : m.h >= 14 ? 3 : 2, ah = Math.floor((m.h - 1) / filas), aw = Math.floor((m.w - 1) / 2), c = [];
      for (let f = 0; f < filas; f++) for (let k = 0; k < 2; k++) {
        const x0 = 1 + k * aw, y0 = 1 + f * ah, w = r.n(3, aw - 1), h = r.n(Math.min(2, ah - 1), ah - 1), x = x0 + r.n(0, aw - 1 - w), y = y0 + r.n(0, ah - 1 - h);
        caja(m, x, y, x + w - 1, y + h - 1, '.'); c.push([x + (w >> 1), y + (h >> 1)]);
      }
      const une = (a, b) => { let [x, y] = a; while (x !== b[0]) { m.c[y][x] = '.'; x += Math.sign(b[0] - x); } while (y !== b[1]) { m.c[y][x] = '.'; y += Math.sign(b[1] - y); } m.c[y][x] = '.'; };
      for (let f = 0; f < filas; f++) { une(c[f * 2], c[f * 2 + 1]); if (f) { const k = r.n(0, 1); une(c[f * 2 - 2 + k], c[f * 2 + k]); if (r() < 0.5) une(c[f * 2 - 2 + 1 - k], c[f * 2 + 1 - k]); } }
    },
    salon(m, r) {
      caja(m, 1, 1, m.w - 2, m.h - 2, '.');
      const a = m.w / 2 - 1; for (let y = 2; y < m.h; y++) { m.c[y][a] = ','; m.c[y][a + 1] = ','; }
      const paso = r.n(2, 3);
      for (let y = 3; y < m.h - 2; y += paso) { poner(m, 2, y, 'columna'); poner(m, m.w - 3, y, 'columna'); }
    },
    dormitorio(m, r) {
      caja(m, 1, 1, m.w - 2, m.h - 2, '.');
      const y = (m.h >> 1) + r.n(-1, 1), hueco = r.n(2, m.w - 4);
      for (let x = 1; x < m.w - 1; x++) if (x !== hueco && x !== hueco + 1) m.c[y][x] = '#';
      const p = m.w / 2 - 1; m.c[m.h - 1][p] = '.'; m.c[m.h - 1][p + 1] = '.';
      const camas = m.h >= 14 ? 3 : 2; regar(m, r, 'cama', camas, (a, b) => junto(m, a, b) && b < m.h - 2);
      regar(m, r, 'cofre', 1, (a, b) => junto(m, a, b)); regar(m, r, 'estanteria', 2, (a, b) => junto(m, a, b)); regar(m, r, 'mesa', 1);
    },
    patio(m, r) {
      caja(m, 1, 1, m.w - 2, m.h - 2, '.');
      const p = m.w / 2 - 1; m.c[m.h - 1][p] = '.'; m.c[m.h - 1][p + 1] = '.'; m.c[0][p] = '.'; m.c[0][p + 1] = '.';
      for (const [x, y] of [[1, 1], [m.w - 2, 1], [1, m.h - 2], [m.w - 2, m.h - 2]]) if (r() < 0.7) m.c[y][x] = '#';
      poner(m, r.n(3, m.w - 4), r.n(4, m.h - 5), 'pozo'); regar(m, r, 'barril', 3, (x, y) => junto(m, x, y));
    },
    bosque(m, r) {
      caja(m, 0, 0, m.w - 1, m.h - 1, '.');
      let x = r.n(3, m.w - 5); for (let y = m.h - 1; y >= 0; y--) { m.c[y][x] = ','; m.c[y][x + 1] = ','; if (r() < 0.55) { x = Math.max(1, Math.min(m.w - 3, x + r.de([-1, 1]))); m.c[y][x] = ','; m.c[y][x + 1] = ','; } }
      regar(m, r, 'arbol', Math.round(m.w * m.h * 0.12), (a, b) => m.c[b][a] === '.');
    }
  };
  // Quita la roca sobrante para que las casillas se vean lo más grandes posible
  function recorta(m) {
    const l = []; m.c.forEach((f, y) => f.forEach((c, x) => { if (c !== '#') l.push([x, y]); }));
    const xs = l.map(p => p[0]), ys = l.map(p => p[1]), x0 = Math.max(0, Math.min(...xs) - 1), x1 = Math.min(m.w - 1, Math.max(...xs) + 1), y0 = Math.max(0, Math.min(...ys) - 1), y1 = Math.min(m.h - 1, Math.max(...ys) + 1), o = {};
    for (const k in m.o) { const [x, y] = k.split(',').map(Number); o[clave(x - x0, y - y0)] = m.o[k]; }
    m.c = m.c.slice(y0, y1 + 1).map(f => f.slice(x0, x1 + 1)); m.o = o; m.w = x1 - x0 + 1; m.h = y1 - y0 + 1;
  }
  const RELLENO = { cueva: ['roca', 'estalagmita', 'roca'], calabozo: ['escombro', 'barril', 'columna'], salon: ['mesa', 'mesa', 'barril'], dormitorio: ['mesa', 'barril'], patio: ['barril', 'escombro', 'roca'], bosque: ['roca', 'arbol', 'roca'] };

  function generar({ tipo = 'cueva', cosas = [], sin = [], tam = 'medio', cob = 'media', semilla }) {
    const r = azar(semilla), [w, h] = TAM[tam], m = { tipo, w, h, semilla, cosas: cosas.slice(), sin: sin.slice(), c: Array.from({ length: h }, () => Array(w).fill('#')), o: {} };
    FORMA[tipo](m, r); recorta(m);
    for (const k in m.o) if (sin.includes(m.o[k])) delete m.o[k];
    const relleno = RELLENO[tipo].concat('escombro').filter(k => !sin.includes(k));
    const W = m.w, H = m.h;
    if (cosas.includes('agua')) {
      const l = libres(m).filter(([x, y]) => m.c[y][x] === '.' && !m.o[clave(x, y)]), meta = Math.max(5, Math.round(l.length * 0.2)); let [x, y] = r.de(l), n = 0;
      for (let i = 0; i < 900 && n < meta; i++) { if (m.c[y][x] === '.' && !m.o[clave(x, y)]) { m.c[y][x] = '~'; n++; } const [a, b] = r.de(V4); if (celda(m, x + a, y + b) !== '#') { x += a; y += b; } }
    }
    // Lo que el DM nombró va primero y casi siempre cabe; la cobertura rellena después
    const arriba = (x, y) => y < H / 2 && m.c[y][x] !== '~';
    for (const k of cosas) {
      if (k === 'agua') continue;
      if (Object.values(m.o).includes(k) && !['barril', 'mesa', 'arbol'].includes(k)) continue;
      if (k === 'altar' || k === 'trono') { const cx = (W - 1) / 2; const l = libres(m).filter(([x, y]) => arriba(x, y)).sort((a, b) => (Math.abs(a[0] - cx) + a[1] * 0.8) - (Math.abs(b[0] - cx) + b[1] * 0.8)); l.some(([x, y]) => poner(m, x, y, k)) || regar(m, r, k, 1); }
      else regar(m, r, k, { columna: 4, estalagmita: 4, roca: 3, escombro: 4, barril: 3, mesa: 3, arbol: 4, estanteria: 4, cama: 2, fuego: 1, cofre: 1, pozo: 1 }[k], ['estanteria', 'cofre', 'cama'].includes(k) ? (x, y) => junto(m, x, y) : (x, y) => m.c[y][x] !== '~') || regar(m, r, k, 1);
    }
    const suelo = m.c.flat().filter(c => c !== '#').length, meta = Math.round(suelo * { poca: 0.05, media: 0.1, mucha: 0.17 }[cob]);
    const hay = Object.entries(m.o).filter(([, o]) => OBJ[o].cob && !(tipo === 'bosque' && o === 'arbol')).length;
    for (let i = hay; i < meta && relleno.length; i++) regar(m, r, r.de(relleno), 1, (x, y) => m.c[y][x] === '.');
    m.c = m.c.map(f => f.join(''));
    return m;
  }

  // ---- Colocar fichas
  function entrada(m) { return libres(m).sort((a, b) => b[1] - a[1] || Math.abs(a[0] - m.w / 2) - Math.abs(b[0] - m.w / 2))[0]; }
  function huecos(m, ocupadas, lejos) {
    const e = entrada(m), d = [...alcanzables(m, e[0], e[1])].filter(([k]) => !ocupadas.has(k)).sort((a, b) => lejos ? b[1] - a[1] : a[1] - b[1]);
    return d.map(([k]) => k.split(',').map(Number));
  }

  // ---- Distancia y cobertura
  const distancia = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const textoDistancia = n => `${n} ${n === 1 ? 'casilla' : 'casillas'}, ${(n * 1.5).toLocaleString('es-MX')} m (${n * 5} pies)`;
  function recorre(x0, y0, x1, y1, f) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 12) || 1; for (let i = 0; i <= n; i++) if (f(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n))) return true; return false; }
  function cobertura(m, a, b, fichas = []) {
    if (distancia(a, b) <= 1) return 0;
    const e = [0.08, 0.92], esq = []; e.forEach(i => e.forEach(j => esq.push([i, j])));
    let tapadas = 4;
    for (const [i, j] of esq) { let n = 0; for (const [k, l] of esq) if (recorre(a.x + i, a.y + j, b.x + k, b.y + l, (x, y) => celda(m, x, y) === '#')) n++; tapadas = Math.min(tapadas, n); }
    let c = tapadas === 4 ? 4 : tapadas === 3 ? 3 : tapadas ? 2 : 0;
    recorre(a.x + 0.5, a.y + 0.5, b.x + 0.5, b.y + 0.5, (x, y) => {
      if ((x === a.x && y === a.y) || (x === b.x && y === b.y)) return false;
      const o = m.o[clave(x, y)]; if (o) c = Math.max(c, OBJ[o].cob);
      if (fichas.some(f => f.x === x && f.y === y)) c = Math.max(c, 2);
      return false;
    });
    return c;
  }

  // ---- Reglas del turno (SRD 5.2.1). Las distancias van en pies; 1 casilla son 5.
  const DIFICIL = ['mesa', 'cama', 'escombro'], LLENA = ['columna', 'arbol', 'estalagmita', 'estanteria', 'trono'];
  const VEL0 = ['Agarrado', 'Apresado', 'Paralizado', 'Petrificado', 'Inconsciente'], SIN_ACCION = ['Incapacitado', 'Aturdido', 'Paralizado', 'Petrificado', 'Inconsciente'];
  const tiene = (p, l) => (p.est || []).some(e => l.includes(e));
  const bloquea = (m, x, y) => { const o = m.o[clave(x, y)]; return celda(m, x, y) === '#' || !!(o && OBJ[o].cob && !DIFICIL.includes(o)); };
  const esquina = (m, x, y) => celda(m, x, y) === '#' || LLENA.includes(m.o[clave(x, y)]);
  const costoso = (m, x, y) => celda(m, x, y) === '~' || DIFICIL.includes(m.o[clave(x, y)]);
  const velocidad = p => tiene(p, VEL0) || (p.max && p.pv <= 0) ? 0 : Math.max(0, (p.vel || 30) - 5 * (p.cans || 0));
  const inactivo = p => tiene(p, SIN_ACCION) || !!(p.max && p.pv <= 0);
  const nuevoTurno = p => { p.t = { acc: true, adi: true, rea: true, mov: 0, extra: 0, des: false }; return p; };
  const restante = p => { const v = velocidad(p); return v ? Math.max(0, v + ((p.t || {}).extra || 0) - ((p.t || {}).mov || 0)) : 0; };
  const aliados = (a, b) => (a.bando === 'en') === (b.bando === 'en');
  // Casillas a las que llega y cuánto cuesta cada una
  function pasos(m, f, fichas, quien, tope = Infinity) {
    const p = quien(f), rep = tiene(p, ['Derribado']) ? 1 : 0, en = new Map(fichas.filter(q => q !== f && q.id !== f.id).map(q => [clave(q.x, q.y), q])), d = new Map([[clave(f.x, f.y), { c: 0, de: null, x: f.x, y: f.y }]]), cola = [d.get(clave(f.x, f.y))], hecho = new Set();
    while (cola.length) {
      cola.sort((a, b) => a.c - b.c); const a = cola.shift(), ka = clave(a.x, a.y); if (hecho.has(ka)) continue; hecho.add(ka);
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) {
        if (!dx && !dy) continue; const x = a.x + dx, y = a.y + dy, k = clave(x, y); if (bloquea(m, x, y) || hecho.has(k)) continue;
        if (dx && dy && (esquina(m, a.x + dx, a.y) || esquina(m, a.x, a.y + dy))) continue;
        const o = en.get(k), amigo = o && aliados(f, o); if (o && !amigo && !inactivo(quien(o))) continue;
        const c = a.c + 5 * (1 + (costoso(m, x, y) || (o && !amigo) ? 1 : 0) + rep); if (c > tope) continue;
        if (!d.has(k) || d.get(k).c > c) { const n = { c, de: ka, x, y }; d.set(k, n); cola.push(n); }
      }
    }
    d.delete(clave(f.x, f.y)); for (const k of en.keys()) if (d.has(k)) d.get(k).ocupada = true;
    return d;
  }
  function ruta(d, x, y, f) { const l = []; let n = d.get(clave(x, y)); while (n) { l.unshift([n.x, n.y]); n = d.get(n.de); } return [[f.x, f.y]].concat(l); }
  // Revisa un movimiento sin hacerlo: dice por qué no se puede, o cuánto cuesta y a quién provoca
  function planMover(m, A, x, y, fichas, quien, gasta) {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= m.w || y >= m.h || bloquea(m, x, y)) return { error: 'Ahí no cabe: hay un obstáculo' };
    if (fichas.some(q => q.x === x && q.y === y)) return { error: 'Esa casilla no está libre' };
    const d = pasos(m, A, fichas, quien), n = d.get(clave(x, y)); if (!gasta) return { camino: !!n, c: 0, op: [] };
    const q = restante(quien(A)); if (!n) return { error: 'No hay camino hasta ahí' }; if (n.c > q) return { error: `Cuesta ${n.c} pies y le quedan ${q}` };
    return { camino: true, c: n.c, op: oportunidad(A, ruta(d, x, y, A), fichas, quien) };
  }
  // Un jugador solo mueve su ficha: en combate, en su turno; fuera de combate, si el DM enseña el mapa
  function planJugador(S, pj, x, y, quien) {
    const m = S.mapa, A = m && m.fichas.find(f => f.bando === 'pj' && f.ref === pj), c = S.combate; if (S.mueven === false) return { error: 'En esta mesa el DM mueve las fichas' };
    if (!A) return { error: 'Tu ficha no está en el mapa' }; if (c && c.prep) return { error: 'Espera a que empiece el combate' };
    if (c && (c.orden[c.i] || {}).id !== A.id) return { error: 'Espera tu turno para moverte' }; if (!c && !S.mostrar) return { error: 'El DM todavía no enseña el mapa' };
    const p = quien(A); if (p.pv <= 0 || inactivo(p)) return { error: 'Ahora no puedes moverte' };
    const r = planMover(m, A, x, y, m.fichas, quien, !!c && !c.libre); if (!r.error && !r.camino) return { error: 'No hay camino hasta ahí' }; return Object.assign(r, { A });
  }
  // Quién puede hacer un ataque de oportunidad cuando f recorre la ruta
  function oportunidad(f, r, fichas, quien) {
    if ((quien(f).t || {}).des) return [];
    return fichas.filter(q => q.id !== f.id && !aliados(f, q) && !inactivo(quien(q)) && (quien(q).t || { rea: true }).rea && r.some(([x, y], i) => i + 1 < r.length && distancia(q, { x, y }) <= 1 && distancia(q, { x: r[i + 1][0], y: r[i + 1][1] }) > 1));
  }
  function cambiaVida(p, n, bando) {
    const antes = p.pv; p.pv = Math.max(0, Math.min(p.max, p.pv + n)); if (bando !== 'pj') return p;
    p.est = p.est || []; if (!p.muerte) p.muerte = { e: 0, f: 0 };
    if (antes > 0 && p.pv === 0) { p.muerte = { e: 0, f: -(antes + n) >= p.max ? 3 : 0 }; for (const e of ['Inconsciente', 'Derribado']) if (!p.est.includes(e)) p.est.push(e); }
    else if (antes === 0 && n < 0) { p.muerte.e = 0; p.muerte.f = -n >= p.max ? 3 : Math.min(3, p.muerte.f + 1); }
    else if (antes === 0 && p.pv > 0) { p.muerte = { e: 0, f: 0 }; p.est = p.est.filter(e => e !== 'Inconsciente'); }
    return p;
  }
  const salud = p => p.pv <= 0 ? (p.muerte ? (p.muerte.f >= 3 ? 'muerto' : p.muerte.e >= 3 ? 'inconsciente, estable' : 'a las puertas de la muerte') : 'fuera de combate') : p.pv <= p.max / 2 ? 'malherido' : p.pv < p.max ? 'herido' : 'ileso';
  // Lo que ve un jugador: nada oculto, sin vida exacta de enemigos ni secretos de PNJ
  function vistaJugador(S) {
    const cop = o => JSON.parse(JSON.stringify(o)), quien = f => f.ref ? S.grupo.find(p => p.id === f.ref) || S.pnj.find(p => p.id === f.ref) : f, m = S.mapa;
    const enCombate = !!(S.combate && !S.combate.prep), cara = S.cara && S.pnj.find(p => p.id === S.cara);
    const fichas = !m || !(enCombate || S.mostrar) ? [] : m.fichas.filter(f => !f.oculta && quien(f)).map(f => { const p = quien(f), b = { id: f.id, x: f.x, y: f.y, bando: f.bando }; return f.bando === 'pj' ? { ...b, ref: f.ref } : { ...b, nombre: p.nombre, num: f.num, av: p.av, est: (p.est || []).filter(e => e !== 'Escondido'), salud: p.max ? salud(p) : '', fuera: !!(p.max && p.pv <= 0), inactivo: inactivo(p) }; });
    const visto = new Set(fichas.map(f => f.id)), c = enCombate ? S.combate : null, turno = c && c.orden[c.i];
    return cop({ cara: cara ? { id: cara.id, nombre: cara.nombre, av: cara.av } : null, mapa: !(enCombate || S.mostrar) ? null : { tipo: m.tipo, w: m.w, h: m.h, semilla: m.semilla, c: m.c, o: m.o, fichas }, grupo: S.grupo, mueve: S.mueven !== false, combate: c && { libre: !!c.libre, ronda: c.ronda, orden: c.orden.filter(o => visto.has(o.id)).map(o => ({ id: o.id })), turno: visto.has(turno && turno.id) ? turno.id : null } });
  }

  const modCar = v => Math.floor(((v || 10) - 10) / 2), competencia = n => 2 + Math.floor(((n || 1) - 1) / 4), signo = n => (n < 0 ? '−' : '+') + Math.abs(n);
  const bonoHab = (p, h) => modCar((p.car || {})[h[2]]) + ((p.exp || []).includes(h[0]) ? 2 : (p.hab || []).includes(h[0]) ? 1 : 0) * competencia(p.nivel);
  // Lo que un jugador puede cambiar de su propia hoja. La vida, el nivel, los estados y los turnos son del DM.
  function limpiaFicha(D, o, p) {
    if (!o || typeof o !== 'object') return p;
    const txt = (v, n) => String(typeof v === 'string' || typeof v === 'number' ? v : '').slice(0, n), num = (v, a, b, x) => Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Math.round(Number(v)))) : x, r = {};
    r.nombre = txt(o.nombre, 40).trim() || p.nombre; r.clase = txt(o.clase, 40); r.ca = num(o.ca, 1, 40, p.ca);
    r.car = {}; for (const k of Object.keys(D.CAR)) r.car[k] = num((o.car || {})[k], 1, 30, 10);
    const ids = D.HAB.map(h => h[0]); r.hab = ids.filter(k => Array.isArray(o.hab) && o.hab.includes(k)); r.exp = r.hab.filter(k => Array.isArray(o.exp) && o.exp.includes(k));
    r.rol = {}; for (const [k] of D.ROL) r.rol[k] = txt((o.rol || {})[k], 120);
    r.mias = (Array.isArray(o.mias) ? o.mias : []).slice(0, 30).filter(x => x && typeof x === 'object').map(x => ({ n: txt(x.n, 40), t: txt(x.t, 240), c: Object.keys(D.CUESTA).includes(x.c) ? x.c : 'acc' }));
    const a = o.av || {}, z = Object.keys(D.RAZA).includes(a.raza) ? a.raza : p.av.raza, L = { piel: D.RAZA[z].piel, pelo: D.PELO, color: D.TINTE, tocado: D.TOCADO, ropa: D.ROPA, arma: D.ARMA, barba: [0, 1] };
    r.av = { raza: z }; for (const k in L) r.av[k] = num(a[k], 0, L[k].length - 1, 0);
    return Object.assign(p, r);
  }

  // ---- Subir de nivel. Lo decide el DM.
  const clasePlana = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('warlock', 'brujo').replace('rogue', 'picaro');
  const claseDe = (D, p) => D.CLASE.find(x => clasePlana(p && p.clase).includes(x[0]));
  function vidaNivel(D, p) { const c = D.VIDA_NIVEL.find(x => clasePlana(p.clase).includes(x[0])); return { vida: Math.max(1, (c ? c[1] : 5) + modCar((p.car || {}).con)), clase: !!c, con: !!(p.car && p.car.con) }; }
  function subeNivel(p, vida) {
    const de = p.nivel || 1; if (de >= 20) return p; vida = Math.max(1, Math.min(99, Math.round(Number(vida)) || 1));
    p.nivel = de + 1; p.max += vida; if (p.pv > 0) p.pv += vida; p.subio = { de, a: de + 1, vida }; return p;
  }
  // Qué cambia entre dos niveles: lo que gana y lo que tiene que elegir
  function novedades(D, p, de, a) {
    const c = claseDe(D, p), gana = [], elige = [], v = (n, s, l) => `${n} ${n === 1 ? s : l}`;
    if (competencia(a) > competencia(de)) gana.push({ n: 'Bono de competencia', t: `Sube a +${competencia(a)}. La app ya lo suma en tus habilidades.` });
    if (!c) { elige.push('Mira en tu manual qué gana tu clase y apúntalo en Mis habilidades.'); return { gana, elige }; }
    for (const r of c[2]) if (r[0] > de && r[0] <= a) gana.push({ n: r[1], t: r[3] + (r[4] ? ' ' + r[4](a) : '') });
      else if (r[0] <= de && r[4] && r[4](a) !== r[4](de)) gana.push({ n: r[1], t: r[4](a) });
    if (c[0] === 'bruj') {
      const x = D.PACTO[de - 1], y = D.PACTO[a - 1];
      if (y[4] > x[4]) gana.push({ n: 'Espacios más fuertes', t: `Tus espacios de conjuro ahora son de nivel ${y[4]}.` });
      if (y[0] > x[0]) elige.push(`Elige ${v(y[0] - x[0], 'invocación nueva', 'invocaciones nuevas')}.`); if (y[1] > x[1]) elige.push(`Elige ${v(y[1] - x[1], 'truco nuevo', 'trucos nuevos')}.`); if (y[2] > x[2]) elige.push(`Elige ${v(y[2] - x[2], 'conjuro nuevo', 'conjuros nuevos')}.`);
    }
    const E = D.ELIGE[c[0]];
    for (let n = de + 1; n <= a; n++) {
      if (E[n]) elige.push(E[n]); if (E.dote.includes(n)) elige.push('Mejora tus características o elige una dote. Si sube tu Constitución, dile al DM: también cambia tu vida.');
      if (E.sub.includes(n)) elige.push('Tu subclase te da algo nuevo. Míralo en tu manual y apúntalo en Mis habilidades.'); if (n === 19) elige.push('Elige un don épico.');
    }
    return { gana, elige };
  }

  const contrae = s => s.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al');

  // ---- Textos: descripción, PNJ, improvisación (los datos llegan de datos.js)
  function describir(D, m, r) {
    const d = D.LUGAR[m.tipo], partes = [r.de(d.vista), r.de(r() < 0.5 ? d.sonido : d.olor)];
    const enMapa = new Set(Object.values(m.o)); if (m.c.some(f => f.includes('~'))) enMapa.add('agua');
    const pedidas = m.cosas.filter(k => enMapa.has(k) && D.COSA[k]);
    for (const k of r.mezcla(pedidas).slice(0, 2)) partes.push(r.de(D.COSA[k]));
    partes.push(r.de(d.detalle));
    return partes.join(' ');
  }
  function avatar(D, r, raza) {
    const z = raza || r.de(Object.keys(D.RAZA));
    return { raza: z, piel: r.n(0, D.RAZA[z].piel.length - 1), pelo: r.n(0, D.PELO.length - 1), color: r.n(0, D.TINTE.length - 1), tocado: r() < 0.45 ? r.n(1, D.TOCADO.length - 1) : 0, ropa: r.n(0, D.ROPA.length - 1), arma: r() < 0.5 ? r.n(1, D.ARMA.length - 1) : 0, barba: 0 };
  }
  const CAMPOS = ['haciendo', 'quiere', 'oculta', 'voz', 'reaccion', 'frase'];
  function campo(D, r, p, k, especie) {
    let l = D.PNJ[k]; if (k === 'reaccion') l = l.concat(especie === 'elfo' ? D.PNJ.reaccionElfo : []);
    const v = r.de(l.filter(x => x !== p[k])); return v;
  }
  function crearPNJ(D, r, { otros = [], especie } = {}) {
    const g = r() < 0.5 ? 'm' : 'f', raza = r.de(Object.keys(D.RAZA)), usados = new Set(otros.map(o => o.nombre.split(' ')[0]));
    const dispo = D.NOMBRE[g].filter(n => !usados.has(n)), p = { genero: g, raza, nombre: r.de(dispo.length ? dispo : D.NOMBRE[g]) + ' ' + r.de(D.APODO[g].concat(D.APELLIDO, D.APELLIDO)), oficio: r.de(D.OFICIO)[g === 'm' ? 0 : 1], actitud: r.n(-1, 1), memoria: [] };
    p.av = avatar(D, r, raza); if (g === 'm' && r() < 0.45) p.av.barba = 1;
    for (const k of CAMPOS) p[k] = campo(D, r, p, k, especie);
    p.conoce = otros.length ? r.de(D.VINCULO).replace('{otro}', r.de(otros).nombre) : '';
    return p;
  }
  function recordar(D, p, id) { const e = D.MEMORIA.find(x => x.id === id); p.actitud = Math.max(-2, Math.min(2, p.actitud + e.d)); p.memoria.unshift({ id, t: e.t, luego: e.luego }); return p; }

  function improvisar(D, r, { cat, pnj = [], tipo = 'cueva', usados = [], n = 3 }) {
    const base = D.IMPRO[cat].map((t, i) => ({ id: cat + i, t })), nuevas = base.filter(x => !usados.includes(x.id));
    // Primero lo no usado; si se acaba, se repite lo más antiguo
    const viejas = base.filter(x => usados.includes(x.id)).sort((a, b) => usados.lastIndexOf(a.id) - usados.lastIndexOf(b.id));
    const conPNJ = r.mezcla(nuevas), elegidas = conPNJ.concat(viejas).slice(0, n), gente = r.mezcla(pnj);
    return elegidas.map((x, i) => {
      const quien = gente.length ? gente[i % gente.length].nombre : r.de(['un desconocido', 'una anciana', 'un mensajero herido', 'una niña']);
      const t = contrae(x.t.replace(/\{pnj\}/g, quien).replace(/\{lugar\}/g, TIPOS[tipo].el));
      return { id: x.id, t: t[0].toUpperCase() + t.slice(1) };
    });
  }

  const L = { OBJ, COBERTURA, DIFICIL, bloquea, velocidad, inactivo, nuevoTurno, restante, pasos, ruta, planMover, planJugador, oportunidad, cambiaVida, salud, vistaJugador, modCar, competencia, signo, bonoHab, limpiaFicha, claseDe, vidaNivel, subeNivel, novedades, TIPOS, TAM, CAMPOS, azar, leerFrase, generar, conectado, libres, cerrada, celda, clave, entrada, huecos, distancia, textoDistancia, cobertura, describir, avatar, campo, crearPNJ, recordar, improvisar };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else raiz.L = L;
})(typeof self !== 'undefined' ? self : this);
