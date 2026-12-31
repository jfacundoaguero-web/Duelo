// Bicicletas de paseo aparcadas por la ciudad (de la bicicleta R15 aprobada, con menos detalle). Se montan, y de cada una se coge una cadena.
window.Bicis = (() => {
  const T = window.THREE, K = 1 / 3, PI = Math.PI, col = c => new T.Color(c).convertSRGBToLinear();
  function malla(parte) {
    const p = [], n = [], c = [], v = new T.Vector3(); let k = col('#1c3b34'); const F = '#1c3b34', M = '#b9c0c6', N = '#1d1d20', W = '#8a5a30';
    const mete = (g, f, m) => { g = g.toNonIndexed(); if (m) g.applyMatrix4(m); k = col(f); const P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(Q.getX(i), Q.getY(i), Q.getZ(i)); c.push(k.r, k.g, k.b); } };
    const V = (x, y, z) => new T.Vector3(x, y, z), tubo = (r, f, a, b) => { const l = a.distanceTo(b), g = new T.CylinderGeometry(r, r, l, 6); mete(g, f, new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1))); };
    const caja = (w, h, d, f, x, y, z) => mete(new T.BoxGeometry(w, h, d), f, new T.Matrix4().makeTranslation(x, y, z)), R = .92;
    if (parte === 'rueda') { const g = new T.TorusGeometry(R - .07, .07, 5, 20), q = new T.Matrix4().makeRotationY(PI / 2); mete(g, N, q); for (let i = 0; i < 5; i++) { const a = i / 5 * PI; tubo(.014, M, V(0, Math.cos(a) * .78, Math.sin(a) * .78), V(0, -Math.cos(a) * .78, -Math.sin(a) * .78)); } }
    else if (parte === 'biela') for (const s of [-1, 1]) { tubo(.04, N, V(s * .27, 0, 0), V(s * .27, -s * .4, 0)); caja(.4, .08, .3, N, s * .45, -s * .4, 0); }
    else {
    tubo(.085, F, V(0, 1.98, 1.36), V(0, 2.5, 1.17)); tubo(.075, F, V(0, 2.08, 1.32), V(0, 1.2, .6)); tubo(.075, F, V(0, 1.2, .6), V(0, .85, 0)); tubo(.055, F, V(0, 2.36, 1.22), V(0, 1.4, -.23)); tubo(.07, F, V(0, .85, 0), V(0, 1.95, -.46)); tubo(.05, M, V(0, 1.95, -.46), V(0, 2.2, -.57));
    for (const s of [-1, 1]) { tubo(.04, F, V(s * .09, .85, 0), V(s * .15, R, -1.4)); tubo(.035, F, V(s * .06, 1.78, -.39), V(s * .15, R, -1.4)); tubo(.045, F, V(s * .07, 2, 1.36), V(s * .15, R, 1.75)); tubo(.045, M, V(0, 3.02, 1.02), V(s * .86, 3.17, 1)); tubo(.065, W, V(s * .9, 3.17, .95), V(s * .98, 3.17, .46)); }
    tubo(.05, M, V(0, 2.5, 1.17), V(0, 3.02, 1.02)); caja(.62, .16, .85, W, 0, 2.24, -.6); caja(.5, .06, 1.15, N, 0, 2.02, -1.5); caja(.1, .36, 1.7, N, -.19, .9, -.68); caja(1, .55, .72, W, 0, 2.7, 1.98); caja(.2, .14, .08, '#d3202b', 0, 1.86, -2.1); caja(.22, .22, .16, '#fff3c0', 0, 2.3, 1.5);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g;
  }
  // la cadena, enrollada en el tubo del sillín: se ve mientras nadie la ha cogido
  const rollo = () => { const g = new T.TorusGeometry(.34, .06, 5, 14); g.rotateX(PI / 2.6); g.translate(0, 1.75, -.38); return g; };
  // sitios de partida (x, z); cada bici se acerca al hueco libre junto a una pared o un farol, y sale igual en todos los móviles
  const PTS = [[-24, 24], [-45, -28], [-4, -38], [24, 30], [38, -20], [-60, 6], [-86, -62], [4, 8], [60, 150], [95, 260], [110, 390], [-150, 150], [-188, 218], [-255, 180], [-255, 330], [-300, 215], [240, -130], [190, -200], [140, -60], [70, -240], [-215, -235], [-335, -60], [200, 300], [270, 180], [-60, 300], [0, 190], [-150, -170], [-95, -235], [30, -170], [300, -20], [-375, 90],
    [-560, -330], [-600, -80], [-560, 160], [-640, 380], [-500, 420], [-420, 560], [-250, 640], [-120, 560], [60, 640], [180, 540], [330, 480], [420, 330], [480, 120], [500, -80], [420, -260], [430, 540], [300, -340], [160, -440], [20, -540], [-170, -480], [-330, -620], [-440, -480], [-300, -400], [560, 250]];
  const RUEDAS = [-1.4, 1.75], e = new T.Euler(0, 0, 0, 'YXZ'), A = new T.Matrix4(), B = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), u = new T.Vector3();
  // cada bici: x, z, r (rumbo), de (quién va montado), mov (ya no está donde empezó)
  return { lista: [], pon(sc, W) {
    for (const [x0, z0] of [...PTS, ...W.datos.muralla.puertas.map(p => [p.p[0] - p.u[1] * 24, p.p[1] + p.u[0] * 24])]) { let b = null, m = 1e9; for (let x = x0 - 13; x <= x0 + 13; x += .4) for (let z = z0 - 13; z <= z0 + 13; z += .4) { const l = Math.hypot(x - x0, z - z0); if (l >= m) continue; const d = W.df(x, z); if (d < .55 || d > .8 || W.enSitio(x, z, 1.2) || W.puertas.some(p => Math.hypot(p.c[0] - x, p.c[2] - z) < 3)) continue; m = l; b = [x, z]; } if (!b) continue;
      const e = .3, gx = W.df(b[0] + e, b[1]) - W.df(b[0] - e, b[1]), gz = W.df(b[0], b[1] + e) - W.df(b[0], b[1] - e); this.lista.push({ x: b[0], z: b[1], r: Math.atan2(gx, gz) + PI / 2, de: '', mov: 0 }); }
    const n = this.lista.length, mat = Luz.mat(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 'FIG'), I = (g, m, k) => { const o = new T.InstancedMesh(g, m, k); o.frustumCulled = false; o.castShadow = m === mat; o.instanceMatrix.setUsage(T.DynamicDrawUsage); sc.add(o); return o; };
    this.a = I(malla(), mat, n); this.w = I(malla('rueda'), mat, 2 * n); this.b = I(malla('biela'), mat, n); this.c = I(rollo(), new T.MeshLambertMaterial({ color: col('#dfe5ea') }), n); },
    // vivas: por número de bici, cómo va la que alguien lleva ({ x, y, z, r, incl, th, gira })
    // bits: las bicis a las que ya les han cogido la cadena
    dibuja(bits, vivas, X, Z) { let n = 0, c = 0; this.lista.forEach((l, i) => { const v = vivas.get(i), x = v ? v.x : l.x, z = v ? v.z : l.z; if (Math.hypot(x - X, z - Z) > 140) return; q.setFromEuler(e.set(0, v ? v.r : l.r, v ? v.incl : .07)); A.compose(p.set(x, v ? v.y : 0, z), q, u.setScalar(K)); this.a.setMatrixAt(n, A);
        RUEDAS.forEach((d, k) => { B.makeRotationX(v ? v.gira : 0).setPosition(0, .92, d); this.w.setMatrixAt(2 * n + k, B.premultiply(A)); }); B.makeRotationX(v ? v.th : 0).setPosition(0, .85, 0); this.b.setMatrixAt(n, B.premultiply(A)); if (!bits.includes(i)) this.c.setMatrixAt(c++, A); n++; });
      this.a.count = this.b.count = n; this.w.count = 2 * n; this.c.count = c; for (const o of [this.a, this.b, this.w, this.c]) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; } } };
})();
