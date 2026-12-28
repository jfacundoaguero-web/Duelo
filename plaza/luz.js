// Luz de noche, rincones oscurecidos y nieve. La luz viene calculada en un mapa visto desde arriba (textura «luz»):
// rojo = luz cálida de farolas, escaparates y adornos; verde = rincones (1 = despejado); azul = nieve en el suelo.
window.Luz = (() => {
  const T = window.THREE, U = { tL: { value: null }, tR: { value: null }, lO: { value: new T.Vector2() }, lE: { value: new T.Vector2(1, 1) }, lF: { value: 1 }, lT: { value: 0 }, lP: { value: new T.Vector3() }, lD: { value: new T.Vector3(0, 0, 1) }, lI: { value: 0 } }; // lP, lD, lI: linterna del jugador (sitio, hacia dónde y fuerza)
  { // ruido suave que se repite, para que la nieve no acabe en línea recta
    const n = 128, d = new Uint8Array(n * n * 4), f = new Float32Array(n * n), h = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (const [c, a] of [[8, .5], [16, .28], [40 - 8, .22]]) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * c / n, y = j * c / n, a0 = Math.floor(x), b0 = Math.floor(y), u = x - a0, v = y - b0, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), a1 = (a0 + 1) % c, b1 = (b0 + 1) % c; f[j * n + i] += a * ((h(a0, b0) * (1 - s) + h(a1, b0) * s) * (1 - t) + (h(a0, b1) * (1 - s) + h(a1, b1) * s) * t); }
    for (let i = 0; i < f.length; i++) { d[4 * i] = d[4 * i + 1] = d[4 * i + 2] = Math.min(255, f[i] * 255); d[4 * i + 3] = 255; }
    const t = U.tR.value = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  }
  const CAB = 'uniform sampler2D tL, tR; uniform vec2 lO, lE; uniform float lF, lT, lI; uniform vec3 lP, lD; varying vec3 vWP, vWN;\n';
  // tipo: '' = casas y objetos, SUELO = adoquín, VENT = fachada con ventanas pintadas, FIG = personas y bicis, AGUA = río
  function mat(m, tipo = '') {
    const antes = m.onBeforeCompile; if (tipo) m.defines = { ...m.defines, [tipo]: '' };
    m.customProgramCacheKey = () => 'luz' + tipo + antes;
    m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP, vWN;').replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 n = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
        #endif
        vWP = (modelMatrix * q).xyz; vWN = normalize(mat3(modelMatrix) * n); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CAB + `
        float azar(vec2 p){ p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }`)
        .replace('#include <color_fragment>', `
        #ifdef VENT
          vec3 cristal = diffuseColor.rgb;
        #endif
        #include <color_fragment>
        float aE = 9.; 
        #ifdef USE_COLOR_ALPHA
          aE = vColor.a * 40.; diffuseColor.a = opacity;
        #endif
        vec3 nW = normalize(vWN); float h = max(0., vWP.y);
        #ifdef FIG
          vec3 mL = texture2D(tL, (vWP.xz + nW.xz * .9 - lO) * lE).rgb;
        #else
          vec3 mL = texture2D(tL, (vWP.xz + nW.xz * .7 - lO) * lE).rgb;
        #endif
        vec3 emi = vec3(0.);
        #if !defined( FIG ) && !defined( AGUA )
          if (nW.y > .3) { float r = texture2D(tR, vWP.xz * .11).r, nv;
            if (h < .3) { float g = dot(diffuseColor.rgb, vec3(.33)); nv = smoothstep(.40, .72, mL.b + (r - .5) * .6 + (texture2D(tR, vWP.xz * .41).r - .5) * .5 - g * .45); }
            else nv = smoothstep(.3, .55, nW.y) * smoothstep(.14, .34, r + (h > 2.2 ? .1 : 0.));
            if (h > .3 && diffuseColor.g > diffuseColor.r * 1.35 && diffuseColor.g > diffuseColor.b * 1.2) nv *= smoothstep(.5, .66, texture2D(tR, vec2(vWP.x + vWP.y, vWP.z - vWP.y) * .37).r) * .9; // las ramas verdes, solo a trozos
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .84, .90) * (.62 + .3 * r + .22 * texture2D(tR, vWP.xz * .29).r), nv * .92); }
        #endif
        #ifdef VENT
          { vec2 c = vUv * 2., k = floor(c), f = c - k; float a = azar(k + 3.), b = azar(k + 57.);
            float en = step(.3145, f.x) * step(f.x, .6855) * step(.274, f.y) * step(f.y, .839);
            float vi = en * (1. - smoothstep(.1, .3, dot(cristal, vec3(.33))));
            if (a > .66) { float co = smoothstep(.0, .06, abs(f.x - .5) - .06 - .1 * b); // cortinas a los lados
              emi = mix(vec3(1., .56, .2), vec3(1., .74, .42), b) * vi * (.42 + .4 * b) * (1. - .45 * co) * (.75 + .5 * f.y); }
            float al = step(.29, f.x) * step(f.x, .71) * step(.252, f.y) * (1. - smoothstep(.274, .292, f.y + .012 * sin(vWP.x * 9. + vWP.z * 7.))); // nieve en el alféizar
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .86, .95), al * .95); }
        #endif`)
        .replace('#include <aomap_fragment>', `
        { float ao = 1.;
        #if defined( SUELO )
          ao = mL.g;
        #elif !defined( FIG ) && !defined( AGUA )
          ao = mix(1., mL.g, exp(-h * .8)); if (abs(nW.y) < .5) ao *= 1. - .32 * exp(-h * 2.2);
          ao *= 1. - .6 * exp(-aE * 1.7);
        #endif
          float alto = h < 4.5 ? 1. : exp((4.5 - h) * .32);
          vec3 cal = vec3(1., .6, .27) * mL.r * alto * 1.9 * lF;
        #ifdef SUELO
          cal *= 1.5;
        #endif
          reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * ao + diffuseColor.rgb * cal * mix(1., ao, .6);
          reflectedLight.directDiffuse *= ao; totalEmissiveRadiance += emi;
          if (lI > 0.) { vec3 q = vWP - lP; float d = length(q); q /= d; reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1., .93, .78) * lI * smoothstep(.84, .965, dot(q, lD)) * (.35 + .65 * max(0., -dot(q, nW))) / (1. + d * d * .02); } }`);
    };
    return m;
  }
  // luces que parpadean: las que llevan un número propio en el cuarto color
  function brillo(m) {
    m.customProgramCacheKey = () => 'brillo'; m.onBeforeCompile = s => { s.uniforms.lT = U.lT; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lT;').replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef USE_COLOR_ALPHA
        if (vColor.a < .97) diffuseColor.rgb *= .62 + .5 * sin(lT * (1.2 + vColor.a) + vColor.a * 40.); diffuseColor.a = opacity;
      #endif`); }; return m;
  }
  function mapa(img, { x0, z0, e, nx, nz }) { const t = new T.Texture(), i = new Image(); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.format = T.RGBFormat; U.tL.value = null; i.onload = () => { t.image = i; t.needsUpdate = true; U.tL.value = t; }; i.src = img; U.lO.value.set(x0, z0); U.lE.value.set(1 / (nx * e), 1 / (nz * e)); }
  // copos: se mueven en la tarjeta gráfica y se repiten en una caja alrededor de la cámara
  function copos(n = 1900) {
    const p = new Float32Array(n * 3), a = new Float32Array(n * 2), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) { p.set([Math.random(), Math.random(), Math.random()], 3 * i); a.set([Math.pow(Math.random(), 2.2), Math.random() * 6.283], 2 * i); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 2));
    const u = { ...U, cam: { value: new T.Vector3() }, alto: { value: 400 } }, m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `uniform sampler2D tL; uniform vec2 lO, lE; uniform float lT, alto; uniform vec3 cam; attribute vec2 a; varying vec4 c;
        void main(){ vec3 B = vec3(34., 15., 34.), v = vec3(.55, -(.75 + a.x * .7), .3) * lT; v.xz += vec2(sin(lT * .9 + a.y), cos(lT * .7 + a.y * 1.7)) * (.22 + .2 * a.x);
        vec3 q = mod(position * B + v - cam, B) - B * .5; float d = length(q); vec3 w = q + cam; float l = texture2D(tL, (w.xz - lO) * lE).r * (w.y < 5. ? 1. : exp((5. - w.y) * .5));
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); gl_PointSize = clamp(alto * (.05 + .06 * a.x) / gl_Position.w, 1.6, alto * .03);
        c = vec4(vec3(.62, .7, .86) + vec3(.6, .36, .1) * l, (.55 + .4 * a.x) * smoothstep(.5, 1.6, d) * (1. - smoothstep(11., 17., d))); }`,
      fragmentShader: `varying vec4 c; void main(){ float r = length(gl_PointCoord - .5); float a = 1. - smoothstep(.12, .5, r); if (a < .02) discard; gl_FragColor = vec4(c.rgb, c.a * a);
        #include <encodings_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 6; return { m, u }; }
  return { mat, brillo, mapa, copos, U };
})();
