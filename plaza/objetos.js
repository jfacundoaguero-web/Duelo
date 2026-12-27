// Bicicletas de paseo aparcadas por la plaza (de la bicicleta R15 aprobada, con menos detalle). De cada una se coge una cadena.
window.Bicis = (() => {
  const T = window.THREE, K = 1 / 3, PI = Math.PI, col = c => new T.Color(c).convertSRGBToLinear();
  function malla() {
    const p = [], n = [], c = [], v = new T.Vector3(); let k = col('#1c3b34'); const F = '#1c3b34', M = '#b9c0c6', N = '#1d1d20', W = '#8a5a30';
    const mete = (g, f, m) => { g = g.toNonIndexed(); if (m) g.applyMatrix4(m); k = col(f); const P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(Q.getX(i), Q.getY(i), Q.getZ(i)); c.push(k.r, k.g, k.b); } };
    const V = (x, y, z) => new T.Vector3(x, y, z), tubo = (r, f, a, b) => { const l = a.distanceTo(b), g = new T.CylinderGeometry(r, r, l, 6); mete(g, f, new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1))); };
    const caja = (w, h, d, f, x, y, z) => mete(new T.BoxGeometry(w, h, d), f, new T.Matrix4().makeTranslation(x, y, z)), R = .92;
    for (const z of [-1.4, 1.75]) { const m = new T.Matrix4().makeRotationY(PI / 2).setPosition(0, R, z); mete(new T.TorusGeometry(R - .07, .07, 5, 20), N, m); for (let i = 0; i < 5; i++) { const a = i / 5 * PI; tubo(.014, M, V(0, R + Math.cos(a) * .78, z + Math.sin(a) * .78), V(0, R - Math.cos(a) * .78, z - Math.sin(a) * .78)); } }
    tubo(.085, F, V(0, 1.98, 1.36), V(0, 2.5, 1.17)); tubo(.075, F, V(0, 2.08, 1.32), V(0, 1.2, .6)); tubo(.075, F, V(0, 1.2, .6), V(0, .85, 0)); tubo(.055, F, V(0, 2.36, 1.22), V(0, 1.4, -.23)); tubo(.07, F, V(0, .85, 0), V(0, 1.95, -.46)); tubo(.05, M, V(0, 1.95, -.46), V(0, 2.45, -.67));
    for (const s of [-1, 1]) { tubo(.04, F, V(s * .09, .85, 0), V(s * .15, R, -1.4)); tubo(.035, F, V(s * .06, 1.78, -.39), V(s * .15, R, -1.4)); tubo(.045, F, V(s * .07, 2, 1.36), V(s * .15, R, 1.75)); tubo(.045, M, V(0, 3.02, 1.02), V(s * .86, 3.17, 1)); tubo(.065, W, V(s * .9, 3.17, .95), V(s * .98, 3.17, .46)); tubo(.04, N, V(s * .27, .85, 0), V(s * .27, .85 - s * .4, 0)); caja(.4, .08, .3, N, s * .45, .85 - s * .4, 0); }
    tubo(.05, M, V(0, 2.5, 1.17), V(0, 3.02, 1.02)); tubo(.035, M, V(.12, .8, -.25), V(.5, .02, -.5)); caja(.62, .16, .85, W, 0, 2.52, -.65); caja(.5, .06, 1.15, N, 0, 2.02, -1.5); caja(.1, .36, 1.7, N, -.19, .9, -.68); caja(1, .55, .72, W, 0, 2.7, 1.98); caja(.2, .14, .08, '#d3202b', 0, 1.86, -2.1); caja(.22, .22, .16, '#fff3c0', 0, 2.3, 1.5);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g;
  }
  // la cadena, enrollada en el tubo del sillín: se ve mientras nadie la ha cogido
  const rollo = () => { const g = new T.TorusGeometry(.34, .06, 5, 14); g.rotateX(PI / 2.6); g.translate(0, 1.75, -.38); return g; };
  // sitios de partida; cada bici se acerca al hueco libre junto a una pared o un farol, y sale igual en todos los móviles
  const PTS = [[-24, 24], [-45, -28], [-4, -38], [24, 30], [38, -20], [-60, 6], [-86, -62], [4, 8]];
  return { lista: [], pon(sc, W) {
    for (const [x0, z0] of PTS) { let b = null, m = 1e9; for (let x = x0 - 9; x <= x0 + 9; x += .4) for (let z = z0 - 9; z <= z0 + 9; z += .4) { const d = W.df(x, z); if (d < .55 || d > .8 || W.enSitio(x, z, 1.2) || W.puertas.some(p => Math.hypot(p.c[0] - x, p.c[2] - z) < 3)) continue; const l = Math.hypot(x - x0, z - z0); if (l < m) { m = l; b = [x, z]; } } if (!b) continue;
      const e = .3, gx = W.df(b[0] + e, b[1]) - W.df(b[0] - e, b[1]), gz = W.df(b[0], b[1] + e) - W.df(b[0], b[1] - e); this.lista.push({ x: b[0], z: b[1], r: Math.atan2(gx, gz) + PI / 2 }); }
    const n = this.lista.length, mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), a = new T.InstancedMesh(malla(), mat, n), c = new T.InstancedMesh(rollo(), new T.MeshLambertMaterial({ color: col('#dfe5ea') }), n), o = new T.Object3D(); a.frustumCulled = c.frustumCulled = false; this.a = a; this.c = c; this.o = o; this.v = -1; sc.add(a, c);
    this.lista.forEach((q, i) => { o.position.set(q.x, 0, q.z); o.rotation.set(0, q.r, .07, 'YXZ'); o.scale.setScalar(K); o.updateMatrix(); a.setMatrixAt(i, o.matrix); }); this.quedan(0); },
    quedan(b) { if (b === this.v) return; this.v = b; const o = this.o; this.lista.forEach((q, i) => { o.position.set(q.x, 0, q.z); o.rotation.set(0, q.r, .07, 'YXZ'); o.scale.setScalar(b >> i & 1 ? 0 : K); o.updateMatrix(); this.c.setMatrixAt(i, o.matrix); }); this.c.instanceMatrix.needsUpdate = true; } };
})();
