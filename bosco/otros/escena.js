/* Escena común: fondo según la tabla del cuadro, luz, suelo, sombra y encuadre. */
window.Escena = (canvas, w, h, dpr=1) => {
  const { E, doll, at, col, T, tex } = Bosco;
  const ren = new T.WebGLRenderer({ canvas, antialias:true, preserveDrawingBuffer:true }); ren.setPixelRatio(dpr); ren.setSize(w,h,false);
  ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30,w/h,.1,300);
  const YAW = {carro:-.8,trompetero:-.45,pezbota:-1.05,hombrerama:-.55,mariposa:-.45,torre:-.1,buey:-1.0,perrorama:-1.05,seta:-.15,cazador:-.3,zapato:-1.2,raton:-.85,vieja:-.75,torreinstr:-.1,jarrahorno:.3,campana:.05,mejillon:.05,embudo:-.15,lectoralas:-.1,gorro:-1.05,escorpion:.15,casajarra:.05,castillete:-.1,cantaro:-1.0,bestiapez:-1.0,escarabajo:-.95,monjalechuza:-.15,pajaropuas:-1.0,torreastros:-.05,torrecampana:-.1,gatoverde:-.1,ojo:-.3,tunel:-.25,tortuga:-.95,capirote:-.95,huevo:-.2,navellamas:-1.1,bosque:.05,necios:-.9}, ID_F = {torre:1,torreinstr:1.2,vieja:1.2,jarrahorno:1.3,campana:1,casajarra:1.5,torreastros:1.5,torrecampana:2,carro:1,tunel:1.5,huevo:1};
  const HUNDE = new Set(['campana','casajarra','seta','lectoralas','gatoverde','bosque','torrecampana']); // se quedan clavados en el suelo
  const F = { heno:['#4f8fa8','#d9cf9a','#a58a4a',.78], brujas:['#2a2024','#a5563a','#5f4030',.68], patmos:['#3f7f8a','#dfd6a8','#8a7a3a',.76], cristobal:['#4a7a9a','#e0d6b0','#8a9a5a',.78], tentacion:['#6fa0b0','#e0b85a','#5a6a34',.76], ermitanos:['#33403a','#a59a6a','#6a5030',.7], magos:['#3a6a9a','#e6d9a0','#a5953a',.8], visiones:['#1a1014','#9a4a20','#3a2a22',.62], pecados:['#2a3a2a','#8a9a5a','#5a5a2a',.74], locos:['#5a7a7a','#d9cf9a','#6a7a3a',.76], dibujo:['#c9ae7f','#e0cba0','#c4a878',.8] };
  const hemi = new T.HemisphereLight(col('#eaf3ff'),col('#a58f74'),.7), sun = new T.DirectionalLight(col('#fff0d8'),.95), rim = new T.DirectionalLight(col('#ff7a30'),0);
  sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); sun.shadow.normalBias = .03; sc.add(hemi,sun,sun.target,rim,rim.target);
  const suelo = new T.Mesh(new T.CircleGeometry(120,48),new T.MeshStandardMaterial({roughness:1})); suelo.rotation.x = -Math.PI/2; suelo.receiveShadow = true; sc.add(suelo);
  const fondos = {}; const fondo = k => fondos[k] || (fondos[k] = (() => { const c = document.createElement('canvas'); c.width=8;c.height=256; const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256); q.addColorStop(0,F[k][0]);q.addColorStop(.36,F[k][1]);q.addColorStop(1,F[k][1]);g.fillStyle=q;g.fillRect(0,0,8,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;})());
  let cur, box = new T.Box3(), yaw=-.5, pitch=.2, zoom=1; const info = {};
  const api = { ren, sc, cam, info,
    tabla(k){ sc.background = fondo(k); suelo.material.color = col(F[k][2]); hemi.intensity = F[k][3]; const inf = k==='brujas'||k==='visiones'||k==='ermitanos'; sun.color = col(inf?'#ffd9b0':'#fff0d8'); rim.intensity = k==='visiones' ? .5 : k==='brujas' ? .3 : 0; sc.fog = new T.Fog(new T.Color(F[k][1]),30,115); },
    pon(id,k,esc,muneco=true){ if (cur) { sc.remove(cur); cur.traverse(o=>o.geometry&&o.geometry.dispose()); }
      cur = new T.Group(); const m = E[id](); m.scale.multiplyScalar(esc); m.updateMatrixWorld(true); cur.add(m);
      // el encuadre no cuenta el agua ni el hielo
      yaw = YAW[id] ?? -.42; const b = new T.Box3(), v = new T.Vector3(), rx = Math.cos(yaw), rz = -Math.sin(yaw); let der = -1e9;
      m.traverse(o=>{ if(!o.isMesh || o.geometry.type.startsWith('Circle')) return; const P=o.geometry.attributes.position; for(let i=0;i<P.count;i+=2){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); b.expandByPoint(v); der=Math.max(der,v.x*rx+v.z*rz); } });
      const dy = b.min.y < -.02 && !HUNDE.has(id) ? -b.min.y : 0; m.position.y += dy; b.min.y += dy; b.max.y += dy; info.alto = b.max.y-Math.max(0,b.min.y); info.ancho = b.max.x-b.min.x; info.fondo = b.max.z-b.min.z; b.min.y = 0;
      if (muneco) { const d = doll(), c = b.getCenter(new T.Vector3()), k = der+.55-(c.x*rx+c.z*rz), f = ID_F[id] ?? .3; d.position.set(c.x+rx*k+Math.sin(yaw)*f,0,c.z+rz*k+Math.cos(yaw)*f); d.rotation.y=yaw+.1; cur.add(d); b.expandByPoint(d.position.clone().add(new T.Vector3(rx*.4,1.75,rz*.4))); }
      box = b; sc.add(cur); api.tabla(k);  pitch=.17; zoom=1; const r = b.getBoundingSphere(new T.Sphere()), R=r.radius;
      sun.position.copy(r.center).add(new T.Vector3(-1.1,1.7,1.5).multiplyScalar(R*1.6)); sun.target.position.copy(r.center); rim.position.copy(r.center).add(new T.Vector3(1.4,.7,-1.6).multiplyScalar(R*2)); rim.target.position.copy(r.center);
      Object.assign(sun.shadow.camera,{left:-R*1.15,right:R*1.15,top:R*1.15,bottom:-R*1.15,near:.1,far:R*7}); sun.shadow.camera.updateProjectionMatrix(); return m; },
    vacia(){ if (cur) { sc.remove(cur); cur = null; } },
    libre({p,t,f,R}){ cam.fov=f; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...t); const c=new T.Vector3(...t); sun.position.copy(c).add(new T.Vector3(-1,1.7,1.4).multiplyScalar(R)); sun.target.position.copy(c); rim.position.copy(c).add(new T.Vector3(R,R*.6,-R)); rim.target.position.copy(c);
      Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.1,far:R*5}); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.mapSize.set(2048,2048); if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;} sc.fog.near=38; sc.fog.far=80; ren.render(sc,cam); cam.fov=30; },
    gira(a,b){ yaw+=a; pitch=Math.max(.03,Math.min(1.2,pitch+b)); }, acerca(k){ zoom=Math.max(.4,Math.min(1.7,zoom*k)); },
    size(w,h){ ren.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); },
    pinta(margen=1.13){ const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), hw = Math.hypot(s.x*Math.cos(yaw),s.z*Math.sin(yaw))/2, t = Math.tan(cam.fov*Math.PI/360);
      const d = Math.max((s.y/2*Math.cos(pitch)+Math.hypot(s.x,s.z)/2*Math.sin(pitch))/t, hw/(t*cam.aspect))*margen + Math.hypot(s.x*Math.sin(yaw),s.z*Math.cos(yaw))/2;
      const D=d*zoom; cam.position.set(c.x-Math.sin(-yaw)*Math.cos(pitch)*D,Math.max(.15,c.y+Math.sin(pitch)*D),c.z+Math.cos(yaw)*Math.cos(pitch)*D); cam.lookAt(c); sc.fog.near=D+8; sc.fog.far=D+60; ren.render(sc,cam); }
  }; return api; };
