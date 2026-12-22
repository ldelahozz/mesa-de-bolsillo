// Conexión directa entre celulares (WebRTC con PeerJS). El DM es la fuente; los jugadores solo reciben.
{
  const LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', PRE = 'mesa-de-bolsillo-dnd-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let lib = null;
  const carga = () => lib = lib || new Promise((si, no) => { const s = document.createElement('script'); s.src = LIB; s.integrity = 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'; s.crossOrigin = 'anonymous'; s.onload = si; s.onerror = () => { lib = null; no(Error('sin librería')); }; document.head.append(s); });
  const codigo = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => ABC[n % ABC.length]).join('');
  const id = c => PRE + c.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const enArtifact = () => (/claude/.test(location.hostname) && !/\.github\.io$/.test(location.hostname)) || !self.RTCPeerConnection;

  function anfitrion(cod, foto, cambio, ficha) {
    let peer, vivo = true, espera; const con = new Map();
    const avisa = e => cambio({ estado: e, n: con.size, quienes: [...con.values()] });
    const abre = async () => {
      if (!vivo) return; avisa('conectando');
      try { await carga(); } catch (e) { avisa('error'); espera = setTimeout(abre, 5000); return; }
      if (!vivo) return; peer = new Peer(id(cod));
      peer.on('open', () => avisa('listo'));
      peer.on('connection', c => {
        c.on('open', () => { con.set(c, null); c.send({ t: 'mesa', v: foto() }); avisa('listo'); });
        // De un jugador solo se acepta qué personaje mira y cambios a su propia hoja, que la app limpia
        c.on('data', d => { if (d && d.t === 'soy' && typeof d.pj === 'string') { con.set(c, d.pj.slice(0, 20)); avisa('listo'); } if (d && d.t === 'ficha' && con.get(c)) ficha(con.get(c), d.v); });
        const fin = () => { if (con.delete(c)) avisa('listo'); }; c.on('close', fin); c.on('error', fin);
      });
      peer.on('disconnected', () => { if (vivo && !peer.destroyed) setTimeout(() => { if (vivo && !peer.destroyed) try { peer.reconnect(); } catch (e) { } }, 1500); });
      peer.on('error', e => { if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { avisa(con.size ? 'listo' : 'error'); if (!con.size) { peer.destroy(); clearTimeout(espera); espera = setTimeout(abre, 4000); } } });
    };
    abre();
    return { manda() { if (!con.size) return; const v = foto(); for (const c of con.keys()) if (c.open) c.send({ t: 'mesa', v }); }, cierra() { vivo = false; clearTimeout(espera); if (peer) peer.destroy(); } };
  }
  function invitado(cod, pj, llega, cambio) {
    let peer, con, vivo = true, espera, oido = 0;
    const otra = () => { if (!vivo) return; clearTimeout(espera); espera = setTimeout(abre, 3000); };
    const abre = async () => {
      if (!vivo) return; cambio('conectando'); if (peer) peer.destroy();
      try { await carga(); } catch (e) { cambio('error'); return otra(); }
      if (!vivo) return; const p = peer = new Peer(); const limite = setTimeout(() => { if (p === peer && !(con && con.open)) { cambio('error'); otra(); } }, 12000);
      p.on('open', () => { const c = con = p.connect(id(cod), { reliable: true }); c.on('open', () => { clearTimeout(limite); cambio('listo'); c.send({ t: 'soy', pj: pj() || '' }); }); c.on('data', d => { oido = Date.now(); if (d && d.t === 'mesa' && d.v) llega(d.v); }); c.on('close', () => { if (p === peer) { cambio('conectando'); otra(); } }); });
      p.on('error', e => { if (p !== peer) return; clearTimeout(limite); cambio(e.type === 'peer-unavailable' ? 'nadie' : 'error'); otra(); });
    };
    const vuelve = () => { if (!document.hidden && vivo && !(con && con.open)) { clearTimeout(espera); abre(); } }; document.addEventListener('visibilitychange', vuelve);
    abre();
    return { ficha(v) { if (con && con.open) { con.send({ t: 'ficha', v }); return true; } return false; }, soy() { if (con && con.open) con.send({ t: 'soy', pj: pj() || '' }); }, cierra() { vivo = false; clearTimeout(espera); document.removeEventListener('visibilitychange', vuelve); if (peer) peer.destroy(); } };
  }
  self.Red = { codigo, anfitrion, invitado, enArtifact };
}
