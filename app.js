{
  const $ = i => document.getElementById(i), LLAVE = 'mesa-de-bolsillo-1';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nuevaSemilla = () => Math.floor(Math.random() * 4294967295), uid = () => Math.random().toString(36).slice(2, 9);
  const PJ = (nombre, clase, av) => ({ id: uid(), nombre, clase, pv: 10, max: 10, ca: 13, vel: 30, cans: 0, est: [], av });
  const inicial = () => ({
    tab: 'terreno', frase: 'Cueva inundada con un altar', tipo: 'cueva', tam: 'medio', cob: 'media', mapa: null, mapas: [], pnj: [], usados: [], cat: 'giro', ops: [], combate: null, cara: null, mostrar: false, codigo: null, abierta: false, id: uid(), titulo: 'Mi campaña', sesion: 1, notas: [], notaB: '', pausa: false, mueven: true,
    grupo: [PJ('Jugador 1', 'Pícaro', { raza: 'elfo', piel: 0, pelo: 2, color: 4, tocado: 1, ropa: 5, arma: 1, barba: 0 }), PJ('Jugador 2', 'Brujo', { raza: 'elfo', piel: 2, pelo: 5, color: 0, tocado: 0, ropa: 3, arma: 2, barba: 0 }), PJ('Jugador 3', 'Pícaro', { raza: 'elfo', piel: 1, pelo: 3, color: 2, tocado: 4, ropa: 2, arma: 4, barba: 0 })]
  });
  let S = inicial(), sinGuardar = false;
  const valido = o => o && Array.isArray(o.grupo) && Array.isArray(o.pnj) && Array.isArray(o.mapas);
  try { const g = JSON.parse(localStorage.getItem(LLAVE)); if (valido(g)) S = Object.assign(inicial(), g); } catch (e) { sinGuardar = true; }
  const PC = 'mesa-de-bolsillo-c-';
  const LMODO = 'mesa-de-bolsillo-modo';  let modo = { rol: null, cod: '', pj: null, visto: {} }, red = null, estadoRed = '', gente = [], vista = null;
  try { modo = Object.assign(modo, JSON.parse(localStorage.getItem(LMODO))); } catch (e) { }
  let ejemplo = false; const guardaModo = () => { if (ejemplo) return; try { localStorage.setItem(LMODO, JSON.stringify(modo)); } catch (e) { } }, jugador = () => modo.rol === 'jugador';
  const guarda = () => { if (jugador() || !modo.rol) return; if (red) red.manda(); try { localStorage.setItem(LLAVE, JSON.stringify(S)); sinGuardar = false; } catch (e) { sinGuardar = true; } };

  // Lo pasajero no se guarda
  let sel = null, otra = null, pincel = null, atras = [], editando = null, seguro = null, reloj;
  const avisa = t => { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(reloj); reloj = setTimeout(() => $('aviso').hidden = true, 1800); };

  // ---- Retratos
  const hechos = new Map(), svg = a => { const k = JSON.stringify(a); if (!hechos.has(k)) hechos.set(k, Arte.retrato(a)); return hechos.get(k); }, imgs = new Map();
  function imagen(texto) {
    if (imgs.has(texto)) return imgs.get(texto);
    const i = new Image(); i.onload = pinta; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto); imgs.set(texto, i); return i;
  }

  // ---- Fichas
  const quien = f => f.ref ? (S.grupo.find(p => p.id === f.ref) || S.pnj.find(p => p.id === f.ref)) : f;
  const fichas = () => S.mapa ? S.mapa.fichas : [];
  const limpia = () => { if (S.mapa) S.mapa.fichas = S.mapa.fichas.filter(quien); };
  const ocupadas = () => new Set(fichas().map(f => L.clave(f.x, f.y)));
  function pon(f, lejos) { const h = L.huecos(S.mapa, ocupadas(), lejos)[0]; if (!h) { avisa('Ya no caben más fichas'); return null; } f.x = h[0]; f.y = h[1]; f.id = f.id || uid(); fichas().push(f); return f; }
  const foto = () => JSON.stringify({ mapa: S.mapa, grupo: S.grupo, pnj: S.pnj, combate: S.combate }), recuerda = () => { atras.push(foto()); if (atras.length > 30) atras.shift(); };
  const salud = L.salud, sinTurno = () => { S.combate = null; };

  function generar(leer) {
    let cosas = S.mapa && !leer ? S.mapa.cosas : [], sin = S.mapa && !leer ? S.mapa.sin || [] : [], reconocidas = null;
    if (leer) { const r = L.leerFrase(S.frase); if (r.tipo) S.tipo = r.tipo; if (r.tam) S.tam = r.tam; if (r.cob) S.cob = r.cob; cosas = r.cosas; sin = r.sin; reconocidas = r; }
    const antes = fichas().filter(f => f.bando !== 'pj'); if (S.mapa && leer) recuerda();
    const m = L.generar({ tipo: S.tipo, tam: S.tam, cob: S.cob, cosas, sin, semilla: nuevaSemilla() });
    m.nombre = S.frase.trim() || L.TIPOS[S.tipo].n; m.desc = L.describir(D, m, L.azar(nuevaSemilla())); m.fichas = []; m.id = uid(); sinTurno();
    if (reconocidas) m.leido = [L.TIPOS[S.tipo].n].concat(cosas.map(c => c === 'agua' ? 'Agua' : L.OBJ[c].n), sin.map(c => 'sin ' + (c === 'agua' ? 'agua' : L.OBJ[c].n.toLowerCase()))).join(', ') + (reconocidas.tipo ? '' : '. No reconocí el lugar en tu frase, así que usé el elegido abajo');
    S.mapa = m; S.grupo.forEach(p => pon({ ref: p.id, bando: 'pj' }, false)); antes.forEach(f => { if (quien(f)) pon(f, f.bando === 'en'); });
    sel = otra = null;
  }

  // ---- Dibujo del mapa: el suelo pintado se guarda y solo se redibujan las fichas
  const lugar = new Map(); let cuadro = 0;
  function dibuja(cv, mesa) {
    const m = S.mapa; if (!m || !cv || !cv.clientWidth) return;
    const dpr = Math.min(3, devicePixelRatio || 1), W = cv.clientWidth;
    if (!mesa) cv.style.height = Math.round(Math.min(W, 620) / m.w * m.h) + 'px';
    const H = cv.clientHeight, s = Math.min(W / m.w, H / m.h), ox = (W - s * m.w) / 2, oy = (H - s * m.h) / 2, k = JSON.stringify([W, H, dpr, m.tipo, m.semilla, m.c, m.o]);
    if (!dibuja[mesa] || dibuja[mesa].k !== k) dibuja[mesa] = { k, c: Arte.pintarSuelo(m, W, H, s, ox, oy, dpr) };
    cv.width = W * dpr; cv.height = H * dpr; cv.geo = { s, ox, oy };
    const g = cv.getContext('2d'); g.drawImage(dibuja[mesa].c, 0, 0); g.scale(dpr, dpr); g.translate(ox, oy);
    const A = fichas().find(f => f.id === sel), B = fichas().find(f => f.id === otra), T = deTurno(); let mueve = false;
    if (T && A === T && !otra && !pincel && !(S.combate.libre)) for (const n of L.pasos(m, T, fichas(), quien, L.restante(quien(T))).values()) if (!n.ocupada) { g.fillStyle = 'rgba(240,201,107,.24)'; g.fillRect(n.x * s + 1, n.y * s + 1, s - 2, s - 2); g.fillStyle = 'rgba(255,240,200,.9)'; g.font = `700 ${Math.max(9, s * .26)}px 'Alegreya Sans',sans-serif`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.shadowColor = '#000'; g.shadowBlur = 3 * dpr; g.fillText(n.c, (n.x + 1) * s - 3, (n.y + 1) * s - 1); g.shadowBlur = 0; }
    if (A && B) for (const [c, w] of [['rgba(0,0,0,.7)', 6], ['#f0c96b', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash([9, 7]); g.beginPath(); g.moveTo((A.x + .5) * s, (A.y + .5) * s); g.lineTo((B.x + .5) * s, (B.y + .5) * s); g.stroke(); g.setLineDash([]); }
    for (const f of fichas()) {
      if (mesa && f.oculta) continue; const p = quien(f); if (!p) continue;
      const u = lugar.get(f.id) || { x: f.x, y: f.y }, ax = f.x - u.x, ay = f.y - u.y; if (Math.abs(ax) + Math.abs(ay) > .02 && !quieto()) { u.x += ax * .2; u.y += ay * .2; mueve = true; } else { u.x = f.x; u.y = f.y; } lugar.set(f.id, u);
      const cx = (u.x + .5) * s, cy = (u.y + .5) * s, q = s * .44, i = imagen(p.av ? svg(p.av) : Arte.calavera), aro = f.bando === 'en' ? ['#e0574a', '#5e100c'] : f.bando === 'pnj' ? ['#dfe3e0', '#59605f'] : ['#f3d78f', '#7d5a22'];
      g.save(); g.globalAlpha = f.oculta ? .5 : p.fuera || (p.max && p.pv <= 0) ? .5 : 1;
      if (f.id === sel) { g.shadowColor = '#ffd978'; g.shadowBlur = 16 * dpr; } else { g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 6 * dpr; g.shadowOffsetY = 2 * dpr; }
      g.fillStyle = '#140d0a'; g.beginPath(); g.arc(cx, cy, q, 0, 7); g.fill(); g.shadowColor = 'transparent';
      if (i.complete && i.naturalWidth) { g.save(); g.beginPath(); g.arc(cx, cy, q, 0, 7); g.clip(); const z = p.av ? 1.28 : 1; g.drawImage(i, cx - q * z, cy - q * (p.av ? 1.02 : 1), q * 2 * z, q * 2 * z); g.restore(); }
      const d = g.createLinearGradient(cx - q, cy - q, cx + q, cy + q); d.addColorStop(0, aro[0]); d.addColorStop(1, aro[1]); g.strokeStyle = d; g.lineWidth = Math.max(2.5, s * .085); g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke();
      if (f === T) { g.strokeStyle = '#ffd978'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.arc(cx, cy, q + s * .1, 0, 7); g.stroke(); g.setLineDash([]); }
      if (f.id === sel) { g.strokeStyle = '#fff3c9'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, q + s * .06, 0, 7); g.stroke(); }
      if (f.num) { const a = cx + q * .7, b = cy + q * .7, z = s * .2; g.fillStyle = '#1c0705'; g.strokeStyle = '#e0574a'; g.lineWidth = 1.2; g.beginPath(); g.arc(a, b, z, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f4e6c4'; g.font = `700 ${s * .28}px 'Alegreya Sans',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.num, a, b + s * .015); }
      g.restore();
    }
    if (mueve && !cuadro) cuadro = requestAnimationFrame(() => { cuadro = 0; pinta(); });
  }
  function pinta() { if (S.tab === 'terreno' || jugador()) dibuja($('mapa'), false); if (!$('mesa').hidden) dibuja($('mapa2'), true); }
  function deTurno() { const c = S.combate; if (!c || c.prep) return null; const id = c.turno !== undefined ? c.turno : (c.orden[c.i] || {}).id; return fichas().find(f => f.id === id) || null; }
  function medida(mesa) {
    const A = fichas().find(f => f.id === sel), B = fichas().find(f => f.id === otra);
    if (!A || (mesa && A.oculta)) return mesa ? 'Toca una ficha y luego otra para medir, o una casilla para moverla.' : yoMuevo() ? 'Toca una casilla para moverte, o una ficha para medir.' : 'Toca una ficha para elegirla.';
    if (!B || (mesa && B.oculta)) return jugador() ? (A === yoMuevo() ? `${quien(A).nombre}: toca una casilla para moverte o a otra ficha para medir.` : `${quien(A).nombre}: toca otra ficha para medir.`) : `${quien(A).nombre}: toca una casilla para mover o a otra ficha para medir.`;
    const c = L.cobertura(S.mapa, A, B, fichas().filter(f => !(mesa && f.oculta)));
    return `De ${quien(A).nombre} a ${quien(B).nombre}: ${L.textoDistancia(L.distancia(A, B))}, ${L.COBERTURA[c]}.`;
  }
  function toca(ev, cv, mesa) {
    if (!cv.geo || !S.mapa) return; const b = cv.getBoundingClientRect(), { s, ox, oy } = cv.geo, m = S.mapa, x = Math.floor((ev.clientX - b.left - ox) / s), y = Math.floor((ev.clientY - b.top - oy) / s);
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) return;
    const f = fichas().find(q => q.x === x && q.y === y && !(mesa && q.oculta));
    if (pincel && !mesa) {
      if (f) return avisa('Mueve primero la ficha que está ahí'); recuerda(); const k = L.clave(x, y); delete m.o[k];
      const c = { pared: '#', suelo: '.', agua: '~' }[pincel] || (m.c[y][x] === '#' ? '.' : m.c[y][x]); m.c[y] = m.c[y].slice(0, x) + c + m.c[y].slice(x + 1); if (L.OBJ[pincel]) m.o[k] = pincel;
    } else if (f) { if (sel === f.id) sel = otra = null; else if (sel) otra = f.id; else sel = f.id; }
    else if (sel && !jugador()) {
      const A = fichas().find(q => q.id === sel), p = quien(A), T = deTurno(), gasta = T === A && !S.combate.libre;
      const r = L.planMover(m, A, x, y, fichas(), quien, gasta); if (r.error) return avisa(r.error); recuerda(); const t = mueveA(A, x, y, r, gasta, mesa);
      otra = null; if (mesa && !gasta) sel = null; guarda(); if (!mesa) ver(); else controles(); pinta(); $(mesa ? 'medida2' : 'medida').textContent = t; return;
    }
    else if (yoMuevo() && (!sel || sel === yoMuevo().id)) { if (red.mueve(x, y)) avisa('Moviendo…'); else avisa('Sin conexión con el DM. Intenta de nuevo'); return; }
    guarda(); if (mesa) { $('medida2').textContent = medida(true); controles(); } else ver(); pinta();
  }
  // Mueve la ficha y cuenta lo que pasó
  function mueveA(A, x, y, r, gasta, mesa) {
    const p = quien(A), op = r.op.filter(e => !(mesa && e.oculta)); let t; if (gasta) p.t.mov += r.c;
    t = gasta ? `${p.nombre} gastó ${r.c} pies; le quedan ${L.restante(p)}.` + (op.length ? ` Ataque de oportunidad posible: ${op.map(e => quien(e).nombre).join(', ')}.` : '') : `${p.nombre} se movió ${L.textoDistancia(L.distancia(A, { x, y }))}.`;
    A.x = x; A.y = y; return t;
  }
  // Lo pide un jugador desde su celular. Devuelve por qué no, o nada si se movió.
  function mueveJugador(pj, x, y) {
    const r = L.planJugador(S, pj, x, y, quien); if (r.error) return r.error; const mesa = !$('mesa').hidden; recuerda();
    const t = mueveA(r.A, x, y, r, !!S.combate && !S.combate.libre, mesa); guarda(); if (escribiendo()) pinta(); else ver(); if (mesa) $('medida2').textContent = t; avisa(t);
  }
  // La ficha que este jugador puede mover ahora, si hay
  function yoMuevo() { if (!jugador() || !S.mueve) return null; const f = fichas().find(q => q.ref === modo.pj), c = S.combate, p = f && quien(f); return f && p.pv > 0 && !L.inactivo(p) && (!c || deTurno() === f) ? f : null; }
  const escribiendo = () => !!(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
  // Barra del DM en el mapa de la mesa: lo justo para no tener que salir. La vida va en palabras porque la ven todos.
  function controles() {
    const e = $('ctl'); if (!e || $('mesa').hidden) return; const f = fichas().find(q => q.id === (otra || sel)), A = f && !f.oculta ? f : null, p = A && quien(A), id = A && (A.bando === 'pj' ? p.id : A.id), c = S.combate && !S.combate.prep;
    e.innerHTML = `${p ? `<p><b>${esc(p.nombre)}</b>${p.max ? ', ' + salud(p) : ''}</p>${p.max ? `<div class="cuatro">${[-5, -1, 1, 5].map(n => btn('pv', L.signo(n), { v: n, id, l: (n < 0 ? 'Quitar ' : 'Sumar ') + Math.abs(n) + ' de vida' })).join('')}</div>${estados(p, id)}` : ''}` : ''}<div class="fila">${A && A.bando !== 'pj' ? btn('quitar', p.max && p.pv <= 0 ? 'Retirar caído' : 'Retirar', { id: A.id }) : ''}${c ? btn('siguiente', 'Siguiente turno') : ''}${btn('deshacer', 'Deshacer', { off: !atras.length })}</div>`;
  }

  // ---- Vistas
  const btn = (a, t, o = {}) => `<button data-a="${a}"${o.v !== undefined ? ` data-v="${esc(o.v)}"` : ''}${o.id ? ` data-id="${esc(o.id)}"` : ''}${o.on !== undefined ? ` aria-pressed="${!!o.on}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.l ? ` aria-label="${esc(o.l)}"` : ''}${o.off ? ' disabled' : ''}>${esc(t)}</button>`;
  const borra = (a, id, t) => btn(a, seguro === a + id ? 'Toca otra vez para quitar' : t, { id, c: seguro === a + id ? 'mal' : '' });
  const lista = (id, obj, v) => `<select id="${id}">${Object.entries(obj).map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const barra = (p, id) => `<div class="vida" data-pv="${esc(id)}" data-n="${p.pv}" style="--v:${Math.round(p.pv / p.max * 100)}%"><i></i><span class="pv">${p.pv}<small> / ${p.max}</small></span></div>`, vida = (p, id) => `${barra(p, id)}<div class="cuatro">${btn('pv', '−5', { v: -5, id, l: 'Quitar 5 de vida' })}${btn('pv', '−1', { v: -1, id, l: 'Quitar 1 de vida' })}${btn('pv', '+1', { v: 1, id, l: 'Sumar 1 de vida' })}${btn('pv', '+5', { v: 5, id, l: 'Sumar 5 de vida' })}</div>`;
  const estados = (p, id) => `<details${abiertos.has('e' + id) ? ' open' : ''} data-d="e${id}"><summary>Estados${p.est.length ? ': ' + esc(p.est.join(', ')) : ''}</summary><div class="fila">${Object.keys(D.ESTADOS).map(e => btn('estado', e, { v: e, id, on: p.est.includes(e) })).join('')}${btn('cans', 'Cansancio ' + (p.cans || 0), { id, on: !!p.cans })}</div></details>${efectos(p)}`;
  const efectos = p => p.est.map(e => `<p class="tenue"><b>${esc(e)}.</b> ${esc(D.ESTADOS[e] || '')}</p>`).join('') + (p.cans ? `<p class="tenue"><b>Cansancio ${p.cans}.</b> Resta ${p.cans * 2} a sus tiradas de d20 y ${p.cans * 5} pies a su velocidad.</p>` : '');
  const muerte = (p, id) => p.pv > 0 || !p.muerte ? '' : `<div class="muerte"><p><b>Salvaciones contra muerte.</b> 1d20 al empezar su turno: 10 o más es éxito. Un 1 son dos fallos; un 20 lo levanta con 1 de vida.</p><div class="fila">${btn('muerte', `Éxito ${p.muerte.e}/3`, { v: 'e', id, off: p.muerte.e > 2 })}${btn('muerte', `Fallo ${p.muerte.f}/3`, { v: 'f', id, off: p.muerte.f > 2 })}</div></div>`;
  const gemas = (p, id) => { const t = p.t || { acc: true, adi: true, rea: true }, no = L.inactivo(p), q = L.restante(p), v = L.velocidad(p) + ((p.t || {}).extra || 0), g = (k, n) => { const on = t[k] && !no; return id ? `<button data-a="gasta" data-v="${k}" data-id="${esc(id)}" class="gema ${k}" aria-pressed="${on}">${n}<small>${on ? 'disponible' : no ? 'no puede' : 'gastada'}</small></button>` : `<div class="gema ${k}${on ? ' on' : ''}">${n}<small>${on ? 'disponible' : no ? 'no puede' : 'gastada'}</small></div>`; };
    return `<div class="gemas">${g('acc', 'Acción')}${g('adi', 'Adicional')}${g('rea', 'Reacción')}</div><div class="vida pasos" style="--v:${v ? Math.round(q / v * 100) : 0}%"><i></i><span class="pv">${q}<small> de ${v} pies</small></span></div>`; };
  const claseDe = p => L.claseDe(D, p);
  const rasgos = p => { const c = claseDe(p), n = p.nivel || 1; return (c ? c[2].filter(r => r[0] <= n).map(r => ({ n: r[1], c: r[2], t: r[3] + (r[4] ? ' ' + r[4](n) : '') })) : []).concat(p.mias || []); };
  const ayuda = p => `<details data-d="ayuda"${abiertos.has('ayuda') ? ' open' : ''}><summary>¿Qué se puede hacer en un turno?</summary><p>Una acción, movimiento y, si algo te lo da, una acción adicional. La reacción se usa fuera de tu turno.</p>${D.ACCIONES.map(([n, t]) => `<p><b>${n}.</b> ${esc(t)}</p>`).join('')}</details>`;
  const nombreDe = id => { const f = fichas().find(q => q.id === id); return f ? quien(f).nombre : ''; };
  function turno() {
    const c = S.combate; if (!c) return `<div class="fila">${btn('prepara', 'Empezar combate')}</div>`;
    if (c.prep) return `<section class="franja"><h2>Iniciativa</h2><p class="tenue">Cada jugador tira 1d20 más su Destreza. A los enemigos ya les tiré 1d20; súmales lo suyo.</p>${fichas().map(f => `<div class="fila"><label class="crece" for="i-${f.id}">${esc(quien(f).nombre)}</label><input class="corto" id="i-${f.id}" data-ini="${f.id}" type="number" inputmode="numeric" value="${esc(c.ini[f.id] ?? '')}"></div>`).join('')}<div class="fila">${btn('comenzar', 'Comenzar', { c: 'fuerte' })}${btn('fin', 'Cancelar')}</div></section>`;
    const f = deTurno(), p = f && quien(f); if (!p) return `<div class="fila">${btn('siguiente', 'Siguiente turno', { c: 'fuerte' })}${btn('fin', 'Terminar combate')}</div>`;
    return `<section class="franja turno"><p class="tenue">Ronda ${c.ronda}</p><h2>¿Qué hace ${esc(p.nombre)}?</h2>${gemas(p, f.id)}<div class="fila">${btn('correr', 'Correr', { id: f.id })}${btn('destraba', p.t && p.t.des ? 'Destrabado' : 'Destrabarse', { id: f.id, off: p.t && p.t.des })}${p.est && p.est.includes('Derribado') ? btn('pie', 'Levantarse', { id: f.id }) : ''}${btn('libre', 'Mover sin gastar', { on: !!c.libre })}</div>${btn('siguiente', 'Siguiente turno', { c: 'fuerte ancho' })}
      <p class="orden">${c.orden.map((o, i) => { const n = nombreDe(o.id); return n && (i === c.i ? `<b>${esc(n)}</b>` : esc(n)); }).filter(Boolean).join(' · ')}</p>${ayuda(p)}${btn('fin', 'Terminar combate')}</section>`;
  }
  const campos = (p, l, id) => l.map(([k, t, y]) => `<div><label for="c-${k}">${t}</label><input id="c-${k}" data-c="${k}" data-id="${esc(id)}" type="${y}" ${y === 'number' ? `min="${k === 'vel' ? 0 : 1}" max="999" inputmode="numeric"` : 'maxlength="40"'} value="${esc(p[k] ?? (k === 'nivel' ? 1 : ''))}"></div>`).join('');
  const piezas = (p, a) => `${btn(a, D.RAZA[p.av.raza].n, { v: 'raza', l: 'Cambiar raza' })}${btn(a, 'Tono de piel', { v: 'piel' })}${btn(a, 'Pelo: ' + D.PELO[p.av.pelo], { v: 'pelo' })}${btn(a, 'Color de pelo', { v: 'color' })}${btn(a, 'Cabeza: ' + D.TOCADO[p.av.tocado], { v: 'tocado' })}${btn(a, 'Color de ropa', { v: 'ropa' })}${btn(a, 'Arma: ' + D.ARMA[p.av.arma], { v: 'arma' })}${btn(a, p.av.barba ? 'Con barba' : 'Sin barba', { v: 'barba' })}`;
  const abiertos = new Set();
  const V = {
    terreno() {
      const m = S.mapa, A = fichas().find(f => f.id === sel), p = A && quien(A);
      return `<h1>Campo de batalla</h1><div class="dos"><div><form id="f"><label for="frase">Descríbelo como en tu historia</label><div class="fila"><input id="frase" class="crece" maxlength="160" autocomplete="off" value="${esc(S.frase)}"><button class="fuerte">Crear terreno</button></div></form>
      <p class="tenue">${m.leido ? 'Entendí: ' + esc(m.leido) + '.' : ''}</p><div class="marco"><canvas id="mapa" onclick="" role="img" aria-label="Mapa de ${esc(m.nombre)}"></canvas></div><p class="medida" id="medida" role="status">${esc(medida())}</p>
      <div class="fila">${btn('mesa', 'Poner en la mesa', { c: 'fuerte' })}${S.abierta ? btn('mostrar', S.combate && !S.combate.prep ? 'Lo ven por el combate' : S.mostrar ? 'Los jugadores lo ven' : 'Enseñar a jugadores', { on: S.mostrar || !!(S.combate && !S.combate.prep), off: !!(S.combate && !S.combate.prep) }) + btn('mueven', S.mueven ? 'Los jugadores mueven su ficha' : 'Solo tú mueves fichas', { on: S.mueven }) : ''}${btn('enemigo', 'Añadir enemigo')}${btn('deshacer', 'Deshacer', { off: !atras.length })}</div>
      ${turno()}${p ? `<div class="franja"><h3>${esc(p.nombre)}</h3>${p.max ? `<p class="tenue">${salud(p)}</p>${A.bando === 'en' ? `<div class="piezas">${campos(p, [['nombre', 'Nombre', 'text'], ['max', 'Vida máxima', 'number'], ['ca', 'Armadura (CA)', 'number'], ['vel', 'Velocidad (pies)', 'number']], A.id)}</div>` : ''}${vida(p, A.bando === 'pj' ? p.id : A.id)}${A.bando === 'pj' ? muerte(p, p.id) : ''}${estados(p, A.bando === 'pj' ? p.id : A.id)}` : `<p>${esc(p.quiere)}</p>`}<div class="fila">${btn('ocultar', A.oculta ? 'Mostrar en la mesa' : 'Ocultar en la mesa', { id: A.id })}${btn('quitar', 'Quitar del mapa', { id: A.id })}</div></div>` : ''}</div>
      <div><section class="perg"><h2>Para leer en voz alta</h2><p class="lee">${esc(m.desc)}</p>${btn('desc', 'Otra descripción')}</section>
      <h2>Ajustar</h2><div class="fila">${Object.entries(L.TIPOS).map(([k, t]) => btn('tipo', t.n, { v: k, on: S.tipo === k })).join('')}</div><div class="fila"><div class="crece"><label for="tam">Tamaño</label>${lista('tam', { chico: 'Chico', medio: 'Mediano', grande: 'Grande' }, S.tam)}</div><div class="crece"><label for="cob">Dónde cubrirse</label>${lista('cob', { poca: 'Poco', media: 'Normal', mucha: 'Mucho' }, S.cob)}</div></div>${btn('otro', 'Otro parecido')}
      <details data-d="ret"${abiertos.has('ret') ? ' open' : ''}><summary>Retocar casillas</summary><p class="tenue">Elige una pieza y toca el mapa.</p><div class="fila">${[['pared', 'Pared'], ['suelo', 'Suelo'], ['agua', 'Agua']].concat(Object.entries(L.OBJ).map(([k, o]) => [k, o.n])).map(([k, t]) => btn('pincel', t, { v: k, on: pincel === k })).join('')}</div></details>
      <h2>Terrenos guardados</h2><div class="fila">${btn('guardar', 'Guardar este terreno')}</div>${S.mapas.length ? S.mapas.map(x => `<div class="fila"><span class="crece">${esc(x.nombre)}</span>${btn('abrir', 'Abrir', { id: x.id })}${borra('borraMapa', x.id, 'Quitar')}</div>`).join('') : '<p class="tenue">Prepara aquí los combates antes de la sesión.</p>'}</div></div>`;
    },
    grupo() {
      return `<h1>La compañía</h1>${campana()}${mesaAbierta()}${subirNivel()}${S.grupo.map(p => `<article class="pj"><div class="cara">${svg(p.av)}</div><div><h3>${esc(p.nombre)}</h3><p class="tenue">${esc((D.RAZA[p.av.raza] || {}).n)}, ${esc(p.clase)} de nivel ${p.nivel || 1}, ${salud(p)}.</p></div><div class="ca"><b>${p.ca}</b><span>CA</span></div><div style="grid-column:1/-1">${vida(p, p.id)}${muerte(p, p.id)}${estados(p, p.id)}${btn('editar', editando === p.id ? 'Listo' : 'Editar personaje', { id: p.id })}
      ${editando === p.id ? `<div class="piezas">${campos(p, [['nombre', 'Nombre', 'text'], ['clase', 'Clase', 'text'], ['nivel', 'Nivel', 'number'], ['max', 'Vida máxima', 'number'], ['ca', 'Armadura (CA)', 'number'], ['vel', 'Velocidad (pies)', 'number']], p.id)}</div><p class="tenue">Toca una pieza para cambiarla.</p><div class="piezas">${piezas(p, 'pieza')}</div>${borra('borraPJ', p.id, 'Quitar del grupo')}` : ''}</div></article>`).join('')}
      <div class="fila">${btn('nuevoPJ', 'Añadir personaje')}${btn('descanso', 'Curar a todos')}${btn('subir', 'Subir de nivel', { off: !S.grupo.some(p => (p.nivel || 1) < 20) })}</div>
      <details data-d="resp"${abiertos.has('resp') ? ' open' : ''}><summary>Respaldo</summary><p>Todo se guarda solo en este celular. Copia el código de esta campaña para no perderla o para pasarla a otro.</p><div class="fila">${btn('copiar', 'Copiar respaldo')}</div><label for="cod">Pega aquí un respaldo</label><textarea id="cod" rows="3"></textarea><div class="fila">${btn('cargar', seguro === 'cargar' ? 'Toca otra vez: reemplaza todo' : 'Cargar respaldo')}</div></details><details><summary>Reglas y licencia</summary><p>Turnos, condiciones, movimiento y cobertura siguen el SRD 5.2.1, resumidos en español. El SRD no dice cómo calcular la cobertura en cuadrícula: la app la estima y el DM decide.</p><p lang="en">This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at <a href="https://www.dndbeyond.com/srd">https://www.dndbeyond.com/srd</a>. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode">https://creativecommons.org/licenses/by/4.0/legalcode</a>.</p></details>${btn('salirRol', 'Cambiar a jugador')}${sinGuardar ? '<p class="mal">Este navegador no deja guardar. Copia el respaldo antes de cerrar.</p>' : ''}`;
    },
    pnj() {
      const N = { haciendo: 'Al llegar ustedes', quiere: 'Quiere', oculta: 'Oculta', voz: 'Cómo habla', reaccion: 'Con el grupo', frase: 'Dice' };
      return `<h1>Gente del mundo</h1><div class="fila">${btn('nuevoPNJ', 'Crear PNJ', { c: 'fuerte' })}</div>${S.pnj.length ? '' : '<p>Cada uno llega con algo que hacer, algo que quiere y algo que oculta. Si ya hay otros, puede conocerlos.</p>'}${S.pnj.map(p => `<article class="pj"><div class="cara">${svg(p.av)}</div><div><h3>${esc(p.nombre)}</h3><p class="tenue">${esc(D.RAZA[p.raza][p.genero === 'm' ? 'n' : 'f'])}, ${esc(p.oficio)}. ${D.ACTITUD[p.actitud]}.</p></div><div style="grid-column:1/-1"><dl>${L.CAMPOS.map(k => `<div><dt>${N[k]}</dt><dd><span>${esc(p[k])}</span>${btn('campo', 'Otra', { v: k, id: p.id, l: 'Cambiar: ' + N[k] })}</dd></div>`).join('')}${p.conoce ? `<div><dt>Vínculo</dt><dd>${esc(p.conoce)}</dd></div>` : ''}${p.memoria.length ? `<div><dt>Recuerda</dt><dd><span>${p.memoria.slice(0, 4).map(x => `${esc(x.t)} <b>${esc(x.luego)}</b>`).join('<br>')}</span>${btn('olvida', 'Deshacer', { id: p.id, l: 'Quitar el último recuerdo' })}</dd></div>` : ''}</dl>
      <p class="tenue">¿Qué recibió del grupo?</p><div class="fila">${D.MEMORIA.map(x => btn('memoria', x.b, { v: x.id, id: p.id })).join('')}</div><div class="fila">${S.abierta ? btn('cara', S.cara === p.id ? 'Los jugadores ven su cara' : 'Mostrar su cara', { id: p.id, on: S.cara === p.id }) : ''}${btn('pnjMapa', fichas().some(f => f.ref === p.id) ? 'Ya está en el mapa' : 'Poner en el mapa', { id: p.id, off: fichas().some(f => f.ref === p.id) })}${borra('borraPNJ', p.id, 'Quitar PNJ')}</div></div></article>`).join('')}`;
    },
    improvisar() {
      return `<h1>El destino decide</h1><div class="cats">${Object.entries(D.IMPRO_N).map(([k, t]) => btn('cat', t, { v: k, on: S.cat === k && S.ops.length > 0 })).join('')}</div>${S.ops.length ? S.ops.map((o, i) => `<div class="op perg"><p>${esc(o.t)}</p><div>${btn('usar', o.usada ? 'Usada' : 'Usar esta', { v: i, off: o.usada })}</div></div>`).join('') + `<div class="fila">${btn('cat', 'Otras tres', { v: S.cat, c: 'fuerte' })}</div>` : `<p style="margin-top:16px">Toca lo que necesitas y salen tres opciones con tus PNJ y el terreno abierto.</p>`}
      ${S.usados.length ? `<h2>Lo que ya usaste</h2>${S.usados.slice().reverse().slice(0, 12).map(u => `<p>${esc(u.t)}</p>`).join('')}` : ''}`;
    }
  };
  function textoRed() {
    const n = S.grupo.filter(p => gente.includes(p.id)).map(p => p.nombre), sin = gente.filter(id => !S.grupo.some(p => p.id === id)).length; if (sin) n.push(sin === 1 ? 'alguien sin elegir personaje' : sin + ' sin elegir personaje');
    return { listo: n.length ? 'En la mesa: ' + n.join(', ') + '.' : 'Lista. Esperando jugadores.', conectando: 'Abriendo la mesa…', error: 'Sin conexión. Reintentando…' }[estadoRed] || '';
  }
  function mesaAbierta() {
    if (Red.enArtifact()) return '<p class="tenue">En esta copia los celulares todavía no se conectan entre sí. Pon el tuyo en la mesa desde Terreno.</p>';
    if (!S.abierta) return `<div class="franja"><p>Abre la mesa para que cada jugador vea el mapa y su turno en su celular.</p>${btn('abrirMesa', 'Abrir la mesa', { c: 'fuerte' })}</div>`;
    return `<div class="franja"><p class="tenue">Código de la mesa</p><p class="codigo">${esc(S.codigo)}</p><p id="red" role="status">${esc(textoRed())}</p>${btn('cerrarMesa', 'Cerrar la mesa')}</div>`;
  }
  // ---- Campañas. La activa vive en LLAVE; las pausadas, cada una en su propia llave.
  const pausadas = () => { const l = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PC)) { const o = JSON.parse(localStorage.getItem(k)); if (valido(o)) l.push(o); } } } catch (e) { } return l.sort((a, b) => String(b.vista || '').localeCompare(String(a.vista || ''))); };
  const gentio = o => o.grupo.map(p => `${p.nombre} (nivel ${p.nivel || 1})`).join(', ') || 'Sin personajes';
  const fecha = f => { const d = new Date(f); return isNaN(d) ? '' : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }); };
  let cerrando = false, subiendo = null;
  function campana() {
    if (cerrando) return `<section class="franja"><h2>Terminar la sesión ${S.sesion}</h2><label for="nota">¿En qué se quedaron?</label><textarea id="nota" rows="4" maxlength="1200" placeholder="Salieron de la cueva sin saber quién cerró la entrada…">${esc(S.notaB)}</textarea><p class="tenue">Solo la ves tú. Aparece al abrir la próxima sesión.</p><div class="fila">${btn('terminarYa', 'Guardar y terminar', { c: 'fuerte' })}${btn('terminarNo', 'Seguir jugando')}</div></section>`;
    return `<div class="franja"><p class="tenue">Sesión ${S.sesion}</p><h3>${esc(S.titulo)}</h3><div class="fila">${btn('terminar', 'Terminar la sesión')}${btn('campanas', 'Mis campañas')}</div></div>`;
  }
  function inicio() {
    const l = pausadas(), n = S.notas[S.notas.length - 1], viejas = S.notas.slice(0, -1).reverse(), nota = x => `<p class="tenue">Sesión ${x.s}${fecha(x.f) ? ', ' + fecha(x.f) : ''}</p><p class="lee">${esc(x.t)}</p>`;
    return `<h1>${esc(S.titulo)}</h1><p>${esc(gentio(S))}.</p>${n ? `<section class="perg"><h2>La última vez</h2>${nota(n)}</section>` : ''}${btn('seguir', `Jugar la sesión ${S.sesion}`, { c: 'fuerte ancho' })}
      ${viejas.length ? `<details data-d="notas"${abiertos.has('notas') ? ' open' : ''}><summary>Sesiones anteriores</summary>${viejas.map(nota).join('')}</details>` : ''}
      <label for="titulo">Nombre de esta campaña</label><input id="titulo" maxlength="60" value="${esc(S.titulo)}">
      <h2>Otras campañas</h2>${l.length ? l.map(o => `<article class="franja"><h3>${esc(o.titulo || 'Sin nombre')}</h3><p class="tenue">Sesión ${esc(o.sesion || 1)}. ${esc(gentio(o))}.</p><div class="fila">${btn('retomar', 'Retomar', { id: o.id })}${borra('borraCam', o.id, 'Borrar')}</div></article>`).join('') : '<p class="tenue">Aquí quedan en pausa las que no estés jugando.</p>'}
      <h2>Empezar otra</h2><label for="nueva">Nombre</label><input id="nueva" maxlength="60" placeholder="La corona de ceniza"><div class="fila">${btn('nuevaCam', 'Con personajes nuevos', { v: 'nuevos' })}${btn('nuevaCam', 'Con los mismos personajes', { v: 'mismos' })}</div><p class="tenue">La campaña de ahora queda en pausa, tal como está.</p>${btn('salirRol', 'Cambiar a jugador')}`;
  }
  // Guarda la actual en pausa y abre otra. Si no cabe, no cambia nada.
  function cambiaCampana(o, llave) {
    const vieja = JSON.stringify(Object.assign({}, S, { abierta: false, codigo: null, vista: new Date().toISOString(), pausa: true })), idV = S.id;
    try { localStorage.setItem(PC + idV, vieja); localStorage.setItem(LLAVE, JSON.stringify(o)); } catch (e) { try { localStorage.removeItem(PC + idV); } catch (e2) { } avisa('No hay espacio para otra campaña. Borra alguna'); return false; }
    if (llave) localStorage.removeItem(llave); S = Object.assign(inicial(), o); S.abierta = false; S.codigo = null; limpia(); if (!S.mapa) generar(true);
    atras = []; sel = otra = editando = seguro = subiendo = null; cerrando = false; vidas.clear(); abreRed(); scrollTo(0, 0);
  }
  function subirNivel() {
    if (!subiendo) return '';
    return `<section class="franja turno"><h2>Subir de nivel</h2><p>Tú decides cuándo. Quita a quien no suba esta vez.</p>${S.grupo.filter(p => subiendo[p.id]).map(p => { const q = subiendo[p.id], v = L.vidaNivel(D, p); return `<div class="sube">${btn('subeA', `${p.nombre}: ${p.nivel || 1} → ${(p.nivel || 1) + 1}`, { id: p.id, on: q.on })}<label for="sv-${p.id}">Vida que gana</label><input class="corto" id="sv-${p.id}" data-sube="${p.id}" type="number" inputmode="numeric" min="1" max="99" value="${esc(q.vida)}"${q.on ? '' : ' disabled'}></div>${v.con ? '' : `<p class="tenue">${esc(p.nombre)} no ha llenado su Constitución; usé 10.</p>`}${v.clase ? '' : `<p class="tenue">No reconozco la clase de ${esc(p.nombre)}; revisa su vida.</p>`}`; }).join('')}
      <p class="tenue">Puse la vida fija de las reglas. Si prefieren tirar el dado, escribe lo que salga más su Constitución.</p><div class="fila">${btn('subeYa', 'Subir', { c: 'fuerte', off: !Object.values(subiendo).some(q => q.on) })}${btn('subeNo', 'Cancelar')}</div></section>`;
  }
  // Lo que ve el jugador al subir
  const pendiente = yo => { const u = yo && yo.subio; if (!u || u.a > (yo.nivel || 1)) return null; const v = (modo.visto || {})[yo.id], de = Math.min(Math.max(v ?? u.de, 1), yo.nivel); return de < yo.nivel ? { de, a: yo.nivel, vida: u.vida } : null; };
  function subiste(yo) {
    const u = pendiente(yo); if (!u) return ''; const n = L.novedades(D, yo, u.de, u.a);
    return `<section class="perg"><h2>Subiste a nivel ${u.a}</h2><p><b>Vida:</b> ahora tienes ${yo.max} como máximo.</p>${n.gana.map(x => `<p><b>${esc(x.n)}.</b> ${esc(x.t)}</p>`).join('')}${n.elige.length ? `<h3>Te toca elegir</h3><ul>${n.elige.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p>Cámbialo también en tu hoja de papel.</p><div class="fila">${btn('entendido', 'Entendido')}${btn('miHoja', 'Editar mi hoja')}</div></section>`;
  }
  function portada() {
    return `<div class="portada"><h1>Mesa de bolsillo</h1><p>¿Quién eres esta noche?</p>${btn('soyDM', 'Dungeon Master', { c: 'fuerte ancho' })}<p class="tenue">Preparas terrenos, llevas los turnos y guardas los secretos.</p>
      <form id="unirse"><label for="cod-mesa">Jugador: código de tu DM</label><div class="fila"><input id="cod-mesa" class="crece" maxlength="8" autocomplete="off" autocapitalize="characters" value="${esc(modo.cod)}"><button class="fuerte">Unirme</button></div></form><p class="tenue">Ves el mapa, tu vida y lo que te queda en el turno.</p>${Red.enArtifact() ? '<p class="mal">En esta copia los jugadores todavía no se pueden unir.</p>' : ''}${btn('ejemplo', 'Ver cómo lo ve un jugador')}</div>`;
  }
  const brasas = '<div class="brasas" aria-hidden="true">' + '<i></i>'.repeat(9) + '</div>';
  const heroe = (av, nombre, sub, cl = '') => `<header class="heroe ${cl}">${svg(av)}${brasas}<div><h1>${esc(nombre)}</h1>${sub ? `<p>${sub}</p>` : ''}</div></header>`;
  let borrador = null, tirada = '';
  const PT = { yo: ['Personaje', 'pnj'], hago: ['Habilidades', 'grupo'], mapa: ['Mapa', 'terreno'] }; let pt = 'yo';
  const P = {
    yo(yo, c, T) {
      const cara = !c && S.cara, rol = D.ROL.filter(([k]) => yo.rol && yo.rol[k]);
      return `${cara ? heroe(cara.av, cara.nombre, 'Está frente a ustedes', 'otro') : heroe(yo.av, yo.nombre, `${esc((D.RAZA[yo.av.raza] || {}).n)}, ${esc(yo.clase)} de nivel ${yo.nivel || 1}`)}
      <div class="datos"><div class="crece">${barra(yo, yo.id)}<p class="tenue">${esc(yo.nombre)}: ${salud(yo)}</p></div><div class="ca"><b>${esc(yo.ca)}</b><span>CA</span></div></div>
      ${yo.pv <= 0 && yo.muerte ? `<p><b>Salvaciones contra muerte:</b> ${yo.muerte.e} éxitos, ${yo.muerte.f} fallos.</p>` : ''}${efectos(yo)}
      ${subiste(yo)}<section class="perg"><h2>Métete en el papel</h2>${rol.length ? `<dl>${rol.map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(yo.rol[k])}</dd></div>`).join('')}</dl>` : '<p>Escribe qué quiere y qué teme tu personaje. Te ayuda a decidir qué haría, aunque no te convenga.</p>'}${btn('miHoja', rol.length ? 'Editar mi hoja' : 'Llenar mi hoja')}</section>
      <h2>Tu compañía</h2><div class="amigos">${S.grupo.filter(p => p !== yo).map(p => `<div>${svg(p.av)}<b>${esc(p.nombre)}</b><span>${salud(p)}</span></div>`).join('')}</div><div class="fila">${btn('soyPJ', 'Cambiar personaje')}${btn('salirRol', 'Salir de la mesa')}</div>`;
    },
    hago(yo) {
      const l = rasgos(yo);
      return `<h1>Qué sé hacer</h1><p>Cuenta primero qué intentas. Si el DM pide tirada, toca aquí y tira tu dado.</p><p class="tirada" role="status">${tirada ? esc(tirada) : 'Toca una característica o habilidad.'}</p>
      <div class="seis">${Object.entries(D.CAR).map(([k, [n]]) => { const v = L.modCar((yo.car || {})[k]); return `<button data-a="tiro" data-v="${k}"><b>${L.signo(v)}</b>${n}</button>`; }).join('')}</div>
      <details data-d="hab"${abiertos.has('hab') ? ' open' : ''}><summary>Habilidades: ¿qué intentas?</summary>${D.HAB.map(h => `<button class="hab${(yo.hab || []).includes(h[0]) ? ' sabe' : ''}" data-a="tiro" data-v="${h[0]}"><b>${L.signo(L.bonoHab(yo, h))}</b><span>${h[1]}<small>${h[3]}</small></span></button>`).join('')}</details>
      ${Object.entries(D.CUESTA).map(([k, t]) => { const x = l.filter(r => r.c === k); return x.length ? `<h2>${t}</h2>${x.map(r => `<article class="carta ${k}"><h3>${esc(r.n)}</h3><p>${esc(r.t)}</p></article>`).join('')}` : ''; }).join('')}
      ${claseDe(yo) ? '' : '<p class="tenue">De tu clase aún no tengo los rasgos. Añádelos en tu hoja, en Mis habilidades.</p>'}${btn('miHoja', 'Editar mi hoja')}${ayuda(yo)}`;
    },
    mapa() { return S.mapa ? `<h1>El lugar</h1><div class="marco"><canvas id="mapa" onclick="" role="img" aria-label="Mapa del combate"></canvas></div><p class="medida" id="medida" role="status">${esc(medida())}</p>` : '<h1>El lugar</h1><p class="lee">Todavía no hay mapa. Escucha al DM e imagínalo: aparecerá cuando haga falta.</p>'; }
  };
  function hoja() {
    const b = borrador, t = (k, n, v, m) => `<div><label for="h-${k}">${n}</label><input id="h-${k}" data-h="${k}" value="${esc(v)}" maxlength="${m || 40}"></div>`, z = (k, n, v, a, c) => `<div><label for="h-${k}">${n}</label><input id="h-${k}" data-h="${k}" type="number" inputmode="numeric" min="${a}" max="${c}" value="${esc(v)}"></div>`;
    return `<h1>Mi hoja</h1><div class="centro">${svg(b.av)}</div><div class="piezas">${piezas(b, 'miPieza')}</div><div class="piezas">${t('nombre', 'Nombre', b.nombre)}${t('clase', 'Clase', b.clase)}${z('ca', 'Armadura (CA)', b.ca, 1, 40)}</div><p class="tenue">Eres de nivel ${b.nivel || 1}. El nivel y la vida los cambia el DM.</p>
    <h2>Quién soy</h2>${D.ROL.map(([k, n, e]) => `<label for="h-rol-${k}">${n}</label><input id="h-rol-${k}" data-h="rol.${k}" maxlength="120" placeholder="${esc(e)}" value="${esc((b.rol || {})[k] || '')}">`).join('')}
    <h2>Características</h2><p class="tenue">Copia el número grande de tu hoja de papel, no el modificador.</p><div class="tres">${Object.entries(D.CAR).map(([k, [n]]) => z('car.' + k, n, (b.car || {})[k] || 10, 1, 30)).join('')}</div>
    <h2>En qué soy bueno</h2><p class="tenue">Un toque: competente. Dos: pericia, cuenta doble.</p><div class="fila">${D.HAB.map(h => btn('competente', h[1] + ((b.exp || []).includes(h[0]) ? ' ×2' : ''), { v: h[0], on: (b.hab || []).includes(h[0]) })).join('')}</div>
    <h2>Mis habilidades</h2><p class="tenue">Ataques, conjuros o rasgos que quieras tener a la mano.</p>${(b.mias || []).map((x, i) => `<div class="franja"><label for="m-n-${i}">Nombre</label><input id="m-n-${i}" data-h="mias.${i}.n" maxlength="40" value="${esc(x.n)}"><label for="m-t-${i}">Qué hace y qué tiro</label><textarea id="m-t-${i}" data-h="mias.${i}.t" rows="2" maxlength="240">${esc(x.t)}</textarea><label for="m-c-${i}">Qué gasta</label><select id="m-c-${i}" data-h="mias.${i}.c">${Object.entries(D.CUESTA).map(([k, n]) => `<option value="${k}"${k === x.c ? ' selected' : ''}>${n}</option>`).join('')}</select><div class="fila">${btn('quitaMia', 'Quitar', { v: i })}</div></div>`).join('')}${btn('nuevaMia', 'Añadir habilidad')}
    <div class="fila">${btn('guardaHoja', 'Guardar mi hoja', { c: 'fuerte' })}${btn('dejaHoja', 'Cancelar')}</div>`;
  }
  function mesaJugador() {
    const est = { listo: '', conectando: 'Conectando con la mesa…', nadie: 'No encuentro esa mesa. Revisa el código o pide al DM que la abra. Reintentando…', error: 'Sin conexión. Reintentando…' }[estadoRed], salir = btn('salirRol', 'Salir de la mesa');
    if (!vista) return `<div class="portada"><h1>Mesa ${esc(modo.cod)}</h1><p role="status">${est || 'Esperando al DM…'}</p>${salir}</div>`;
    const yo = S.grupo.find(p => p.id === modo.pj), c = S.combate, T = deTurno(), mio = T && yo && T.ref === yo.id;
    if (!yo) return `<h1>¿Quién eres?</h1>${S.grupo.map(p => `<article class="pj"><div class="cara">${svg(p.av)}</div><div><h3>${esc(p.nombre)}</h3><p class="tenue">${esc(p.clase)}</p></div>${btn('soyPJ', 'Soy yo', { id: p.id, c: 'fuerte' })}</article>`).join('')}${salir}`;
    if (borrador) return hoja();
    return `${est ? `<p class="mal" role="status">${est}</p>` : ''}${c ? `<section class="franja turno${mio ? ' mio' : ''}"><h2>${mio ? `¿Qué hace ${esc(yo.nombre)}?` : T ? 'Turno de ' + esc(quien(T).nombre) : 'El DM tiene la palabra'}</h2>${mio ? '<p>Cuéntalo en voz alta. El DM va marcando lo que gastas.' + (yoMuevo() ? ' Para moverte, toca una casilla iluminada en Mapa.' : '') + '</p>' : ''}${mio ? gemas(yo) : `<p class="tenue">${(yo.t || {}).rea && !L.inactivo(yo) ? 'Tienes tu reacción disponible.' : 'Ya usaste tu reacción.'}</p>`}</section>` : ''}${P[pt](yo, c, T)}`;
  }
  const TABS = { terreno: 'Terreno', grupo: 'Grupo', pnj: 'PNJ', improvisar: 'Improvisar' };
  function ver() {
    document.body.classList.toggle('sin', modo.rol !== 'dm'); const conNav = modo.rol === 'dm' || (jugador() && vista && !borrador && S.grupo.some(p => p.id === modo.pj)); $('nav').hidden = !conNav; $('nav').style.setProperty('--n', jugador() ? 3 : 4);
    if (modo.rol !== 'dm') { const f = document.activeElement && document.activeElement.id; $('vista').innerHTML = jugador() ? mesaJugador() : portada(); if (conNav) $('nav').innerHTML = Object.entries(PT).map(([k, [t, i]]) => `<button data-a="pt" data-v="${k}"${pt === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${Arte.ICONO[i]}</svg>${t}</button>`).join(''); if (f && $(f)) $(f).focus({ preventScroll: true }); pinta(); vive(); return; }
    if (S.pausa) { $('nav').hidden = true; document.body.classList.add('sin'); $('vista').innerHTML = inicio(); return; }
    $('vista').innerHTML = V[S.tab](); $('nav').innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-a="tab" data-v="${k}"${S.tab === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${Arte.ICONO[k]}</svg>${t}</button>`).join(''); if (!$('mesa').hidden) { $('medida2').textContent = medida(true); controles(); } pinta(); vive();
  }

  // ---- Acciones
  const especie = () => { const n = {}; S.grupo.forEach(p => n[p.av.raza] = (n[p.av.raza] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
  const conVida = id => S.grupo.find(p => p.id === id) || fichas().find(f => f.id === id), pj = id => S.pnj.find(p => p.id === id);
  let candado = null;
  const pantalla = async () => { try { candado = await navigator.wakeLock.request('screen'); } catch (e) { candado = null; } };
  const doble = (k, f) => { if (seguro === k) { seguro = null; f(); } else seguro = k; };
  const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function entra() { const v = $('vista'); if (v.animate && !quieto()) v.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  // Lo que cambió se nota: la vida baja a la vista y cada turno se anuncia
  const vidas = new Map(); let turnoVisto = null, caraVista = null, fuera;
  function anuncia(av, titulo, texto) { const e = $('anuncio'); e.innerHTML = `<div>${av ? svg(av) : Arte.calavera}</div><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>`; e.hidden = false; clearTimeout(fuera); if (e.animate && !quieto()) { e.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 1900); e.firstChild.animate([{ transform: 'scale(1.35)', filter: 'brightness(3)' }, { transform: 'none', filter: 'none', offset: .3 }, { transform: 'scale(1.04)' }], { duration: 1900, easing: 'ease-out' }); } fuera = setTimeout(() => e.hidden = true, 1850); }
  function vive() {
    document.querySelectorAll('[data-pv]').forEach(e => { const k = e.dataset.pv, n = Number(e.dataset.n), a = vidas.get(k); vidas.set(k, n); if (a === undefined || a === n) return; const x = document.createElement('b'); x.className = 'golpe' + (n > a ? ' cura' : ''); x.textContent = L.signo(n - a); e.append(x); setTimeout(() => x.remove(), 1100); if (!e.animate || quieto()) return;
      const m = Number(e.querySelector('small').textContent.replace(/\D/g, '')) || 1; e.firstElementChild.animate([{ width: `calc(${a / m * 100}% - 4px)` }, { width: `calc(${n / m * 100}% - 4px)` }], { duration: 480, easing: 'ease-out' }); if (n < a) e.animate([0, -7, 6, -4, 2, 0].map(d => ({ transform: `translateX(${d}px)` })), 340); });
    const f = deTurno(), k = f && S.combate.ronda + f.id; if (k !== turnoVisto) { turnoVisto = k; if (f && f.oculta && !$('mesa').hidden) avisa('El DM tiene la palabra'); else if (f) { const p = quien(f), yo = jugador() && f.ref === modo.pj; anuncia(p.av, yo ? 'Es tu turno' : p.nombre, yo ? `¿Qué hace ${p.nombre}?` : `Ronda ${S.combate.ronda}`); } }
    if (jugador()) { const c = S.cara && S.cara.id; if (c !== caraVista) { caraVista = c; if (c && !borrador) { pt = 'yo'; anuncia(S.cara.av, S.cara.nombre, 'Está frente a ustedes'); ver(); } } }
  }
  // Aviso de nivel nuevo, una sola vez
  let nivelVisto = null;
  function avisaNivel() { const yo = S.grupo.find(p => p.id === modo.pj); if (!yo || !vista) return; modo.visto = modo.visto || {}; if (modo.visto[yo.id] > (yo.nivel || 1)) { modo.visto[yo.id] = yo.nivel || 1; guardaModo(); } const u = pendiente(yo), k = u && yo.id + u.a; if (k === nivelVisto) return; nivelVisto = k; if (u && !borrador) { pt = 'yo'; ver(); anuncia(yo.av, 'Nivel ' + u.a, yo.nombre + ' se hace más fuerte'); } }
  function cambiaPieza(a, v) { const R = Object.keys(D.RAZA); if (v === 'raza') { a.raza = R[(R.indexOf(a.raza) + 1) % R.length]; a.piel = 0; } else a[v] = (a[v] + 1) % { piel: D.RAZA[a.raza].piel.length, pelo: D.PELO.length, color: D.TINTE.length, tocado: D.TOCADO.length, ropa: D.ROPA.length, arma: D.ARMA.length, barba: 2 }[v]; }
  const d20 = () => 1 + Math.floor(Math.random() * 20), MUTA = ['tipo', 'otro', 'enemigo', 'quitar', 'ocultar', 'abrir', 'pv', 'estado', 'cans', 'muerte', 'gasta', 'correr', 'destraba', 'pie', 'siguiente', 'comenzar', 'fin', 'descanso', 'pnjMapa', 'subeYa'];
  const usa = p => { const t = p.t, picaro = /p[ií]car/i.test(p.clase || ''), k = picaro && t.adi ? 'adi' : t.acc ? 'acc' : null; if (L.inactivo(p) || !k) { avisa(`${p.nombre} no tiene acción disponible`); return null; } t[k] = false; return k === 'adi' ? 'acción adicional' : 'acción'; };
  const empieza = f => { const p = quien(f); L.nuevoTurno(p); S.combate.libre = false; sel = f.id; otra = null; };
  function abreRed() { if (red) red.cierra(); red = null; estadoRed = ''; gente = [];
    const cambia = (e, q) => { const igual = estadoRed === e && !q; estadoRed = e; if (q) gente = q; if (igual) return; if (!jugador()) { if ($('red')) $('red').textContent = textoRed(); return; } if (!escribiendo()) ver(); };
    if (modo.rol === 'dm' && S.abierta && !Red.enArtifact()) red = Red.anfitrion(S.codigo, () => L.vistaJugador(S), x => cambia(x.estado, x.quienes), (pj, v) => { const p = S.grupo.find(q => q.id === pj); if (!p) return; L.limpiaFicha(D, v, p); atras = atras.map(j => { const o = JSON.parse(j), q = o.grupo.find(x => x.id === pj); if (q) L.limpiaFicha(D, v, q); return JSON.stringify(o); }); guarda(); if (!escribiendo()) ver(); else pinta(); avisa(p.nombre + ' actualizó su hoja'); }, mueveJugador);
    if (jugador() && modo.cod) red = Red.invitado(modo.cod, () => modo.pj, v => { const antes = deTurno(); vista = v; if ($('aviso').textContent === 'Moviendo…') $('aviso').hidden = true; S = Object.assign(inicial(), { tab: 'jugador' }, v); const T = deTurno(), yo = fichas().find(f => f.ref === modo.pj); if (!fichas().some(f => f.id === sel)) sel = null; if (!fichas().some(f => f.id === otra)) otra = null; if (T && T === yo && (!antes || antes.id !== T.id)) { if (!borrador) pt = 'mapa'; sel = T.id; otra = null; try { navigator.vibrate && navigator.vibrate(60); } catch (e) { } } if (borrador) return pinta(); ver(); avisaNivel(); }, e => { if (borrador) estadoRed = e; else cambia(e); }, avisa); }
  const A = {
    pt(v) { pt = v; tirada = ''; scrollTo(0, 0); entra(); }, mostrar() { S.mostrar = !S.mostrar; }, mueven() { S.mueven = !S.mueven; }, cara(v, id) { S.cara = S.cara === id ? null : id; },
    tiro(v) { const yo = S.grupo.find(p => p.id === modo.pj), h = D.HAB.find(x => x[0] === v), n = h ? L.bonoHab(yo, h) : L.modCar((yo.car || {})[v]); tirada = `${h ? h[1] : D.CAR[v][0]}: tira 1d20 y ${n < 0 ? 'resta ' + -n : 'suma ' + n}.`; setTimeout(() => { const e = document.querySelector('.tirada'); if (e && e.animate && !quieto()) e.animate([{ transform: 'scale(.94)', opacity: .4 }, { transform: 'none', opacity: 1 }], 260); }); },
    miHoja() { const p = S.grupo.find(q => q.id === modo.pj); borrador = JSON.parse(JSON.stringify(Object.assign({ nivel: 1, car: {}, hab: [], exp: [], rol: {}, mias: [] }, p))); scrollTo(0, 0); }, dejaHoja() { borrador = null; scrollTo(0, 0); },
    guardaHoja() { if (!red || !red.ficha(borrador)) { avisa('Sin conexión con el DM. Tu hoja sigue aquí; intenta de nuevo'); return false; } const p = S.grupo.find(q => q.id === modo.pj); L.limpiaFicha(D, borrador, p); borrador = null; avisa('Hoja guardada'); scrollTo(0, 0); },
    miPieza(v) { cambiaPieza(borrador.av, v); }, competente(v) { const b = borrador; if (b.exp.includes(v)) { b.exp = b.exp.filter(x => x !== v); b.hab = b.hab.filter(x => x !== v); } else if (b.hab.includes(v)) b.exp.push(v); else b.hab.push(v); }, nuevaMia() { borrador.mias.push({ n: '', t: '', c: 'acc' }); }, quitaMia(v) { borrador.mias.splice(Number(v), 1); },
    // Vista de jugador con el grupo de este celular, sin conexión y sin guardar nada
    ejemplo() { ejemplo = true; modo.rol = 'jugador'; modo.pj = null; vista = L.vistaJugador(Object.assign({}, S, { mostrar: true })); S = Object.assign(inicial(), { tab: 'jugador' }, vista); estadoRed = 'listo'; red = { ficha: () => true, mueve: () => false, soy() { }, cierra() { } }; },
    soyDM() { modo.rol = 'dm'; guardaModo(); abreRed(); }, salirRol() { ejemplo = false; modo.rol = null; guardaModo(); if (red) red.cierra(); location.reload(); return false; },
    soyPJ(v, id) { modo.pj = id || null; pt = 'yo'; guardaModo(); if (red) red.soy(); const f = fichas().find(q => q.ref === id); if (f && deTurno() === f) sel = f.id; setTimeout(avisaNivel); },
    entendido() { const yo = S.grupo.find(p => p.id === modo.pj); modo.visto = Object.assign({}, modo.visto, { [yo.id]: yo.nivel }); nivelVisto = null; guardaModo(); },
    terminar() { cerrando = true; scrollTo(0, 0); }, terminarNo() { cerrando = false; },
    terminarYa() { const t = S.notaB.trim(); if (t) S.notas.push({ s: S.sesion, f: new Date().toISOString(), t }); S.notaB = ''; S.sesion++; S.pausa = true; cerrando = false; if (S.abierta) A.cerrarMesa(); scrollTo(0, 0); },
    campanas() { S.pausa = true; scrollTo(0, 0); }, seguir() { S.pausa = false; scrollTo(0, 0); },
    retomar(v, id) { let o = null; try { o = JSON.parse(localStorage.getItem(PC + id)); } catch (e) { } if (!valido(o)) { avisa('No pude abrir esa campaña'); return false; } if (cambiaCampana(o, PC + id) === false) return false; S.pausa = true; },
    borraCam(v, id) { doble('borraCam' + id, () => localStorage.removeItem(PC + id)); },
    nuevaCam(v) { const t = $('nueva').value.trim(); if (!t) { avisa('Ponle un nombre'); $('nueva').focus(); return false; } const o = inicial(); o.titulo = t; o.tab = 'grupo'; if (v === 'mismos') o.grupo = JSON.parse(JSON.stringify(S.grupo)).map(p => Object.assign(p, { pv: p.max, est: [], cans: 0, muerte: { e: 0, f: 0 } })); return cambiaCampana(o, null); },
    subir() { subiendo = Object.fromEntries(S.grupo.filter(p => (p.nivel || 1) < 20).map(p => [p.id, { on: true, vida: L.vidaNivel(D, p).vida }])); scrollTo(0, 0); }, subeNo() { subiendo = null; }, subeA(v, id) { subiendo[id].on = !subiendo[id].on; },
    subeYa() { const l = S.grupo.filter(p => subiendo[p.id] && subiendo[p.id].on); l.forEach(p => L.subeNivel(p, subiendo[p.id].vida)); subiendo = null; avisa(`${l.length === 1 ? l[0].nombre + ' subió' : 'Subieron'} de nivel. Deshacer está en Terreno`); },
    abrirMesa() { S.codigo = S.codigo || Red.codigo(); S.abierta = true; abreRed(); pantalla(); }, cerrarMesa() { S.abierta = false; S.codigo = null; abreRed(); },
    prepara() { const g = d20; S.combate = { prep: true, ini: Object.fromEntries(fichas().filter(f => f.bando !== 'pj').map(f => [f.id, g()])) }; },
    comenzar() { const c = S.combate, falta = fichas().find(f => c.ini[f.id] === undefined || c.ini[f.id] === ''); if (falta) { avisa('Falta la iniciativa de ' + quien(falta).nombre); return false; } S.combate = { ronda: 1, i: 0, orden: fichas().map(f => ({ id: f.id, ini: Number(c.ini[f.id]) || 0 })).sort((a, b) => b.ini - a.ini) }; fichas().forEach(f => L.nuevoTurno(quien(f))); const f = deTurno(); if (f) empieza(f); },
    siguiente() { const c = S.combate; for (let k = 0; k < c.orden.length + 1; k++) { c.i++; if (c.i >= c.orden.length) { c.i = 0; c.ronda++; } const f = fichas().find(q => q.id === c.orden[c.i].id); if (f && !(f.bando === 'en' && f.pv <= 0) && !(f.bando === 'pj' && quien(f).muerte && quien(f).muerte.f >= 3)) { empieza(f); return; } } sinTurno(); },
    fin() { sinTurno(); sel = otra = null; }, libre() { S.combate.libre = !S.combate.libre; }, gasta(v, id) { const p = quien(fichas().find(f => f.id === id)); p.t[v] = !p.t[v]; },
    correr(v, id) { const p = quien(fichas().find(f => f.id === id)), con = usa(p); if (!con) return false; p.t.extra += L.velocidad(p); avisa(`${p.nombre} corre con su ${con}`); },
    destraba(v, id) { const p = quien(fichas().find(f => f.id === id)), con = usa(p); if (!con) return false; p.t.des = true; avisa(`${p.nombre} se destraba con su ${con}`); },
    pie(v, id) { const p = quien(fichas().find(f => f.id === id)), n = Math.floor(L.velocidad(p) / 2); if (!n || L.restante(p) < n) { avisa(n ? `Levantarse cuesta ${n} pies` : 'Con velocidad 0 no puede levantarse'); return false; } p.t.mov += n; p.est = p.est.filter(e => e !== 'Derribado'); },
    muerte(v, id) { const p = conVida(id); p.muerte[v] = Math.min(3, p.muerte[v] + 1); }, cans(v, id) { const p = conVida(id); p.cans = ((p.cans || 0) + 1) % 6; },
    tab(v) { $('aviso').hidden = true; S.tab = v; setTimeout(entra); pincel = null; scrollTo(0, 0); },
    tipo(v) { S.tipo = v; generar(false); }, otro() { generar(false); }, desc() { S.mapa.desc = L.describir(D, S.mapa, L.azar(nuevaSemilla())); },
    enemigo() { const n = Math.max(0, ...fichas().filter(f => f.bando === 'en').map(f => f.num)) + 1, f = pon({ bando: 'en', num: n, nombre: 'Enemigo ' + n, pv: 10, max: 10, ca: 12, vel: 30, est: [] }, true); if (f && S.combate && !S.combate.prep) { L.nuevoTurno(f); S.combate.orden.push({ id: f.id, ini: 0 }); } if (f && S.combate && S.combate.prep) S.combate.ini[f.id] = d20(); if (f) { sel = f.id; otra = null; } },
    deshacer() { if (atras.length) { Object.assign(S, JSON.parse(atras.pop())); limpia(); otra = null; { const T = deTurno(); sel = T ? T.id : null; } } },
    pincel(v) { pincel = pincel === v ? null : v; sel = otra = null; if (pincel) setTimeout(() => $('mapa').scrollIntoView({ block: 'center' })); },
    ocultar(v, id) { const f = fichas().find(q => q.id === id); f.oculta = !f.oculta; }, quitar(v, id) { S.mapa.fichas = fichas().filter(q => q.id !== id); sel = otra = null; },
    guardar() { const c = JSON.parse(JSON.stringify(S.mapa)); c.id = uid(); S.mapas.unshift(c); avisa('Terreno guardado'); },
    abrir(v, id) { sinTurno(); S.mapa = JSON.parse(JSON.stringify(S.mapas.find(m => m.id === id))); S.mapa.id = uid(); S.tipo = S.mapa.tipo; S.frase = S.mapa.nombre; limpia(); S.grupo.forEach(p => { if (!fichas().some(f => f.ref === p.id)) pon({ ref: p.id, bando: 'pj' }, false); }); sel = otra = null; scrollTo(0, 0); },
    borraMapa(v, id) { doble('borraMapa' + id, () => S.mapas = S.mapas.filter(m => m.id !== id)); },
    mesa() { $('aviso').hidden = true; sel = otra = null; $('mesa').hidden = false; $('medida2').textContent = medida(true); controles(); pantalla(); }, salirMesa() { $('mesa').hidden = true; if (candado && !S.abierta) candado.release().catch(() => { }); candado = null; },
    pv(v, id) { const p = conVida(id); L.cambiaVida(p, Number(v), S.grupo.includes(p) ? 'pj' : 'en'); }, estado(v, id) { const p = conVida(id); p.est = p.est.includes(v) ? p.est.filter(e => e !== v) : p.est.concat(v); },
    editar(v, id) { editando = editando === id ? null : id; },
    pieza(v) { cambiaPieza(S.grupo.find(p => p.id === editando).av, v); },
    nuevoPJ() { const p = PJ('Jugador ' + (S.grupo.length + 1), 'Aventurero', L.avatar(D, L.azar(nuevaSemilla()))); S.grupo.push(p); pon({ ref: p.id, bando: 'pj' }, false); editando = p.id; },
    borraPJ(v, id) { doble('borraPJ' + id, () => { S.grupo = S.grupo.filter(p => p.id !== id); limpia(); sel = otra = null; }); }, descanso() { S.grupo.forEach(p => { p.pv = p.max; p.est = []; p.cans = 0; p.muerte = { e: 0, f: 0 }; }); avisa('Grupo curado y sin estados'); },
    async copiar() { try { await navigator.clipboard.writeText(JSON.stringify(S)); avisa('Respaldo copiado'); } catch (e) { $('cod').value = JSON.stringify(S); $('cod').select(); avisa('Copia el texto seleccionado'); } return false; },
    cargar() {
      const t = $('cod').value; let o; try { o = JSON.parse(t); } catch (e) { } if (!valido(o)) { avisa('Ese texto no es un respaldo completo'); return false; }
      if (seguro !== 'cargar') { seguro = 'cargar'; ver(); $('cod').value = t; return false; }
      const antes = S; try { S = Object.assign(inicial(), o); limpia(); if (!S.mapa) generar(true); Object.values(V).forEach(f => f()); inicio(); S.tab = 'grupo'; if (localStorage.getItem(PC + S.id)) S.id = uid(); subiendo = null; cerrando = false; atras = []; sel = otra = editando = seguro = null; avisa('Respaldo cargado'); } catch (e) { S = antes; seguro = null; avisa('El respaldo está dañado; no se cambió nada'); }
    },
    nuevoPNJ() { const p = L.crearPNJ(D, L.azar(nuevaSemilla()), { otros: S.pnj, especie: especie() }); p.id = uid(); S.pnj.unshift(p); },
    campo(v, id) { const p = pj(id); p[v] = L.campo(D, L.azar(nuevaSemilla()), p, v, especie()); }, memoria(v, id) { const p = pj(id), antes = p.actitud; L.recordar(D, p, v); p.memoria[0].antes = antes; avisa(`${p.nombre}: ${D.ACTITUD[p.actitud]}`); },
    olvida(v, id) { const p = pj(id), x = p.memoria.shift(); if (x && x.antes !== undefined) p.actitud = x.antes; }, borraPNJ(v, id) { doble('borraPNJ' + id, () => { S.pnj = S.pnj.filter(p => p.id !== id); limpia(); sel = otra = null; }); },
    pnjMapa(v, id) { if (pon({ ref: id, bando: 'pnj' }, false)) avisa('Ya está en el mapa'); },
    cat(v) { const vistas = S.cat === v ? S.ops.map(o => o.id) : []; S.cat = v; S.ops = L.improvisar(D, L.azar(nuevaSemilla()), { cat: v, pnj: S.pnj, tipo: S.mapa.tipo, usados: S.usados.map(u => u.id).concat(vistas) }); },
    usar(v) { const o = S.ops[v]; o.usada = true; S.usados.push({ id: o.id, t: o.t }); }
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a; if (!seguro || !seguro.startsWith(a)) seguro = null;
    if (MUTA.includes(a)) recuerda(); const largo = atras.length;
    const r = A[a](b.dataset.v, b.dataset.id); if ((r instanceof Promise ? await r : r) === false) { if (MUTA.includes(a) && atras.length === largo) atras.pop(); return; }
    guarda(); ver();
    const otro = [...($('mesa').hidden ? document : $('mesa')).querySelectorAll('button[data-a]')].find(x => x.dataset.a === a && x.dataset.v === b.dataset.v && x.dataset.id === b.dataset.id); if (otro && a !== 'salirMesa') otro.focus({ preventScroll: true });
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'unirse') { const c = $('cod-mesa').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 6) return avisa('El código tiene 6 letras o números'); modo.rol = 'jugador'; modo.cod = c; guardaModo(); vista = null; abreRed(); ver(); return; } S.frase = $('frase').value; $('frase').blur(); generar(true); guarda(); ver(); });
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'frase') { S.frase = t.value; guarda(); }
    if (t.dataset.h && borrador) { const r = t.dataset.h.split('.'), u = r.pop(); r.reduce((o, k) => o[k], borrador)[u] = t.value; }
    if (t.id === 'nota') { S.notaB = t.value; guarda(); } if (t.id === 'titulo') { S.titulo = t.value.trim() || 'Mi campaña'; guarda(); } if (t.dataset.sube) subiendo[t.dataset.sube].vida = t.value;
    if (t.dataset.ini) { S.combate.ini[t.dataset.ini] = t.value; guarda(); }
    if (t.dataset.c) { const p = conVida(t.dataset.id), k = t.dataset.c; if (t.type === 'number') { const n = Math.max(k === 'vel' ? 0 : 1, Math.min(k === 'nivel' ? 20 : 999, parseInt(t.value, 10) || 0)); if (t.value) { if (k === 'max') p.pv = p.pv >= p.max ? n : Math.min(p.pv, n); p[k] = n; } } else p[k] = t.value; guarda(); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'tam' || e.target.id === 'cob') { S[e.target.id] = e.target.value; generar(false); guarda(); ver(); } });
  document.addEventListener('toggle', e => { const d = e.target.dataset && e.target.dataset.d; if (d) abiertos[e.target.open ? 'add' : 'delete'](d); }, true);
  document.addEventListener('click', e => { if (e.target.id === 'mapa') toca(e, e.target, false); if (e.target.id === 'mapa2') toca(e, e.target, true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('mesa').hidden) pantalla(); });
  addEventListener('resize', pinta); if (document.fonts) document.fonts.ready.then(pinta);
  if (!S.mapa) { generar(true); atras = []; guarda(); } limpia(); if (!TABS[S.tab]) S.tab = 'terreno'; if (modo.rol) abreRed(); ver();
  // Guarda una copia de la app para que vuelva a abrir aunque la señal falle
  if ('serviceWorker' in navigator && /^http/.test(location.protocol) && !Red.enArtifact()) navigator.serviceWorker.register('sw.js').catch(() => { });
}
