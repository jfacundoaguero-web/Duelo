// Los 32 personajes del Bosco, preparados para dibujar muchos a la vez: cada uno es una sola malla con 15 huesos.
// Las mallas (bosco.bin.gz) y los dibujos (bosco-*.webp) los hace fuentes/hornear.mjs: jardín = jugadores y gente, infierno = zombies.
// Los zombies y la gente usan movimientos ya calculados (una textura con las posturas); los jugadores se calculan en vivo.
window.Munecos = (() => {
  const T = window.THREE, R = window.R15, PI = Math.PI, K = 1 / 3, { rig, gait, GAIT, REST, sample, mixP, sm, lerp } = R, HU = 15;
  const joints = c => [c.hips, c.up, c.head, ...c.arms.flatMap(a => [a.sh, a.el, a.wr]), ...c.legs.flatMap(l => [l.hp, l.kn, l.an])];
  const M4 = new T.Matrix4(), P = Array.from({ length: 32 }, (_, i) => ({ i })), LADO = 384; let dat = null, cab = null, hojas = null, infierno = null;
  const foto = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  async function carga() {
    const [b, ...h] = await Promise.all([fetch('bosco.bin.gz').then(r => { if (!r.ok) throw Error('bosco ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }), foto('bosco-jardin.webp'), foto('bosco-infierno.webp')]);
    const n = new DataView(b).getUint32(0, true); cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); dat = { b, o: 4 + n }; hojas = h;
    infierno = new T.Texture(h[1]); infierno.encoding = T.sRGBEncoding; infierno.anisotropy = 2; infierno.needsUpdate = true;
    for (const m of cab) if (!m.z) Object.assign(P[m.id], m.p);
  }
  // el esqueleto R15 de un personaje, en la postura en que se hizo su malla
  function esqueleto(m) {
    const g = (padre, p) => { const o = new T.Group(); if (p) o.position.fromArray(p); padre.add(o); return o; }, c = new T.Group(), e = m.esq; c.p = m.p; c.root = g(c); c.root.scale.setScalar(m.p.s); c.hips = g(c.root, e.hips); c.up = g(c.hips, e.up); c.head = g(c.up, e.head); c.head.scale.fromArray(e.hs);
    c.arms = e.b.map(q => { const sh = g(c.up, q[0]), el = g(sh, q[1]), wr = g(el, q[2]); sh.userData.out = q[3]; return { sh, el, wr }; }); c.legs = e.l.map(q => { const hp = g(c.root, q[0]), kn = g(hp, q[1]), an = g(kn, q[2]); return { hp, kn, an }; }); c.skirt = null; c.ph = 0; c.updateMatrixWorld(true); return c;
  }
  // ---------- una persona: su malla, su dibujo y su esqueleto ----------
  function funde(p, z) {
    const m = cab.find(m => m.id === p.i && !!m.z === z), n = m.nv, { b, o } = dat, c = esqueleto(m), J = joints(c), x = p.i % 8, y = p.i / 8 | 0, F = (k, l) => new Float32Array(n * l).map(k);
    const po = new Int16Array(b, o + m.o[0], n * 3), no = new Int8Array(b, o + m.o[1], n * 3), uv = new Uint16Array(b, o + m.o[2], n * 2), co = new Uint8Array(b, o + m.o[3], n * 3), G = new T.BufferGeometry(), pon = (k, a, l) => G.setAttribute(k, new T.BufferAttribute(a, l));
    pon('position', F((_, i) => po[i] / 32767 * m.E, 3), 3); pon('normal', F((_, i) => no[i] / 127, 3), 3); pon('color', F((_, i) => (co[i] / 255) ** 2 * 6, 3), 3); pon('aB', Float32Array.from(new Uint8Array(b, o + m.o[4], n * 3)), 3); pon('aW', F((q => (_, i) => q[i] / 255)(new Uint8Array(b, o + m.o[5], n * 3)), 3), 3); pon('aO', Float32Array.from(new Uint8Array(b, o + m.o[6], n)), 1);
    pon('uv', F((_, i) => { const q = uv[i] / 65535; return z ? (i % 2 ? 1 - (y + q) / 4 : (x + q) / 8) : i % 2 ? 1 - q : q; }, 2), 2);
    const ix = m.i.map(q => new T.BufferAttribute(new Uint16Array(b, o + q[0], q[1]), 1)); G.setIndex(ix[0]); let t = infierno;
    if (!z) { const cv = document.createElement('canvas'); cv.width = cv.height = LADO; cv.getContext('2d').drawImage(hojas[0], x * LADO, y * LADO, LADO, LADO, 0, 0, LADO, LADO); t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 2; }
    return { p: m.p, z, c, J, inv: J.map(j => j.matrixWorld.clone().invert()), G, t, ix, alfa: m.alfa, tri: ix[0].count / 3 };
  }
  // las 15 matrices de una postura, en filas de 3 x 4
  function huesos(f, out, o) { f.c.updateMatrixWorld(true); f.J.forEach((j, i) => { M4.multiplyMatrices(j.matrixWorld, f.inv[i]); const e = M4.elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out[o + i * 12 + r * 4 + c] = e[c * 4 + r]; }); }
  const texM = (d, h) => { const t = new T.DataTexture(d, HU * 3, h, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; };
  function material(f, tm) {
    const m = new T.MeshLambertMaterial({ map: f.t, vertexColors: true, side: T.DoubleSide, alphaTest: f.alfa ? .5 : 0 });
    m.onBeforeCompile = s => { s.uniforms.tM = { value: tm };
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aB, aW, aF; attribute float aO; attribute vec2 aE; uniform highp sampler2D tM; varying float vG;
mat4 hu(float b, float r){ int x = int(b + .5) * 3, y = int(r + .5); return transpose(mat4(texelFetch(tM, ivec2(x, y), 0), texelFetch(tM, ivec2(x + 1, y), 0), texelFetch(tM, ivec2(x + 2, y), 0), vec4(0., 0., 0., 1.))); }
mat4 po(float r){ mat4 m = hu(aB.x, r) * aW.x; if (aW.y > 0.) m += hu(aB.y, r) * aW.y; if (aW.z > 0.) m += hu(aB.z, r) * aW.z; return m; }`)
        .replace('#include <beginnormal_vertex>', 'mat4 mH = po(aF.x); if (aF.z > .01) mH = mH * (1. - aF.z) + po(aF.y) * aF.z; vec3 objectNormal = mat3(mH) * normal; vG = aE.y;')
        .replace('#include <begin_vertex>', 'vec3 transformed = (mH * vec4(position, 1.)).xyz; if (aO > .5 && aE.x < .5) transformed = vec3(0.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.), vG * .55);'); };
    return Luz.mat(m, 'FIG');
  }
  // ---------- posturas calculadas de antemano ----------
  const suma = (c, f) => { f(c); };
  const Z = { // brazos y cabeza de zombie sobre el paso normal
    quieto: { n: 12, T: 2.4, f: (c, u) => { const p = REST(), s = Math.sin(u * 2 * PI); p.hip = [s * .06, 1.93, 0]; p.up = [.16 + s * .02, 0, .06 + s * .03]; p.hd = [-.05, s * .12, .16]; p.aR = [-.3, 0, .06, -.4, .4]; p.aL = [-.5, 0, .06, -.55, .4]; p.fR = [-.05, 0, -.18, .1]; p.fL = [.05, 0, .12, 0]; return p; } },
    andar: { n: 20, g: { v: 5, T: 1.02, d: .6, hy: 1.92, bob: .05, lean: .2, arm: .1, el: -.4, lift: .24, kick: .5, tw: .17 }, f: (c, u, g) => { const p = gait(c, g, u * g.T), s = Math.sin(u * 2 * PI); p.up[2] = .06 + s * .07; p.hd = [-.1, -s * .06, .18]; p.aR = [-1.15 + s * .1, 0, .02, -.35, .5]; p.aL = [-1.4 - s * .1, 0, .02, -.25, .5]; return p; } },
    correr: { n: 16, g: { v: 12.5, T: .58, d: .28, hy: 1.88, bob: .11, lean: .36, arm: .3, el: -.5, lift: .95, kick: 1.2, tw: .26 }, f: (c, u, g) => { const p = gait(c, g, u * g.T), s = Math.sin(u * 2 * PI); p.hd = [-.32, -s * .1, .1]; p.aR = [-1.45 + s * .16, 0, .05, -.3, .4]; p.aL = [-1.55 - s * .16, 0, .05, -.2, .4]; return p; } },
    morder: { n: 14, T: .9, f: (c, u) => { const p = REST(), k = sm(.05, .4, u) * (1 - sm(.55, .95, u)); p.hip = [0, 1.9, -.05 + k * .35]; p.up = [.12 + k * .38, 0, .05]; p.hd = [-.2 + k * .15, 0, .16]; p.aR = [-1.2 - .5 * k, 0, .05 - .25 * k, -.6 + .45 * k, .3]; p.aL = [-1.35 - .4 * k, 0, .05 - .25 * k, -.6 + .45 * k, .3]; p.fR = [-.1, 0, -.45, .3 * k]; p.fL = [.1, 0, .4, 0]; return p; } },
    golpe: { n: 14, T: .7, una: 1, f: (c, u) => { const r = Math.min(1, u / .12) * (1 - sm(.7, 1, u)), p = REST(); p.hip = [0, 1.9, -.25 * r]; p.up = [.13 - r * .7, r * .55, .05 + r * .2]; p.hd = [-r * .35, r * .3, .13 + r * .3]; p.aR = [-.4 - r * .8, 0, r * .55, -.4 - r * .35, .3]; p.aL = [-.5 - r, 0, r * .55, -.4 - r * .35, .3]; p.fR = [-.1, 0, -.5 * r - .1, .2 * r]; p.fL = [.1, 0, .25, 0]; return p; } } };
  Z.muerto = { n: 2, T: 1, f: () => { const p = REST(); p.hip = [0, 1.93, 0]; p.up = [-.04, .06, .05]; p.hd = [0, .45, .1]; p.aR = [-.1, 0, .75, -.25, .2]; p.aL = [-.15, 0, .5, -.7, .1]; p.fR = [-.14, 0, -.1, .1]; p.fL = [.16, 0, .16, 0]; return p; } };
  const N = { quieto: { n: 12, T: 3.4, f: (c, u) => { const p = REST(), s = Math.sin(u * 2 * PI); p.up = [.02 + s * .015, s * .05, 0]; p.hd = [0, Math.sin(u * 2 * PI + 1) * .3, 0]; p.aR[0] = s * .03; return p; } },
    sentado: { n: 12, T: 4, sit: 1 } };
  function tabla(f, clips) {
    let h = 0; const C = {}; for (const k in clips) { C[k] = { ...clips[k], o: h, T: clips[k].T || clips[k].g.T, v: clips[k].g ? clips[k].g.v * K : 0 }; h += clips[k].n; } const d = new Float32Array(HU * 12 * h), c = f.c;
    for (const k in C) for (let i = 0; i < C[k].n; i++) { const q = C[k], u = i / (q.una ? q.n - 1 : q.n);
      if (q.sit) { const s = Math.sin(u * 2 * PI); rig(c, REST(), 0); c.legs.forEach(l => { l.hp.quaternion.identity(); l.an.quaternion.identity(); l.hp.rotation.set(-1.5, 0, 0); l.kn.rotation.set(1.42, 0, 0); l.an.rotation.set(.08, 0, 0); }); c.arms.forEach((a, j) => { a.sh.rotation.set(-.62 + s * .03, 0, a.sh.userData.out); a.el.rotation.set(-.75 + (j ? s : -s) * .06, 0, 0); a.wr.rotation.set(0, 0, 0); }); c.up.rotation.set(.04 + s * .02, 0, 0); c.head.rotation.set(.02, Math.sin(u * 2 * PI + 1) * .4, 0); c.root.position.y = 0; c.root.position.y = 1.24 + Math.min(c.p.lw * 1.04, 1.12) / 2 - 2 * (c.p.s || 1); }
      else rig(c, q.f(c, u, q.g), 0);
      huesos(f, d, (q.o + i) * HU * 12); }
    return { C, tm: texM(d, h) };
  }
  // ---------- un tipo de persona, tantas copias como hagan falta ----------
  class Tropa {
    constructor(p, z, clips, max, cerca, nivel = 1) { const f = this.f = cerca ? cerca.f : funde(p, z), t = this.t = cerca ? cerca.t : tabla(f, clips); this.C = t.C; this.max = max; const g = new T.InstancedBufferGeometry(); for (const k in f.G.attributes) g.setAttribute(k, f.G.attributes[k]); g.setIndex(f.ix[cerca ? nivel : 0]); // 0 = cerca, 1 y 2 = mallas más sencillas para lejos
      this.aF = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3); this.aE = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2); this.aF.setUsage(T.DynamicDrawUsage); this.aE.setUsage(T.DynamicDrawUsage); g.setAttribute('aF', this.aF); g.setAttribute('aE', this.aE);
      this.m = new T.InstancedMesh(g, material(f, t.tm), max); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.frustumCulled = false; this.n = 0; }
    vacia() { this.n = 0; }
    pon(mat, clip, u, ojos, brillo) { const i = this.n; if (i >= this.max) return; const c = this.C[clip], x = c.una ? Math.min(.9999, u) * (c.n - 1) : (u - Math.floor(u)) * c.n, a = Math.floor(x); this.aF.setXYZ(i, c.o + a, c.o + (c.una ? Math.min(c.n - 1, a + 1) : (a + 1) % c.n), x - a); this.aE.setXY(i, ojos ? 1 : 0, brillo || 0); this.m.setMatrixAt(i, mat); this.n++; }
    fin() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = this.aF.needsUpdate = this.aE.needsUpdate = true; }
  }
  // ---------- jugador, calculado en vivo ----------
  const porra = () => { const g = new T.Group(), m = c => Luz.mat(new T.MeshLambertMaterial({ color: new T.Color(c).convertSRGBToLinear() }), 'FIG'), a = (r0, r1, h, c, z) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 10), m(c)); o.rotation.x = PI / 2; o.position.z = z; g.add(o); }; a(.13, .11, 1.95, '#1d1d22', .72); a(.14, .14, .6, '#4a4a55', 0); a(.19, .19, .08, '#6a6a75', .32); return g; };
  // cadena con peso: cada eslabón tira del siguiente (posiciones en metros, en el mundo)
  const NE = 13, SEG = .2 * K, e1 = new T.Vector3(), e2 = new T.Vector3(), arriba = new T.Vector3(0, 1, 0), qe = new T.Quaternion(), qg = new T.Quaternion().setFromAxisAngle(arriba, PI / 2), uno = new T.Vector3(1, 1, 1), gi = new T.Matrix4();
  class Cadena {
    constructor() { const m = c => Luz.mat(new T.MeshLambertMaterial({ color: new T.Color(c).convertSRGBToLinear() }), 'FIG'), g = new T.TorusGeometry(.1, .04, 5, 8); g.scale(.8, 1.45, 1); this.m = new T.InstancedMesh(g, m('#a4acb4'), NE); this.m.frustumCulled = false; this.ca = new T.Mesh(new T.BoxGeometry(.46, .4, .22), m('#d3a02c')); this.p = []; this.o = []; for (let i = 0; i < NE; i++) { this.p.push(new T.Vector3()); this.o.push(new T.Vector3()); } this.on = false; }
    tick(dt, mano, suelo, G) { const p = this.p, o = this.o; if (!this.on || p[0].distanceTo(mano) > 3) { for (let i = 0; i < NE; i++) { p[i].copy(mano); p[i].y -= i * SEG; o[i].copy(p[i]); } this.on = true; }
      const n = Math.max(1, Math.min(6, Math.round(dt * 90))), h = Math.min(dt, .07) / n; e2.copy(p[0]); const de = e2.clone();
      for (let s = 1; s <= n; s++) { for (let i = 1; i < NE; i++) { e1.copy(p[i]); p[i].addScaledVector(e2.copy(p[i]).sub(o[i]), .985); p[i].y -= 10 * h * h; o[i].copy(e1); if (p[i].y < suelo + .03) p[i].y = suelo + .03; } p[0].copy(de).lerp(mano, s / n); for (let r = 0; r < 10; r++) for (let i = 1; i < NE; i++) { e1.copy(p[i]).sub(p[i - 1]); const d = e1.length() || 1, e = (d - SEG) / d; if (i === 1) p[1].addScaledVector(e1, -e); else { p[i].addScaledVector(e1, -e * .5); p[i - 1].addScaledVector(e1, e * .5); } } }
      gi.copy(G.matrix).invert(); const l = p.map(v => v.clone().applyMatrix4(gi)); for (let i = 0; i < NE; i++) { e1.copy(l[Math.max(0, i - 1)]).sub(l[Math.min(NE - 1, i + 1)]).normalize(); qe.setFromUnitVectors(arriba, e1); if (i % 2) qe.multiply(qg); M4.compose(l[i], qe, uno); this.m.setMatrixAt(i, M4); } this.m.instanceMatrix.needsUpdate = true; this.ca.position.copy(l[NE - 1]); this.ca.quaternion.copy(qe); }
  }
  const mezcla = (v) => { const L = [[2.2, GAIT.caminar], [4.17, GAIT.caminar], [8.33, GAIT.trotar], [16.7, GAIT.correr]]; if (v <= 4.17) return { ...GAIT.caminar, v: Math.max(1.5, v), w: Math.min(1, v / 1.5) }; for (let i = 1; i < 3; i++) if (v <= L[i + 1][0] || i === 2) { const k = Math.min(1, (v - L[i][0]) / (L[i + 1][0] - L[i][0])), o = {}; for (const q in L[i][1]) o[q] = lerp(L[i][1][q], L[i + 1][1][q], k); o.w = 1; return o; } };
  class Jugador {
    constructor(p) { const f = this.f = funde(p, false); this.d = new Float32Array(HU * 12); this.tm = texM(this.d, 1); this.g = new T.Group(); const G = f.G; const n = G.attributes.position.count, z = (s) => new T.BufferAttribute(new Float32Array(n * s), s); G.setAttribute('aF', z(3)); G.setAttribute('aE', z(2)); this.m = new T.Mesh(G, material(f, this.tm)); this.m.frustumCulled = false; this.g.add(this.m); this.po = porra(); this.po.matrixAutoUpdate = false; this.g.add(this.po); this.cd = new Cadena(); this.g.add(this.cd.m, this.cd.ca); this.g.scale.setScalar(K); if (f.p.burbuja) { const b = this.bu = new T.Mesh(new T.SphereGeometry(1.14, 20, 14), new T.MeshBasicMaterial({ color: 0xbfe0ee, transparent: true, opacity: .2, depthWrite: false })); b.matrixAutoUpdate = false; this.g.add(b); } this.ph = 0; this.ag = 0; this.ap = 0; this.caida = 0; this.off = new T.Matrix4().makeTranslation(0, -.24, 0); this.ofB = new T.Matrix4().makeTranslation(0, .1, 0); }
    cristal() { if (this.bu) { this.bu.matrix.multiplyMatrices(this.f.c.head.matrixWorld, this.ofB); this.bu.matrixWorldNeedsUpdate = true; } }
    // s: { v: metros por segundo, cr: agachado, ga y gk: segundos desde el golpe y la patada, down }
    pose(s, dt, t) {
      if (s.bici && !s.down) { pedalea(this.f.c, s.bici.th); huesos(this.f, this.d, 0); this.cristal(); this.tm.needsUpdate = true; this.caida = this.ag = this.ap = 0; if (this.mM) this.mM.visible = false; if (this.fl) this.fl.visible = false; espalda(this, s.moch, this.f.c); this.g.rotation.set(0, s.r, s.bici.incl, 'YXZ'); this.g.position.set(s.x, s.y, s.z); this.po.visible = this.cd.m.visible = this.cd.ca.visible = this.cd.on = false; return; }
      const c = this.f.c, v = s.v * 3; this.ag += ((s.cr ? 1 : 0) - this.ag) * Math.min(1, dt * 9); const g = mezcla(v); this.ph += dt * Math.max(v, .01) / g.v / g.T * (v < .3 ? 0 : 1); let p = gait(c, g, this.ph * g.T, g.w);
      if (g.w < 1) { const r = REST(); r.up[0] += Math.sin(t * 1.8) * .012; r.aR = [-.25, 0, .06, -.55, .1]; r.fR[2] = -.12; r.fL[2] = .1; p = mixP(r, p, g.w); }
      if (this.ag > .02) { const a = { ...GAIT.agachado, v: Math.max(1.2, Math.min(v, 5)) }, w = Math.min(1, v / 1.2), q = gait(c, a, this.ph * a.T, w); q.fR[2] -= .3 * (1 - w); q.fL[2] += .3 * (1 - w); p = mixP(p, q, this.ag); }
      const ar = s.arma === undefined ? 1 : s.arma, A = window.Deporte.armas[ar], dis = !!A.dist; this.ap += ((dis && !s.down && (s.apu || A.mod !== 'lanza' && s.ga < .5) ? 1 : 0) - this.ap) * Math.min(1, dt * 14); if (dis && (this.ap > .02 || A.mod === 'lanza' && s.ga < .45)) apunta(p, c, s, A.mod, this.ap, g);
      if (ar === 0) { const k = sm(0, .06, s.ga) * (1 - sm(.36, .52, s.ga)); if (k > 0) { const dr = s.na % 2, q = sample(R.BOX, (dr ? .46 : .06) + s.ga * 2), leg = k * (1 - g.w), h = sm(.08, .18, s.ga) * (1 - sm(.24, .38, s.ga)), al = 4.25 * (c.p.s || 1); for (const n of ['up', 'hd', 'aR', 'aL']) p[n] = p[n].map((x, i) => lerp(x || 0, q[n][i] || 0, k)); for (const n of ['hip', 'hr', 'fR', 'fL']) p[n] = p[n].map((x, i) => lerp(x || 0, q[n][i] || 0, leg)); p.ik = dr ? [{ w: h, p: new T.Vector3(-.1, al, 2.25), off: .36, sw: .7 }, { w: 0, p: new T.Vector3(), off: .36 }] : [{ w: 0, p: new T.Vector3(), off: .36 }, { w: h, p: new T.Vector3(.15, al, 2.15), off: .36, sw: .7 }]; } }
      const len = A.cada / .9 * (ar === 2 ? .94 : 1), T0 = .16, V = 1.65 / len; if (ar && !dis && s.ga < .85 * len) { const u = T0 + s.ga * V, q = sample(R.SWEEP, u), k = sm(0, .09, s.ga) * (1 - sm(.62 * len, .85 * len, s.ga)), leg = k * (1 - g.w); for (const n of ['up', 'hd', 'aR', 'aL']) p[n] = p[n].map((x, i) => lerp(x || 0, q[n][i] || 0, k)); for (const n of ['hip', 'hr', 'fR', 'fL']) p[n] = p[n].map((x, i) => lerp(x || 0, q[n][i] || 0, leg)); }
      if (s.gk < 1) { const u = .45 + s.gk * 1.7, q = sample(R.KICK, u), k = sm(0, .1, s.gk) * (1 - sm(.8, 1, s.gk)); p = mixP(p, q, k); }
      rig(c, p, t); this.caida += ((s.down ? 1 : 0) - this.caida) * Math.min(1, dt * 7); huesos(this.f, this.d, 0); this.cristal(); this.tm.needsUpdate = true;
      this.po.matrix.multiplyMatrices(c.arms[0].wr.matrixWorld, this.off); this.po.matrixWorldNeedsUpdate = true;
      this.g.rotation.set(-this.caida * PI / 2, s.r, 0, 'YXZ'); this.g.position.set(s.x, s.y + this.caida * .22, s.z);
      this.po.visible = ar === 1; this.cd.m.visible = this.cd.ca.visible = ar === 2; if (ar === 2) { this.g.updateMatrix(); this.cd.tick(dt, e2.set(0, -.36, .1).applyMatrix4(c.arms[0].wr.matrixWorld).applyMatrix4(this.g.matrix).clone(), s.y, this.g); } else this.cd.on = false;
      enMano(this, s, A.k in EN ? A.k : null, c); espalda(this, s.moch, c);
    }
  }
  // ---------- apuntar y lanzar, y lo que se lleva en la mano (los modelos están en deporte.js, en metros) ----------
  // LADO: 0 = mano derecha siguiendo la muñeca, 1 = arco en la izquierda, 2 = ballesta, 3 = jabalina, 4 = en la palma
  const EN = { raqueta: 0, hockey: 0, mancuerna: 0, bate: 0, pelota: 4, petanca: 4, jabalina: 3, arco: 1, arcoc: 1, ballesta: 2 }, tresK = new T.Vector3(1 / K, 1 / K, 1 / K), ma = new T.Vector3(), mb = new T.Vector3(), qa = new T.Quaternion(), ea = new T.Euler(), vk = (x, y, z) => new T.Vector3(x, y, z);
  function apunta(p, c, s, mod, w, g) { const al = 4.25 * (c.p.s || 1), y = -Math.sin(s.pit || 0) * 2, m = (n, v, k) => { p[n] = p[n].map((x, i) => lerp(x || 0, v[i] || 0, k)); };
    if (mod === 'arco') { const t = 1 - sm(0, .1, s.ga) * (1 - sm(.35, .6, s.ga)); m('up', [.02, -.55, 0], w); m('hd', [0, .5, 0], w); m('hr', [0, -.2, 0], w * (1 - g.w)); p.ik = [{ w, p: vk(-.3 - .3 * (1 - t), al + .12, .35 - .5 * (1 - t)), off: .3 }, { w, p: vk(.05, al + .05 + y, 2.1), off: .3 }]; }
    else if (mod === 'ballesta') { const b = sm(0, .06, s.ga) * (1 - sm(.06, .3, s.ga)) * .25; m('up', [.04, -.2, 0], w); m('hd', [.05, .15, .06], w); p.ik = [{ w, p: vk(-.42, al - .1, .95 - b), off: .28 }, { w, p: vk(-.05, al - .12 + y * .7, 1.85 - b), off: .28 }]; }
    else { const t = sm(0, .16, s.ga) * (s.ga < .45 ? 1 : 0), k = s.ga < .45 ? Math.max(w, 1 - sm(.25, .45, s.ga)) : w; m('up', [lerp(-.12, .25, t), lerp(.5, -.45, t), 0], k); m('hd', [0, lerp(-.4, .35, t), 0], k); m('aL', [lerp(-1.1, -.2, t), 0, .15, -.3, 0], k); p.ik = [{ w: k, p: vk(lerp(-1, -.35, t), al + lerp(.75, .1, t), lerp(-.55, 2, t)), off: .3 }, null]; } }
  function enMano(j, s, k, c) { if (j.kM !== k) { if (j.mM) j.g.remove(j.mM); j.mM = null; j.kM = k; if (k) { j.mM = new T.Mesh(window.Deporte.modelo(k), window.Deporte.material()); j.mM.matrixAutoUpdate = false; j.mM.frustumCulled = false; j.g.add(j.mM); } }
    const o = j.mM, w = j.ap, tipo = EN[k]; if (j.fl) j.fl.visible = false; if (!o) return; o.visible = !(tipo > 2 && s.ga < .5); const W = i => c.arms[i].wr.matrixWorld;
    if (tipo === 0) o.matrix.multiplyMatrices(W(0), j.off).scale(tresK);
    else { ma.set(0, -.3, tipo === 4 ? .12 : 0).applyMatrix4(W(tipo === 1 ? 1 : 0)); if (tipo === 2) { mb.set(0, -.3, 0).applyMatrix4(W(1)); qa.setFromUnitVectors(mb.clone().set(0, 0, 1), mb.sub(ma).lerp(tg.set(.5, -.55, 1), 1 - w).normalize()); ma.y += .12 * w; } else qa.setFromEuler(ea.set(tipo === 1 ? lerp(.9, (s.pit || 0), w) : tipo === 3 ? lerp(-1.35, -.12 + (s.pit || 0), w) : 0, 0, 0)); if (tipo === 1) ma.z -= .15 * w; o.matrix.compose(ma, qa, tresK); }
    o.matrixWorldNeedsUpdate = true; if (tipo === 1 && w > .5 && s.ga > .6) { if (!j.fl) { j.fl = new T.Mesh(window.Deporte.modelo('flecha'), window.Deporte.material()); j.fl.matrixAutoUpdate = false; j.fl.frustumCulled = false; j.g.add(j.fl); } mb.set(0, -.3, 0).applyMatrix4(W(0)); qa.setFromUnitVectors(tg.set(0, 0, 1), ma.sub(mb).normalize()); j.fl.matrix.compose(mb, qa, tresK); j.fl.matrixWorldNeedsUpdate = true; j.fl.visible = true; } }
  function espalda(j, si, c) { if (si && !j.mo) { j.mo = new T.Mesh(window.Deporte.modelo('mochila'), window.Deporte.material()); j.mo.matrixAutoUpdate = false; j.mo.frustumCulled = false; j.g.add(j.mo); } if (!j.mo) return; j.mo.visible = !!si; if (si) { M4.compose(ma.set(0, .1, -(c.p.td || 1) / 2 - .25), qa.setFromAxisAngle(arriba, PI), tresK); j.mo.matrix.multiplyMatrices(c.up.matrixWorld, M4); j.mo.matrixWorldNeedsUpdate = true; } }
  // ---------- montado en bici (medidas de la bicicleta aprobada, en studs) ----------
  const RW = .92, CR = .4, BB = [.85, 0], sillinZ = y => -(y - .85) * .42, PUNO = s => [s * .98, 3.17, .66], tg = new T.Vector3(), dr = new T.Vector3(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), eX = new T.Vector3(1, 0, 0);
  const tobillo = (c, i, th, o) => { const s = i ? 1 : -1, k = c.p.s || 1; return o.set(s * (.24 + c.p.lw * .51 * k), BB[0] - s * CR * Math.cos(th) + .045 + .34 * k, BB[1] - s * CR * Math.sin(th) - .13); };
  function ajusta(c) { const k = c.p.s || 1, L = 1.66 * k * .985, hx = (c.p.lw / 2 + .015) * k; let y = 2.75; for (; y > 1.9; y -= .01) { let m = 0; for (let a = 0; a < 6.3; a += .1) { tobillo(c, 1, a, tg); m = Math.max(m, Math.hypot(tg.x - hx, tg.y - y, tg.z - sillinZ(y))); } if (m <= L) break; }
    let lean = .02; for (; lean < .7; lean += .01) { const sx = (c.p.tw / 2 + c.p.aw / 2 + .02) * k, sy = y + k * (.42 + 1.3 * Math.cos(lean)), sz = sillinZ(y) + k * 1.3 * Math.sin(lean), g = PUNO(1); if (Math.hypot(g[0] - sx, g[1] + .02 - sy, g[2] - sz) <= k * 1.44) break; } return { y, lean }; }
  function pedalea(c, th) { const k = c.p.s || 1, f = c.fit || (c.fit = ajusta(c)), sw = Math.sin(th); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.root.position.set(0, f.y - 2 * k, sillinZ(f.y)); c.hips.rotation.set(0, 0, sw * .018); c.up.rotation.set(f.lean, 0, -sw * .03); c.head.rotation.set(-f.lean * .75, 0, sw * .012);
    c.legs.forEach((l, i) => { tobillo(c, i, th, tg).sub(c.root.position).divideScalar(k); R.reachTo(l.hp, l.kn, .92, .74, tg, 1); Q1.copy(l.hp.quaternion).multiply(Q2.setFromEuler(l.kn.rotation)).invert(); l.an.quaternion.copy(Q1).multiply(Q2.setFromAxisAngle(eX, .1 + .1 * (i ? 1 : -1) * Math.sin(th))); }); c.updateMatrixWorld(true);
    c.arms.forEach((a, i) => { tg.set(...PUNO(i ? 1 : -1)); tg.y += .02; c.up.worldToLocal(tg); dr.copy(tg).sub(a.sh.position).normalize(); tg.addScaledVector(dr, -.2); R.reachTo(a.sh, a.el, .5, .8, tg, -1); a.wr.rotation.set(0, 0, 0); }); }
  return { P, K, Tropa, Jugador, Z, N, funde, carga, listo: false };
})();
