// La misma música en dos versiones, sonando a la vez y siempre por la misma nota: mayor, y locrio oscuro cuando hay zombies cerca.
// Cada archivo es la vuelta entera con medio segundo de más por cada lado, para que el bucle no tenga corte aunque el MP3 añada silencio.
window.Musica = (() => {
  const VUELTA = 3256615 / 44100, MARGEN = .5, NIVEL = { mayor: .1, oscuro: .14 }, dat = {}, vol = {}; let ac = null, puesta = false;
  for (const k in NIVEL) dat[k] = fetch('musica-' + k + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => null);
  return {
    async empieza(a) { if (puesta || !a) return; puesta = true; ac = a; const b = {}; for (const k in NIVEL) { const d = await dat[k]; if (!d) { puesta = false; return; } b[k] = await new Promise((s, n) => ac.decodeAudioData(d.slice(0), s, n)); }
      const t = ac.currentTime + .1; for (const k in b) { const s = ac.createBufferSource(), g = vol[k] = ac.createGain(); s.buffer = b[k]; s.loop = true; s.loopStart = MARGEN; s.loopEnd = MARGEN + VUELTA; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(t, MARGEN); } this.modo(false, 1); this.lista = true; },
    modo(peligro, lento) { if (!vol.oscuro || !ac) return; if (this.p === peligro && !lento) return; this.p = peligro; const t = ac.currentTime; for (const k in vol) { const g = vol[k].gain; g.cancelScheduledValues(t); g.setTargetAtTime((k === 'oscuro') === peligro ? NIVEL[k] : 0, t, lento || .12); } },
    vol };
})();
