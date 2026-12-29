// Conexión entre móviles, sin servidor propio. El primero que entra en la sala hace de anfitrión y los demás se conectan a él.
// Si el anfitrión se va, cualquiera de los otros ocupa su sitio y la partida sigue. PeerJS solo los presenta.
window.Red = (() => {
  const MAX = 4, N = { host: false, on: false, lleno: false, ping: 0, sala: '', ev: {} }; let peer = null, con = null, gen = 0, tim = 0, visto = 0, intento = 0, paro = false; const inv = new Map();
  // el nombre cambia cuando dos versiones del juego no se entienden: así un móvil con la página vieja guardada no entra en una partida nueva
  const ID = () => 'plaza-malinas3-' + N.sala, opt = () => self.OPCIONES_PEER || {}, ev = (k, ...a) => N.ev[k] && N.ev[k](...a), otra = ms => { clearTimeout(tim); if (!paro) tim = setTimeout(entra, ms + Math.random() * 700); };
  N.manda = (o, uid) => { if (N.host) { for (const i of inv.values()) if (i.c.open && (!uid || i.uid === uid)) i.c.send(o); } else if (con && con.open) con.send(o); };
  N.cuantos = () => N.host ? inv.size + 1 : 0;
  function anfitrion(p, g) {
    N.host = true; N.on = true; N.lleno = false; ev('host'); ev('ui');
    p.on('connection', c => {
      if (g !== gen) return c.close(); let i = null;
      c.on('data', d => { if (g !== gen || !d || typeof d !== 'object') return;
        if (d.t === 'hola') { const uid = String(d.uid).slice(0, 20); for (const [k, o] of inv) if (o.uid === uid) { inv.delete(k); o.c.close(); } if (inv.size >= MAX - 1) { c.send({ t: 'lleno' }); setTimeout(() => c.close(), 600); return; } i = { c, uid, visto: performance.now() }; inv.set(c.connectionId, i); c.send({ t: 'dentro' }); ev('entra', uid); ev('ui'); return; }
        if (!i) return; i.visto = performance.now(); if (d.t === 'a') c.send({ t: 'b', k: d.k }); else ev('dato', d, i.uid); });
      const fin = () => { if (i && inv.get(c.connectionId) === i) { inv.delete(c.connectionId); ev('sale', i.uid); ev('ui'); } }; c.on('close', fin); c.on('error', fin); if (i) i.fin = fin;
    });
  }
  function entra() {
    clearTimeout(tim); if (paro) return; const g = ++gen; if (peer) peer.destroy(); con = null; inv.clear(); N.on = N.host = false; ev('ui'); const p = peer = new Peer(ID(), opt());
    p.on('open', () => { if (g === gen) anfitrion(p, g); });
    p.on('disconnected', () => { if (g === gen && !p.destroyed) N.host ? setTimeout(() => { if (g === gen && !p.destroyed && p.disconnected) p.reconnect(); }, 1500) : otra(1200); });
    p.on('error', e => { if (g !== gen) return; if (e.type === 'unavailable-id' && !N.host) invitado(); else if (!N.host) otra(2000); else if (e.type === 'unavailable-id' && !inv.size) otra(500); });
  }
  // una espera corta y otra larga: al irse el anfitrión, el primer intento puede llegarle a él
  function invitado() {
    const g = ++gen; clearTimeout(tim); peer.destroy(); // número nuevo: los avisos de cierre del intento anterior ya no cuentan
    const p = peer = new Peer(opt());
    p.on('open', () => { if (g !== gen) return; const c = con = p.connect(ID(), { reliable: true }); visto = performance.now();
      c.on('open', () => { if (con === c) c.send({ t: 'hola', uid: N.uid }); });
      c.on('data', d => { if (con !== c || !d) return; visto = performance.now(); if (d.t === 'lleno') { N.lleno = true; gen++; con = null; p.destroy(); ev('ui'); otra(5000); } else if (d.t === 'dentro') { intento = 0; clearTimeout(tim); N.on = true; N.lleno = false; ev('dentro'); ev('ui'); } else if (d.t === 'b') N.ping = Math.round(performance.now() - d.k); else ev('dato', d); });
      const fin = () => { if (con === c && g === gen) { con = null; N.on = false; ev('ui'); otra(100); } }; c.on('close', fin); c.on('error', fin); setTimeout(() => { if (g === gen && !N.on) otra(100); }, intento++ % 2 ? 9000 : 4000); });
    p.on('error', () => { if (g === gen && !N.on) otra(1200); });
  }
  setInterval(() => { const t = performance.now(); if (N.host) { for (const [k, i] of inv) if (t - i.visto > 8000) { inv.delete(k); i.c.close(); ev('sale', i.uid); ev('ui'); } } else if (con && N.on) { N.manda({ t: 'a', k: t }); if (t - visto > 4500) { con = null; N.on = false; ev('ui'); otra(50); } } }, 1000);
  const deja = () => { gen++; clearTimeout(tim); if (peer) peer.destroy(); peer = con = null; inv.clear(); N.on = N.host = false; };
  // al apagar la pantalla o cambiar de aplicación se deja el sitio, para que los demás no se queden parados
  let ocu = 0; document.addEventListener('visibilitychange', () => { clearTimeout(ocu); if (!N.sala) return; if (document.hidden) ocu = setTimeout(() => { deja(); paro = true; ev('ui'); }, 1500); else if (paro) { paro = false; entra(); } });
  addEventListener('pagehide', deja); addEventListener('pageshow', e => { if (e.persisted && N.sala) { paro = false; entra(); } });
  N.empieza = (sala, uid) => { N.sala = sala; N.uid = uid; entra(); };
  return N;
})();
