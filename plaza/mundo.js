// El escenario: carga la plaza y los interiores, abre y cierra puertas y dice por dónde se puede andar.
window.Mundo = (() => {
  const T = window.THREE, W = { puertas: [], sitios: [], listo: false, catedral: false }, tex = {}, mats = {}, zonas = {};
  let nz0, zl = 1e9, zh = 1e9, xh = 0, des = [], NI = null, ES = []; const ALT = [0, 4, 7.9, 0, -12.4, -7, 0, 0, 0, 0, 0, 0, 0, 0], TX = -720, TZ = 886, MZ = { id: 'maz', n: '' }; let mz = null; // zh: dónde empiezan las mazmorras en el mapa (4: cripta, 5: lo demás); des: a qué distancia está cada planta de su sitio de verdad
                         // plantas de arriba: van en filas de más al final del mapa (zl: dónde empiezan), a una distancia fija de su sitio de verdad
  let E, imgs, nx, nz, x0, z0, cs, M, D;                        // M: casillas (1 cerrado, 2 alto, 4 y 8 escalones); D: distancia hasta lo cerrado, que se calcula por trozos según hace falta
  async function baja(u, f) {
    const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status);
    const tot = +r.headers.get('content-length') || 0, rd = r.body.getReader(), a = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; a.push(value); n += value.length; f && f(tot ? n / tot : 0); }
    return new Blob(a);
  }
  const abre = async b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  function lee(buf) { const n = new DataView(buf).getUint32(0, true); return { J: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o: 4 + n, buf }; }
  function textura(k) {
    if (tex[k]) return tex[k];
    const t = tex[k] = new T.Texture(), i = new Image(); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = imgs[k]; return t;
  }
  function material(m, dentro) {
    const id = m + (dentro ? '*' : ''); if (mats[id]) return mats[id];
    const o = { vertexColors: true }, propio = !['flat', 'glow', 'pane'].includes(m); if (propio) o.map = textura(m);
    if (/^c_/.test(m)) o.side = T.DoubleSide;
    let q;
    if (m === 'pane') q = Luz.mate(new T.MeshBasicMaterial({ color: 0xa9c4d6, transparent: true, opacity: .2, depthWrite: false }));
    else if (m === 'glow' || dentro) q = new T.MeshBasicMaterial(o);
    else if (m === 'signb' || m === 'depor') q = new T.MeshBasicMaterial(o); else q = Luz.mat(new T.MeshLambertMaterial(o), m === 'cobble' ? 'SUELO' : m === 'wtex' ? 'VENT' : '');
    if (m === 'glow' && !dentro) Luz.brillo(q);
    if (dentro) q.fog = false;
    return mats[id] = q;
  }
  // los materiales de la calle que llevan dibujo, para sacarles el relieve
  W.conTextura = () => Object.keys(mats).filter(k => !k.endsWith('*') && mats[k].map && mats[k].isMeshLambertMaterial).map(k => ({ k, m: mats[k] }));
  function malla(s, m, dentro) {
    const at = (A, a, n, norm = true) => new T.BufferAttribute(new A(s.buf, s.o + a[0], a[1]), n, norm), g = new T.BufferGeometry();
    g.setAttribute('position', at(Int16Array, m.p, 4)); g.setAttribute('normal', at(Int8Array, m.n, 4)); g.setAttribute('color', at(Uint8Array, m.col, 4));
    if (m.u) { const a = new Int16Array(s.buf, s.o + m.u[0], m.u[1]), f = new Float32Array(a.length); for (let i = 0; i < f.length; i++) f[i] = a[i] / 32767 * m.ku; g.setAttribute('uv', new T.BufferAttribute(f, 2)); }
    g.setIndex(at(m.w === 4 ? Uint32Array : Uint16Array, m.i, 1, false)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1.7321); g.boundingBox = new T.Box3(new T.Vector3(-1, -1, -1), new T.Vector3(1, 1, 1));
    const o = new T.Mesh(g, material(m.m, dentro)); o.position.fromArray(m.c); o.scale.setScalar(m.k); if (m.m === 'pane') o.renderOrder = 5; if (!dentro) o.receiveShadow = true; return o;
  }
  // ---------- distancia de cada casilla a lo cerrado ----------
  // la ciudad tiene 60 millones de casillas: la distancia se calcula en trozos de 64 x 64 la primera vez que alguien pasa por allí. En cuartos de centímetro y medio (50 = una casilla), hasta 1 m
  const LD = 64, BD = 6, AD = LD + 2 * BD, vd = new Uint8Array(AD * AD); let hecho, ndx;
  function trozoD(ti, tj) {
    hecho[tj * ndx + ti] = 1; const i0 = ti * LD - BD, j0 = tj * LD - BD;
    for (let j = 0; j < AD; j++) for (let i = 0; i < AD; i++) { const x = i0 + i, z = j0 + j; vd[j * AD + i] = x < 0 || z < 0 || x >= nx || z >= nz || M[z * nx + x] & 1 ? 0 : 255; }
    const pasa = (i, s) => { let d = vd[i]; if (!d) return; const r = s * AD; let q = vd[i - s] + 50; if (q < d) d = q; q = vd[i - r] + 50; if (q < d) d = q; q = vd[i - r - s] + 71; if (q < d) d = q; q = vd[i - r + s] + 71; if (q < d) d = q; q = vd[i - r - 2 * s] + 112; if (q < d) d = q; q = vd[i - r + 2 * s] + 112; if (q < d) d = q; q = vd[i - 2 * r - s] + 112; if (q < d) d = q; q = vd[i - 2 * r + s] + 112; if (q < d) d = q; vd[i] = d; };
    for (let j = 2; j < AD - 2; j++) for (let i = 2; i < AD - 2; i++) pasa(j * AD + i, 1);
    for (let j = AD - 3; j > 1; j--) for (let i = AD - 3; i > 1; i--) pasa(j * AD + i, -1);
    for (let j = 0; j < LD; j++) { const z = tj * LD + j; if (z >= nz) break; for (let i = 0; i < LD; i++) { const x = ti * LD + i; if (x < nx) D[z * nx + x] = vd[(j + BD) * AD + i + BD]; } }
  }
  const pideD = (i, j) => { const a = i >> 6, b = j >> 6; if (!hecho[b * ndx + a]) trozoD(a, b); };
  const casilla = (x, z) => { const i = Math.floor((x - x0) / cs), j = Math.floor((z - z0) / cs); return i < 2 || j < 2 || i >= nx - 2 || j >= nz - 2 ? -1 : j * nx + i; };
  W.libre = (x, z) => { const k = casilla(x, z); return k >= 0 && !(M[k] & 1); };
  W.alto = (x, z) => { const k = casilla(x, z); return k < 0 || (M[k] & 2) > 0; };
  /* ---------- plantas ---------- */
  // un punto de una planta de arriba se guarda desplazado; rx y rz dan dónde está de verdad, y suelo, a qué altura
  const piso = W.piso = (x, z) => z < zl ? 0 : z < zh ? x < NI.xm ? 1 : x < TX - 20 ? 2 : Math.min(13, 6 + Math.floor((x - TX + 20) / 40)) : x < xh ? 5 : 4; W.hondo = (x, z) => z >= zh;
  // dónde se está: 0 en la calle y en los locales de la plaza, 1 en las mazmorras y de 6 a 13 en la tienda de las zonas 2 a 9
  W.recinto = (x, z) => { if (z < zl) return 0; const q = piso(x, z); return q > 5 ? q : q > 3 ? 1 : 0; };
  W.rx = (x, z) => z < zl ? x : x - des[piso(x, z)][0]; W.rz = (x, z) => z < zl ? z : z - des[piso(x, z)][1];
  const ox = n => des[n][0], oz = n => des[n][1];
  // cuánto se ha subido de una escalera (0 abajo, 1 arriba), o -1 si no se está en ella. q: la planta en la que se está
  const enEsc = (e, x, z, q) => { if (q !== e.n && q !== e.n + 1) return -1; const X = x - ox(q) - e.a[0], Z = z - oz(q) - e.a[1], t = X * e.ux + Z * e.uz; return t < -.05 || t > e.l + .05 || Math.abs(X * e.uz - Z * e.ux) > e.w / 2 + .1 ? -1 : Math.max(0, Math.min(1, t / e.l)); };
  const cercaEsc = (x, z) => z >= zl || NI && Math.abs(x - NI.c[0]) < 14 && Math.abs(z - NI.c[1]) < 14;
  W.escalera = (x, z) => { if (!cercaEsc(x, z)) return false; const q = piso(x, z); return ES.some(e => enEsc(e, x, z, q) >= 0); };
  // al pasar de la mitad de una escalera se cambia de planta. Devuelve si ha cambiado
  W.sube = o => { if (!cercaEsc(o.x, o.z)) return false; const q = piso(o.x, o.z); for (const e of ES) { const t = enEsc(e, o.x, o.z, q); if (t < 0) continue; const m = q === e.n && t > .6 ? q + 1 : q === e.n + 1 && t < .4 ? e.n : q; if (m !== q) { o.x += ox(m) - ox(q); o.z += oz(m) - oz(q); return true; } } return false; };
  // dos puntos en una misma planta, si se puede: [ax, az, bx, bz]. Desde una escalera se ven las dos que une
  const par = [0, 0, 0, 0]; W.par = (ax, az, bx, bz) => { par[0] = ax; par[1] = az; par[2] = bx; par[3] = bz; if (az < zl && bz < zl) return par; const p = piso(ax, az), q = piso(bx, bz); if (p === q) return par; if (Math.abs(p - q) > 1) return null; for (const e of ES) { if (e.n !== Math.min(p, q)) continue; if (enEsc(e, bx, bz, q) >= 0) { par[2] += ox(p) - ox(q); par[3] += oz(p) - oz(q); return par; } if (enEsc(e, ax, az, p) >= 0) { par[0] += ox(q) - ox(p); par[1] += oz(q) - oz(p); return par; } } return null; };
  W.dist = (ax, az, bx, bz) => { if (az < zl && bz < zl) return Math.hypot(ax - bx, az - bz); const p = W.par(ax, az, bx, bz); return p ? Math.hypot(p[0] - p[2], p[1] - p[3]) : Math.hypot(W.rx(ax, az) - W.rx(bx, bz), W.rz(ax, az) - W.rz(bx, bz)) + Math.abs(ALT[piso(ax, az)] - ALT[piso(bx, bz)]); };
  W.vista2 = (ax, az, bx, bz, alto) => { const p = W.par(ax, az, bx, bz); return p ? W.recta(p[0], p[1], p[2], p[3], alto) : 0; };
  // entre qué alturas puede estar la cámara en la tienda
  W.alturas = (x, z) => { const q = piso(x, z); let a = q, b = q; for (const e of ES) if (enEsc(e, x, z, q) >= 0) { a = e.n; b = e.n + 1; } return [NI.y[a] + .25, NI.y[b] + [3.4, 3.35, 2.6][b]]; };
  W.jefes = () => NI.jefe;
  W.suelo = (x, z) => { if (cercaEsc(x, z)) { const q = piso(x, z); for (const e of ES) { const t = enEsc(e, x, z, q); if (t >= 0) return e.y0 + (e.y1 - e.y0) * t; } if (q > 5) return 0; if (q > 3) return mz ? cota(mz.s, x, z) : ALT[q]; if (q) return NI.y[q]; } const k = casilla(x, z), v = k < 0 ? 0 : M[k]; return v & 8 ? .4 : v & 4 ? .2 : 0; };
  // altura del suelo o del techo de las mazmorras, de 5 en 5 cm
  const cota = (a, x, z) => { const i = Math.floor((x - x0) / cs), j = Math.floor((z - zh) / cs + .001); return i < 0 || i >= mz.ancho || j < 0 || j >= mz.filas ? -6 : a[j * mz.ancho + i] * .05 - 13; }; W.techoM = (x, z) => mz ? cota(mz.t, x, z) : -3;
  const df = W.df = (x, z) => { const u = (x - x0) / cs - .5, v = (z - z0) / cs - .5, i = Math.floor(u), j = Math.floor(v); if (i < 1 || j < 1 || i > nx - 3 || j > nz - 3) return 0; pideD(i, j); if ((i & 63) === 63 || (j & 63) === 63) { pideD(i + 1, j); pideD(i, j + 1); pideD(i + 1, j + 1); } const a = u - i, b = v - j, k = j * nx + i; return ((D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + nx] * (1 - a) + D[k + nx + 1] * a) * b) / 250 - cs * .5; };
  // mueve un cuerpo de radio r sin atravesar paredes ni puertas cerradas
  W.mueve = (o, dx, dz, r, santuario) => {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .1)); let ok = true;
    for (let s = 0; s < n; s++) {
      const px = o.x, pz = o.z; let x = px + dx / n, z = pz + dz / n;
      for (let q = 0; q < 3; q++) {
        const d = df(x, z); if (d < r) { const e = .12, gx = df(x + e, z) - df(x - e, z), gz = df(x, z + e) - df(x, z - e), l = Math.hypot(gx, gz); if (l < 1e-4) break; x += gx / l * (r - d + .002); z += gz / l * (r - d + .002); }
        for (const p of W.puertas) { if (Math.abs(p.c[0] - x) > 3 || Math.abs(p.c[2] - z) > 3) continue; const cerr = p.k < .55 || santuario && p.sitio === 'catedral'; if (!cerr) continue; const t = Math.max(-1, Math.min(1, ((x - p.c[0]) * p.ux + (z - p.c[2]) * p.uz) / p.m)) * p.m, ax = x - p.c[0] - p.ux * t, az = z - p.c[2] - p.uz * t, d = Math.hypot(ax, az), R = r + .06; if (d < R && d > 1e-5) { const lado = Math.sign((px - p.c[0]) * -p.uz + (pz - p.c[2]) * p.ux) || 1, now = Math.sign(ax * -p.uz + az * p.ux) || lado; if (Math.abs(t) < p.m && now !== lado) { x = p.c[0] + p.ux * t - p.uz * lado * R; z = p.c[2] + p.uz * t + p.ux * lado * R; } else { x += ax / d * (R - d); z += az / d * (R - d); } } }
      }
      if (df(x, z) < Math.min(r * .55, df(px, pz)) || !W.libre(x, z)) { ok = false; break; } o.x = x; o.z = z;
    } return ok;
  };
  W.puertaCorta = (ax, az, bx, bz) => { for (const p of W.puertas) { if (p.k >= .55 || Math.abs(p.c[0] - ax) > 8 || Math.abs(p.c[2] - az) > 8) continue; const s = (x, z) => (x - p.c[0]) * -p.uz + (z - p.c[2]) * p.ux, a = s(ax, az), b = s(bx, bz); if (a * b < 0) { const t = a / (a - b), x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (Math.abs((x - p.c[0]) * p.ux + (z - p.c[2]) * p.uz) < p.m + .1) return t; } } return 0; };
  // hasta dónde llega una línea sin chocar con algo alto (para la cámara) o con cualquier cosa (para los zombies)
  W.recta = (ax, az, bx, bz, alto) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .12) || 1, p = W.puertaCorta(ax, az, bx, bz) || 1; for (let i = 1; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (t > p) return p; if (alto ? W.alto(x, z) && (W.alto(x + .15, z) || W.alto(x - .15, z) || W.alto(x, z + .15) || W.alto(x, z - .15)) : df(x, z) < .2) return (i - 1) / n; } return p; };
  W.enSitio = (x, z, m = 0) => { if (z >= zh) return MZ; if (z >= zl) { const q = piso(x, z); return q > 5 ? W.tiendas[q - 6] : NI.s; } for (const s of W.sitios) { const [cx, cz, hx, hz, a] = s.caja, c = Math.cos(a), n = Math.sin(a), u = (x - cx) * c - (z - cz) * n, v = (x - cx) * n + (z - cz) * c; if (Math.abs(u) < hx + m && Math.abs(v) < hz + m) { if (s.id === 'catedral' && !m) { dentroIglesia = dentroIglesia || iglesia(s); if (!dentroIglesia.has(Math.floor((z - z0) / cs) * nx + Math.floor((x - x0) / cs))) continue; } return s; } } return null; };
  // la caja de la catedral coge también trozos de calle: se marca lo que queda de puertas adentro
  let dentroIglesia = null; function iglesia(s) {
    const V = new Set(), P = W.puertas.filter(p => p.sitio === 'catedral' && p.calle), q = [Math.floor((s.caja[1] - z0) / cs) * nx + Math.floor((s.caja[0] - x0) / cs)]; V.add(q[0]);
    while (q.length) { const k = q.pop(), x = x0 + (k % nx + .5) * cs, z = z0 + (Math.floor(k / nx) + .5) * cs; if (P.some(p => Math.abs((x - p.c[0]) * -p.uz + (z - p.c[2]) * p.ux) < .16 && Math.abs((x - p.c[0]) * p.ux + (z - p.c[2]) * p.uz) < p.m + .4)) continue; for (const d of [1, -1, nx, -nx]) if (!V.has(k + d) && !(M[k + d] & 1)) { V.add(k + d); q.push(k + d); } }
    return V; }

  // ---------- caminos de los zombies hacia un jugador, en casillas de 60 cm ----------
  // vienen calculadas (construir.js): 1 se pasa por la casilla, 2 se pasa a la de la derecha, 4 a la de abajo
  const Q = 3; let gem = null, cx, cz, gru, cola = new Int32Array(0);
  // las casillas de una escalera están en las dos plantas que une: son la misma
  function gemelas() { gem = new Map(); for (const e of ES) { const dk = (ox(e.n + 1) - ox(e.n)) / cs / Q, dj = (oz(e.n + 1) - oz(e.n)) / cs / Q, D2 = Math.round(dj) * cx + Math.round(dk); for (let t = .3; t < e.l; t += .15) { const X = e.a[0] + ox(e.n) + e.ux * t, Z = e.a[1] + oz(e.n) + e.uz * t, k = Math.floor((Z - z0) / cs / Q) * cx + Math.floor((X - x0) / cs / Q); if (gru[k] & gru[k + D2] & 1) { gem.set(k, [...new Set([...(gem.get(k) || []), k + D2])]); gem.set(k + D2, [...new Set([...(gem.get(k + D2) || []), k])]); } } } }
  const unido = (k, d) => d === 1 ? gru[k] & 2 : d === -1 ? gru[k - 1] & 2 : d > 0 ? gru[k] & 4 : gru[k - cx] & 4;
  const pv = (f, k) => { const p = f.P[k >> 10]; return p ? p[k & 1023] : 0; }, pp = (f, k, v) => { let p = f.P[k >> 10]; if (!p) { p = f.P[k >> 10] = new Uint16Array(1024); f.n++; } p[k & 1023] = v; f.t.push(k); };
  W.campo = (f, x, z, max, abiertas) => { // f guarda los pasos hasta el jugador (0 = no llega), en páginas que se crean donde hacen falta; abiertas: como si no hubiera puertas
    if (!f || f.n > 900) f = { P: [], n: 0, t: [] }; for (const k of f.t) f.P[k >> 10][k & 1023] = 0; f.t.length = 0; { const l = Math.min(cx * cz, 4 * (Math.round(max / (cs * Q)) + 4) ** 2 + 4096); if (cola.length < l) cola = new Int32Array(l); }
    const cel = (x, z) => Math.floor((z - z0) / cs / Q) * cx + Math.floor((x - x0) / cs / Q), tapa = []; const xr = W.rx(x, z), zr = W.rz(x, z); for (const p of abiertas ? [] : W.puertas) { const cat = p.sitio === 'catedral'; if (p.k >= .55 && !cat) continue; if (Math.abs(p.c[0] - xr) > max || Math.abs(p.c[2] - zr) > max) continue; for (let t = -p.m; t <= p.m + .01; t += .2) { const k = cel(p.c[0] + p.ux * t, p.c[2] + p.uz * t); if (gru[k] & 1) { gru[k] &= 6; tapa.push(k); } } }
    let k0 = cel(x, z), a = 0, b = 0; f.k0 = k0; pp(f, k0, 1); cola[b++] = k0; const lim = Math.round(max / (cs * Q)) + 1, dd = [1, -1, cx, -cx];
    while (a < b) { const k = cola[a++], v = pv(f, k); if (gem.has(k)) for (const q of gem.get(k)) if (!pv(f, q)) { pp(f, q, v); cola[b++] = q; } if (v >= lim) continue; for (const d of dd) { const q = k + d; if (!pv(f, q) && unido(k, d) && (gru[q] & 1 || v < 3 && !tapa.includes(q) && W.libre(...W.centro(q)))) { pp(f, q, v + 1); cola[b++] = q; } } }
    for (const k of tapa) gru[k] |= 1; return f;
  };
  W.centro = k => [x0 + (k % cx + .5) * cs * Q, z0 + (Math.floor(k / cx) + .5) * cs * Q];
  W.paso = (f, x, z) => { const k = Math.floor((z - z0) / cs / Q) * cx + Math.floor((x - x0) / cs / Q); let v = pv(f, k), m = k, best = v || 65535; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = k + a * cx + b, w = pv(f, q); if (!w || w >= best) continue; if (a && b ? !(pv(f, k + a * cx) && pv(f, k + b) && unido(k, b) && unido(k, a * cx) && unido(k + b, a * cx) && unido(k + a * cx, b)) : (a || b) && !unido(k, a ? a * cx : b)) continue; best = w; m = q; } return best === 65535 ? null : { d: best * cs * Q, c: hueco(m) }; };
  // el centro de la casilla o, si cae pegado a una columna o a una pared, su punto con más sitio
  const hueco = k => { const c = W.centro(k); let m = df(c[0], c[1]); if (m >= .3) return c; const r = c.slice(); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const d = df(c[0] + a * cs, c[1] + b * cs); if (d > m + .01) { m = d; r[0] = c[0] + a * cs; r[1] = c[1] + b * cs; } } return r; };
  // un sitio libre al azar, a menos de R metros de (cx, cz)
  W.azar = (f, X, Z, R, n = 400) => { for (let i = 0; i < n; i++) { const x = X + (Math.random() * 2 - 1) * R, z = Z + (Math.random() * 2 - 1) * R; if (df(x, z) > .5 && !W.enSitio(x, z, .5) && f(x, z)) return [x, z]; } return null; };

  // ---------- barrios: lo que queda lejos de la plaza se baja al acercarse ----------
  let BA = [], bajando = 0; const esfera = o => { if (o.userData.fijo) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); o.updateMatrixWorld(true); const e = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); o.userData.e = [e.center.x, e.center.z, e.radius]; };
  function barrios(x, z) { if (bajando > 1) return; const t = performance.now(); let b = null, m = W.vista + 170; for (const q of BA) { if (q.e || q.t > t) continue; const d = Math.hypot(Math.max(q.a - x, 0, x - q.c), Math.max(q.b - z, 0, z - q.d)); if (d < m) { m = d; b = q; } } if (!b) return; b.e = 1; bajando++;
    baja(`barrio_${b.id}.bin.gz?v=14`).then(abre).then(u => { const s = lee(u); for (const q of s.J.mallas) { const o = malla(s, q, false); o.matrixAutoUpdate = false; o.updateMatrix(); esfera(o); o.visible = false; zonas.plaza.add(o); } b.e = 2; }).catch(e => { console.warn(e); b.e = 0; b.t = performance.now() + 4000; }).finally(() => { bajando--; }); }
  W.barrios = () => BA;
  // la muralla: qué puerta se tiene al lado, si se está fuera, y hasta qué altura puede subir la cámara debajo del arco
  W.porton = (x, z, r = 16) => W.datos.muralla.puertas.find(p => Math.hypot(p.p[0] - x, p.p[1] - z) < r);
  W.techo = (x, z) => { const p = W.porton(x, z, 14); if (!p) return 50; const X = x - p.p[0], Z = z - p.p[1], u = X * p.u[0] + Z * p.u[1], v = X * p.u[1] - Z * p.u[0]; return Math.abs(u) < p.a + 1 && v > p.z[0] - .4 && v < p.z[1] + .4 ? p.a < 1.8 ? 2.95 : 3.4 : 50; };
  W.fuera = (x, z) => { let c = false; const q = W.muro; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return !c; };

  // ---------- montaje ----------
  W.vista = 330; // metros: más allá lo tapa la niebla
  W.zona = id => zonas[id];
  W.calle = (x, z) => { let b = '', m = 70; for (const c of W.calles) for (const l of c.l) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], a = q[0] - p[0], d = q[1] - p[1], k = Math.max(0, Math.min(1, ((x - p[0]) * a + (z - p[1]) * d) / (a * a + d * d || 1))), e = Math.hypot(x - p[0] - k * a, z - p[1] - k * d); if (e < m) { m = e; b = c.n; } } return b; };
  W.carga = async (S, prog) => {
    const [a, t, zz] = await Promise.all([baja('plaza.bin.gz?v=14', prog), fetch('texturas.json?v=14').then(r => r.json()), fetch('zonas.json?v=14').then(r => r.json())]); imgs = t;
    E = lee(await abre(a)); const J = E.J, m = J.mapa; Luz.mapa(imgs.luz, J.luz); ({ x0, z0, cs, nx, nz, nz0 } = m); { const n = J.niveles; zl = z0 + nz0 * cs; NI = { ...n, xm: (n.d[1][0] + n.d[0][0]) / 2 + J.sitios[0].caja[0], c: J.sitios[0].caja, s: J.sitios[0] }; zh = J.maz.zh; xh = J.maz.xm; des = [[0, 0], n.d[0], n.d[1], [0, 0], ...J.maz.d, ...zz.ti.map((t, i) => [TX + 40 * i - t.c[0], TZ - t.c[1]])]; ES = [...n.esc, ...J.maz.esc].map(e => { const a = e.b[0] - e.a[0], b = e.b[1] - e.a[1], l = Math.hypot(a, b); return { ...e, l, ux: a / l, uz: b / l }; }); } M = new Uint8Array(E.buf, E.o + m.d[0], m.d[1]); D = new Uint8Array(nx * nz); ndx = Math.ceil(nx / LD); hecho = new Uint8Array(ndx * Math.ceil(nz / LD)); cx = Math.floor(nx / Q); cz = Math.floor(nz / Q); gru = new Uint8Array(E.buf, E.o + m.g[0], m.g[1]); cierra(zz); salas(zz, J); gemelas();
    BA = J.barrios.map(([id, a, b, c, d]) => ({ id, a, b, c, d, e: 0, t: 0 }));
    W.datos = J; W.sitios = J.sitios;
    for (const id in J.zonas) { const g = zonas[id] = new T.Group(); for (const q of J.zonas[id]) { const o = malla(E, q, id !== 'plaza'); o.matrixAutoUpdate = false; o.updateMatrix(); g.add(o); } S.add(g); }
    const PG = new T.Group(); S.add(PG);
    J.puertas.forEach((p, i) => { const c = J.sitios.find(s => s.id === p.sitio), ext = !/Calle|^(?!db_|ca_)/.test(p.id) ? 0 : 1; const h0 = p.hojas[0], d = { i, id: p.id, sitio: p.sitio, n: c ? c.n : '', c: p.c, llave: p.llave || 0, calle: ext, k: p.abierta ? 1 : 0, to: p.abierta ? 1 : 0, ux: Math.cos(h0.ang), uz: -Math.sin(h0.ang), m: p.hojas.reduce((s, h) => s + h.w, 0) / 2, H: [] };
      for (const h of p.hojas) { const g = new T.Group(); for (const q of h.mallas) { if (/^c_/.test(q.m)) continue; g.add(malla(E, q, true)); } g.position.fromArray(h.p); g.userData = { h, resto: h.mallas.filter(q => /^c_/.test(q.m)) }; for (const q of g.userData.resto) g.add(malla(E, q, true)); PG.add(g); d.H.push(g); } W.puertas.push(d); }); giro();
    // suelo de adoquín con manchas de nieve, con hueco donde hay agua
    const h = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, vn = (x, z, f) => { const X = x / f, Z = z / f, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
    const U = J.suelo, hu = new Set(U.hue), tr = new Int32Array(E.buf, E.o + U.tri[0], U.tri[1]), Tz = 10; const trozos = new Map(); // en trozos de 120 m, para dibujar solo los que se ven
    const pone = (x, z) => { const id = Math.floor((x - U.x0) / U.p / Tz) + ',' + Math.floor((z - U.z0) / U.p / Tz); return id; }, trozo = id => { let t = trozos.get(id); if (!t) trozos.set(id, t = { p: [], u: [], c: [], i: [], K: new Map() }); return t; }, ver = (t, x, z) => { const k = x + '|' + z; let i = t.K.get(k); if (i === undefined) { i = t.p.length / 3; t.K.set(k, i); t.p.push(x, -.035, z); t.u.push(x * .2083, -z * .2083); const q = .8 + .25 * vn(x, z, 46) + .3 * vn(x + 31, z - 17, 13); t.c.push(q * .95, q, q * 1.08); } return i; };
    for (let j = 0; j < U.nz; j++) for (let i = 0; i < U.nx; i++) if (!hu.has(j * U.nx + i)) { const x = U.x0 + i * U.p, z = U.z0 + j * U.p, t = trozo(pone(x + 1, z + 1)), a = ver(t, x, z), b = ver(t, x + U.p, z), c = ver(t, x + U.p, z + U.p), d = ver(t, x, z + U.p); t.i.push(a, d, c, a, c, b); }
    for (let i = 0; i < tr.length; i += 6) { const q = [0, 2, 4].map(k => [tr[i + k] / 100, -tr[i + k + 1] / 100]), t = trozo(pone((q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3)); t.i.push(...q.map(p => ver(t, p[0], p[1]))); }
    const sm = material('cobble'), llano = c => Luz.mat(new T.MeshLambertMaterial({ color: new T.Color(c).convertSRGBToLinear() }), 'AGUA');
    for (const t of trozos.values()) { const g = new T.BufferGeometry(), n = new Float32Array(t.p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(t.p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(t.c, 3)); g.setIndex(t.i); const o = new T.Mesh(g, sm); o.receiveShadow = true; zonas.plaza.add(o); }
    for (const [y, c] of [[-1.2, '#22384a'], [-2.5, '#4c5057']]) { const l = y < -2 ? 4200 : 2400, o = new T.Mesh(new T.PlaneGeometry(l, l), llano(c)); o.rotation.x = -Math.PI / 2; o.position.set(-57, y, 55); o.userData.fijo = 1; if (y > -2) W.rio = o; zonas.plaza.add(o); }
    barricadas(zz); escaparates(S);
    for (const o of zonas.plaza.children) esfera(o);
    // calles, para decir dónde estás
    W.calles = J.calles.map(([n, l]) => ({ n, l: l.map(a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 100, -a[i + 1] / 100]); return o; }) }));
    W.tramos = J.muralla.muro.map(a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; }); W.muro = W.tramos.flat();
    W.listo = true; W.maz = cargaMaz(S).catch(e => console.warn(e));
    W.cat = baja('catedral.bin.gz').then(abre).then(b => { const s = lee(b), g = zonas.catedral = new T.Group(); for (const q of s.J.mallas) { const o = malla(s, q, true); o.matrixAutoUpdate = false; o.updateMatrix(); g.add(o); } g.visible = false; S.add(g); W.catedral = true; }).catch(e => console.warn(e));
  };
  function giro() { for (const d of W.puertas) { const e = d.k * d.k * (3 - 2 * d.k); for (const g of d.H) g.rotation.y = g.userData.h.ang + g.userData.h.giro * e * 1.5; } }
  W.abre = (i, v) => { const d = W.puertas[i]; if (d && !d.llave) d.to = v ? 1 : 0; };
  W.bits = () => W.puertas.reduce((s, d, i) => s | (d.to ? 1 << i : 0), 0); W.ponBits = b => W.puertas.forEach((d, i) => { if (!d.llave) d.to = b >> i & 1; });
  W.tick = (dt, X, Z) => { const x = W.rx(X, Z), z = W.rz(X, Z), pi = piso(X, Z); barrios(x, z); if (mz) mz.tick(dt, x, z, pi > 3 && pi < 6); verjasT(dt);
    if (pi > 5) { const t = W.tiendas[pi - 6]; if (!zonas[t.k]) { const g = zonas[t.k] = Tiendas.interior(t.i); g.position.set(TX + 40 * t.i - des[pi][0], 0, TZ - des[pi][1]); SC.add(g); } for (const k in zonas) zonas[k].visible = k === t.k; for (const d of W.puertas) for (const g of d.H) g.visible = false; return t; } for (const t of W.tiendas) if (zonas[t.k]) zonas[t.k].visible = false;
    let mv = false; for (const d of W.puertas) if (d.k !== d.to) { d.k = d.to > d.k ? Math.min(1, d.k + dt * 2.2) : Math.max(0, d.k - dt * 2.2); mv = true; } if (mv) giro();
    if (pi > 3) { for (const k in zonas) zonas[k].visible = k === 'maz'; for (const d of W.puertas) for (const g of d.H) g.visible = false; return MZ; }
    const den = W.enSitio(X, Z), cat = den && den.id === 'catedral', calles = W.puertas.filter(p => p.sitio === 'catedral' && /Calle/.test(p.id)), alguna = calles.some(p => p.k > 0);
    for (const s of W.sitios) { const g = zonas[s.id]; if (!g) continue; g.visible = s.id === 'catedral' ? cat || calles.some(p => p.k > 0 && Math.hypot(p.c[0] - x, p.c[2] - z) < 45) : !cat && Math.hypot(s.p[0] - x, s.p[2] - z) < (s.id === 'denbeer' ? 48 : s.id === 'deporte' ? 75 : 34); }
    { const e = den && den.id === 'deporte'; zonas.deporte1.visible = !!e; zonas.deporte2.visible = e && pi > 0; if (pi === 2) zonas.deporte.visible = false; }
    zonas.plaza.visible = !cat || alguna; if (zonas.plaza.visible) for (const o of zonas.plaza.children) { const e = o.userData.e; if (e) o.visible = Math.hypot(e[0] - x, e[1] - z) - e[2] < W.vista && !o.userData.fuera; } for (const d of W.puertas) for (const g of d.H) g.visible = Math.hypot(d.c[0] - x, d.c[2] - z) < 70 && (d.calle || den && den.id === d.sitio || Math.hypot(d.c[0] - x, d.c[2] - z) < 30);
    return den;
  };
  /* ---------- mazmorras (maz.bin.gz, lo hace fuentes/mazmorras/mazmorras3d.py) ---------- */
  // piedra con la luz de las antorchas ya calculada; la linterna del jugador se suma aquí
  function piedra(m) {
    const q = new T.MeshBasicMaterial({ vertexColors: true, map: textura(m), fog: false }), U = Luz.U; q.customProgramCacheKey = () => 'maz';
    q.onBeforeCompile = s => { s.uniforms.lT = U.lT; s.uniforms.lP = U.lP; s.uniforms.lD = U.lD; s.uniforms.lI = U.lI; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lT, lI; uniform vec3 lP, lD; varying vec3 vWP;').replace('#include <color_fragment>', `vec3 pi = diffuseColor.rgb;
        #include <color_fragment>
        diffuseColor.rgb *= .97 + .05 * sin(lT * 9. + vWP.x * .35) * sin(lT * 5.3 + vWP.z * .3);
        if (lI > 0.) { vec3 q = vWP - lP; float d = length(q); diffuseColor.rgb += pi * vec3(1., .93, .78) * lI * .5 * smoothstep(.84, .965, dot(q / d, lD)) / (1. + d * d * .02); }`); };
    return q; }
  // cajas y cilindros de colores lisos en una sola malla: trampillas, reja y escaleras de mano
  function obra() { const p = [], c = [], g = { caja(x, y, z, a, b, d, col, giro = 0) { pon(new T.BoxGeometry(a, b, d), x, y, z, col, giro); return g; }, malla() { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return new T.Mesh(q, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); } }, pon = (q, x, y, z, col, giro) => { q = q.toNonIndexed(); q.rotateY(giro); q.translate(x, y, z); const P = q.attributes.position, N = q.attributes.normal, k = new T.Color(col).convertSRGBToLinear(); for (let i = 0; i < P.count; i++) { const l = .62 + .38 * N.getY(i) + .12 * N.getX(i); p.push(P.getX(i), P.getY(i), P.getZ(i)); c.push(k.r * l, k.g * l, k.b * l); } }; return g; }
  async function cargaMaz(S) {
    const s = lee(await abre(await baja('maz.bin.gz?v=14'))), J = s.J, g = new T.Group(), arriba = new T.Group(), M2 = {}; const u8 = a => new Uint8Array(s.buf, s.o + a[0], a[1]);
    for (const q of J.mallas) { const o = malla(s, q, true); o.material = M2[q.m] = M2[q.m] || piedra(q.m); o.matrixAutoUpdate = false; o.updateMatrix(); g.add(o); }
    const D5 = des[5], D4 = des[4], acc = J.acc.map(a => ({ ...a, bx: a.b[0] + D5[0], bz: a.b[1] + D5[1], ab: [a.pb[0] + D5[0], a.pb[1] + D5[1]] }));
    for (const a of acc) { // arriba, un hueco con su marco y la punta de la escalera; abajo, la escalera de mano
      const h = a.c - a.y, o = obra(), gi = Math.atan2(a.pb[0] - a.b[0], a.pb[1] - a.b[1]), c = Math.cos(gi), n = Math.sin(gi), R = (u, v) => [a.b[0] + u * c + v * n, a.b[1] - u * n + v * c]; for (const u of [-.27, .27]) { const [x, z] = R(u, -.12); o.caja(x, a.y + h / 2, z, .07, h, .07, '#8a5f36', gi); } for (let y = .28; y < h - .1; y += .3) { const [x, z] = R(0, -.12); o.caja(x, a.y + y, z, .54, .05, .05, '#a87443', gi); } o.caja(a.b[0], a.c - .02, a.b[1], 1, .05, 1, a.t === 2 ? '#7f93b5' : '#f0c477', gi); g.add(o.malla());
      if (a.t === 1) continue; const q = obra(), A = Math.atan2(a.pa[0] - a.a[0], a.pa[1] - a.a[1]), C = Math.cos(A), N = Math.sin(A), y = a.t === 2 ? -.03 : a.id === 'catedral' ? .012 : .03, V = (u, v) => [a.a[0] + u * C + v * N, a.a[1] - u * N + v * C], pz = (u, v, w, l, e, col, al = 0) => { const [x, z] = V(u, v); q.caja(x, y + al + e / 2, z, w, e, l, col, A); };
      pz(0, 0, 1.0, 1.0, .02, '#07060a'); const m = a.t === 2 ? '#5b616b' : '#7a4f2b'; pz(-.55, 0, .12, 1.22, .09, m); pz(.55, 0, .12, 1.22, .09, m); pz(0, -.55, 1.22, .12, .09, m); pz(0, .55, 1.22, .12, .09, m); if (a.t === 2) for (let i = -2; i < 3; i++) pz(i * .18, 0, .045, 1, .06, '#434852'); else { for (const u of [-.27, .27]) pz(u, -.4, .07, .07, .75, '#8a5f36'); pz(0, -.4, .54, .05, .05, '#a87443', .55); pz(0, -.4, .54, .05, .05, '#a87443', .25); }
      const w = q.malla(); w.userData.a = a; arriba.add(w); }
    // antorchas: palo y llama que se mueve
    const te = J.teas, ho = obra(); for (const [x, y, z, nx, nz] of te) { ho.caja(x + nx * .04, y - .3, z + nz * .04, .06, .42, .06, '#3b2414'); ho.caja(x + nx * .04, y - .12, z + nz * .04, .13, .08, .13, '#2b2b30'); } g.add(ho.malla());
    const fg = new T.IcosahedronGeometry(.1, 1), fu = (c, e) => { const o = new T.InstancedMesh(fg, new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), fog: false }), te.length); o.frustumCulled = false; o.userData.e = e; g.add(o); return o; }, F = [fu('#ff9a2e', 1), fu('#ffe9a0', .55)], m4 = new T.Matrix4(); let tt = 0;
    const lu = J.lug, dentro = (P, x, z) => { let r = false; for (const p of P) for (let i = 0, n = p.length, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
    zonas.maz = g; g.visible = false; S.add(g); S.add(arriba);
    mz = { s: u8(J.s), t: u8(J.t), ancho: J.ancho, filas: J.filas, tick(dt, x, z, ab) { arriba.visible = !ab; for (const o of arriba.children) o.visible = Math.hypot(o.userData.a.a[0] - x, o.userData.a.a[1] - z) < 30; if (!ab) return; tt += dt; for (const f of F) { te.forEach(([a, b, c], i) => { const k = f.userData.e * (1 + .16 * Math.sin(tt * 11 + i * 2.1) + .1 * Math.sin(tt * 23 + i)); m4.makeScale(k, k * 2, k); m4.setPosition(a + .015 * Math.sin(tt * 9 + i), b + .02 + .07 * k, c); f.setMatrixAt(i, m4); }); f.instanceMatrix.needsUpdate = true; } } };
    W.accesos = acc; W.teas = te; W.nido = J.nido; W.planoM = J; W.lugarM = (X, Z) => { const x = W.rx(X, Z), z = W.rz(X, Z), q = piso(X, Z); if (q === 4) return 'cripta'; if (dentro(lu.plaza, x, z)) return 'plaza'; if (dentro(lu.rom, x, z)) return 'rom'; if (dentro(lu.cel, x, z)) return 'cel'; for (const a of acc) if (a.t < 2 && a.id !== 'catedral' && Math.hypot(a.b[0] - x, a.b[1] - z) < 5 && cota(mz.s, X, Z) > -5.6) return a.n; return 'tun'; };
    W.miniMaz = () => { const e = 5, x0 = -150, z0 = -118, c = document.createElement('canvas'); c.width = 230 * e; c.height = 180 * e; const g = c.getContext('2d'); g.fillStyle = '#2a1d1b'; g.fillRect(0, 0, c.width, c.height); g.scale(e, e); g.translate(-x0, -z0); const dib = (P, f, b) => { g.beginPath(); for (const p of P) { for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); } g.fillStyle = f; g.fill('evenodd'); g.lineWidth = .5; g.strokeStyle = b; g.stroke(); }; dib(J.plano[0], '#e8b9a6', '#6d1a12'); dib(lu.rom, '#d99a9a', '#6d1a12'); dib(J.plano[1], '#b86b78', '#4d0012'); g.fillStyle = '#7a3a2c'; for (const p of J.col || []) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); } for (const a of acc) { g.fillStyle = '#ffd23d'; g.strokeStyle = '#4d2a00'; g.lineWidth = .4; g.fillRect(a.b[0] - 1.1, a.b[1] - 1.1, 2.2, 2.2); g.strokeRect(a.b[0] - 1.1, a.b[1] - 1.1, 2.2, 2.2); } return { c, x0, z0, e }; };
  }
  /* ---------- las 9 zonas de la ciudad (zonas.json, lo hace planta-zonas/juego.py) ---------- */
  let ZR = null, ZO = null; // ZR: la zona de cada trozo de 2,4 m
  // se cierran las casillas de las fronteras, que en el mapa van de 60 en 60 cm
  function cierra(o) {
    ZO = o; W.pasosZ = o.pa; W.zonasN = o.zo; W.fronteras = o.fr; const r = o.r; ZR = new Uint8Array(r.nx * r.nz); let k = 0; for (let i = 0; i < r.t.length; i += 2) { ZR.fill(r.t[i], k, k + r.t[i + 1]); k += r.t[i + 1]; }
    k = 0; for (let i = 0; i < o.b.t.length; i += 2) { k += o.b.t[i]; for (let q = k; q < k + o.b.t[i + 1]; q++) { gru[q] = 0; const c = q % o.b.cx, f = (q - c) / o.b.cx; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[(f * 3 + a) * nx + c * 3 + b] |= 3; } }
    // los pasos con llave empiezan cerrados. Se guarda cómo eran sus casillas para poder abrirlos
    o.pa.forEach((p, i) => { let k = 0; const c = PC[i] = []; for (let j = 0; p.c && j < p.c.length; j += 2) { k += p.c[j]; for (let q = k; q < k + p.c[j + 1]; q++) { const u = q % o.b.cx, f = (q - u) / o.b.cx, m = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) m.push(M[(f * 3 + a) * nx + u * 3 + b]); c.push({ q, u, f, m, g: gru[q] }); } } pasoC(i, false); });
  }
  const PC = [], verjas = []; let SC = null; W.pasos = 0; // pasos: un bit por cada paso abierto
  function pasoC(i, ab) { for (const { q, u, f, m, g } of PC[i]) { gru[q] = ab ? g : 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[(f * 3 + a) * nx + u * 3 + b] = ab ? m[a * 3 + b] : m[a * 3 + b] | 3; for (const a of [-BD, BD]) for (const b of [-BD, BD]) { const x = u * 3 + 1 + a >> 6, z = f * 3 + 1 + b >> 6; if (x >= 0 && z >= 0 && x < ndx) hecho[z * ndx + x] = 0; } } }
  // abre o cierra los pasos según los bits. Devuelve si ha cambiado algo
  W.ponPasos = b => { b &= 511; if (b === W.pasos) return false; for (let i = 0; i < PC.length; i++) if ((b ^ W.pasos) >> i & 1) pasoC(i, !!(b >> i & 1)); W.pasos = b; return true; };
  function verjasT(dt) { verjas.forEach((v, i) => { const a = W.pasos >> i & 1; if (v.k === a) return; v.k = a ? Math.min(1, v.k + dt * .7) : Math.max(0, v.k - dt * 2); v.position.y = -3.2 * v.k * v.k; v.updateMatrix(); v.userData.fuera = v.k === 1; }); }
  /* ---------- las tiendas de las zonas 2 a 9 (tiendas.js): cada una es una sala aparte, en las filas de más del mapa ---------- */
  function salas(o, J) {
    const Y = window.Tiendas; W.tiendas = o.ti.map((t, i) => { const X = TX + 40 * i, s = Math.sin(t.h), c = Math.cos(t.h);
      for (let j = Math.floor((TZ - Y.V - z0) / cs); j <= (TZ + Y.V - z0) / cs; j++) for (let k = Math.floor((X - Y.U - x0) / cs); k <= (X + Y.U - x0) / cs; k++) { const u = x0 + (k + .5) * cs - X, v = z0 + (j + .5) * cs - TZ; if (Math.abs(u) > Y.U || Math.abs(v) > Y.V) continue; let m = 0; for (const [a, b, w, d, h] of Y.muebles(i)) if (Math.abs(u - a) < w / 2 && Math.abs(v - b) < d / 2) m |= h > 1.5 ? 3 : 1; M[j * nx + k] = m; }
      const pasa = (a, b) => { for (let e = 0; e < 3; e++) for (let f = 0; f < 3; f++) if (M[(b * 3 + e) * nx + a * 3 + f] & 1) return false; return true; }; for (let b = Math.floor((TZ - Y.V - z0) / cs / 3); b <= (TZ + Y.V - z0) / cs / 3; b++) for (let a = Math.floor((X - Y.U - x0) / cs / 3); a <= (X + Y.U - x0) / cs / 3; a++) gru[b * cx + a] = pasa(a, b) ? 1 | (pasa(a + 1, b) ? 2 : 0) | (pasa(a, b + 1) ? 4 : 0) : 0;
      // el escaparate sobresale de la casa: ni se anda por él ni se mete la cámara
      for (let u = -3.6; u <= 3.6; u += .1) for (let w = -.1; w <= .42; w += .1) { const a = Math.floor((t.p[0] + c * u + s * w - x0) / cs), b = Math.floor((t.p[1] - s * u + c * w - z0) / cs); M[b * nx + a] |= 3; if (a % 3 === 1 && b % 3 === 1) gru[(b - 1) / 3 * cx + (a - 1) / 3] = 0; }
      for (const q of Y.cosas(i)) J.deporte.push({ k: q.k, n: 6 + i, p: [X + q.u, q.y, TZ + q.v], r: q.r });
      // f: delante de la puerta, en la calle; d: al entrar; q: la puerta por dentro; jefe: su sitio
      return { id: 'tienda', i, k: 'tienda' + i, n: Y.LISTA[i].es, zo: t.z, p: t.p, h: t.h, f: [t.p[0] + s * 1.15, t.p[1] + c * 1.15], d: [X + Y.DENTRO[0], TZ + Y.DENTRO[1]], q: [X + Y.PUERTA[0], TZ + Y.PUERTA[1]], jefe: [X + Y.JEFE[0], TZ + Y.JEFE[1]], tipo: Y.LISTA[i].tipo }; }); }
  function escaparates(S) { SC = S; for (const t of W.tiendas) { const g = Tiendas.fachada(t.i, t); g.updateMatrixWorld(true); for (const o of [...g.children]) { o.applyMatrix4(g.matrixWorld); zonas.plaza.add(o); } } }
  // en qué zona está un punto, del 1 al 9. Las plantas de arriba y las mazmorras son de la 1
  W.zonaN = (x, z) => { if (z >= zl) { const q = piso(x, z); return q > 5 ? q - 4 : 1; } const r = ZO.r, i = Math.floor((x - ZO.x0) / r.p), j = Math.floor((z - ZO.z0) / r.p); return i < 0 || j < 0 || i >= r.nx || j >= r.nz ? 1 : ZR[j * r.nx + i] || 1; };
  W.colZ = ['#f5d13d', '#f6b32f', '#f29330', '#ea7434', '#de5539', '#cc3a45', '#b32556', '#8c1b63', '#5e1767'];
  // cajas de madera con tablas rojas y blancas donde la calle está cerrada, y un cartel colgado en cada paso
  function barricadas(o) {
    const L = new Map(), az = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), lin = c => new T.Color(c).convertSRGBToLinear(), G = new T.BoxGeometry(1, 1, 1).toNonIndexed(), gp = G.attributes.position.array, gn = G.attributes.normal.array;
    const caja = (x, y, z, a, h, d, r, c) => { const id = Math.floor(x / 90) + ',' + Math.floor(z / 90); let t = L.get(id); if (!t) L.set(id, t = { p: [], n: [], c: [] }); const C = Math.cos(r), S = Math.sin(r); for (let i = 0; i < gp.length; i += 3) { if (gn[i - i % 18 + 1] < -.5) continue; const X = gp[i] * a, Z = gp[i + 2] * d, N = gn[i], K = gn[i + 2]; t.p.push(x + X * C + Z * S, y + gp[i + 1] * h, z - X * S + Z * C); t.n.push(N * C + K * S, gn[i + 1], -N * S + K * C); t.c.push(c.r, c.g, c.b); } };
    const MA = ['#8a6238', '#9b7043', '#7a5530', '#a47a4c'].map(lin), OS = lin('#5a3c20'), RO = lin('#c8202f'), BL = lin('#f2f2ee'), HI = lin('#3c4149');
    for (const b of o.ba) for (let i = 0; i < b.length; i += 3) { const x = b[i], z = b[i + 1], r = b[i + 2], q = r + (az() - .5) * .16, s = r + (az() - .5) * .5, h = 1.05 + az() * .15, k = 1 + az() * .15, C = Math.cos(r) * .345, S = Math.sin(r) * .345; caja(x, h / 2, z, 1.34, h, 1.25, q, MA[az() * 4 | 0]); caja(x, h * .5, z, 1.4, .13, 1.31, q, OS); caja(x, h + k / 2, z, 1.16, k, 1.1, s, MA[az() * 4 | 0]); caja(x, h + k * .5, z, 1.22, .12, 1.16, s, OS); caja(x - C, h - .1, z + S, .69, .24, 1.42, r, RO); caja(x + C, h - .1, z - S, .69, .24, 1.42, r, BL); }
    const cartel = (n, no) => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'), f = no ? '#b3141f' : W.colZ[n - 1]; g.fillStyle = f; g.fillRect(0, 0, 512, 160); g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeRect(9, 9, 494, 142); g.fillStyle = no || n > 4 ? '#fff' : '#15181c'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (no) g.fillRect(150, 62, 212, 38); else { g.font = '800 96px system-ui,sans-serif'; g.fillText(n, 72, 86); g.font = '700 58px system-ui,sans-serif'; g.fillText(o.zo[n - 1].n, 306, 84, 350); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t }); };
    const mv = Luz.mat(new T.MeshLambertMaterial({ vertexColors: true }));
    for (const p of o.pa) {
      const [a, e] = p.e, cx = (a[0] + e[0]) / 2, cz = (a[1] + e[1]) / 2, dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz), r = Math.atan2(-dz, dx); let nx = -dz / l, nz = dx / l; if (nx * Math.sin(p.h) + nz * Math.cos(p.h) < 0) { nx = -nx; nz = -nz; }
      for (const q of p.e) caja(q[0], 2.3, q[1], .18, 4.6, .18, r, HI); caja(cx, 4.5, cz, l, .1, .1, r, HI); for (const s of [-1.3, 1.3]) caja(cx + dx / l * s, 4.3, cz + dz / l * s, .04, .4, .04, r, HI); caja(cx, 3.65, cz, 3.1, .98, .1, r, HI);
      for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(3, .94), cartel(s < 0 ? p.b : p.a, p.p9 && s > 0)); m.position.set(cx + nx * s * .07, 3.65, cz + nz * s * .07); m.rotation.y = Math.atan2(nx * s, nz * s); zonas.plaza.add(m); }
      if (p.p9) continue; // la verja: tablones con refuerzos de hierro y un candado. Se hunde en el suelo al abrirla
      const q = { p: [], n: [], c: [] }, V = L, id = 'v'; L.set(id, q); const pone = (e, y, f, a, h, d, c, g = 0) => { const X = e, Z = f; for (let i = 0; i < gp.length; i += 3) { const x0 = gp[i] * a, y0 = gp[i + 1] * h, z0 = gp[i + 2] * d, cg = Math.cos(g), sg = Math.sin(g), nx0 = gn[i], ny0 = gn[i + 1]; q.p.push(X + x0 * cg - y0 * sg, y + x0 * sg + y0 * cg, Z + z0); q.n.push(nx0 * cg - ny0 * sg, nx0 * sg + ny0 * cg, gn[i + 2]); q.c.push(c.r, c.g, c.b); } }, N = Math.max(4, Math.round(l / .34)), OR = lin('#e8b93a'), NE = lin('#17191d');
      for (let i = 0; i < N; i++) { const e = (i + .5) * l / N - l / 2, h = 2.7 + az() * .16; pone(e, h / 2, 0, l / N - .02, h, .1, MA[az() * 4 | 0]); } for (const s of [-1, 1]) { for (const y of [.45, 1.45, 2.4]) pone(0, y, s * .075, l, .15, .06, HI); for (const u of [-.25, .25]) pone(u * l, 1.42, s * .1, Math.hypot(l / 2, 1.7) * .96, .1, .04, OS, Math.atan2(1.7, l / 2) * Math.sign(u)); pone(0, 1.42, s * .14, .46, .4, .14, OR); pone(0, 1.42, s * .215, .1, .16, .02, NE); for (const u of [-.14, .14]) pone(u, 1.74, s * .14, .06, .3, .07, HI); pone(0, 1.88, s * .14, .34, .06, .07, HI); }
      L.delete(id); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); const v = new T.Mesh(g, mv); v.position.set(cx, 0, cz); v.rotation.y = r; v.matrixAutoUpdate = false; v.updateMatrix(); v.k = 0; verjas.push(v); v.receiveShadow = true; zonas.plaza.add(v); }
    const mt = Luz.mat(new T.MeshLambertMaterial({ vertexColors: true })); for (const t of L.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(t.c, 3)); const o = new T.Mesh(g, mt); o.receiveShadow = true; zonas.plaza.add(o); }
  }
  W.agua = (x, z) => { const k = casilla(x, z); return k >= 0 && (M[k] & 16) > 0; };
  W.minimapa = () => { const c = document.createElement('canvas'), k = 4; c.width = nx / k; c.height = nz0 / k; const g = c.getContext('2d'), d = g.createImageData(c.width, c.height), q = new Uint32Array(d.data.buffer), col = (r, g, b) => 0xff000000 | b << 16 | g << 8 | r, casa = col(66, 82, 104), agua = col(74, 140, 200), verde = col(176, 208, 168), calle = col(214, 224, 234);
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const a = j * k * nx + i * k + nx + 1, v = M[a]; q[j * c.width + i] = v & 16 ? agua : v & 1 && (M[a + 1] & M[a + nx] & M[a - 1] & M[a - nx] & 1) ? casa : v & 32 ? verde : calle; } g.putImageData(d, 0, 0);
    for (const s of W.sitios) { const [x, z, hx, hz, a] = s.caja; g.save(); g.translate((x - x0) / cs / k, (z - z0) / cs / k); g.rotate(-a); g.fillStyle = s.id === 'catedral' ? '#4f8fd0' : '#e0a53a'; g.globalAlpha = .75; g.fillRect(-hx / cs / k, -hz / cs / k, 2 * hx / cs / k, 2 * hz / cs / k); g.restore(); }
    g.save(); g.scale(1 / cs / k, 1 / cs / k); g.translate(-x0, -z0); g.lineWidth = 4; g.strokeStyle = '#b0563f'; for (const t of W.tramos) { g.beginPath(); t.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); } g.lineWidth = 7; for (const p of W.datos.muralla.puertas) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(p.p[0] + p.u[0] * s * (p.a + .6), p.p[1] + p.u[1] * s * (p.a + .6)); g.lineTo(p.p[0] + p.u[0] * s * p.w, p.p[1] + p.u[1] * s * p.w); g.stroke(); }
    g.fillStyle = '#c8202f'; for (const b of ZO.ba) for (let i = 0; i < b.length; i += 3) g.fillRect(b[i] - 1, b[i + 1] - 1, 2, 2); g.lineWidth = 2; for (const [i, p] of ZO.pa.entries()) { g.strokeStyle = W.pasos >> i & 1 ? '#1f8a4c' : '#c8202f'; g.beginPath(); g.moveTo(...p.e[0]); g.lineTo(...p.e[1]); g.stroke(); }
    g.restore(); return { c, x0, z0, e: 1 / cs / k }; };
  return W;
})();
