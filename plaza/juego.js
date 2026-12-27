{
const $ = i => document.getElementById(i), T = window.THREE, W = window.Mundo, Mu = window.Munecos, N = window.Red, PI = Math.PI, hyp = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v)), giroA = (a, b) => { const d = (b - a) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
/* ---------- textos: español o inglés, según el móvil ---------- */
const TX = { es: { t: 'La plaza zombie', elige: 'Elige tu personaje', entrar: 'Entrar en la plaza', ocup: 'Cogido', con: 'Conectando…', host: 'Conectado. Los demás entran con este código.', dentro: 'Conectado con el grupo', lleno: 'Ya hay 4 jugadores dentro. Se entrará cuando salga uno.', carga: 'Cargando la plaza…', gol: 'Porra', pat: 'Patada', cor: 'Correr', aga: 'Agacharse', abrir: 'Abrir', cerrar: 'Cerrar', llave: 'Cerrada con llave', ronda: 'Ronda', quedan: 'Quedan', invita: 'Invitar', cierra: 'Volver', qr: 'Que lean este código con la cámara del móvil. Caben 4 jugadores.', copia: 'Copiar enlace', copiado: 'Enlace copiado', caido: 'Te han atrapado', vuelve: 'Vuelves a Den Beer en ', nueva: 'Ronda ', limpia: 'Plaza limpia', prox: 'Vienen más zombies en ', prim: 'Los zombies llegan en ', perd: 'Conexión perdida. Volviendo a conectar…', tu: 'Tú', santu: 'Aquí no entran los zombies', cura: 'Aquí te curas más rápido', cansado: 'Estás cansado', plaza: 'Grote Markt', err: 'No se ha podido cargar el juego. Comprueba la conexión y vuelve a abrir la página.', nav: 'Este navegador es demasiado antiguo para el juego. Actualízalo y vuelve a abrir la página.', ay: 'Izquierda: caminar. Correr cansa, caminar no. Arrastra por la derecha para mirar.', jug: ['Hombre', 'Mujer', 'Hombre mayor', 'Mujer mayor', 'Hombre delgado', 'Hombre gordo', 'Mujer delgada', 'Mujer gorda'], cam: ['Cierra la puerta al salir. Ellos no saben abrirlas.', 'Si estás herido, quédate aquí un rato.', 'Si corres, te oyen desde muy lejos.'] },
 en: { t: 'Zombie Square', elige: 'Choose your character', entrar: 'Enter the square', ocup: 'Taken', con: 'Connecting…', host: 'Connected. The others join with this code.', dentro: 'Connected to the group', lleno: '4 players are already in. You will join when one leaves.', carga: 'Loading the square…', gol: 'Hit', pat: 'Kick', cor: 'Run', aga: 'Crouch', abrir: 'Open', cerrar: 'Close', llave: 'Locked', ronda: 'Round', quedan: 'Left', invita: 'Invite', cierra: 'Back', qr: 'Scan this code with a phone camera. Room for 4 players.', copia: 'Copy link', copiado: 'Link copied', caido: 'They got you', vuelve: 'Back to Den Beer in ', nueva: 'Round ', limpia: 'Square cleared', prox: 'More zombies in ', prim: 'Zombies arrive in ', perd: 'Connection lost. Reconnecting…', tu: 'You', santu: 'Zombies cannot come in here', cura: 'You heal faster here', cansado: 'You are tired', plaza: 'Grote Markt', err: 'The game could not be loaded. Check the connection and open the page again.', nav: 'This browser is too old for the game. Update it and open the page again.', ay: 'Left: walk. Running tires you, walking does not. Drag on the right to look.', jug: ['Man', 'Woman', 'Older man', 'Older woman', 'Slim man', 'Large man', 'Slim woman', 'Large woman'], cam: ['Shut the door behind you. They cannot open doors.', 'If you are hurt, stay here for a while.', 'If you run, they hear you from far away.'] } };
const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
let L = TX[guarda('plaza-idioma') || (/^(es|ca|gl|eu)/i.test(navigator.language) ? 'es' : 'en')] || TX.es;
const NL = ['Goedendag. Hier bent u veilig.', 'De doden komen hier niet binnen.', 'Sst… het is hier rustig. Blijf maar even.'];

/* ---------- reglas del juego (metros y segundos) ---------- */
const REG = { andar: 1.39, trotar: 2.78, correr: 5.56, agachado: .73, oye: { quieto: 5, agachado: 2, andar: 5, trotar: 15, correr: 30, golpe: 10 }, cansaCorrer: 15, cansaTrotar: 60, descansa: 30,
  zAndar: 1.67, zCorrer: 4.17, zVagar: .56, corredor: 10, golpes: 3, toques: 10, toca: 1, porra: { alcance: 2, arco: PI / 3, cada: .9, da: .33, para: .6, echa: .5 }, patada: { alcance: 1.9, arco: PI / 5, cada: 1.4, da: .4, para: 1.3, echa: 1.5 }, tope: 120, cura: .25, curaDB: 4, vuelve: 8, pausa: 9 };
const cuantos = (r, j) => Math.min(REG.tope, 50 + 15 * (j - 1) + 12 * (r - 1));

/* ---------- escena ---------- */
const cv = $('c'), ren = new T.WebGLRenderer({ canvas: cv, antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance' }); ren.outputEncoding = T.sRGBEncoding;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .12, 900), col = h => new T.Color(h).convertSRGBToLinear();
sc.background = col('#6f87ab'); sc.fog = new T.FogExp2(col('#7f93b2').getHex(), .0052);
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), sol = new T.DirectionalLight(0xffffff, .5); sol.position.set(-.55, .62, .5); sc.add(hemi, sol);
{ // cielo de atardecer nevado
  const g = new T.SphereGeometry(700, 20, 14), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 700, a = col('#8496b2'), b = col('#33456e'), w = col('#c9a08c'); const q = a.clone().lerp(b, lim(h * 1.7, 0, 1)); q.lerp(w, Math.exp(-Math.pow((h - .03) / .13, 2)) * lim(-p.getX(i) / 700 * .9, 0, .8)); c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; sc.add(m); var cielo = m; }
const nieve = (() => { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([Math.random() * 30 - 15, Math.random() * 12, Math.random() * 30 - 15], 3 * i); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .055, transparent: true, opacity: .85, fog: false })); m.frustumCulled = false; sc.add(m); return m; })();
const sombras = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const G = new T.PlaneGeometry(1.25, 1.25); G.rotateX(-PI / 2); const m = new T.InstancedMesh(G, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 160); m.frustumCulled = false; m.renderOrder = 1; sc.add(m); return m; })();
const gotas = []; { const g = new T.SphereGeometry(.035, 6, 5), m = new T.MeshLambertMaterial({ color: col('#4fc12e') }); for (let i = 0; i < 60; i++) { const o = new T.Mesh(g, m); o.visible = false; o.userData = { t: 9, v: [0, 0, 0] }; sc.add(o); gotas.push(o); } }
let gi = 0; const salpica = (x, y, z, dx, dz, n = 9) => { for (let i = 0; i < n; i++) { const o = gotas[gi++ % gotas.length]; o.visible = true; o.scale.setScalar(.7 + Math.random()); o.position.set(x, y, z); o.userData.t = 0; o.userData.v = [dx * 2 + (Math.random() - .5) * 2.4, 1 + Math.random() * 2, dz * 2 + (Math.random() - .5) * 2.4]; } };

