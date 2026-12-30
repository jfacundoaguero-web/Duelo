// La misma música en dos versiones, sonando a la vez y siempre por la misma nota: mayor, y locrio oscuro cuando hay zombies cerca.
// Cada archivo es la vuelta entera con medio segundo de más por cada lado, para que el bucle no tenga corte aunque el MP3 añada silencio.
// En la catedral suena el canto: 4 minutos que se van leyendo según suenan (entero en memoria ocuparía unos 90 MB) y que solo se bajan al acercarse.
window.Musica = (() => {
  const VUELTA = 3256615 / 44100, MARGEN = .5, NIVEL = { mayor: .1, oscuro: .14 }, dat = {}, vol = {}; CANTO = .07; let ac = null, puesta = false, el = null, pausa = 0;
  const toca = () => { if (el && el.quiere && el.paused) el.play().catch(() => {}); };
  for (const k in NIVEL) dat[k] = fetch('musica-' + k + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => null);
  return {
    async empieza(a) { if (puesta || !a) return; puesta = true; ac = a; const b = {}; for (const k in NIVEL) { const d = await dat[k]; if (!d) { puesta = false; return; } b[k] = await new Promise((s, n) => ac.decodeAudioData(d.slice(0), s, n)); }
      const t = ac.currentTime + .1; for (const k in b) { const s = ac.createBufferSource(), g = vol[k] = ac.createGain(); s.buffer = b[k]; s.loop = true; s.loopStart = MARGEN; s.loopEnd = MARGEN + VUELTA; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(t, MARGEN); } this.modo(false, 1); this.lista = true; },
    // cerca: la catedral está a mano y conviene ir bajando el canto; dentro: suena el canto y callan las otras dos
    catedral(cerca, dentro) {
      if (!ac || !vol.oscuro) return;
      if (cerca && !el) { el = new Audio(); el.loop = true; el.preload = 'auto'; el.src = 'musica-catedral.mp3'; const g = vol.canto = ac.createGain(); g.gain.value = 0; ac.createMediaElementSource(el).connect(g).connect(ac.destination); for (const e of ['touchend', 'click']) addEventListener(e, toca); } // el iPhone solo deja arrancarlo desde un toque
      if (!el || el.quiere === dentro) return; el.quiere = dentro; clearTimeout(pausa); if (dentro) toca(); else pausa = setTimeout(() => el.pause(), 3000);
    },
    modo(peligro, lento) { if (!vol.oscuro || !ac) return; const k0 = el && el.quiere && !el.paused && el.readyState > 2 ? 'canto' : peligro ? 'oscuro' : 'mayor'; if (this.p === k0 && !lento) return; const s = lento || (k0 === 'canto' || this.p === 'canto' ? .5 : .12); this.p = k0; const t = ac.currentTime; for (const k in vol) { const g = vol[k].gain; g.cancelScheduledValues(t); g.setTargetAtTime(k === k0 ? NIVEL[k] || CANTO : 0, t, s); } },
    get canto() { return el; },
    vol };
})();
