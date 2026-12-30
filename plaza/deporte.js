// Habilidades, armas y objetos: aquí están todos los valores del juego de rol. También dibuja los objetos (tienda, suelo y lo que vuela).
// Las reglas, explicadas, están en REGLAS.md.
window.Deporte = (() => {
  const T = window.THREE, PI = Math.PI, col = c => new T.Color(c).convertSRGBToLinear(), lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- habilidades: 0 fuerza, 1 destreza, 2 constitución, 3 inteligencia, 4 suerte ---------- */
  // BASE es el valor con el que todo queda como antes de que hubiera habilidades
  const BASE = 12, MIN = 4, DADO = [11, 30], LIBRES = 5;
  const H = {
    carga: f => 15 + .5 * f.hab[0] + (f.pue.mochila ? 10 : 0),                                       // kilos
    vel: f => lim(1 + .008 * (f.hab[1] - BASE), .9, 1.3) * (f.pue.zapa ? 1.1 : 1),                    // veces la velocidad de siempre
    oido: f => lim(1 - .012 * (f.hab[1] - BASE), .4, 1.1),                                           // veces la distancia a la que te oyen
    aguante: f => 1 + .04 * (f.hab[2] - BASE),                                                       // veces los toques y la curación
    venda: f => Math.min(100, 40 * (1 + .03 * (f.hab[3] - BASE))),                                   // vida que da una venda
    suerte: f => Math.min(1.9, 1 + .04 * (f.hab[4] - BASE)),                                         // veces la probabilidad de encontrar algo
    recibe: f => (f.pue.casco ? .9 : 1) * (f.pue.espin ? .9 : 1) };                                  // parte del daño que te llega
  // experiencia en total para llegar a cada nivel: hasta el 20, la de Dragones y Mazmorras; después, un 25 % más cada vez, como en Diablo 2
  const TOTAL = [0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
  while (TOTAL.length < 101) TOTAL.push(Math.round(TOTAL[TOTAL.length - 1] * 1.25 / 1000) * 1000);
  const TOPE = 99, nivel = n => TOTAL[Math.min(n, TOPE) + 1] - TOTAL[Math.min(n, TOPE)], nivelV = n => 100 + 50 * (n - 1); // para pasar del nivel n al siguiente; nivelV: como era antes
  // los zombies tienen el nivel de la ronda: experiencia que dan (Dragones y Mazmorras), vida y veces el daño (Risk of Rain 2)
  const EXP = [50, 100, 200, 450, 700, 1100, 1800, 2300, 2900, 3900, 5000, 5900, 7200, 8400, 10000, 11500, 13000, 15000, 18000, 20000, 22000, 25000];
  const zombie = r => { r = Math.max(1, r | 0); return { exp: r > EXP.length ? 25000 + 3000 * (r - EXP.length) : EXP[r - 1], vida: 60 + 18 * (r - 1), dano: 1 + .2 * (r - 1) }; };

  /* ---------- armas ---------- */
  // alcance en metros, arco a cada lado, cada: segundos entre golpes, da: cuándo llega el golpe, para y echa: lo que frena y empuja, hab y min: habilidad que usa y mínimo.
  // dist: lo que se dispara o se lanza. v: metros por segundo, g: cuánto cae, muni: qué gasta, atra: zombies que alcanza
  const armas = [
    { k: 'punos', mod: 'puno', dano: 10, hab: 0, alcance: 1.5, arco: PI / 5, cada: .55, da: .18, para: .45, echa: .3 },
    { k: 'porra', mod: 'golpe', dano: 20, hab: 0, alcance: 2, arco: PI / 3, cada: .9, da: .33, para: .6, echa: .5 },
    { k: 'cad', mod: 'golpe', dano: 30, hab: 0, alcance: 2.7, arco: PI / 3, cada: 1.25, da: .45, para: .7, echa: .6 },
    { k: 'raqueta', mod: 'golpe', dano: 12, hab: 0, alcance: 2, arco: PI / 3, cada: .7, da: .3, para: .5, echa: .4 },
    { k: 'hockey', mod: 'golpe', dano: 25, hab: 0, min: 16, alcance: 2.8, arco: PI / 3, cada: 1.1, da: .36, para: .65, echa: .6 },
    { k: 'mancuerna', mod: 'golpe', dano: 35, hab: 0, min: 20, alcance: 1.7, arco: PI / 4, cada: 1.2, da: .38, para: .8, echa: .7 },
    { k: 'bate', mod: 'golpe', dano: 40, hab: 0, min: 24, alcance: 2.2, arco: PI / 3, cada: 1.1, da: .36, para: .8, echa: .9 },
    { k: 'pelota', mod: 'lanza', dano: 6, hab: 1, cada: .6, para: .3, echa: .15, dist: { v: 22, g: 7, muni: 'pelota', atra: 1 } },
    { k: 'petanca', mod: 'lanza', dano: 30, hab: 0, min: 18, cada: 1, para: .7, echa: .5, dist: { v: 14, g: 9, muni: 'petanca', atra: 1 } },
    { k: 'jabalina', mod: 'lanza', dano: 45, hab: 1, min: 24, cada: 1.3, para: .9, echa: .6, dist: { v: 24, g: 7, muni: 'jabalina', atra: 1 } },
    { k: 'arco', mod: 'arco', dano: 30, hab: 1, min: 12, cada: 1.1, para: .5, echa: .3, dist: { v: 34, g: 5, muni: 'flecha', atra: 1 } },
    { k: 'arcoc', mod: 'arco', dano: 60, hab: 1, min: 30, cada: 1.2, para: .6, echa: .4, dist: { v: 48, g: 5, muni: 'flecha', atra: 1 } },
    { k: 'ballesta', mod: 'ballesta', dano: 100, hab: 1, min: 60, cada: 3, para: .8, echa: .6, dist: { v: 58, g: 4, muni: 'virote', atra: 3 } }];
  const patada = { dano: 20, hab: 0, alcance: 1.9, arco: PI / 5, cada: 1.4, da: .4, para: 1.3, echa: 1.5 };
  // con mínimo, cada punto por encima suma un 2 %; sin mínimo se cuenta desde 12, y por debajo resta
  const dano = (f, A) => A.dano * (A === armas[0] && f.pue.guantes ? 2 : 1) * (1 + .02 * (f.hab[A.hab] - (A.min || BASE)));

  /* ---------- objetos ---------- */
  // kg: lo que pesa cada paquete; paq: cuántos caben en un paquete; lote: cuántos se cogen de una vez en la tienda
  const cosas = { porra: { kg: 1 }, cad: { kg: 2 }, raqueta: { kg: 1 }, pelota: { kg: 1, paq: 12, lote: 6 }, hockey: { kg: 1 }, bate: { kg: 1 }, petanca: { kg: 2, paq: 3, lote: 3 }, mancuerna: { kg: 8 }, casco: { kg: 1 }, espin: { kg: 1 }, guantes: { kg: 1 }, zapa: { kg: 1 },
    arco: { kg: 1 }, flecha: { kg: 1, paq: 12, lote: 12 }, arcoc: { kg: 3 }, ballesta: { kg: 4 }, virote: { kg: 1, paq: 12, lote: 12 }, jabalina: { kg: 1, paq: 1, lote: 2 }, mochila: { kg: 1 }, linterna: { kg: 1 }, ve: { kg: 1, paq: 20, lote: 2 }, bebida: { kg: 0 } };
  armas.forEach((A, i) => { if (cosas[A.k]) cosas[A.k].arma = i; }); const claves = Object.keys(cosas), suelta = new Set(['flecha', 'virote', 'pelota', 'petanca', 'jabalina']), porRonda = new Set(['ve', 'bebida']); // las primeras se recogen del suelo al pasar; las otras se cogen en la tienda una vez por ronda
  // lo que se pone: solo sirve si se lleva puesto. El número es su sitio en lo que se envía a los demás
  const pone = { mochila: 1, casco: 4, espin: 8, guantes: 16, zapa: 32 }, puesto = f => Object.keys(pone).reduce((s, k) => s | (f.pue[k] ? pone[k] : 0), 0);
  const pesa = (k, n) => !(n > 0) ? 0 : Math.ceil(n / (cosas[k].paq || 1)) * cosas[k].kg, peso = f => claves.reduce((s, k) => s + pesa(k, f.inv[k]), 0);
  const cabe = (f, k, n = 1) => peso(f) - pesa(k, f.inv[k]) + pesa(k, (f.inv[k] || 0) + n) <= H.carga(f);
  const puede = (f, a) => { const A = armas[a]; return !!A && (!A.min || f.hab[A.hab] >= A.min); }, tiene = (f, a) => a === 0 || !!armas[a] && f.inv[armas[a].k] > 0 && puede(f, a);
  // por qué no se puede coger algo de la tienda: null si se puede
  function falta(f, k, ronda) { const c = cosas[k], A = armas[c.arma]; if (A && !puede(f, c.arma)) return { m: 'hab', hab: A.hab, min: A.min, hay: f.hab[A.hab] }; if (porRonda.has(k) && f.tom[k] === ronda + 1) return { m: 'ronda' }; if (k === 'bebida') return null; if ((f.inv[k] || 0) >= (c.lote || 1)) return { m: 'ya' }; if (!cabe(f, k, c.lote || 1)) return { m: 'peso' }; return null; }

  /* ---------- la ficha de un jugador ---------- */
  const nueva = (dad, hab) => ({ dad: dad || [12, 24, 24], hab: hab || [12, 12, 12, 12, 12], lib: 0, e: 2, xp: 0, niv: 1, inv: { porra: 1 }, pue: {}, tom: {}, zo: 1 });
  const ent = (v, a, b) => Number.isFinite(v) ? lim(Math.round(v), a, b) : a;
  function sana(f) { if (!f || !Array.isArray(f.hab) || f.hab.length !== 5 || !f.inv) return null; const o = nueva((f.dad || []).slice(0, 3).map(v => ent(v, ...DADO)), f.hab.map(v => ent(v, MIN, 999))); o.lib = ent(f.lib, 0, 999); o.zo = ent(f.zo || 1, 1, 9); o.niv = ent(f.niv, 1, TOPE); { const n = nivel(o.niv); o.xp = Math.min(n - 1, f.e === 2 ? ent(f.xp, 0, n) : Math.floor(ent(f.xp, 0, 1e6) / nivelV(o.niv) * n)); } // una ficha de antes conserva el nivel y la parte que llevaba del siguiente
    o.inv = {}; for (const k of claves) if (f.inv[k] > 0) o.inv[k] = ent(f.inv[k], 0, 99); for (const k in pone) if (o.inv[k] && (!f.pue || f.pue[k])) o.pue[k] = 1; for (const k of porRonda) if (f.tom && f.tom[k] > 0) o.tom[k] = ent(f.tom[k], 0, 1e6); return o; }
  function gana(f, n) { let s = 0; f.xp += n; while (f.niv < TOPE && f.xp >= nivel(f.niv)) { f.xp -= nivel(f.niv); f.niv++; f.hab = f.hab.map(v => v + 1); f.lib += LIBRES; s++; } if (f.niv >= TOPE) f.xp = Math.min(f.xp, nivel(TOPE) - 1); return s; }

  /* ---------- textos ---------- */
  const NOM = { es: { hab: ['Fuerza', 'Destreza', 'Constitución', 'Inteligencia', 'Suerte'], punos: 'Puños', porra: 'Porra', cad: 'Cadena de bici', raqueta: 'Raqueta de tenis', pelota: 'Pelotas de tenis', hockey: 'Palo de hockey', bate: 'Bate de béisbol', petanca: 'Bolas de petanca', mancuerna: 'Mancuerna', casco: 'Casco', espin: 'Espinilleras', guantes: 'Guantes de boxeo', zapa: 'Zapatillas de correr', arco: 'Arco básico', flecha: 'Flechas', arcoc: 'Arco de competición', ballesta: 'Ballesta', virote: 'Virotes', jabalina: 'Jabalinas', mochila: 'Mochila', linterna: 'Linterna', ve: 'Vendas', bebida: 'Bebida deportiva' },
    en: { hab: ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Luck'], punos: 'Fists', porra: 'Baton', cad: 'Bike chain', raqueta: 'Tennis racket', pelota: 'Tennis balls', hockey: 'Hockey stick', bate: 'Baseball bat', petanca: 'Petanque balls', mancuerna: 'Dumbbell', casco: 'Helmet', espin: 'Shin guards', guantes: 'Boxing gloves', zapa: 'Running shoes', arco: 'Basic bow', flecha: 'Arrows', arcoc: 'Competition bow', ballesta: 'Crossbow', virote: 'Bolts', jabalina: 'Javelins', mochila: 'Backpack', linterna: 'Torch', ve: 'Bandages', bebida: 'Sports drink' } };
  const CORTO = { es: ['Puños', 'Porra', 'Cadena', 'Raqueta', 'Hockey', 'Mancuerna', 'Bate', 'Pelota', 'Petanca', 'Jabalina', 'Arco', 'Arco C.', 'Ballesta'], en: ['Fists', 'Baton', 'Chain', 'Racket', 'Hockey', 'Dumbbell', 'Bat', 'Ball', 'Petanque', 'Javelin', 'Bow', 'Comp. bow', 'Crossbow'] };
  const nom = (k, l) => NOM[l][k], n0 = v => String(Math.round(v)), pct = v => (v < 0 ? '−' : '+') + Math.abs(Math.round(v * 100)) + ' %';
  // qué hace un objeto, con los números de quien lo mira
  function hace(k, f, l, vida = 60) { const e = l === 'es', a = cosas[k].arma; if (a !== undefined) { const A = armas[a], d = puede(f, a) ? dano(f, A) : A.dano, g = Math.ceil((vida - .001) / Math.max(1, d)); return (e ? `${n0(d)} de daño: mata en ${g} ${g > 1 ? 'golpes' : 'golpe'}` : `${n0(d)} damage: kills in ${g} ${g > 1 ? 'hits' : 'hit'}`) + (k === 'ballesta' ? (e ? '. Atraviesa hasta 3 zombies' : '. Goes through up to 3 zombies') : '') + (k.startsWith('arco') ? (e ? '. Usa flechas' : '. Uses arrows') : k === 'ballesta' ? (e ? '. Usa virotes' : '. Uses bolts') : ''); }
    return ({ casco: ['Puesto: 10 % menos de daño', 'Worn: 10% less damage'], espin: ['Puestas: 10 % menos de daño', 'Worn: 10% less damage'], guantes: ['Puestos: los puñetazos hacen el doble de daño', 'Worn: punches do double damage'], zapa: ['Puestas: 10 % más de velocidad', 'Worn: 10% more speed'], flecha: ['Para los arcos. Se recuperan', 'For the bows. You can get them back'], virote: ['Para la ballesta. Se recuperan', 'For the crossbow. You can get them back'], mochila: ['Puesta: cargas 10 kg más', 'Worn: carry 10 kg more'], linterna: ['Alumbra delante de ti', 'Lights the way ahead'], ve: [`Cada una cura ${n0(H.venda(f))} de vida`, `Each one heals ${n0(H.venda(f))}`], bebida: ['Recuperas todo el aire', 'Full stamina'] })[k][e ? 0 : 1]; }
  // qué hace cada habilidad con esos puntos
  function efecto(i, f, l, dz = 1) { const e = l === 'es', p = armas[1], v = H.vel({ ...f, pue: {} }) - 1; return [() => e ? `Porra: ${n0(dano(f, p))} de daño. Cargas ${H.carga(f)} kg` : `Baton: ${n0(dano(f, p))} damage. Carry ${H.carga(f)} kg`, () => (e ? `Velocidad ${pct(v)}. Ruido ${pct(H.oido(f) - 1)}` : `Speed ${pct(v)}. Noise ${pct(H.oido(f) - 1)}`), () => e ? `Aguantas ${(10 * H.aguante(f) / dz).toFixed(1).replace('.0', '').replace('.', ',')} toques. Curación ${pct(H.aguante(f) - 1)}` : `Take ${(10 * H.aguante(f) / dz).toFixed(1).replace('.0', '')} hits. Healing ${pct(H.aguante(f) - 1)}`, () => e ? `Cada venda cura ${n0(H.venda(f))} de vida` : `Each bandage heals ${n0(H.venda(f))}`, () => e ? `Encuentras algo en ${n0(50 * H.suerte(f))} de cada 100 zombies` : `Find something on ${n0(50 * H.suerte(f))} of 100 zombies`][i](); }

  /* ---------- modelos, en metros: el mango en el origen y lo largo hacia +z ---------- */
  const V = (x, y, z) => new T.Vector3(x, y, z), geo = {};
  function modelo(k) {
    if (geo[k]) return geo[k]; const p = [], n = [], c = [], M4 = () => new T.Matrix4();
    const mete = (g, f, m) => { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); const q = col(f), P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(q.r, q.g, q.b); } };
    const tubo = (r0, r1, f, a, b, s = 7) => mete(new T.CylinderGeometry(r1, r0, a.distanceTo(b), s), f, M4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
    const caja = (w, h, d, f, x, y, z) => mete(new T.BoxGeometry(w, h, d), f, M4().makeTranslation(x, y, z)), bola = (r, f, x, y, z, s = 10, e = [1, 1, 1]) => mete(new T.SphereGeometry(r, s, s * .7 | 0), f, M4().makeTranslation(x, y, z).scale(V(...e)));
    const curva = (f, r, pts) => pts.slice(1).forEach((q, i) => tubo(r, r, f, V(...pts[i]), V(...q), 6)), flecha = (l, f, pl) => { tubo(.008, .008, f, V(0, 0, 0), V(0, 0, l), 5); tubo(.016, .001, '#aeb7bf', V(0, 0, l), V(0, 0, l + .05), 5); for (let i = 0; i < 3; i++) { const a = i * 2.094; mete(new T.BoxGeometry(.004, .05, .12), pl, M4().makeRotationZ(a).multiply(M4().makeTranslation(0, .028, .08))); } };
    ({ raqueta() { tubo(.018, .018, '#1d2a44', V(0, 0, -.06), V(0, 0, .2)); for (const s of [-1, 1]) tubo(.012, .012, '#d8402f', V(0, 0, .2), V(0, s * .08, .36)); const g = new T.TorusGeometry(.14, .014, 5, 18); g.rotateY(PI / 2); g.scale(1, 1, 1.25); g.translate(0, 0, .52); mete(g, '#d8402f'); for (let i = -4; i < 5; i++) { const w = Math.sqrt(1 - (i / 5) ** 2); caja(.003, .28 * w, .003, '#f2f0e4', 0, 0, .52 + i * .034); caja(.003, .003, .35 * w, '#f2f0e4', 0, i * .027, .52); } },
      pelota() { bola(.045, '#cfe23a', 0, 0, 0); }, petanca() { bola(.05, '#aab3bb', 0, 0, 0, 12); const g = new T.TorusGeometry(.05, .003, 4, 20); mete(g, '#5b646d'); },
      hockey() { tubo(.017, .017, '#f0c53a', V(0, 0, -.08), V(0, 0, .25)); tubo(.015, .017, '#20242c', V(0, 0, .25), V(0, 0, .82)); curva('#20242c', .02, [[0, 0, .82], [0, -.02, .89], [0, -.08, .93], [0, -.15, .91]]); },
      bate() { tubo(.03, .03, '#2a1c12', V(0, 0, -.09), V(0, 0, -.06)); tubo(.016, .016, '#2a1c12', V(0, 0, -.06), V(0, 0, .2)); tubo(.017, .037, '#c98f4e', V(0, 0, .2), V(0, 0, .55), 9); tubo(.037, .035, '#c98f4e', V(0, 0, .55), V(0, 0, .78), 9); bola(.035, '#c98f4e', 0, 0, .78, 9, [1, 1, .5]); },
      mancuerna() { tubo(.018, .018, '#b7bec5', V(-.1, 0, 0), V(.1, 0, 0)); for (const s of [-1, 1]) { tubo(.075, .075, '#23262b', V(s * .08, 0, 0), V(s * .17, 0, 0), 6); tubo(.055, .055, '#c8202f', V(s * .17, 0, 0), V(s * .176, 0, 0), 6); } },
      jabalina() { tubo(.013, .013, '#e8e4da', V(0, 0, -.85), V(0, 0, .85)); tubo(.017, .017, '#1c5fa8', V(0, 0, -.1), V(0, 0, .1)); tubo(.013, .001, '#8d959e', V(0, 0, .85), V(0, 0, 1.1)); },
      arco() { const P = []; for (let i = -6; i <= 6; i++) { const u = i / 6; P.push([0, u * .62, .04 - u * u * .22]); } curva('#8a5a30', .014, P); tubo(.02, .02, '#3a2515', V(0, -.07, .04), V(0, .07, .04)); tubo(.003, .003, '#efe9d8', V(0, -.62, -.18), V(0, .62, -.18), 4); },
      arcoc() { for (const s of [-1, 1]) { curva('#e8ecf0', .013, [[0, s * .2, .03], [0, s * .42, -.03], [0, s * .62, -.14], [0, s * .72, -.2], [0, s * .78, -.15]]); tubo(.02, .016, '#c8202f', V(0, s * .06, .05), V(0, s * .22, .03)); } tubo(.022, .022, '#17191d', V(0, -.08, .05), V(0, .08, .05)); tubo(.008, .008, '#17191d', V(0, -.1, .05), V(0, -.1, .6)); bola(.02, '#17191d', 0, -.1, .6, 8); caja(.09, .012, .012, '#17191d', -.05, .17, .06); tubo(.003, .003, '#f4d35e', V(0, -.72, -.2), V(0, .72, -.2), 4); },
      ballesta() { caja(.045, .06, .62, '#5a3a20', 0, 0, .16); caja(.04, .13, .16, '#5a3a20', 0, -.045, -.2); caja(.035, .11, .04, '#26282c', 0, -.08, .02); caja(.02, .02, .5, '#26282c', 0, .035, .2); curva('#3b4148', .015, [[-.34, .02, .26], [-.2, .02, .38], [0, .02, .43], [.2, .02, .38], [.34, .02, .26]]); tubo(.004, .004, '#efe9d8', V(-.34, .03, .26), V(0, .04, .06), 4); tubo(.004, .004, '#efe9d8', V(.34, .03, .26), V(0, .04, .06), 4); },
      flecha() { flecha(.72, '#d9b37a', '#d8402f'); }, virote() { flecha(.36, '#30343a', '#f4d35e'); },
      casco() { mete(new T.SphereGeometry(.14, 14, 8, 0, 2 * PI, 0, PI / 2), '#1c5fa8', M4().makeScale(.85, .95, 1.15)); for (const x of [-.06, 0, .06]) caja(.02, .02, .2, '#f4f4f0', x, .115, 0); caja(.2, .02, .06, '#17191d', 0, .01, .15); },
      espin() { for (const s of [-1, 1]) { mete(new T.CylinderGeometry(.065, .05, .28, 10, 1, true, -PI / 2, PI), '#f4f4f0', M4().makeTranslation(s * .09, .14, 0)); caja(.1, .03, .03, '#c8202f', s * .09, .2, .045); caja(.1, .03, .03, '#c8202f', s * .09, .07, .04); } },
      guantes() { for (const s of [-1, 1]) { bola(.085, '#c8202f', s * .1, .085, .03, 10, [.95, 1, 1.15]); bola(.035, '#c8202f', s * .04, .09, .06, 8); tubo(.055, .06, '#f4f4f0', V(s * .1, .07, -.12), V(s * .1, .07, -.05), 10); } },
      zapa() { for (const s of [-1, 1]) { caja(.09, .03, .28, '#f4f4f0', s * .07, .015, 0); caja(.08, .06, .25, '#2fa85a', s * .07, .06, -.005); caja(.075, .06, .1, '#2fa85a', s * .07, .11, -.07); caja(.05, .008, .09, '#f4f4f0', s * .07, .094, .05); } },
      mochila() { caja(.3, .4, .15, '#d9661c', 0, .2, 0); caja(.24, .17, .06, '#b34f12', 0, .13, .1); caja(.28, .06, .13, '#b34f12', 0, .42, 0); for (const s of [-1, 1]) caja(.045, .36, .02, '#26282c', s * .09, .22, -.085); },
      linterna() { tubo(.022, .022, '#26282c', V(0, .035, -.09), V(0, .035, .06), 9); tubo(.022, .036, '#26282c', V(0, .035, .06), V(0, .035, .1), 9); tubo(.032, .032, '#fff0b8', V(0, .035, .1), V(0, .035, .104), 9); },
      ve() { caja(.2, .13, .12, '#f4f4f0', 0, .065, 0); caja(.07, .022, .124, '#2f9a55', 0, .07, 0); caja(.022, .07, .124, '#2f9a55', 0, .07, 0); tubo(.035, .035, '#f7f3e8', V(-.05, .165, 0), V(.05, .165, 0), 9); },
      bebida() { tubo(.035, .035, '#2f8fd0', V(0, 0, 0), V(0, .15, 0), 10); tubo(.035, .014, '#2f8fd0', V(0, .15, 0), V(0, .19, 0), 10); tubo(.016, .016, '#f4f4f0', V(0, .19, 0), V(0, .22, 0), 8); },
      porra() { tubo(.036, .036, '#1d1d22', V(0, 0, -.1), V(0, 0, .56), 9); }, cad() { for (let i = 0; i < 9; i++) { const g = new T.TorusGeometry(.03, .009, 4, 8), a = i * .7; g.rotateY(i % 2 ? PI / 2 : 0); g.translate(Math.cos(a) * .09, .02, Math.sin(a) * .09); mete(g, '#a4acb4'); } } })[k]();
    const g = geo[k] = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g;
  }
  let mat = null; const material = () => mat = mat || Luz.mat(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 'FIG');
  // cuántos se ven en el estante y cómo están puestos: de pie, colgados o tumbados
  const PIE = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2), LADO = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2), NADA = new T.Quaternion();
  const estante = { raqueta: [PIE, .07, 1], hockey: [PIE, .18, 1, PI], bate: [PIE, .1, 1], jabalina: [PIE, .85, 1], arco: [LADO, .66, 1], arcoc: [LADO, .82, 1], ballesta: [LADO, .14, 1], flecha: [PIE, .01, 6], virote: [PIE, .01, 6], pelota: [NADA, .045, 3], petanca: [NADA, .05, 3], mancuerna: [NADA, .075, 1] };
  const mallas = new Map(), MAX = 60, m4 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), p0 = V(), uno = V(1, 1, 1), e3 = V(), eY = V(0, 1, 0), eZ = V(0, 0, 1), cl = new T.Color(); let esc = null;
  const de = k => { let o = mallas.get(k); if (!o) { o = new T.InstancedMesh(modelo(k), material(), MAX); o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3); o.frustumCulled = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.count = 0; mallas.set(k, o); esc.add(o); } return o; };
  const pon = (k, x, y, z, q, s = 1, luz = 1) => { const o = de(k); if (o.count >= MAX) return; o.setMatrixAt(o.count, m4.compose(p0.set(x, y, z), q, e3.set(s, s, s))); o.setColorAt(o.count, cl.setRGB(luz, luz, luz)); o.count++; };
  const dib = { empieza(sc) { esc = sc; for (const o of mallas.values()) o.count = 0; }, fin() { for (const o of mallas.values()) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } },
    // o: { k, p, r } de W.datos.deporte; sel: el que tienes delante; mal: no se puede coger
    enTienda(o, sel, mal, t) { const W = window.Mundo, X = W.rx(o.p[0], o.p[2]), Z = W.rz(o.p[0], o.p[2]); const [q, y, n, g] = estante[o.k] || [NADA, 0, 1], s = sel ? 1.12 + .05 * Math.sin(t * 6) : 1, l = mal ? .32 : sel ? 1.35 : 1; q0.setFromAxisAngle(eY, o.r); if (g) q0.multiply(q1.setFromAxisAngle(eY, g)); q0.multiply(q); for (let i = 0; i < n; i++) { const d = n > 1 ? (i - (n - 1) / 2) * (n > 3 ? .035 : .12) : 0; pon(o.k, X + Math.cos(o.r) * d, o.p[1] + y, Z - Math.sin(o.r) * d, q0, s, l); } },
    enSuelo(o) { const lar = cosas[o.k].arma >= 0 && !['pelota', 'petanca', 'mancuerna'].includes(o.k); q0.setFromAxisAngle(eY, o.id * 2.4); pon(o.k, window.Mundo.rx(o.x, o.z), (o.y || 0) + (o.k === 'pelota' || o.k === 'petanca' ? .05 : lar || suelta.has(o.k) ? .03 : .01), window.Mundo.rz(o.x, o.z), q0, o.k === 'flecha' || o.k === 'virote' ? 1.25 : 1); },
    vuela(k, p, v) { q0.setFromUnitVectors(eZ, e3.copy(v).normalize()); pon(k, p.x, p.y, p.z, q0, k === 'flecha' || k === 'virote' ? 1.3 : 1); } };
  return { BASE, MIN, DADO, LIBRES, H, nivel, zombie, armas, patada, dano, cosas, claves, suelta, pone, puesto, pesa, peso, cabe, puede, tiene, falta, nueva, sana, gana, nom, CORTO, hace, efecto, modelo, material, dib };
})();
