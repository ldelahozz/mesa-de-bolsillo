// Conexión entre celulares. El DM es la fuente; los jugadores solo reciben.
// Hay dos caminos: directo (WebRTC con PeerJS) y, si no se puede, por internet con un servidor público de mensajes.
// Por el segundo todo va cifrado con una llave que sale del código de la mesa.
{
  const LIB = 'peerjs.min.js', PRE = 'mesa-de-bolsillo-dnd-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const SERVIDORES = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  let lib = null;
  const carga = () => lib = lib || new Promise((si, no) => { if (!self.RTCPeerConnection) return no(Error('sin conexión directa')); const s = document.createElement('script'); s.src = LIB; s.onload = si; s.onerror = () => { lib = null; no(Error('sin librería')); }; document.head.appendChild(s); });
  const codigo = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => ABC[n % ABC.length]).join('');
  const limpio = c => c.toUpperCase().replace(/[^A-Z0-9]/g, ''), id = c => PRE + limpio(c);
  const enArtifact = () => /claude/.test(location.hostname) && !/\.github\.io$/.test(location.hostname);
  let ultimo = 0; const sello = () => ultimo = Math.max(ultimo + 1, Date.now());
  const enc = new TextEncoder(), dec = new TextDecoder();

  // ---- MQTT mínimo: conectar, suscribirse, publicar y latido
  const texto = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  function paquete(tipo, cabeza, cuerpo) {
    let n = cabeza.length + (cuerpo ? cuerpo.length : 0); const t = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; t.push(b); } while (n);
    const r = new Uint8Array(1 + t.length + cabeza.length + (cuerpo ? cuerpo.length : 0)); r[0] = tipo; r.set(t, 1); r.set(cabeza, 1 + t.length); if (cuerpo) r.set(cuerpo, 1 + t.length + cabeza.length); return r;
  }
  function canal(url, tema, llega, cambio) {
    let ws, vivo = true, lista = false, espera, oido = 0, resto = new Uint8Array(0);
    const cae = () => { if (lista) { lista = false; cambio(); } if (vivo) { clearTimeout(espera); espera = setTimeout(abre, 3000); } };
    const corta = () => { const w = ws; ws = null; if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { } } };
    function abre() {
      if (!vivo) return; corta(); resto = new Uint8Array(0); oido = Date.now();
      try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return cae(); }
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => ws.send(paquete(16, [0, 4, 77, 81, 84, 84, 4, 2, 0, 60, ...texto('mdb' + Array.from(crypto.getRandomValues(new Uint8Array(9)), n => (n % 36).toString(36)).join(''))]));
      ws.onmessage = e => {
        oido = Date.now(); const a = new Uint8Array(e.data), b = new Uint8Array(resto.length + a.length); b.set(resto); b.set(a, resto.length); let i = 0;
        for (;;) {
          let j = i + 1, n = 0, m = 1, x; if (j >= b.length) break;
          do { x = b[j++]; n += (x & 127) * m; m *= 128; } while (x & 128 && j < b.length); if (x & 128 || j + n > b.length) break;
          const tipo = b[i] >> 4, c = b.subarray(j, j + n); i = j + n;
          if (tipo === 2) { if (c[1]) { corta(); return cae(); } ws.send(paquete(130, [0, 1, ...texto(tema), 0])); }
          if (tipo === 9) { lista = true; cambio(true); }
          if (tipo === 3) llega(c.slice(2 + (c[0] << 8 | c[1])));
        }
        resto = b.slice(i);
      };
      ws.onclose = ws.onerror = () => { corta(); cae(); };
    }
    // Un celular que se bloquea puede dejar la conexión muerta sin avisar
    const late = () => { if (!vivo) return; if (ws && Date.now() - oido > (lista ? 40000 : 12000)) { corta(); cae(); } else if (lista) ws.send(paquete(192, [])); };
    const reloj = setInterval(late, 15000), corto = setInterval(() => { if (!lista && ws && Date.now() - oido > 12000) late(); }, 4000); abre();
    return { get lista() { return lista; }, publica(t, bytes) { if (lista && ws && ws.readyState === 1) ws.send(paquete(48, texto(t), bytes)); }, despierta() { if (Date.now() - oido > 20000) { clearTimeout(espera); if (lista) { lista = false; cambio(); } abre(); } }, cierra() { vivo = false; clearInterval(reloj); clearInterval(corto); clearTimeout(espera); corta(); } };
  }
  function relevo(cod, soyDM, llega, cambio) {
    let vivo = true, canales = [], llave, base;
    (async () => {
      const m = await crypto.subtle.importKey('raw', enc.encode(limpio(cod)), 'PBKDF2', false, ['deriveBits']);
      const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('mesa-de-bolsillo'), iterations: 150000 }, m, 512));
      llave = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
      base = 'mdb/' + Array.from(b.slice(32, 52), x => x.toString(16).padStart(2, '0')).join(''); if (!vivo) return;
      const abre = async bytes => { let d; try { d = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, llave, bytes.slice(12)))); } catch (e) { return; } if (vivo && d) llega(d); };
      canales = SERVIDORES.map(u => canal(u, base + (soyDM ? '/dm' : '/m'), abre, cambio));
    })().catch(() => { });
    return {
      get lista() { return canales.some(c => c.lista); },
      async manda(d) { if (!canales.some(c => c.lista)) return; const iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, enc.encode(JSON.stringify(d)))), b = new Uint8Array(12 + x.length); b.set(iv); b.set(x, 12); canales.forEach(c => c.publica(base + (soyDM ? '/m' : '/dm'), b)); },
      despierta() { canales.forEach(c => c.despierta()); }, cierra() { vivo = false; canales.forEach(c => c.cierra()); }
    };
  }

  function anfitrion(cod, foto, cambio, ficha, mueve) {
    let peer, vivo = true, espera, directo = 'conectando', junta = null, dicho = ''; const sale = new Map(), con = new Map(), lejos = new Map(), vistos = new Map();
    const gente = () => { const m = new Map(); sale.forEach((x, g) => m.set(g, x)); con.forEach((x, c) => { if (x.ok) m.set(x.g || c, x.pj); }); lejos.forEach((x, g) => { if (!m.has(g) || x.pj) m.set(g, x.pj); }); return [...m.values()]; };
    const avisa = () => { if (!vivo) return; const q = gente(), e = { estado: directo === 'listo' || rel.lista || q.length ? 'listo' : directo, n: q.length, quienes: q }, k = JSON.stringify(e); if (k !== dicho) { dicho = k; cambio(e); } };
    // Quien se va cuenta unos segundos más: casi siempre es un celular que se está reconectando
    const seFue = (g, pj) => { if (!g) return avisa(); sale.set(g, pj); setTimeout(() => { sale.delete(g); avisa(); }, 20000); };
    const pone = e => { directo = e; avisa(); }, mesa = () => ({ t: 'mesa', n: sello(), v: foto() });
    // De un jugador solo se acepta qué personaje mira y cambios a su propia hoja, que la app limpia
    function oye(d, x, g, di) {
      if (typeof d.pj === 'string' && (d.t === 'soy' || d.t === 'hola')) x.pj = d.pj.slice(0, 20);
      if ((d.t !== 'ficha' && d.t !== 'mueve') || !x.pj) return; if (g) { if (!(d.n > (vistos.get(g) || 0))) return; vistos.set(g, d.n); }
      if (d.t === 'ficha') ficha(x.pj, d.v); else { const no = mueve(x.pj, d.x, d.y); if (no) di({ t: 'no', g, texto: no, n: sello() }); }
    }
    const gid = d => typeof d.g === 'string' && d.g ? d.g.slice(0, 24) : null;
    const rel = relevo(cod, true, d => {
      const g = gid(d); if (!g) return; if (d.t === 'adios') { if (lejos.delete(g)) avisa(); return; }
      if (!lejos.has(g) && lejos.size > 30) return; const x = lejos.get(g) || { pj: null }, antes = x.pj, nuevo = !lejos.has(g); x.visto = Date.now(); lejos.set(g, x); oye(d, x, g, r => rel.manda(r));
      if (d.t === 'hola') manda(); if (nuevo || antes !== x.pj) avisa();
    }, () => { avisa(); if (rel.lista && lejos.size) manda(); });
    const manda = () => { if (!junta) junta = setTimeout(() => { junta = null; if (vivo) rel.manda(mesa()); }, 80); };
    const reloj = setInterval(() => { let n = 0; lejos.forEach((x, g) => { if (Date.now() - x.visto > 60000) { lejos.delete(g); n++; } }); if (n) avisa(); if (lejos.size) rel.manda({ t: 'pulso', n: sello() }); }, 12000);
    const abre = async () => {
      if (!vivo) return; pone('conectando');
      try { await carga(); } catch (e) { pone('error'); if (self.RTCPeerConnection) espera = setTimeout(abre, 5000); return; }
      if (!vivo) return; try { peer = new Peer(id(cod)); } catch (e) { return pone('error'); }
      peer.on('open', () => pone('listo'));
      peer.on('connection', c => {
        c.on('open', () => { con.set(c, { pj: null, g: null, ok: false }); c.send(mesa()); });
        c.on('data', d => { const x = con.get(c); if (!d || !x) return; x.g = gid(d) || x.g; oye(d, x, x.g, r => c.send(r)); if (d.t !== 'soy') return; x.ok = true;
          if (x.g) con.forEach((y, v) => { if (v !== c && y.g === x.g) { con.delete(v); try { v.close(); } catch (e) { } } }); avisa(); });
        const fin = () => { const x = con.get(c); if (con.delete(c) && x.ok) seFue(x.g, x.pj); }; c.on('close', fin); c.on('error', fin);
      });
      peer.on('disconnected', () => { if (vivo && !peer.destroyed) setTimeout(() => { if (vivo && !peer.destroyed) try { peer.reconnect(); } catch (e) { } }, 1500); });
      peer.on('error', e => { if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) { if (con.size) return avisa(); pone('error'); peer.destroy(); clearTimeout(espera); espera = setTimeout(abre, 4000); } });
    };
    const vuelve = () => { if (!document.hidden) rel.despierta(); }; document.addEventListener('visibilitychange', vuelve);
    setTimeout(abre, 0);
    return { manda() { if (con.size) { const m = mesa(); con.forEach((x, c) => { if (c.open) c.send(m); }); } if (lejos.size) manda(); }, cierra() { vivo = false; clearTimeout(espera); clearTimeout(junta); clearInterval(reloj); document.removeEventListener('visibilitychange', vuelve); rel.cierra(); if (peer) peer.destroy(); } };
  }

  function invitado(cod, pj, llega, cambio, no) {
    let peer, con, vivo = true, espera, limite, oido = 0, n = 0, rel = null, pedido = 0, directo = 'conectando', estado = '', inicio = Date.now();
    // El mismo celular conserva su número al recargar, para no contarse dos veces
    let g = ''; try { g = sessionStorage.getItem('mdb-g') || ''; } catch (e) { } if (!g) { g = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => (x % 36).toString(36)).join(''); try { sessionStorage.setItem('mdb-g', g); } catch (e) { } }
    const cerca = () => !!(con && con.open), porRel = () => !!rel && rel.lista && Date.now() - oido < 40000;
    const mira = () => {
      if (!vivo) return; let e = 'conectando';
      if (cerca() || porRel()) { e = 'listo'; inicio = Date.now(); } else if (rel && rel.lista && pedido && Date.now() - pedido > 6000) e = 'nadie'; else if (Date.now() - inicio > 12000) e = directo === 'nadie' ? 'nadie' : 'error';
      if (e !== estado) { estado = e; cambio(e); }
    };
    const recibe = d => {
      if (!d || (d.t !== 'mesa' && d.t !== 'pulso' && d.t !== 'no')) return; if (d.n && d.n <= n && Date.now() - oido < 20000) { oido = Date.now(); return; }
      if (d.n) n = d.n; oido = Date.now(); if (d.t === 'mesa' && d.v) llega(d.v); if (d.t === 'no' && d.g === g && no) no(String(d.texto).slice(0, 120)); mira();
    };
    const saluda = t => { if (rel) rel.manda({ t, g, pj: pj() || '', n: sello() }); };
    const lejos = () => { if (!vivo || rel) return; rel = relevo(cod, false, recibe, si => { if (si) { pedido = pedido || Date.now(); saluda('hola'); } mira(); }); };
    const otra = () => { if (!vivo) return; clearTimeout(limite); clearTimeout(espera); espera = setTimeout(abre, porRel() ? 45000 : 3000); };
    const abre = async () => {
      if (!vivo || cerca()) return; clearTimeout(limite); if (peer) peer.destroy();
      try { await carga(); } catch (e) { directo = 'error'; lejos(); if (self.RTCPeerConnection) otra(); return; }
      if (!vivo) return; let p; try { p = peer = new Peer(); } catch (e) { directo = 'error'; return lejos(); }
      const falla = e => { if (p !== peer) return; directo = e; lejos(); mira(); otra(); }; limite = setTimeout(() => { if (!cerca()) falla('error'); }, 12000);
      p.on('open', () => { const c = p.connect(id(cod), { reliable: true }); if (!c) return falla('error'); con = c; c.on('open', () => { clearTimeout(limite); directo = 'listo'; c.send({ t: 'soy', g, pj: pj() || '' }); mira(); }); c.on('data', recibe); c.on('close', () => { if (c === con) { con = null; falla('conectando'); } }); });
      p.on('error', e => falla(e.type === 'peer-unavailable' ? 'nadie' : 'error'));
    };
    const aLejos = setTimeout(() => { if (!cerca()) lejos(); }, 2000);
    let v = 0; const reloj = setInterval(() => { mira(); if (rel && ++v % (porRel() ? 15 : 4) === 0) saluda(porRel() ? 'sigo' : 'hola'); }, 1000);
    const vuelve = () => { if (document.hidden || !vivo || cerca()) return; if (rel) { rel.despierta(); saluda('hola'); } else lejos(); }; document.addEventListener('visibilitychange', vuelve);
    const adios = () => saluda('adios'); addEventListener('pagehide', adios);
    mira(); abre();
    const pide = x => { const d = Object.assign({ g, n: sello() }, x); if (cerca()) { con.send(d); return true; } if (porRel()) { rel.manda(d); return true; } return false; };
    return {
      ficha: v => pide({ t: 'ficha', v }), mueve: (x, y) => pide({ t: 'mueve', x, y }),
      soy() { if (cerca()) con.send({ t: 'soy', g, pj: pj() || '' }); saluda('soy'); },
      cierra() { adios(); vivo = false; clearTimeout(espera); clearTimeout(limite); clearTimeout(aLejos); clearInterval(reloj); document.removeEventListener('visibilitychange', vuelve); removeEventListener('pagehide', adios); const r = rel; if (r) setTimeout(() => r.cierra(), 300); if (peer) peer.destroy(); }
    };
  }
  self.Red = { codigo, anfitrion, invitado, enArtifact };
}