/* ---------- quién soy ---------- */
let uid; try { uid = sessionStorage.getItem('plaza-uid'); if (!uid) sessionStorage.setItem('plaza-uid', uid = Math.random().toString(36).slice(2, 12)); } catch (e) { uid = Math.random().toString(36).slice(2, 12); }
let sala = (location.hash.slice(1).match(/^[a-z0-9-]{4,40}$/i) || [])[0]; if (!sala) { sala = String(Math.floor(1e7 + Math.random() * 9e7)); history.replaceState(null, '', '#' + sala); }
const enlace = () => location.href.split('#')[0] + '#' + sala;
const yo = { c: -1, dentro: false, x: 0, y: 0, z: 0, r: 0, v: 0, cr: false, a: 0, k: 0, ga: 9, gk: 9, hp: 100, down: 0, aire: 1, agot: false, corre: false, kills: 0, slot: 0 };
let yaw = 0, pit = .17;
/* mundo compartido: lo calcula el anfitrión y los demás lo reciben */
const G = { ronda: 0, pausa: 0, jug: new Map(), zom: new Map(), id: 1, total: 0 };
const COL = ['#2f7fe0', '#e0472f', '#2fa85a', '#d99a1c'];

/* ---------- anfitrión: jugadores ---------- */
const vivos = () => [...G.jug.values()].filter(j => j.dentro && j.down <= 0);
function hueco() { // un sitio libre; si no queda, el de quien se fue hace más tiempo
  const u = new Set([...G.jug.values()].map(j => j.slot)); for (let i = 0; i < 4; i++) if (!u.has(i)) return i;
  const f = [...G.jug.values()].filter(j => !j.dentro).sort((a, b) => a.aus - b.aus)[0]; if (!f) return 3; G.jug.delete(f.uid); return f.slot; }
function ficha(id, c) { let j = G.jug.get(id); if (!j) { j = { uid: id, slot: hueco(), c, x: 0, z: 0, r: 0, v: 0, cr: 0, a: 0, k: 0, hp: 100, down: 0, kills: 0, inm: 0, dentro: true, quieto: 9 }; const p = salida(j.slot); j.x = p[0]; j.z = p[2]; G.jug.set(id, j); } j.dentro = true; j.c = c; j.aus = 0; return j; }
const salida = s => W.datos.salida[s % 4];
const cogido = (c, id) => [...G.jug.values()].some(j => j.dentro && j.uid !== id && j.c === c);

N.ev.dato = (d, de) => { if (N.host) { deInvitado(d, de); return; } if (d.t === 'w') recibe(d); };
function deInvitado(d, id) {
  if (d.t === 'j') { const c = d.c | 0; if (c < 0 || c > 7 || !W.listo) return; if (cogido(c, id)) { N.manda({ t: 'w', ...foto(), no: c }, id); return; } ficha(id, c); return; }
  const j = G.jug.get(id); if (!j) return;
  if (d.t === 's' && Array.isArray(d.d) && d.d.every(Number.isFinite)) { if (j.down > 0 || d.n !== j.salto && j.salto) return; [j.x, j.z, j.r, j.v, j.cr, j.a, j.k] = d.d; }
  else if (d.t === 'h' && Array.isArray(d.z)) { if (j.down <= 0) golpea(j, d.z.slice(0, 12), d.k ? REG.patada : REG.porra); }
  else if (d.t === 'd') puerta(d.i | 0, d.o ? 1 : 0);
  else if (d.t === 'x') { j.dentro = false; }
}
N.ev.sale = id => { const j = G.jug.get(id); if (j) { j.dentro = false; j.aus = 60; } };
N.ev.host = () => { // sigue la partida con lo último que se sabe
  for (const j of G.jug.values()) if (j.uid !== uid) { j.dentro = false; j.aus = 60; } if (yo.dentro) { const j = ficha(uid, yo.c); j.x = yo.x; j.z = yo.z; } };
N.ev.dentro = () => { if (yo.dentro) N.manda({ t: 'j', c: yo.c }); };
function puerta(i, o) { const p = W.puertas[i]; if (!p || p.llave) return; if (!o) { for (const q of [...vivos(), ...G.zom.values()]) if (q.hp > 0 && hyp(q.x - p.c[0], q.z - p.c[2]) < p.m + .35 && Math.abs((q.x - p.c[0]) * -p.uz + (q.z - p.c[2]) * p.ux) < .42) return; } W.abre(i, o); }

