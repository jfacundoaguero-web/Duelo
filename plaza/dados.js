// Los tres dados de 20 caras de la pantalla de inicio, numerados del 11 al 30.
window.Dados = (() => {
  const T = window.THREE, PI = Math.PI, col = c => new T.Color(c).convertSRGBToLinear(), sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60), CA = [], V = (x, y, z) => new T.Vector3(x, y, z); let dados = null, t = 9, listo = null;
  sc.background = col('#14233a'); sc.add(new T.HemisphereLight(0xffffff, 0x6a7ea0, .75)); { const l = new T.DirectionalLight(0xffffff, .55); l.position.set(-3, 5, 8); sc.add(l); } cam.position.set(0, 0, 14);
  function crea() {
    const c = document.createElement('canvas'), L = 128; c.width = 5 * L; c.height = 4 * L; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 44px system-ui,sans-serif'; x.fillStyle = '#14233a';
    for (let i = 0; i < 20; i++) x.fillText(String(11 + i), (i % 5 + .5) * L, ((i / 5 | 0) + .63) * L);
    const g = new T.IcosahedronGeometry(1.15, 0), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < 20; i++) { const a = V().fromBufferAttribute(p, 3 * i), b = V().fromBufferAttribute(p, 3 * i + 1), d = V().fromBufferAttribute(p, 3 * i + 2), m = a.clone().add(b).add(d).divideScalar(3), n = m.clone().normalize(), up = a.clone().sub(m).normalize(), de = V().crossVectors(up, n); CA.push({ n, up });
      [a, b, d].forEach((q, k) => { const w = q.clone().sub(m), e = .8, u = (i % 5 + .5 + w.dot(de) * e) / 5, v = 1 - ((i / 5 | 0) + .62 - w.dot(up) * e) / 4; uv.setXY(3 * i + k, u, v); }); }
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; const bor = new T.EdgesGeometry(g);
    dados = ['#f4f8fb', '#ffd257', '#ff8a7a'].map((f, i) => { const o = new T.Mesh(g, new T.MeshLambertMaterial({ map: tx, color: col(f) })); o.add(new T.LineSegments(bor, new T.LineBasicMaterial({ color: col('#14233a') }))); o.userData = { x: (i - 1) * 2.75, q: new T.Quaternion(), e: V(1, 0, 0), g: 0 }; sc.add(o); quieto(o, 20); return o; });
  }
  // la cara con ese número, mirando a la cámara y con la cifra derecha
  function quieto(o, n) { const f = CA[n - 11], a = new T.Matrix4().makeBasis(V().crossVectors(f.up, f.n), f.up, f.n); o.userData.q.setFromRotationMatrix(a).invert(); }
  const q = new T.Quaternion();
  return {
    // valores: los tres números; cae: con tirada o ya puestos
    pon(vals, cae, fin) { if (!dados) crea(); dados.forEach((o, i) => { quieto(o, vals ? vals[i] : 20); o.userData.e.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); o.userData.g = 14 + Math.random() * 8; }); t = cae ? 0 : 9; listo = fin || null; },
    // dibuja en el rectángulo x, y, w, h de la pantalla (en píxeles de la página)
    dibuja(ren, dt, tirado, r) { if (!dados) crea(); t += dt; const H = innerHeight; ren.setScissorTest(false); ren.setViewport(0, 0, innerWidth, H); ren.setClearColor(0x14233a); ren.clear(); ren.setViewport(r.left, H - r.bottom, r.width, r.height); cam.aspect = r.width / Math.max(1, r.height); cam.position.z = Math.max(5.6, 9.2 / cam.aspect) / Math.tan(14 * PI / 180) / 2 * 1; cam.updateProjectionMatrix();
      dados.forEach((o, i) => { const D = 1.5 + i * .3, u = Math.min(1, t / D), k = (1 - u) ** 2.2, b = Math.abs(Math.cos(u * PI * 2.5)) * (1 - u) * 2.6; o.position.set(o.userData.x * (1 + k * .15), b * .8, b * .7); q.setFromAxisAngle(o.userData.e, k * o.userData.g + (tirado || t < 9 ? 0 : Math.sin(performance.now() / 1300 + i) * .5)); o.quaternion.copy(q).multiply(o.userData.q); });
      const f = sc.background; sc.background = null; const ac = ren.autoClear; ren.autoClear = false; ren.render(sc, cam); ren.autoClear = ac; sc.background = f; ren.setViewport(0, 0, innerWidth, H); if (listo && t > 2.25) { const l = listo; listo = null; l(); } }, get rodando() { return t < 2.25; } };
})();
