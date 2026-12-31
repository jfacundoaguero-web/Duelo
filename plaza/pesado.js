// Efectos pesados, con su propio botón: sombras de la luna en toda la ciudad, espejos exactos en el hielo y el agua,
// niebla con volumen, telas simuladas y relieve y brillo de los materiales (PBR) en las fachadas. Lo que va dentro de los materiales está en luz.js (PES).
window.Pesado = (() => {
  const T = window.THREE, hyp = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), U = window.Luz.U, LUNA = V(-.55, .62, .5).normalize();
  const O = { si: false }; let ren, sc, W, G, t = 0; const v1 = V(), v2 = V(), m1 = new T.Matrix4();

  /* ---------- relieve: de cada textura sale otra con la inclinación (rg), lo áspero (b) y lo hundido (a) ---------- */
  // fuerza (negativa si las juntas son claras) y aspereza de lo que sobresale y de las juntas
  const MATE = { brick: [2.2, .78, .95], m_ladrillo: [-2.4, .75, .95], plaster: [.9, .82, .9], slab: [1.8, .55, .9], slate: [2.2, .42, .8], stone: [2, .72, .92], tile: [2.6, .5, .85], wtex: [.8, .85, .92], cobble: [2.4, .55, .95], m_piedra: [2.4, .74, .95], m_pizarra: [2.2, .45, .85] };
  function relieve(img, [k, r0, r1], ventanas) {
    const w = Math.min(512, img.width), h = Math.min(512, img.height), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n), B = new Float32Array(n), C = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = (d[4 * i] * .3 + d[4 * i + 1] * .59 + d[4 * i + 2] * .11) / 255;
    // se quita la mancha ancha, para que el relieve salga de las juntas y no del color de cada pieza
    const R = 9; for (let j = 0; j < h; j++) { let s = 0; for (let i = -R; i <= R; i++) s += L[j * w + (i + w) % w]; for (let i = 0; i < w; i++) { B[j * w + i] = s / (2 * R + 1); s += L[j * w + (i + R + 1) % w] - L[j * w + (i - R + w) % w]; } }
    for (let i = 0; i < w; i++) { let s = 0; for (let j = -R; j <= R; j++) s += B[(j + h) % h * w + i]; for (let j = 0; j < h; j++) { C[j * w + i] = s / (2 * R + 1); s += B[(j + R + 1) % h * w + i] - B[(j - R + h) % h * w + i]; } }
    const H = i => { const v = (L[i] - C[i]) * Math.sign(k); return v < -.02 ? Math.max(-1, v * 5) : v * .8; }, o = new Uint8Array(n * 4), f = Math.abs(k);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i, a = H(q), dx = H(j * w + (i + 1) % w) - H(j * w + (i + w - 1) % w), dy = H((j + 1) % h * w + i) - H((j + h - 1) % h * w + i), l = 1 / hyp(dx * f, dy * f, 1), z = (h - 1 - j) * w + i; let ru = a < -.1 ? r1 : r0; if (ventanas && L[q] < .3) ru = .05;
      o[4 * z] = 127.5 - dx * f * l * 127.5; o[4 * z + 1] = 127.5 + dy * f * l * 127.5; o[4 * z + 2] = ru * 255; o[4 * z + 3] = 255 * lim(1 + a * .55, .35, 1); }
    const tx = new T.DataTexture(o, w, h, T.RGBAFormat); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.magFilter = T.LinearFilter; tx.minFilter = T.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = 4; tx.needsUpdate = true; return tx; }
  // los relieves se hacen de uno en uno, para no parar el juego
  let cola = null; function relieves() { if (!cola) cola = window.Mundo.conTextura().filter(q => MATE[q.k]); const i = cola.findIndex(q => q.m.map.image && q.m.map.image.width); if (i < 0) return; const [q] = cola.splice(i, 1); window.Luz.relieve(q.m, relieve(q.m.map.image, MATE[q.k], q.k === 'wtex')); }

  /* ---------- sombra de la luna en toda la ciudad: las casas no se mueven, así que se dibuja una vez y se rehace al andar unos metros ---------- */
  const AN = 210, TS = 4096; let rS = null, cS, esS, mS, cenX = 1e9, cenZ = 1e9, nS = -1, espS = 0;
  const luzTexto = w => { const d = new T.DepthTexture(w, w, T.UnsignedIntType), r = new T.WebGLRenderTarget(w, w, { format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); r.texture.internalFormat = 'R8'; r.depthTexture = d; return r; };
  function ciudad(dt, X, Z) {
    if (!rS) { const n = Math.min(TS, ren.capabilities.maxTextureSize); rS = luzTexto(n); cS = new T.OrthographicCamera(-AN, AN, AN, -AN, 1, 640); esS = new T.Scene(); esS.autoUpdate = false; mS = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3 }); esS.overrideMaterial = mS; U.tS.value = rS.depthTexture; U.sS.value.set(n, 1 / n); }
    espS -= dt; const z = W.zona('plaza'); if (!z || !z.visible || espS > 0) return; const L = z.children.filter(o => o.visible && o.isMesh && !o.material.transparent && !(o.material.defines && ('SUELO' in o.material.defines || 'AGUA' in o.material.defines)));
    if (hyp(X - cenX, Z - cenZ) < 26 && Math.abs(L.length - nS) < 3) return; espS = 1; nS = L.length; cenX = X; cenZ = Z; esS.children = L;
    cS.position.set(X, 0, Z).addScaledVector(LUNA, 320); cS.up.set(0, 1, 0); cS.lookAt(X, 0, Z); cS.updateMatrixWorld(); cS.matrixWorldInverse.copy(cS.matrixWorld).invert();
    U.mS.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cS.projectionMatrix).multiply(cS.matrixWorldInverse);
    const a = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false; ren.setRenderTarget(rS); ren.clear(); ren.render(esS, cS); ren.setRenderTarget(null); ren.shadowMap.autoUpdate = a; }

  /* ---------- espejos: el mismo mundo visto desde debajo del suelo ---------- */
  const cE = new T.PerspectiveCamera(), cl = new T.Vector4(), qE = new T.Vector4(), bx = V(), by = V(), bz = V(); cE.matrixAutoUpdate = false; let eS = null, eA = null, planos = [], nP = -1;
  const diana = (w, h) => { const r = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, generateMipmaps: false, stencilBuffer: true }); r.texture.encoding = T.sRGBEncoding; return r; };
  function refleja(cam, y, r, quita) {
    cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(bx, by, bz); for (const b of [bx, by, bz]) b.y = -b.y; bx.negate(); v1.setFromMatrixPosition(cam.matrixWorld); v1.y = 2 * y - v1.y; // se le da la vuelta a la derecha y la izquierda: al leerlo se vuelve a girar
    cE.matrix.makeBasis(bx, by, bz).setPosition(v1); cE.matrixWorld.copy(cE.matrix); cE.matrixWorldInverse.copy(cE.matrix).invert(); cE.matrixWorldNeedsUpdate = false; cE.projectionMatrix.copy(cam.projectionMatrix);
    // el plano de cerca de la cámara es el propio suelo: lo que hay debajo no se refleja
    v2.set(0, 1, 0).transformDirection(cE.matrixWorldInverse); const p = v1.set(0, y - .02, 0).applyMatrix4(cE.matrixWorldInverse); cl.set(v2.x, v2.y, v2.z, -p.dot(v2)); const e = cE.projectionMatrix.elements; qE.set((Math.sign(cl.x) + e[8]) / e[0], (Math.sign(cl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cl.multiplyScalar(2 / cl.dot(qE)); e[2] = cl.x; e[6] = cl.y; e[10] = cl.z + 1; e[14] = cl.w; cE.projectionMatrixInverse.copy(cE.projectionMatrix).invert();
    const v = quita.map(o => o.visible); quita.forEach(o => { o.visible = false; }); const c0 = v2.copy(U.lC.value).clone(); U.lC.value.setFromMatrixPosition(cE.matrixWorld); ren.setRenderTarget(r); ren.clear(); ren.render(sc, cE); U.lC.value.copy(c0); quita.forEach((o, i) => { o.visible = v[i]; }); }
  function espejos(cam, w, h, agua, fuera, otros) {
    U.rE.value.set(1 / w, 1 / h); const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); if (!eS || eS.width !== a || eS.height !== b) { if (eS) eS.dispose(); if (eA) eA.dispose(); eA = null; eS = diana(a, b); } if (!fuera) return false;
    const z = W.zona('plaza'); if (z.children.length !== nP) { nP = z.children.length; planos = z.children.filter(o => o.material && o.material.defines && ('SUELO' in o.material.defines || 'AGUA' in o.material.defines)); }
    const q = [...planos, ...otros]; refleja(cam, -.035, eS, q); U.tE.value = eS.texture; if (agua) { if (!eA) eA = diana(a, b); refleja(cam, -1.2, eA, q); U.tA.value = eA.texture; } return true; }

  /* ---------- niebla con volumen: se avanza por cada rayo de la mirada y se suma la luz que hay en cada punto ---------- */
  let nie = null, rN = null; const cp = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sp = new T.Scene(), qu = new T.Mesh(new T.PlaneGeometry(2, 2)); qu.frustumCulled = false; sp.add(qu);
  function niebla(cam, de, w, h, o) {
    if (!nie) nie = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, tD: { value: null }, iP: { value: new T.Matrix4() }, de: { value: 1 }, y0: { value: 0 }, ab: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `precision highp float; varying vec2 u; uniform highp sampler2D tD; uniform sampler2D tL, tR; uniform mat4 iP; uniform float de, y0, ab, lT, lF, lI; uniform vec2 lO, lE; uniform vec3 lC, lP, lD, luna; uniform vec4 pL[4]; uniform vec3 pC[4];
        ${window.Luz.LUNA}
        float fase(float c, float g){ float d = 1. + g * g - 2. * g * c; return .0796 * (1. - g * g) / (d * sqrt(d)); }
        float dens(vec3 p){ float y = max(0., p.y - y0); vec3 q = p - lT * vec3(.42, 0., .23); // jirones de tres dimensiones: tres cortes de ruido que se cruzan
          float a = texture2D(tR, q.xz * .023).r, b = texture2D(tR, q.xy * vec2(.031, .09) + .37).r, c = texture2D(tR, q.zy * vec2(.031, .09) + .71).r, j = smoothstep(.34, .7, a * .5 + (b + c) * .25 + (texture2D(tR, q.xz * .11 + q.y * .13).r - .5) * .22);
          return exp(-y * .42) * (.008 + .105 * j) + exp(-y * .09) * .001; }
        void main(){ float z = texture2D(tD, u).r; vec4 q = iP * vec4(u * 2. - 1., z * 2. - 1., 1.); vec3 P = q.xyz / q.w, V = P - lC; float D = length(V); V /= D; D = min(D, 95.);
          float r = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), tr = 1.; vec3 s = vec3(0.); float fl = fase(dot(V, luna), .55) * 5. + .25, ant = 0.; const float N = 26.;
          for (float i = 0.; i < N; i++) { float k = (i + 1.) / N, sig = D * k * k, t = mix(ant, sig, r), dt = sig - ant; ant = sig; vec3 p = lC + V * t; float d = dens(p) * de; if (d < .0002) continue; float al = max(0., p.y - y0);
            vec3 l = mix(vec3(.036, .048, .085), vec3(.03, .02, .012), ab);
            if (ab < .5) { l += vec3(.10, .13, .2) * fl * lunaS(p); float m = texture2D(tL, (p.xz - lO) * lE).r; l += vec3(1., .55, .2) * m * m * (al < 4.5 ? 1. : exp((4.5 - al) * .5)) * .46 * lF; }
            for (int n = 0; n < 4; n++) { vec3 e = pL[n].xyz - p; float g = dot(e, e); if (g < pL[n].w * pL[n].w) { float f = 1. - sqrt(g) / pL[n].w; l += pC[n] * f * f * .32 / (.4 + g * .2); } }
            if (lI > 0.) { vec3 e = p - lP; float g = length(e); e /= g; l += vec3(1., .93, .78) * lI * smoothstep(.86, .97, dot(e, lD)) * (.3 + 3. * fase(dot(V, -lD), .3)) * .5 / (1. + g * g * .025); }
            float a = exp(-d * dt); s += tr * l * (1. - a) * 1.25; tr *= a; if (tr < .02) break; }
          gl_FragColor = vec4(sqrt(s), tr); }` });
    const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); if (!rN || rN.width !== a || rN.height !== b) { if (rN) rN.dispose(); rN = new T.WebGLRenderTarget(a, b, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, generateMipmaps: false, depthBuffer: false }); }
    const u = nie.uniforms; u.tD.value = de.depthTexture; u.iP.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.y0.value = o.ab ? o.y : 0; u.ab.value = o.ab ? 1 : 0; u.de.value = o.ab ? .55 : lim(1 - o.luz * 1.4, 0, 1); qu.material = nie; ren.setRenderTarget(rN); ren.render(sp, cp); return rN; }

  /* ---------- telas: puntos unidos por hilos que no se estiran, con peso, viento y choque con la espalda ---------- */
  const viento = (x, z) => { const r = .55 + .45 * Math.sin(t * .7 + x * .05) + .35 * Math.sin(t * 1.9 + z * .11) + .2 * Math.sin(t * 4.3 + x * .3); return r * 2.6; };
  class Tela {
    constructor(g, a, b, mat) { const n = (a + 1) * (b + 1); this.a = a; this.b = b; this.n = n; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.r = new Float32Array(n * 3); this.H = []; const G2 = new T.BufferGeometry(); G2.setAttribute('position', this.P = new T.BufferAttribute(this.p, 3)); G2.setAttribute('normal', this.N = new T.BufferAttribute(new Float32Array(n * 3), 3)); G2.setAttribute('uv', g.attributes.uv); G2.setIndex(g.index); this.P.setUsage(T.DynamicDrawUsage); this.N.setUsage(T.DynamicDrawUsage); this.m = new T.Mesh(G2, mat); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true; this.vivo = 0; this.nuevo = true; }
    // dónde estaría la tela quieta: de ahí salen el largo de los hilos y el borde que va sujeto
    reposo(g, M) { const e = g.attributes.position; for (let i = 0; i < this.n; i++) { v1.fromBufferAttribute(e, i).applyMatrix4(M); this.r[3 * i] = v1.x; this.r[3 * i + 1] = v1.y; this.r[3 * i + 2] = v1.z; }
      if (this.nuevo || hyp(this.p[0] - this.r[0], this.p[1] - this.r[1], this.p[2] - this.r[2]) > 2.5) { this.p.set(this.r); this.q.set(this.r); this.nuevo = false; if (!this.H.length) { const A = this.a + 1, u = (i, j) => { const x = 3 * i, y = 3 * j; this.H.push(i, j, hyp(this.r[x] - this.r[y], this.r[x + 1] - this.r[y + 1], this.r[x + 2] - this.r[y + 2])); }; for (let j = 0; j <= this.b; j++) for (let i = 0; i <= this.a; i++) { const k = j * A + i; if (i < this.a) u(k, k + 1); if (j < this.b) u(k, k + A); if (i < this.a && j < this.b) { u(k, k + A + 1); u(k + 1, k + A); } if (i + 2 <= this.a) u(k, k + 2); if (j + 2 <= this.b) u(k, k + 2 * A); } } } }
    paso(h, inv, M, suelo) { const { p, q, r, H, n } = this, A = this.a + 1, N = this.N.array, vi = viento(p[0], p[2]), wx = .87 * vi, wz = .48 * vi;
      for (let i = A; i < n; i++) { const o = 3 * i, vx = (p[o] - q[o]) / h, vy = (p[o + 1] - q[o + 1]) / h, vz = (p[o + 2] - q[o + 2]) / h, f = lim(((wx - vx) * N[o] - vy * N[o + 1] + (wz - vz) * N[o + 2]) * 3.4, -26, 26), am = Math.max(0, 1 - 1.1 * h); q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; p[o] += vx * am * h + N[o] * f * h * h; p[o + 1] += vy * am * h + (N[o + 1] * f - 9.8) * h * h; p[o + 2] += vz * am * h + N[o + 2] * f * h * h; }
      for (let i = 0; i < A; i++) for (let c = 0; c < 3; c++) p[3 * i + c] = q[3 * i + c] = r[3 * i + c];
      for (let k = 0; k < 7; k++) { for (let i = 0; i < H.length; i += 3) { const a = 3 * H[i], b = 3 * H[i + 1], x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-5, fa = H[i] < A, fb = H[i + 1] < A; if (fa && fb) continue; const e = (d - H[i + 2]) / d, ka = fa ? 0 : fb ? 1 : .5, kb = 1 - ka; p[a] += x * e * ka; p[a + 1] += y * e * ka; p[a + 2] += z * e * ka; p[b] -= x * e * kb; p[b + 1] -= y * e * kb; p[b + 2] -= z * e * kb; }
        if (inv) for (let i = A; i < n; i++) { const o = 3 * i; v1.set(p[o], p[o + 1], p[o + 2]).applyMatrix4(inv); if (v1.z > -.015) { v1.z = -.015; v1.applyMatrix4(M); p[o] = v1.x; p[o + 1] = v1.y; p[o + 2] = v1.z; } if (p[o + 1] < suelo + .04) { p[o + 1] = suelo + .04; q[o] = p[o]; q[o + 2] = p[o + 2]; } } } }
    normales() { const { p, a, b } = this, N = this.N.array, A = a + 1; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const k = j * A + i, l = 3 * (i ? k - 1 : k), r = 3 * (i < a ? k + 1 : k), u = 3 * (j ? k - A : k), d = 3 * (j < b ? k + A : k), x1 = p[r] - p[l], y1 = p[r + 1] - p[l + 1], z1 = p[r + 2] - p[l + 2], x2 = p[u] - p[d], y2 = p[u + 1] - p[d + 1], z2 = p[u + 2] - p[d + 2]; let x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; const m = Math.sqrt(x * x + y * y + z * z) || 1; N[3 * k] = x / m; N[3 * k + 1] = y / m; N[3 * k + 2] = z / m; } }
    mueve(dt, inv, M, suelo) { this.normales(); const n = Math.min(3, Math.max(1, Math.round(dt * 60))), h = Math.min(dt / n, 1 / 40); for (let i = 0; i < n; i++) this.paso(h, inv, M, suelo); this.normales(); this.P.needsUpdate = this.N.needsUpdate = true; }
  }
  const CA = [], BN = new Map(); let gC, matC, bd = null, bT = 0, cero = new T.Matrix4().makeScale(0, 0, 0); const pend = [];
  // cada jefe, con la suya: se reconoce por estar cerca de donde estaba
  O.capa = (M, suelo) => { if (pend.length < 6) pend.push([M.clone(), suelo]); };
  function telas(dt, X, Z, fuera) {
    for (const c of CA) c.us = false; for (const [M, su] of pend) { v2.setFromMatrixPosition(M); let c = null, m = 2.2; for (const k of CA) { if (k.us || !k.vivo) continue; const d = hyp(k.r[0] + k.r[18] - 2 * v2.x, k.r[2] + k.r[20] - 2 * v2.z) / 2; if (d < m) { m = d; c = k; } } if (!c) { c = CA.find(k => !k.us && !k.vivo); if (!c) { c = new Tela(gC, 6, 8, matC); CA.push(c); G.add(c.m); } c.nuevo = true; c.H.length = 0; } c.us = true; c.vivo = 1; c.reposo(gC, M); c.mueve(dt, m1.copy(M).invert(), M, su); c.m.visible = true; } pend.length = 0; for (const c of CA) if (!c.us) { c.vivo = 0; c.m.visible = false; }
    if (!bd) return; if ((bT -= dt) <= 0) { bT = .6; const c = bd.L.map((b, i) => [hyp(b[0] - X, b[2] - Z), i]).filter(b => fuera && b[0] < 42).sort((a, b) => a[0] - b[0]).slice(0, 8), S = new Set(c.map(b => b[1])); let mv = false; for (const [i, k] of BN) if (!S.has(i)) { G.remove(k.m); k.m.geometry.dispose(); BN.delete(i); bd.m.setMatrixAt(i, bd.M[i]); mv = true; }
      for (const i of S) if (!BN.has(i)) { const k = new Tela(bd.g, 10, 7, bd.mat); k.reposo(bd.g, bd.M[i]); BN.set(i, k); G.add(k.m); bd.m.setMatrixAt(i, cero); mv = true; } if (mv) bd.m.instanceMatrix.needsUpdate = true; }
    for (const k of BN.values()) k.mueve(dt, null, null, -9); }
  // b: { m: las banderas de siempre, L: sus sitios, g: su forma, tx: su dibujo }
  O.banderas = b => { bd = { ...b, M: b.L.map(q => new T.Matrix4().makeRotationY(q[3]).setPosition(q[0], q[1], q[2])), mat: window.Luz.mat(new T.MeshLambertMaterial({ map: b.tx, side: T.DoubleSide })) }; };
  O.telaC = g => { gC = g; matC = window.Luz.mat(new T.MeshLambertMaterial({ color: new T.Color('#8e1622').convertSRGBToLinear(), side: T.DoubleSide })); };

  /* ---------- montaje ---------- */
  O.inicia = (r, s, w, g) => { ren = r; sc = s; W = w; G = g; };
  O.pon = v => { O.si = v; window.Luz.pesado(v); if (v) return; for (const r of [rS, eS, eA, rN]) if (r) { if (r.depthTexture) r.depthTexture.dispose(); r.dispose(); } rS = eS = eA = rN = null; U.tS.value = U.tE.value = U.tA.value = null; cenX = 1e9; nS = -1; espS = 0; nP = -1; pend.length = 0; for (const c of CA) { c.vivo = 0; c.m.visible = false; } if (bd) { for (const [i, k] of BN) { G.remove(k.m); k.m.geometry.dispose(); bd.m.setMatrixAt(i, bd.M[i]); } BN.clear(); bd.m.instanceMatrix.needsUpdate = true; } };
  O.cada = (dt, o) => { t += dt; relieves(); U.lS.value = o.ab ? 0 : lim(1 - o.luz * 1.2, 0, 1); if (!o.ab) ciudad(dt, o.x, o.z); telas(dt, o.x, o.z, o.fuera); };
  O.espejos = espejos; O.niebla = niebla; O.get = () => ({ rS, eS, eA, rN, CA, BN, cola }); return O;
})();