/* ---------- anfitrión: zombies ---------- */
const campos = new Map(); let turno = 0;
const oido = j => { const R = REG.oye, b = j.v < .15 ? R.quieto : j.cr ? R.agachado : j.v < 1.8 ? R.andar : j.v < 3.6 ? R.trotar : R.correr; return j.cr && j.v < .15 ? R.agachado : j.ruido > 0 ? Math.max(b, R.golpe) : b; };
function nuevaRonda() { const V = vivos(); if (!V.length) return; G.ronda++; const n = G.total = cuantos(G.ronda, V.length), cr = Math.max(5, REG.corredor + 1 - G.ronda); for (let i = 0; i < n; i++) { const p = W.azar((x, z) => { const d = Math.min(...V.map(j => hyp(j.x - x, j.z - z))), centro = x > -75 && x < 45 && z > -55 && z < 38; return d > 14 && d < 65 && (centro || Math.random() < .12); }); if (!p) continue; G.zom.set(G.id, { id: G.id, x: p[0], z: p[1], r: Math.random() * 6, tipo: Math.random() * 8 | 0, corre: i % cr === cr - 1 ? 1 : 0, hp: REG.golpes, st: 0, t: Math.random() * 4, v: 0, w: null, j: null, m: 0 }); G.id = G.id % 30000 + 1; } }
function golpea(j, ids, A) { for (const id of ids) { const z = G.zom.get(id); if (!z || z.hp <= 0 || z.st === 3 && z.t < .15) continue; const dx = z.x - j.x, dz = z.z - j.z, d = hyp(dx, dz) || 1; if (d > A.alcance + 1.6) continue; z.hp--; z.st = 3; z.t = 0; z.para = A.para; z.ex = dx / d * A.echa; z.ez = dz / d * A.echa; z.j = j.uid; if (z.hp <= 0) { z.st = 4; j.kills++; } } }
function simula(dt) {
  for (const [k, j] of G.jug) if (!j.dentro) { j.aus = (j.aus || 60) - dt; if (j.aus <= 0) G.jug.delete(k); }
  const V = vivos();
  for (const j of G.jug.values()) { if (!j.dentro) continue; j.inm -= dt; j.ruido = (j.ruido || 0) - dt; if (j.a !== j.a0) { j.a0 = j.a; j.ruido = 1; }
    if (j.down > 0) { j.down -= dt; if (j.down <= 0) { j.down = 0; j.hp = 100; const p = salida(j.slot); j.x = p[0]; j.z = p[2]; j.v = 0; j.salto = (j.salto || 0) % 1000 + 1; if (j.uid === uid) { yo.x = p[0]; yo.z = p[2]; } } }
    else if (j.hp < 100) { const s = W.enSitio(j.x, j.z); j.hp = Math.min(100, j.hp + dt * (s && s.id === 'denbeer' ? REG.curaDB : REG.cura)); } }
  if (V.length) { // caminos: se renueva el de un jugador en cada turno
    if ((turno += dt) > .3 / V.length) { turno = 0; const j = V[(G.tj = ((G.tj || 0) + 1) % V.length)]; campos.set(j.uid, W.campo(campos.get(j.uid), j.x, j.z, 64)); }
    let q = 0; for (const z of G.zom.values()) if (z.hp > 0) q++;
    if (!q) { if (!(G.pausa > 0)) G.pausa = G.ronda ? REG.pausa : 5; G.pausa -= dt; if (G.pausa <= 0) { G.pausa = 0; nuevaRonda(); } } }
  const Zs = [...G.zom.values()];
  for (const z of Zs) {
    z.t += dt;
    if (z.st === 4) { if (z.t < .25) W.mueve(z, z.ex * dt * 4, z.ez * dt * 4, .25, true); z.v = 0; if (z.t > 4) G.zom.delete(z.id); continue; }
    if (z.st === 3) { const e = Math.exp(-z.t * 9) * 9 * dt; W.mueve(z, z.ex * e, z.ez * e, .25, true); z.v = 0; if (z.t > z.para) { z.st = 1; z.t = 0; } continue; }
    // a quién oye
    let o = null, od = 1e9, op = null; for (const j of V) { const d = hyp(j.x - z.x, j.z - z.z), R = oido(j), lejos = z.j === j.uid ? Math.max(10, 2 * R) : R; if (d > lejos || d >= od) continue; const f = campos.get(j.uid), p = f && W.paso(f, z.x, z.z); if (!p || p.d > lejos * 1.6 + 4) continue; o = j; od = d; op = p; }
    z.j = o ? o.uid : null;
    if (z.st === 2) { const j = V.find(j => j.uid === z.j); z.v = 0; if (j) z.r += giroA(z.r, Math.atan2(j.x - z.x, j.z - z.z)) * Math.min(1, dt * 8); if (!z.da && z.t > .26) { z.da = 1; if (j && od < REG.toca + .35 && j.inm <= 0) { j.hp -= 100 / REG.toques; j.inm = .45; if (j.hp <= 0) { j.hp = 0; j.down = REG.vuelve; j.v = 0; } } } if (z.t > 1) { z.st = 1; z.t = 0; } continue; }
    let tx, tz, v;
    if (o) { const cerca = od < 7 && W.recta(z.x, z.z, o.x, o.z) >= 1; if (od < REG.toca + .05 && cerca) { z.st = 2; z.t = 0; z.da = 0; continue; } [tx, tz] = cerca ? [o.x, o.z] : op.c; v = z.corre ? REG.zCorrer : REG.zAndar; z.st = 1; z.w = null; }
    else { z.st = 0; if (!z.w || z.t > z.w[2]) { const a = Math.random() * 2 * PI, l = 3 + Math.random() * 9; z.w = Math.random() < .45 ? [z.x, z.z, 2 + Math.random() * 5] : [z.x + Math.cos(a) * l, z.z + Math.sin(a) * l, l / REG.zVagar]; z.t = 0; } [tx, tz] = z.w; v = REG.zVagar; }
    let dx = tx - z.x, dz = tz - z.z, d = hyp(dx, dz); if (d < .25 && !o) { z.v = 0; continue; } dx /= d || 1; dz /= d || 1;
    for (const y of Zs) if (y !== z && y.hp > 0) { const ax = z.x - y.x, az = z.z - y.z, q = ax * ax + az * az; if (q < .64 && q > 1e-6) { const l = Math.sqrt(q), f = (.8 - l) * 1.6 / l; dx += ax * f; dz += az * f; } }
    const l = hyp(dx, dz) || 1; if (l > 1) { dx /= l; dz /= l; } const px = z.x, pz = z.z; W.mueve(z, dx * v * dt, dz * v * dt, .25, true); const real = hyp(z.x - px, z.z - pz) / dt; z.v += (real - z.v) * Math.min(1, dt * 6); if (!o && real < v * .3) z.w = null; z.r += giroA(z.r, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
  }
}
const r2 = v => Math.round(v * 100);
const foto = () => ({ r: G.ronda, p: Math.ceil(G.pausa), n: G.total, d: W.bits(), J: [...G.jug.values()].filter(j => j.dentro || j.aus > 0).map(j => [j.uid, j.slot, j.c, r2(j.x), r2(j.z), r2(j.r), r2(j.v), j.cr ? 1 : 0, j.a, j.k, Math.ceil(j.hp), Math.ceil(j.down * 10), j.kills, j.dentro ? 1 : 0, j.salto || 0]), Z: [...G.zom.values()].flatMap(z => [z.id, r2(z.x), r2(z.z), r2(z.r), z.st | z.tipo << 3 | z.corre << 6 | (z.j ? 1 : 0) << 7, Math.max(0, z.hp), r2(z.v)]) });
function recibe(d) {
  if (!W.listo) return; if (d.no !== undefined && d.no === yo.c) { yo.dentro = false; yo.c = -1; $('lobby').hidden = false; ui(); }
  G.ronda = d.r; G.pausa = d.p; G.total = d.n; W.ponBits(d.d); const vi = new Set();
  for (const a of d.J) { const id = a[0]; vi.add(id); let j = G.jug.get(id); if (!j) G.jug.set(id, j = { uid: id, inm: 0, x: a[3] / 100, z: a[4] / 100 }); const salto = a[14]; j.slot = a[1]; j.c = a[2]; j.tx = a[3] / 100; j.tz = a[4] / 100; j.r = a[5] / 100; j.v = a[6] / 100; j.cr = a[7]; j.a = a[8]; j.k = a[9]; j.hp = a[10]; j.down = a[11] / 10; j.kills = a[12]; j.dentro = !!a[13]; if (!j.dentro) j.aus = j.aus || 60; if (hyp(j.tx - j.x, j.tz - j.z) > 6) { j.x = j.tx; j.z = j.tz; }
    if (id === uid && salto !== (j.salto || 0)) { yo.x = j.tx; yo.z = j.tz; } j.salto = salto; }
  for (const k of G.jug.keys()) if (!vi.has(k)) G.jug.delete(k);
  const zi = new Set(); for (let i = 0; i < d.Z.length; i += 7) { const id = d.Z[i], x = d.Z[i + 1] / 100, y = d.Z[i + 2] / 100, f = d.Z[i + 4]; zi.add(id); let z = G.zom.get(id); if (!z) G.zom.set(id, z = { id, x, z: y, r: d.Z[i + 3] / 100, w: null, t: 0, ex: 0, ez: 0, para: .7 }); const st = f & 7; if (st !== z.st) { z.st = st; z.t = 0; } z.tx = x; z.tz = y; z.tr = d.Z[i + 3] / 100; z.tipo = f >> 3 & 7; z.corre = f >> 6 & 1; z.j = f >> 7 & 1 ? '?' : null; z.hp = d.Z[i + 5]; z.v = d.Z[i + 6] / 100; if (hyp(x - z.x, y - z.z) > 5) { z.x = x; z.z = y; } }
  for (const k of G.zom.keys()) if (!zi.has(k)) G.zom.delete(k);
}
let env = 0; function envia(dt) { if ((env += dt) < .08) return; env = 0; if (N.host) { if (N.cuantos() > 1) N.manda({ t: 'w', ...foto() }); } else if (N.on && yo.dentro) { const j = G.jug.get(uid); N.manda({ t: 's', n: j ? j.salto || 0 : 0, d: [yo.x, yo.z, yo.r, yo.v, yo.cr ? 1 : 0, yo.a, yo.k] }); } }

/* ---------- mandos ---------- */
const pal = { x: 0, y: 0, id: null }, mira = new Map(), tec = {}; let ultMira = 0;
const pomo = () => { $('pomo').style.transform = `translate(${pal.x * 42}px,${pal.y * 42}px)`; };
const juego = $('juego'); juego.addEventListener('pointerdown', e => { if (e.target.closest('button') || !yo.dentro) return; suena(); const w = innerWidth, h = innerHeight;
  if (e.pointerType !== 'mouse' && e.clientX < w * .46 && e.clientY > h * .35 && pal.id === null) { pal.id = e.pointerId; pal.cx = e.clientX; pal.cy = e.clientY; const s = $('palanca').style; s.left = e.clientX - 62 + 'px'; s.top = e.clientY - 62 + 'px'; s.bottom = 'auto'; $('ayuda').hidden = true; } else mira.set(e.pointerId, [e.clientX, e.clientY]); });
addEventListener('pointermove', e => { if (e.pointerId === pal.id) { const x = (e.clientX - pal.cx) / 48, y = (e.clientY - pal.cy) / 48, l = Math.max(1, hyp(x, y)); pal.x = x / l; pal.y = y / l; pomo(); return; } const m = mira.get(e.pointerId); if (!m) return; const dx = e.clientX - m[0], dy = e.clientY - m[1]; yaw -= dx * .0062; pit = lim(pit + dy * .0042, -.35, .95); m[0] = e.clientX; m[1] = e.clientY; ultMira = performance.now(); });
const suelta = e => { if (e.pointerId === pal.id) { pal.id = null; pal.x = pal.y = 0; pomo(); $('palanca').style.cssText = ''; } mira.delete(e.pointerId); }; addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
const boton = (id, f) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); suena(); f(); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 130); }); b.addEventListener('click', e => { if (e.detail === 0) f(); }); };
const ataca = k => { if (!yo.dentro || yo.down > 0) return; const A = k ? REG.patada : REG.porra; if (yo.ga < REG.porra.cada || yo.gk < REG.patada.cada && yo.gk < 1.1) { yo.cola = k ? 2 : 1; return; }
  // se gira hacia el zombie más cercano que tenga delante
  let b = null, bd = 4.6; for (const z of G.zom.values()) if (z.hp > 0) { const d = hyp(z.x - yo.x, z.z - yo.z), a = Math.abs(giroA(yo.r, Math.atan2(z.x - yo.x, z.z - yo.z))); if (d + a * .55 < bd && d < 3) { bd = d + a * .55; b = z; } } if (b) yo.r = Math.atan2(b.x - yo.x, b.z - yo.z);
  if (k) { yo.k = (yo.k + 1) % 1000; yo.gk = 0; } else { yo.a = (yo.a + 1) % 1000; yo.ga = 0; } yo.pend = { A, k: k ? 1 : 0, t: 0 }; tono(k ? 120 : 260, .12, .1); };
