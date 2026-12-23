// node app/pruebas.js
const L = require('./logica.js'), D = require('./datos.js'), assert = require('assert');
let mapas = 0; const faltan = {};
for (const tipo of Object.keys(L.TIPOS)) for (const tam of Object.keys(L.TAM)) for (const cob of ['poca', 'media', 'mucha']) for (let s = 1; s <= 25; s++) {
  const cosas = s % 5 ? [] : ['agua', 'altar', 'cofre', 'fuego', 'columna'], m = L.generar({ tipo, tam, cob, cosas, semilla: s * 7919 }), id = [tipo, tam, cob, s].join(' ');
  mapas++;
  assert(L.conectado(m), 'hay zonas aisladas: ' + id);
  assert(L.libres(m).length >= 18, 'muy poco espacio: ' + id);
  if (cob !== 'poca') assert(Object.values(m.o).filter(o => L.OBJ[o].cob).length >= 2, 'sin cobertura: ' + id);
  assert(L.huecos(m, new Set(), false).length >= 9, id);
  for (const k in m.o) { const [x, y] = k.split(',').map(Number); assert(L.celda(m, x, y) !== '#', 'objeto en pared ' + id); }
  for (const c of cosas) if (!(c === 'agua' ? m.c.join('').includes('~') : Object.values(m.o).includes(c))) faltan[c + ' en ' + tipo + ' ' + tam] = (faltan[c + ' en ' + tipo + ' ' + tam] || 0) + 1;
  assert(!/undefined|\{/.test(L.describir(D, m, L.azar(s))));
}
assert.deepStrictEqual(faltan, {}, 'lo pedido no salió');
assert.deepStrictEqual(L.generar({ semilla: 5 }), L.generar({ semilla: 5 }));

const f = L.leerFrase('Una cueva inundada y enorme con un altar, sin columnas');
assert.strictEqual(f.tipo, 'cueva'); assert.strictEqual(f.tam, 'grande'); assert.deepStrictEqual(f.cosas.sort(), ['agua', 'altar']);
assert.strictEqual(L.leerFrase('Calabozo bajo el castillo').tipo, 'calabozo');
assert.strictEqual(L.leerFrase('SALÓN del trono').tipo, 'salon');
assert.strictEqual(L.leerFrase('algo raro').tipo, null);

assert.deepStrictEqual(f.sin, ['columna']);
for (const tipo of Object.keys(L.TIPOS)) for (let s = 1; s < 40; s++) { const m = L.generar({ tipo, cob: 'mucha', sin: ['mesa', 'columna', 'escombro'], semilla: s }); assert(L.conectado(m)); assert(!Object.values(m.o).some(o => ['mesa', 'columna', 'escombro'].includes(o)), 'puso algo negado en ' + tipo); }

const vacio = { w: 9, h: 9, c: Array(9).fill('.........'), o: {} };
assert.strictEqual(L.cobertura(vacio, { x: 0, y: 4 }, { x: 8, y: 4 }), 0);
assert.strictEqual(L.cobertura({ ...vacio, o: { '4,4': 'roca' } }, { x: 0, y: 4 }, { x: 8, y: 4 }), 2);
assert.strictEqual(L.cobertura({ ...vacio, o: { '4,4': 'columna' } }, { x: 0, y: 4 }, { x: 8, y: 4 }), 3);
assert.strictEqual(L.cobertura({ ...vacio, c: Array(9).fill('....#....') }, { x: 0, y: 4 }, { x: 8, y: 4 }), 4);
assert.strictEqual(L.cobertura(vacio, { x: 0, y: 4 }, { x: 8, y: 4 }, [{ x: 4, y: 4 }]), 2);
assert.strictEqual(L.distancia({ x: 0, y: 0 }, { x: 3, y: 4 }), 4);
assert.strictEqual(L.textoDistancia(1), '1 casilla, 1.5 m (5 pies)');

const r = L.azar(9), gente = [];
for (let i = 0; i < 300; i++) { const p = L.crearPNJ(D, r, { otros: gente.slice(-6), especie: 'elfo' }); for (const k of L.CAMPOS) assert(p[k], k); assert(!/undefined|\{/.test(JSON.stringify(p.conoce))); gente.push(p); }
const p = gente[0]; L.recordar(D, p, 'amenaza'); L.recordar(D, p, 'amenaza'); L.recordar(D, p, 'amenaza'); assert.strictEqual(p.actitud, -2); assert.strictEqual(p.memoria.length, 3);
for (const cat of Object.keys(D.IMPRO)) {
  let usados = []; const vistas = new Set();
  for (let i = 0; i < 3; i++) for (const x of L.improvisar(D, r, { cat, pnj: gente.slice(0, 2), tipo: 'salon', usados })) { assert(!/\{|\bde el\b|\ba el\b/.test(x.t), x.t); assert(!vistas.has(x.id), 'repite antes de agotar'); vistas.add(x.id); usados.push(x.id); }
  assert.strictEqual(L.improvisar(D, r, { cat, usados: D.IMPRO[cat].map((_, i) => cat + i) }).length, 3);
}
// Reglas del turno
const yo = f => f, H = (x, y, o = {}) => ({ id: 'h', bando: 'pj', x, y, pv: 10, max: 10, est: [], vel: 30, ...o }), E = (x, y, o = {}) => ({ id: 'e' + x + y, bando: 'en', x, y, pv: 10, max: 10, est: [], ...o });
const cuesta = (m, f, x, y, l = [f]) => (L.pasos(m, f, l, yo).get(x + ',' + y) || {}).c;
assert.strictEqual(cuesta(vacio, H(0, 0), 6, 6), 30, 'la diagonal cuesta 5');
assert.strictEqual(cuesta({ ...vacio, c: ['.~~......'].concat(Array(8).fill('#########')) }, H(0, 0), 3, 0), 25, 'agua doble');
assert.strictEqual(cuesta({ ...vacio, o: { '1,0': 'columna' } }, H(0, 0), 1, 1), 10, 'no se cruza la esquina de una columna');
assert.strictEqual(cuesta({ ...vacio, o: { '1,0': 'roca' } }, H(0, 0), 1, 1), 5);
assert.strictEqual(cuesta({ ...vacio, o: { '1,1': 'mesa' } }, H(0, 0), 1, 1), 10, 'mueble es terreno difícil');
assert.strictEqual(cuesta(vacio, H(0, 0, { est: ['Derribado'] }), 2, 0), 20, 'arrastrarse');
const fila = { ...vacio, c: ['.........'].concat(Array(8).fill('#########')) }, h0 = H(0, 0);
assert.strictEqual(cuesta(fila, h0, 2, 0, [h0, E(1, 0)]), undefined, 'no atraviesa enemigos'); assert.strictEqual(cuesta(fila, h0, 2, 0, [h0, H(1, 0, { id: 'a' })]), 10); assert.strictEqual(cuesta(fila, h0, 2, 0, [h0, E(1, 0, { est: ['Aturdido'] })]), 15);
assert.strictEqual(L.velocidad(H(0, 0, { cans: 2 })), 20); assert.strictEqual(L.velocidad(H(0, 0, { est: ['Agarrado'] })), 0); assert(L.inactivo(H(0, 0, { est: ['Aturdido'] })) && L.velocidad(H(0, 0, { est: ['Aturdido'] })) === 30);
const hh = L.nuevoTurno(H(1, 0)), ene = E(0, 0), todos = [hh, ene], rt = L.ruta(L.pasos(vacio, hh, todos, yo), 4, 0, hh);
assert.strictEqual(L.oportunidad(hh, rt, todos, yo).length, 1); hh.t.des = true; assert.strictEqual(L.oportunidad(hh, rt, todos, yo).length, 0);
const v = H(0, 0); L.cambiaVida(v, -12, 'pj'); assert(v.est.includes('Inconsciente') && v.muerte.f === 0); L.cambiaVida(v, -1, 'pj'); assert.strictEqual(v.muerte.f, 1); L.cambiaVida(v, 3, 'pj'); assert(!v.est.includes('Inconsciente') && v.est.includes('Derribado') && v.muerte.f === 0); L.cambiaVida(v, -13, 'pj'); assert.strictEqual(L.salud(v), 'muerto', 'daño masivo');
{ // Al jugador no le llega ningún secreto
  const m = L.generar({ semilla: 3 }); m.nombre = 'SECRETO'; m.desc = 'SECRETO'; m.leido = 'SECRETO'; const pn = { ...L.crearPNJ(D, r, {}), id: 'n', oculta: 'SECRETO' };
  m.fichas = [{ id: '1', ref: 'g', bando: 'pj', x: 1, y: 1 }, { id: '2', bando: 'en', nombre: 'Enemigo 1', num: 1, pv: 7777, max: 8888, ca: 9999, est: ['Escondido'], x: 2, y: 2 }, { id: '3', bando: 'en', nombre: 'EMBOSCADA', oculta: true, pv: 1, max: 1, est: [], x: 3, y: 3 }, { id: '4', ref: 'n', bando: 'pnj', x: 4, y: 4 }];
  const j = JSON.stringify(L.vistaJugador({ mapa: m, grupo: [{ id: 'g', nombre: 'Luz' }], pnj: [pn], mapas: ['SECRETO'], usados: ['SECRETO'], titulo: 'SECRETO', notas: [{ t: 'SECRETO' }], notaB: 'SECRETO', combate: { ronda: 1, i: 2, orden: [{ id: '1' }, { id: '2' }, { id: '3', ini: 5 }] } }));
  assert(!/SECRETO|EMBOSCADA|7777|8888|9999|Escondido/.test(j), j); assert(j.includes(pn.nombre) && JSON.parse(j).combate.turno === null && !j.includes('"3"')); for (const c of L.CAMPOS) assert(!j.includes(pn[c]));
  const base = { mapa: m, grupo: [], pnj: [pn], combate: null }; assert.strictEqual(L.vistaJugador(base).mapa, null, 'el mapa no se adelanta'); assert(L.vistaJugador({ ...base, mostrar: true }).mapa); assert.strictEqual(L.vistaJugador({ ...base, combate: { prep: true, ini: {} } }).mapa, null);
  assert.deepStrictEqual(Object.keys(L.vistaJugador({ ...base, cara: 'n' }).cara), ['id', 'nombre', 'av']);
  const mio = { id: 'g', nombre: 'Luz', pv: 9, max: 10, ca: 13, est: [], av: L.avatar(D, r) }; L.limpiaFicha(D, { id: 'x', pv: 500, max: 500, est: ['Invisible'], t: {}, nombre: 'Zoe', nivel: 5, car: { des: 18, fue: 'x' }, hab: ['sig', '<b>'], exp: ['sig', 'per'], av: { raza: 'nada', piel: 99 }, mias: [{ n: 'a'.repeat(99), c: 'zzz' }] }, mio);
  assert(mio.id === 'g' && mio.pv === 9 && mio.max === 10 && !mio.est.length && !mio.t, 'el jugador no toca la vida'); assert(mio.nombre === 'Zoe' && !mio.nivel && mio.car.fue === 10 && mio.hab.length === 1 && mio.exp.length === 1 && mio.mias[0].n.length === 40 && mio.mias[0].c === 'acc');
  mio.nivel = 5; assert.strictEqual(L.bonoHab(mio, D.HAB.find(h => h[0] === 'sig')), 10, 'Destreza 18, nivel 5, pericia: 4 + 6'); assert.strictEqual(L.modCar(9), -1); assert.strictEqual(L.competencia(4), 2);
}
{ // Subir de nivel
  const p = { clase: 'Pícaro', nivel: 2, pv: 3, max: 15, car: { con: 14 } }; assert.strictEqual(L.vidaNivel(D, p).vida, 7); L.subeNivel(p, 7); assert.deepStrictEqual([p.nivel, p.max, p.pv, p.subio.a], [3, 22, 10, 3]);
  const n = (c, de, a) => L.novedades(D, { clase: c }, de, a), t = x => JSON.stringify(x);
  assert(/Puntería firme/.test(t(n('Pícaro', 2, 3))) && /2d6/.test(t(n('Pícaro', 2, 3))) && /subclase/.test(t(n('Pícaro', 2, 3).elige))); assert(!/Esquiva/.test(t(n('Pícaro', 2, 3))));
  assert(/\+3/.test(t(n('Pícaro', 4, 5))) && /Esquiva/.test(t(n('Pícaro', 4, 5)))); assert(/dote/.test(t(n('Pícaro', 9, 10)))); assert(!/dote/.test(t(n('Brujo', 9, 10))));
  const w = t(n('Warlock', 1, 2)); assert(/2 invocaciones nuevas/.test(w) && /1 conjuro nuevo/.test(w) && /2 espacios/.test(w) && /Astucia mágica/.test(w)); assert(/nivel 2/.test(t(n('Brujo', 2, 3).gana))); assert(/manual/.test(t(n('Artífice', 1, 2))));
  for (const c of ['Pícaro', 'Brujo', 'Mago']) for (let i = 1; i < 20; i++) { const x = n(c, i, i + 1); assert(!/undefined|NaN/.test(t(x))); }
  assert.strictEqual(L.vidaNivel(D, { clase: 'Mago', car: { con: 3 } }).vida, 1); const m = { clase: 'x', nivel: 20, pv: 1, max: 1 }; L.subeNivel(m, 5); assert(m.nivel === 20 && m.max === 1); const k = { nivel: 1, pv: 0, max: 5 }; L.subeNivel(k, 5); assert(k.pv === 0, 'subir no levanta a un caído');
  assert.strictEqual(D.PACTO.length, 20);
}
{ const { arma, lee } = require('./armar.js'); assert.strictEqual(lee('index.html'), arma(), 'index.html está viejo: corre node armar.js'); assert(!/<canvas id="mapa2?"(?! onclick="")/.test(arma()), 'sin onclick, Safari de iPhone no manda toques al mapa'); assert(!/<script src|https:\/\/(fonts|cdn)/.test(arma())); }
{ // Movimiento pedido por un jugador
  const m = { w: 6, h: 3, c: ['......', '......', '......'], o: {}, fichas: [{ id: 'a', ref: 'p', bando: 'pj', x: 0, y: 0 }, { id: 'e', bando: 'en', x: 3, y: 0, pv: 5, max: 5, est: [], vel: 30 }] };
  const p = { id: 'p', pv: 5, max: 5, vel: 10, est: [], t: { acc: true, adi: true, rea: true, mov: 0, extra: 0 } }, q = f => f.ref ? p : f, S = { mapa: m, grupo: [p], pnj: [], mostrar: false, combate: null }, va = (x, y, o = {}, pj = 'p') => L.planJugador(Object.assign({}, S, o), pj, x, y, q);
  const pelea = i => ({ combate: { ronda: 1, i, orden: [{ id: 'a' }, { id: 'e' }] } });
  assert(va(1, 1).error, 'mapa sin enseñar'); assert(!va(5, 2, { mostrar: true }).error); assert(va(5, 2, { mostrar: true, mueven: false }).error); assert(va(1, 1, { mostrar: true }, 'otro').error);
  assert(/turno/.test(va(1, 1, pelea(1)).error)); assert.strictEqual(va(2, 1, pelea(0)).c, 10); assert(/Cuesta/.test(va(4, 2, pelea(0)).error)); assert(!va(4, 2, { combate: Object.assign({ libre: true }, pelea(0).combate) }).error);
  for (const x of [[-1, 0], [99, 0], ['1', 0], [NaN, 1], [null, null], [1.5, 1]]) assert(va(x[0], x[1], { mostrar: true }).error); assert(/libre/.test(va(3, 0, { mostrar: true }).error)); p.pv = 0; assert(va(1, 1, { mostrar: true }).error);
}
console.log('Todo bien:', mapas, 'terrenos,', gente.length, 'PNJ');
const m = L.generar({ tipo: 'cueva', cosas: ['agua', 'altar'], tam: 'medio', semilla: 77 }); console.log(m.c.map((f, y) => [...f].map((c, x) => m.o[x + ',' + y] ? m.o[x + ',' + y][0].toUpperCase() : c).join('')).join('\n'));