function alcanza(A, k) { const ids = []; for (const z of G.zom.values()) { if (z.hp <= 0) continue; const dx = z.x - yo.x, dz = z.z - yo.z, d = hyp(dx, dz); if (d > A.alcance + .15 || Math.abs(giroA(yo.r, Math.atan2(dx, dz))) > A.arco && d > .6 || W.recta(yo.x, yo.z, z.x, z.z, true) < 1) continue; ids.push([d, z.id]); salpica(z.x, 1.35, z.z, dx / (d || 1), dz / (d || 1)); z.br = .16; } if (!ids.length) return; ids.sort((a, b) => a[0] - b[0]); const l = ids.map(i => i[1]).slice(0, k ? 2 : 12); tono(95, .35, .16); if (N.host) golpea(G.jug.get(uid), l, A); else N.manda({ t: 'h', z: l, k }); }
const cercaP = () => { let b = null, m = 1.9; for (const p of W.puertas) { const d = hyp(p.c[0] - yo.x, p.c[2] - yo.z) - p.m * .5; if (d < m) { m = d; b = p; } } return b; };
const usa = () => { const p = cercaP(); if (!p) return; if (p.llave) { aviso(L.llave); return; } const o = p.to ? 0 : 1; if (N.host) puerta(p.i, o); else { N.manda({ t: 'd', i: p.i, o }); } tono(o ? 210 : 150, .1, .12); };
const corre = v => { yo.corre = v; if (v) yo.cr = false; botones(); }, agacha = () => { yo.cr = !yo.cr; if (yo.cr) yo.corre = false; botones(); }; function botones() { $('bC').setAttribute('aria-pressed', yo.corre); $('bA').setAttribute('aria-pressed', yo.cr); }
boton('bG', () => ataca(0)); boton('bP', () => ataca(1)); boton('bD', usa); boton('bC', () => corre(!yo.corre)); boton('bA', agacha);
addEventListener('keydown', e => { if (!yo.dentro) return; const k = e.key.toLowerCase(); tec[k] = 1; if (e.repeat) return; if (k === ' ') { ataca(0); e.preventDefault(); } if (k === 'f') ataca(1); if (k === 'e') usa(); if (k === 'c') agacha(); if (k === 'shift') corre(true); }); addEventListener('keyup', e => { const k = e.key.toLowerCase(); delete tec[k]; if (k === 'shift') corre(false); }); addEventListener('blur', () => { for (const k in tec) delete tec[k]; }); document.addEventListener('contextmenu', e => e.preventDefault());
function anda(dt) {
  yo.ga += dt; yo.gk += dt; if (yo.pend) { yo.pend.t += dt; if (yo.pend.t >= yo.pend.A.da) { alcanza(yo.pend.A, yo.pend.k); yo.pend = null; } } if (yo.cola && yo.ga >= REG.porra.cada && yo.gk >= 1.1) { const c = yo.cola; yo.cola = 0; ataca(c === 2); }
  let x = pal.x + (tec.d ? 1 : 0) - (tec.a ? 1 : 0), y = -pal.y + (tec.w || tec.arrowup ? 1 : 0) - (tec.s || tec.arrowdown ? 1 : 0); const gi = (tec.arrowleft ? 1 : 0) - (tec.arrowright ? 1 : 0); if (gi) { yaw += gi * dt * 2.2; ultMira = performance.now(); }
  let l = hyp(x, y); if (yo.down > 0 || l < .12) { x = y = l = 0; } if (l > 1) { x /= l; y /= l; l = 1; }
  const topeA = yo.agot ? REG.andar : REG.correr; let v = !l ? 0 : yo.cr ? REG.agachado : yo.corre ? l < .72 ? REG.trotar : REG.correr : REG.andar * lim(l / .6, .5, 1); v = Math.min(v, topeA); if (yo.ga < .55) v = Math.min(v, REG.trotar); if (yo.gk < .75) v = 0;
  yo.aire = lim(yo.aire + dt * (v > 3.5 ? -1 / REG.cansaCorrer : v > 2 ? -1 / REG.cansaTrotar : 1 / REG.descansa), 0, 1); if (yo.aire <= 0 && !yo.agot) { yo.agot = true; yo.corre = false; botones(); aviso(L.cansado); } if (yo.agot && yo.aire > .15) yo.agot = false;
  if (l) { const a = yaw + Math.atan2(-x, y), dx = Math.sin(a), dz = Math.cos(a), px = yo.x, pz = yo.z; W.mueve(yo, dx * v * dt, dz * v * dt, .24); const real = hyp(yo.x - px, yo.z - pz) / dt; yo.v += (Math.min(v, real) - yo.v) * Math.min(1, dt * 12); if (yo.ga > .5 && yo.gk > .8) yo.r += giroA(yo.r, a) * Math.min(1, dt * 11); if (performance.now() - ultMira > 700 && !mira.size) yaw -= x * dt * 1.15 * (y < -.5 ? .3 : 1); } else yo.v += -yo.v * Math.min(1, dt * 12);
  if (yo.v < .02) yo.v = 0; yo.y += (W.suelo(yo.x, yo.z) - yo.y) * Math.min(1, dt * 12);
}

/* ---------- dibujo ---------- */
const tropas = [], lejos = [], gente = []; const fig = []; const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler(0, 0, 0, 'YXZ'), p3 = new T.Vector3(), s3 = new T.Vector3();
const pon = (tr, x, y, z, r, clip, u, o = {}) => { s3.setScalar(Mu.K * (o.s || 1)); e3.set(o.cae || 0, r, 0); q4.setFromEuler(e3); p3.set(x, y, z); m4.compose(p3, q4, s3); tr.pon(m4, clip, u, o.ojos, o.br); };
let ns = 0; const sombra = (x, y, z, e = 1) => { if (ns < 160) { m4.makeScale(e, 1, e); m4.setPosition(x, y + .02, z); sombras.setMatrixAt(ns++, m4); } };
function gente0() {
  const D = W.datos, S = (m, i) => D.asientos.filter(s => s.mesa === m)[i], cl = [['hombre-mayor', S('entrada_3', 0)], ['hombre-gordo', S('entrada_6', 1)], ['mujer-delgada', S('banco_2', 0)], ['hombre-delgado', S('entrada_5', 0)], ['hombre', S('derecha_2', 0)]];
  for (const [id, s] of cl) if (s) { const t = new Mu.Tropa(Mu.sentado(id), false, { sentado: Mu.N.sentado }, 1); sc.add(t.m); gente.push({ t, s: 'denbeer', p: s.p, r: s.r, clip: 'sentado', T: 4 }); }
  const cam1 = new Mu.Tropa(Mu.camarero('hombre'), false, { quieto: Mu.N.quieto }, 2), cam2 = new Mu.Tropa(Mu.camarero('mujer-delgada'), false, { quieto: Mu.N.quieto }, 1); sc.add(cam1.m, cam2.m); D.camareros.forEach((c, i) => gente.push({ t: i === 1 ? cam2 : cam1, s: 'denbeer', p: c.p, r: c.r, clip: 'quieto', T: 3.4, di: () => L.cam[i] }));
  ['mujer-mayor', 'hombre-mayor', 'mujer'].forEach((id, i) => { const t = new Mu.Tropa(Mu.P.find(p => p.id === id), false, { quieto: Mu.N.quieto }, 1); sc.add(t.m); const c = D.iglesia[i]; gente.push({ t, s: 'catedral', p: c.p, r: c.r, clip: 'quieto', T: 3.4, di: () => NL[i] }); });
}
function etiqueta(j) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = COL[j.slot]; x.beginPath(); x.moveTo(20, 6); x.arcTo(250, 6, 250, 58, 14); x.arcTo(250, 58, 6, 58, 14); x.arcTo(6, 58, 6, 6, 14); x.arcTo(6, 6, 250, 6, 14); x.fill(); x.fillStyle = '#fff'; x.font = '700 32px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.jug[j.c], 128, 33, 230); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false, depthTest: false, transparent: true })); s.renderOrder = 9; return s; }
const dib = new Map(); // muñeco de cada jugador
function muneco(j) { let d = dib.get(j.uid); const k = j.c + '|' + j.slot; if (d && d.k === k) return d; if (d) { sc.remove(d.m.g); if (d.e) sc.remove(d.e); } d = { k, m: new Mu.Jugador(Mu.P[j.c]), a: j.a, kk: j.k, ga: 9, gk: 9 }; sc.add(d.m.g); if (j.uid !== uid) { d.e = etiqueta(j); sc.add(d.e); } dib.set(j.uid, d); return d; }
let tp = 0, sitio = null, luz = 0;
function dibuja(dt) {
  tp += dt; ns = 0; sitio = W.tick(dt, yo.dentro ? yo.x : cam.position.x, yo.dentro ? yo.z : cam.position.z); for (const t of tropas) t.vacia(); for (const t of lejos) t.vacia(); const mx = -Math.sin(cam.rotation.y), mz = -Math.cos(cam.rotation.y); for (const g of gente) g.t.vacia();
  const inv = !N.host;
  for (const z of G.zom.values()) { if (inv && z.tx !== undefined) { const k = Math.min(1, dt * 9); z.x += (z.tx - z.x) * k; z.z += (z.tz - z.z) * k; z.r += giroA(z.r, z.tr) * k; z.t += dt; } z.br = Math.max(0, (z.br || 0) - dt); const br = z.br / .16; z.m = z.m || Math.random(); const d = hyp(z.x - cam.position.x, z.z - cam.position.z); if (d > 170 || d > 4 && (z.x - cam.position.x) * mx + (z.z - cam.position.z) * mz < 0) continue; const t = (d > 13 ? lejos : tropas)[z.tipo];
    if (z.st === 4) { if (!z.pum) { z.pum = 1; salpica(z.x, 1.1, z.z, 0, 0, 14); } const c = Math.min(1, z.t / .45), f = lim((z.t - 2.6) / 1.2, 0, 1); pon(t, z.x, .1 * c - f * .5, z.z, z.r, 'golpe', .45, { cae: -PI / 2 * c * c, br }); if (f < 1) sombra(z.x, 0, z.z, 1.3 * (1 - f)); continue; }
    if (z.st === 3) pon(t, z.x, 0, z.z, z.r, 'golpe', z.t / (z.para || .7), { ojos: z.corre, br }); else if (z.st === 2) pon(t, z.x, 0, z.z, z.r, 'morder', Math.min(.98, z.t / .9), { ojos: z.corre, br });
    else if (z.v < .12) pon(t, z.x, 0, z.z, z.r, 'quieto', tp / 2.4 + z.m, { ojos: z.corre && z.j, br }); else { const c = z.v > 2.6 ? 'correr' : 'andar', C = t.C[c]; z.m += dt * z.v / (C.v * C.T); pon(t, z.x, 0, z.z, z.r, c, z.m, { ojos: z.corre && z.j, br }); } sombra(z.x, 0, z.z); }
  const zI = sitio && sitio.id; for (const g of gente) if ((g.s === zI || g.s === 'denbeer' && W.zona('denbeer').visible) && hyp(g.p[0] - cam.position.x, g.p[2] - cam.position.z) > 1.3) { const f = W.suelo(g.p[0], g.p[2]); pon(g.t, g.p[0], (g.s === 'catedral' ? f : .06), g.p[2], g.r, g.clip, tp / g.T + g.p[0]); if (g.clip === 'quieto') sombra(g.p[0], .06, g.p[2]); }
  for (const t of tropas) t.fin(); for (const t of lejos) t.fin(); for (const g of gente) g.t.fin();
  const vi = new Set(); for (const j of G.jug.values()) { if (!j.dentro) continue; vi.add(j.uid); const d = muneco(j), soy = j.uid === uid; if (soy) { d.m.pose({ x: yo.x, y: yo.y, z: yo.z, r: yo.r, v: yo.v, cr: yo.cr, ga: yo.ga, gk: yo.gk, down: j.down > 0 }, dt, tp); sombra(yo.x, yo.y, yo.z); d.x = yo.x; d.z = yo.z; continue; }
    const X = inv ? j.tx : j.x, Z = inv ? j.tz : j.z; if (d.x === undefined || hyp(d.x - X, d.z - Z) > 5) { d.x = X; d.z = Z; d.r = j.r; d.v = 0; } const k = Math.min(1, dt * 10); d.x += (X - d.x) * k; d.z += (Z - d.z) * k; d.r += giroA(d.r, j.r) * k; d.v += (j.v - d.v) * k; if (inv) { j.x = d.x; j.z = d.z; } if (d.a !== j.a) { d.a = j.a; d.ga = 0; } if (d.kk !== j.k) { d.kk = j.k; d.gk = 0; } d.ga += dt; d.gk += dt; const y = W.suelo(d.x, d.z); d.m.pose({ x: d.x, y, z: d.z, r: d.r, v: d.v, cr: j.cr, ga: d.ga, gk: d.gk, down: j.down > 0 }, dt, tp); sombra(d.x, y, d.z); const D = hyp(d.x - cam.position.x, d.z - cam.position.z), e = lim(D * .11, .5, 6); d.e.position.set(d.x, y + 2.05 + e * .12, d.z); d.e.scale.set(e, e / 4, 1); }
  for (const [k, d] of dib) if (!vi.has(k)) { sc.remove(d.m.g); if (d.e) sc.remove(d.e); dib.delete(k); }
  sombras.count = ns; sombras.instanceMatrix.needsUpdate = true;
  for (const o of gotas) if (o.visible) { const u = o.userData; u.t += dt; if (o.position.y > .03) { u.v[1] -= 9 * dt; o.position.x += u.v[0] * dt; o.position.y = Math.max(.03, o.position.y + u.v[1] * dt); o.position.z += u.v[2] * dt; } else o.scale.y = .25; if (u.t > 2.5) o.visible = false; }
  // cámara detrás del jugador, sin meterse en las paredes
  if (yo.dentro) { const d0 = sitio ? 2.5 : 4.1, h = yo.y + (yo.cr ? 1.15 : 1.62), sx = Math.cos(yaw) * -.34, sz = Math.sin(yaw) * .34, bx = yo.x + (W.alto(yo.x + sx, yo.z + sz) ? 0 : sx), bz = yo.z + (W.alto(yo.x + sx, yo.z + sz) ? 0 : sz), cp = Math.cos(pit), dx = -Math.sin(yaw) * cp, dz = -Math.cos(yaw) * cp; const f = W.recta(bx, bz, bx + dx * d0, bz + dz * d0, true); const D = Math.max(.35, d0 * f - (f < 1 ? .22 : 0)); camD += (D - camD) * (D < camD ? 1 : Math.min(1, dt * 4)); let y = h + Math.sin(pit) * camD + .12; const techo = sitio ? sitio.id === 'catedral' ? 20 : 2.75 : 50; y = lim(y, .25, techo); cam.position.set(bx + dx * camD, y, bz + dz * camD); cam.rotation.set(-pit, yaw + PI, 0, 'YXZ'); const y0 = dib.get(uid); if (y0) y0.m.g.visible = camD > .75; }
  else { const a = tp * .03 + 2.2; cam.position.set(-6 + Math.cos(a) * 26, 9, -4 + Math.sin(a) * 22); cam.lookAt(-20, innerWidth < innerHeight ? -1 : 5, -20); }
  const lu = sitio && yo.dentro ? 1 : 0; luz += (lu - luz) * Math.min(1, dt * 4); hemi.color.setRGB(lerpv(.74, 1.02, luz), lerpv(.86, .92, luz), lerpv(1.12, .76, luz)); hemi.groundColor.setRGB(lerpv(.4, .6, luz), lerpv(.43, .5, luz), lerpv(.52, .4, luz)); sol.color.setRGB(1, lerpv(.8, .86, luz), lerpv(.62, .7, luz)); sol.intensity = lerpv(.62, .35, luz);
  cielo.position.copy(cam.position); nieve.visible = luz < .5; if (nieve.visible) { const P = nieve.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) - dt * 1.1; P.setY(i, y < 0 ? 12 : y); P.setX(i, P.getX(i) + Math.sin(tp + i) * dt * .2); } P.needsUpdate = true; nieve.position.set(Math.round(cam.position.x), Math.max(0, cam.position.y - 6), Math.round(cam.position.z)); }
  ren.render(sc, cam);
}
const lerpv = (a, b, k) => a + (b - a) * k; let camD = 2.5;

/* ---------- pantalla ---------- */
let ac = null; const suena = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { } };
function tono(f, v, d, tipo = 'triangle') { if (!ac || ac.state !== 'running') return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(35, f * .4), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .06); }
let avT = 0; const aviso = (t, s = 2.6) => { $('aviso').textContent = t; $('aviso').hidden = false; avT = s; };
const txt = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
let mini = null, hud = 0, hpA = 100, rA = 0, sA = null, grito = 0;
function pantalla(dt) {
  if (avT > 0 && (avT -= dt) <= 0) $('aviso').hidden = true; const j = G.jug.get(uid); if (!j || !yo.dentro) return; yo.hp = j.hp; yo.down = j.down;
  if (yo.hp < hpA - 1) { $('dano').style.opacity = 1; tono(70, .5, .2, 'sawtooth'); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { } } hpA = yo.hp; $('dano').style.opacity = Math.max(yo.hp < 30 ? .35 : 0, $('dano').style.opacity - dt * 2);
  if ((hud += dt) < .1) return; hud = 0; let q = 0, cer = 99; for (const z of G.zom.values()) if (z.hp > 0) { q++; if (z.j) cer = Math.min(cer, hyp(z.x - yo.x, z.z - yo.z)); } if (cer < 14 && performance.now() - grito > 2600) { grito = performance.now(); tono(85 + Math.random() * 40, .14 * (1 - cer / 16), .7, 'sawtooth'); }
  $('vida').style.width = yo.hp + '%'; $('aire').style.width = yo.aire * 100 + '%'; $('aire').style.background = yo.agot ? '#e0472f' : ''; txt('ronda', `${L.ronda} ${Math.max(1, G.ronda)}`); txt('quedan', q ? `${L.quedan} ${q}` : '');
  const s = sitio ? sitio.n : L.plaza; txt('lugar', s); if (sitio !== sA) { if (sitio && sitio.id === 'catedral') aviso(L.santu); if (sitio && sitio.id === 'denbeer' && yo.hp < 80) aviso(L.cura); sA = sitio; }
  if (G.ronda > rA) { rA = G.ronda; aviso(L.nueva + G.ronda, 3); tono(320, .3, .5); }
  txt('grande', yo.down > 0 ? L.caido : !q && G.ronda ? L.limpia : ''); txt('chico', !N.on ? L.perd : yo.down > 0 ? L.vuelve + Math.ceil(yo.down) : !q && G.pausa > 0 ? (G.ronda ? L.prox : L.prim) + Math.ceil(G.pausa) : ''); $('centro').hidden = !$('grande').textContent && !$('chico').textContent;
  const J = [...G.jug.values()].filter(j => j.dentro).sort((a, b) => a.slot - b.slot), h = J.map(j => `<li style="--c:${COL[j.slot]}"><b>${j.uid === uid ? L.tu : L.jug[j.c]}</b><span>${j.kills}</span><i><u style="width:${j.hp}%"></u></i></li>`).join(''); if ($('equipo').dataset.h !== h) { $('equipo').innerHTML = h; $('equipo').dataset.h = h; }
  const p = cercaP(); $('bD').hidden = !p; if (p) txt('bDt', p.llave ? L.llave : p.to ? L.cerrar : L.abrir);
  let di = ''; for (const g of gente) if (g.di && (sitio && sitio.id === g.s) && hyp(g.p[0] - yo.x, g.p[2] - yo.z) < 2.8) di = g.di(); txt('dice', di); $('dice').hidden = !di || !$('ayuda').hidden || !$('centro').hidden; mapa(q);
}
function mapa(q) {
  if (!mini) mini = W.minimapa(); const c = $('mapa'), g = c.getContext('2d'), S = c.width, k = 2.1 / mini.e * mini.e, e = S / 62; g.save(); g.clearRect(0, 0, S, S); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, 7); g.clip(); g.fillStyle = '#424f64'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.rotate(yaw + PI); g.scale(e, e); g.translate(-yo.x, -yo.z); g.imageSmoothingEnabled = false; g.drawImage(mini.c, mini.x0, mini.z0, mini.c.width / mini.e, mini.c.height / mini.e);
  const pto = (x, z, r, f) => { const dx = x - yo.x, dz = z - yo.z, l = hyp(dx, dz), m = 28.5; if (l > m) { x = yo.x + dx / l * m; z = yo.z + dz / l * m; } g.fillStyle = f; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  for (const z of G.zom.values()) if (z.hp > 0 && (hyp(z.x - yo.x, z.z - yo.z) < 28 || q <= 5)) pto(z.x, z.z, z.j ? 1.5 : 1.15, z.j ? '#e0261a' : '#3d8a2c'); for (const j of G.jug.values()) if (j.dentro && j.uid !== uid) pto(j.x, j.z, 1.9, COL[j.slot]); g.restore(); g.save(); g.translate(S / 2, S / 2); g.fillStyle = '#fff'; g.strokeStyle = '#14233a'; g.lineWidth = 3; g.rotate(yaw - yo.r); g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore(); }
function idioma() { document.documentElement.lang = L === TX.es ? 'es' : 'en'; document.title = L.t; for (const [i, k] of [['tit', 't'], ['bGt', 'gol'], ['bPt', 'pat'], ['bCt', 'cor'], ['bAt', 'aga'], ['invita', 'invita'], ['cierra', 'cierra'], ['qrT', 'qr'], ['copia', 'copia'], ['ayuda', 'ay']]) txt(i, L[k]); txt('idioma', L === TX.es ? 'English' : 'Español'); document.querySelectorAll('#quien span').forEach((s, i) => { s.textContent = L.jug[i]; }); dib.forEach((d, k) => { sc.remove(d.m.g); if (d.e) sc.remove(d.e); }); dib.clear(); ui(); }
function ui() {
  if (yo.dentro) return; txt('red', N.lleno ? L.lleno : !N.on ? L.con : N.host ? L.host : L.dentro); document.querySelectorAll('#quien button').forEach((b, i) => { const o = cogido(i, uid); if (o && yo.c === i) yo.c = -1; b.disabled = o; b.lastChild.textContent = o ? L.ocup : L.jug[i]; }); document.querySelectorAll('#quien button').forEach((b, i) => b.setAttribute('aria-pressed', i === yo.c)); $('ok').disabled = yo.c < 0 || !N.on || !W.listo; txt('ok', !W.listo ? L.carga : yo.c < 0 ? L.elige : L.entrar); $('qrL').hidden = N.lleno; }
N.ev.ui = ui; setInterval(() => { if (!yo.dentro) ui(); }, 700);
function entra() { if ($('ok').disabled) return; suena(); const j0 = G.jug.get(uid); yo.dentro = true; const p = salida(j0 ? j0.slot : 0); if (N.host) { const j = ficha(uid, yo.c); const p = salida(j.slot); if (!j.vino) { yo.x = p[0]; yo.z = p[2]; } j.vino = 1; } else { yo.x = p[0]; yo.z = p[2]; const j = { uid, slot: 0, c: yo.c, hp: 100, down: 0, kills: 0, dentro: true, x: yo.x, z: yo.z, salto: -1 }; if (!j0) G.jug.set(uid, j); N.manda({ t: 'j', c: yo.c }); }
  yo.r = yaw = W.datos.th + PI + Math.PI * 0; yaw = Math.atan2(W.puertas.find(p => p.id === 'db_Calle').c[0] - yo.x, W.puertas.find(p => p.id === 'db_Calle').c[2] - yo.z); yo.r = yaw; camD = 1.5; hpA = 100; rA = 0; $('lobby').hidden = true; $('hud').hidden = false; $('ayuda').hidden = false; setTimeout(() => { $('ayuda').hidden = true; }, 9000); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } }
$('ok').onclick = entra; $('idioma').onclick = () => { L = L === TX.es ? TX.en : TX.es; guarda('plaza-idioma', L === TX.es ? 'es' : 'en'); idioma(); }; $('invita').onclick = () => { $('caja').hidden = false; }; $('cierra').onclick = () => { $('caja').hidden = true; }; $('copia').onclick = async () => { try { await navigator.clipboard.writeText(enlace()); txt('copia', L.copiado); } catch (e) { prompt('', enlace()); } setTimeout(() => txt('copia', L.copia), 2000); };
{ const q = qrcode(0, 'M'); q.addData(enlace()); q.make(); const n = q.getModuleCount(); for (const id of ['qrL', 'qrG']) { const c = $(id), k = 6, g = c.getContext('2d'); c.width = c.height = (n + 6) * k; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#14233a'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) g.fillRect((j + 3) * k, (i + 3) * k, k, k); } }

/* ---------- arranque ---------- */
let esc = Math.min(devicePixelRatio || 1, 1.6), fpsN = 0, fpsT = 0; function tam() { const w = innerWidth, h = innerHeight; ren.setPixelRatio(esc); ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 58; cam.updateProjectionMatrix(); } addEventListener('resize', tam);
let ult = 0; function paso(dt) { if (yo.dentro) anda(dt); if (N.host || !N.on && yo.dentro) { const j = G.jug.get(uid); if (j && yo.dentro) { j.dentro = true; if (!(j.down > 0)) { j.x = yo.x; j.z = yo.z; } j.r = yo.r; j.v = yo.v; j.cr = yo.cr; j.a = yo.a; j.k = yo.k; } if (N.host) simula(dt); } envia(dt); }
function bucle(ms) { requestAnimationFrame(bucle); const dt = Math.min(.1, (ms - ult) / 1000 || .016); ult = ms; paso(dt); pantalla(dt); dibuja(dt); fpsN++; fpsT += dt; if (fpsT > 3) { const f = fpsN / fpsT; window.FPS = f; if (yo.dentro && f < 27 && esc > .75) { esc = Math.max(.75, esc * .85); tam(); } fpsN = fpsT = 0; } }
async function empieza() {
  if (!ren.capabilities.isWebGL2 || !window.DecompressionStream) { txt('msg', L.nav); return; } tam();
  const tm = []; { ren.setPixelRatio(1); ren.setSize(144, 144, false); const s = new T.Scene(), c = new T.PerspectiveCamera(20, 1, .1, 50); s.background = col('#cfe6f5'); s.add(new T.HemisphereLight(0xffffff, 0xc8c0b8, .85), (() => { const d = new T.DirectionalLight(0xffffff, .35); d.position.set(1, 2, 3); return d; })()); for (const p of Mu.P) { const j = new Mu.Jugador(p); j.g.scale.setScalar(1); j.po.visible = false; s.add(j.g); j.pose({ x: 0, y: 0, z: 0, r: -.25, v: 0, ga: 9, gk: 9 }, .016, 0); const y = 4.68 * (p.s || 1); c.position.set(0, y + .3, 7); c.lookAt(0, y, 0); ren.render(s, c); tm.push(cv.toDataURL('image/png')); s.remove(j.g); } tam(); }
  $('quien').innerHTML = tm.map((t, i) => `<button data-i="${i}"><img alt="" src="${t}"><span></span></button>`).join(''); $('quien').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { yo.c = +b.dataset.i; ui(); } }; idioma(); $('lobby').hidden = false; $('msg').hidden = true; N.empieza(sala, uid);
  try { await W.carga(sc, f => { if (!W.listo) $('barra').style.width = f * 100 + '%'; }); for (const p of Mu.P) { const t = new Mu.Tropa(p, true, Mu.Z, 40); tropas.push(t); sc.add(t.m); const l = new Mu.Tropa(p, true, Mu.Z, 64, t); lejos.push(l); sc.add(l.m); } gente0(); } catch (e) { console.error(e); txt('msg', L.err); $('msg').hidden = false; $('lobby').hidden = true; return; }
  $('carga').hidden = true; ui(); if (self.PRUEBA) self.PRUEBA = { yo, G, W, N, REG, Mu, paso, dibuja, pantalla, entra, ui, ataca, usa, ren, cam, tropas, simula, ficha, mira: (y, p) => { yaw = y; pit = p; }, get yaw() { return yaw; }, sc }; else requestAnimationFrame(bucle);
}
empieza();
}
