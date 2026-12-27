// Generado por personajes.py. Cambia personajes-roblox o acciones-jugador y vuelve a generarlo.
window.R15=(()=>{const T=window.THREE,PI=Math.PI,slow=true,S={walk:false},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
/* ---------- materiales y piezas ---------- */
const col=h=>new T.Color(h).convertSRGBToLinear(), mats={};
const mat=h=>mats[h]||(mats[h]=new T.MeshStandardMaterial({color:col(h),roughness:.72,side:T.DoubleSide}));
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};

// Caja de cantos redondeados; "shape(p,t)" la deforma según la altura t (0 abajo, 1 arriba)
function rbox(w,h,d,r=.1,shape){
  const N=4,K=1,g=new T.BoxGeometry(w,h,d,N,N,N),P=g.attributes.position,U=g.attributes.uv,s=[w,h,d];
  r=Math.min(r,w/2,h/2,d/2);
  const ax=(f,S)=>{const i=Math.round(f*N),q=r/S;return i<=K?q*i/K:i>=N-K?1-q*(N-i)/K:q+(1-2*q)*(i-K)/(N-2*K)};
  const p=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<P.count;i++){
    p.fromBufferAttribute(P,i);
    ['x','y','z'].forEach((a,j)=>{p[a]=(ax(p[a]/s[j]+.5,s[j])-.5)*s[j];q[a]=Math.max(-s[j]/2+r,Math.min(s[j]/2-r,p[a]))});
    const n=i<2*(N+1)**2?[d,h]:i<4*(N+1)**2?[w,d]:[w,h];
    U.setXY(i,ax(U.getX(i),n[0]),ax(U.getY(i),n[1]));
    p.sub(q);if(p.lengthSq()>0)p.setLength(r);p.add(q);
    if(shape)shape(p,p.y/h+.5);
    P.setXYZ(i,p.x,p.y,p.z);
  }
  g.computeVertexNormals();                       // y se unen las normales de las aristas
  const M={},n=g.attributes.normal,k=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*500)).join();
  for(let i=0;i<P.count;i++){const v=M[k(i)]||(M[k(i)]=new T.Vector3());v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}
  for(let i=0;i<P.count;i++){const v=M[k(i)].clone().normalize();n.setXYZ(i,v.x,v.y,v.z)}
  return g;
}
// Cabeza clásica: cilindro de cantos redondos
const R=.62,HH=.6,B=.2;
const prof=(o,yb=-HH)=>{const a=[];
  if(yb<=-HH){a.push([0,-HH-o]);for(let i=0;i<=3;i++){const t=i/3*PI/2;a.push([R-B+(B+o)*Math.sin(t),-HH+B-(B+o)*Math.cos(t)])}}else a.push([R-.05,yb],[R+o*.8,yb],[R+o,yb+.05]);
  for(let i=0;i<=3;i++){const t=i/3*PI/2;a.push([R-B+(B+o)*Math.cos(t),HH-B+(B+o)*Math.sin(t)])}
  a.push([0,HH+o]);return a.map(p=>new T.Vector2(Math.max(p[0],.0001),p[1]))};
const headG=new T.LatheGeometry(prof(0),18);
const FA=PI*.83, faceG=new T.LatheGeometry(prof(.005).slice(1,-1),14,-FA/2,FA);
{const P=faceG.attributes.position,U=faceG.attributes.uv;for(let i=0;i<P.count;i++)U.setY(i,P.getY(i)/1.21+.5)}
const cap=(c,yb,o=.07)=>mesh(new T.LatheGeometry(prof(o,yb),16),c);
const shell=(c,yb,yt,a,o=.08)=>mesh(new T.LatheGeometry([[R-.08,yb],[R+o*.7,yb],[R+o,yb+.08],[R+o,yt],[R-.08,yt+.03]].map(p=>new T.Vector2(...p)),16,a,2*PI-2*a),c);
const ball=(c,x,y,z,a,b=a,d=a,rz=0)=>{const m=mesh(new T.SphereGeometry(1,8,6),c,x,y,z);m.scale.set(a,b,d);m.rotation.z=rz;return m};

/* ---------- caras: misma persona, dibujada normal o recién transformada ---------- */
function face(p,z){return tex(405,300,g=>{g.scale(.5,.5);
  const X=405,Y=285,E=100,skin=z?dead(p.skin):p.skin,line=mix(skin,'#3a1f1c',.55);
  g.lineCap='round';g.lineJoin='round';
  const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  const curve=(c,w,a)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5]);g.stroke()};
  const soft=(x,y,r,c,al)=>{g.save();g.translate(x,y);g.scale(1,.8);const q=g.createRadialGradient(0,0,r*.25,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=al;g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()};
  if(p.beard){g.fillStyle=p.hair;g.beginPath();g.moveTo(95,215);g.quadraticCurveTo(135,355,235,362);g.quadraticCurveTo(320,340,405,352);g.quadraticCurveTo(490,340,575,362);g.quadraticCurveTo(675,355,715,215);g.lineTo(730,600);g.lineTo(80,600);g.fill()}
  if(!z){soft(X-165,Y+75,58,'#f0605a',.34);soft(X+165,Y+75,58,'#f0605a',.34)}
  for(const s of[-1,1]){const x=X+s*E;
    if(z){soft(x,Y+16,82,'#4b2c50',.62);curve(mix(skin,'#4b2c50',.6),7,[x-38,Y+58,x,Y+80,x+38,Y+58])}
    oval(x,Y,30,46,'#17151a');
    if(!z){g.save();g.beginPath();g.ellipse(x,Y,30,46,0,0,7);g.clip();oval(x,Y+34,24,26,p.eye);g.restore();oval(x+9,Y-18,10,14,'#fff')}
    else{ // ojo velado, pupila mínima y párpado caído
      oval(x,Y,25,41,'#e4e6da');oval(x+s*3,Y+4,15,19,'#b3bcb8');oval(x+s*3,Y+4,5,7,'#2a2a30');
      g.save();g.beginPath();g.ellipse(x,Y,32,48,0,0,7);g.clip();g.fillStyle=mix(skin,'#5b4456',.3);g.fillRect(x-40,Y-60,80,p.old?36:31);g.restore();
      curve('#17151a',7,[x-30,Y-25+s*3,x,Y-31,x+30,Y-25-s*3])}
    if(p.f){for(const k of[0,1])curve('#17151a',7,[x+s*25,Y-24+k*13,x+s*38,Y-28+k*13,x+s*47,Y-39+k*15])}
    const by=Y-(z?70:78),w=p.f?9:16;
    curve(p.brow||p.hair,w,z?[x-s*36,by-9,x,by-10,x+s*40,by+12]:[x-s*36,by+3,x,by-17,x+s*40,by+4]);
    if(p.old){curve(line,5,[x+s*52,Y-8,x+s*66,Y-12,x+s*76,Y-22]);curve(line,5,[x+s*52,Y+8,x+s*68,Y+10,x+s*78,Y+18]);if(!z)curve(line,5,[x-26,Y+62,x,Y+72,x+26,Y+62]);curve(line,6,[X+s*62,Y+80,X+s*92,Y+105,X+s*92,Y+142])}
  }
  if(p.old)curve(line,5,[X-75,Y-112,X,Y-122,X+75,Y-112]);
  const m=Y+(p.beard?128:118);
  if(z){g.save();g.translate(X+6,m+8);g.rotate(.07);oval(0,0,44,24,'#2b1217');g.beginPath();g.ellipse(0,0,44,24,0,0,7);g.clip();g.fillStyle='#e6e2d2';g.fillRect(-30,-26,60,13);g.restore();
    g.strokeStyle=p.lip?mix(p.lip,'#8d8791',.6):mix(skin,'#4a3a4c',.55);g.lineWidth=8;g.beginPath();g.ellipse(X+6,m+8,46,26,.07,0,7);g.stroke()}
  else if(p.smile){g.fillStyle='#5b1a20';g.beginPath();g.moveTo(X-60,m-14);g.quadraticCurveTo(X,m+72,X+60,m-14);g.closePath();g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(X-60,m-16,120,17);g.restore();g.strokeStyle=p.lip||'#2a1518';g.lineWidth=8;g.stroke()}
  else curve(p.lip||'#2a1518',p.lip?12:10,[X-52,m-6,X,m+34,X+52,m-6]);
  if(p.stache){g.fillStyle=p.hair;for(const s of[-1,1]){g.beginPath();g.moveTo(X,m-52);g.quadraticCurveTo(X+s*50,m-62,X+s*86,m-8);g.quadraticCurveTo(X+s*40,m-14,X,m-22);g.fill()}}
})}
const dead=s=>{const l=new T.Color(s).getHSL({}).l;return mix(s,'#'+new T.Color().setHSL(.2,.03,Math.min(.72,l+.1)).getHexString(),.5)};

/* ---------- ropa: dibujo de la parte de delante ---------- */
const zip=(c,q)=>g=>{g.fillStyle=mix(c,'#000000',.22);for(let y=44;y<256;y+=48)g.fillRect(0,y,256,5);g.fillStyle='#d8dde2';g.fillRect(124,0,8,256);g.fillStyle=q;g.fillRect(28,178,62,9);g.fillRect(166,178,62,9)};
const coat=(c,b)=>g=>{const d=mix(c,'#000000',.28);g.strokeStyle=d;g.lineWidth=6;g.beginPath();g.moveTo(70,0);g.lineTo(140,90);g.lineTo(140,256);g.moveTo(186,0);g.lineTo(140,90);g.stroke();g.fillStyle=b;for(const y of[100,140,180]){g.beginPath();g.arc(160,y,9,0,7);g.fill()}g.fillStyle=d;g.fillRect(22,184,60,8);g.fillRect(186,184,52,8)};
const hood=c=>g=>{const d=mix(c,'#000000',.25);g.strokeStyle=d;g.lineWidth=7;g.strokeRect(60,160,136,110);g.strokeStyle='#f4f4f0';g.lineWidth=7;g.beginPath();g.moveTo(98,0);g.lineTo(92,84);g.moveTo(158,0);g.lineTo(164,76);g.stroke()};
const knit=g=>{const row=(y,c)=>{g.fillStyle=c;for(let x=0;x<256;x+=32){g.beginPath();g.moveTo(x,y+16);g.lineTo(x+16,y);g.lineTo(x+32,y+16);g.lineTo(x+16,y+9);g.fill()}};
  g.fillStyle='#f4f1e6';g.fillRect(0,54,256,7);g.fillRect(0,200,256,7);row(66,'#f4f1e6');row(178,'#f4f1e6');g.fillStyle='#1d6b3f';for(const x of[44,128,212])for(let i=0;i<4;i++)g.fillRect(x-6-i*7,96+i*17,12+i*14,17);g.fillStyle='#6b4526';for(const x of[44,128,212])g.fillRect(x-5,164,10,10)};

/* ---------- los ocho ---------- */
const woman=(p,t)=>{const k=1-.17*Math.exp(-(((t-.45)/.24)**2));p.x*=k;p.z*=1-(1-k)*.6};
const slim=(p,t)=>{p.x*=.93+.07*t};
const fatM=(p,t)=>{const b=Math.exp(-(((t-.36)/.36)**2));p.x*=1+.13*b;p.z*=1+(p.z>0?.52:.12)*b};
const fatW=(p,t)=>{const b=Math.exp(-(((t-.2)/.34)**2));p.x*=.96+.2*b;p.z*=1+(p.z>0?.36:.2)*b};
const P=[
{id:'hombre',n:'Hombre',skin:'#e9b48c',hair:'#4a2c1a',eye:'#7a4a22',top:'#2563a8',draw:zip('#2563a8','#173f6e'),legs:'#31456b',shoe:'#5b3a22',tw:2,td:1,aw:.92,lw:.96,scarf:'#d8a323',
 hairdo:(h,c)=>{h.add(cap(c,.33),shell(c,-.22,.42,PI*.44));for(let i=0;i<5;i++)h.add(ball(c,-.38+i*.19,.56+.05*Math.sin(i*1.1),.42,.2,.17,.24,-.35))}},
{id:'mujer',n:'Mujer',f:1,skin:'#c98d62',hair:'#2a1a16',eye:'#4d7a3a',lip:'#a8323c',top:'#c3202f',draw:coat('#c3202f','#f2d38a'),legs:'#26262e',shoe:'#1b1a1f',tw:1.78,td:.92,aw:.76,lw:.82,shape:woman,skirt:['#c3202f',.62,1.12],
 hairdo:(h,c)=>{h.add(cap(c,.34),shell(c,-1.05,.42,PI*.36,.13));for(const s of[-1,1])h.add(ball(c,s*.3,.42,.5,.33,.15,.16,s*-.5),ball(c,s*.6,-.12,.24,.14,.62,.2))}},
{id:'hombre-mayor',n:'Hombre mayor',old:1,skin:'#efc3a4',hair:'#dcdcd8',eye:'#3d6d95',stache:1,top:'#6d5138',draw:coat('#6d5138','#2f2118'),legs:'#4d5157',shoe:'#2c211b',tw:1.88,td:.98,aw:.86,lw:.9,s:.94,scarf:'#7d2434',glasses:'#3a3128',shape:(p,t)=>{p.z*=1+(p.z>0?.14:0)*Math.exp(-(((t-.35)/.3)**2))},
 hairdo:(h,c)=>{h.add(shell(c,-.24,.2,PI*.42,.09));for(const s of[-1,1])h.add(ball(c,s*.66,.05,.06,.1,.2,.22))}},
{id:'mujer-mayor',n:'Mujer mayor',old:1,f:1,skin:'#f0c9ae',hair:'#eceae6',brow:'#b9b5b0',eye:'#5b6f8c',lip:'#b8505c',top:'#6b3f86',draw:coat('#6b3f86','#e9dff0'),legs:'#b99a86',shoe:'#3b2433',tw:1.76,td:1,aw:.78,lw:.78,s:.89,glasses:'#8c2f3f',shape:(p,t)=>{p.x*=1.04-.06*t},skirt:['#4a4552',1.1,1.14],bag:'#8c2f3f',
 hairdo:(h,c)=>{h.add(cap(c,.36),shell(c,-.18,.42,PI*.42,.1));for(let i=0;i<9;i++){const a=-1.45+i*.3625;h.add(ball(c,Math.sin(a)*.62,.42,Math.cos(a)*.6,.17))}for(const s of[-1,1])h.add(ball(c,s*.66,.16,.16,.16),ball(c,s*.68,-.05,.06,.14));h.add(ball(c,0,.84,-.14,.32,.27,.32))}},
{id:'hombre-delgado',n:'Hombre delgado',skin:'#f3c9a8',hair:'#b5531f',eye:'#2f7d6d',top:'#3b7a45',draw:hood('#3b7a45'),legs:'#7a6a55',shoe:'#e8e8e4',tw:1.42,td:.68,aw:.6,lw:.64,shape:slim,
 hairdo:(h,c)=>{h.add(shell(c,-.2,.35,PI*.4,.06));for(let i=0;i<4;i++)h.add(ball(c,-.3+i*.2,.27,.55,.15,.1,.1,-.4));const k='#e07b1a';h.add(cap(k,.34,.1),mesh(new T.TorusGeometry(R+.05,.1,5,14),mat('#f0e6d2'),0,.36,0),ball('#f0e6d2',0,.84,0,.19));h.children[h.children.length-2].rotation.x=PI/2}},
{id:'hombre-gordo',n:'Hombre gordo',skin:'#dc9c74',hair:'#3a2418',eye:'#6b4424',beard:1,smile:1,top:'#b3202c',draw:knit,wrap:1,legs:'#2c3a55',shoe:'#3a2a1e',tw:2.42,td:1.36,aw:1.04,lw:1.16,shape:fatM,
 hairdo:(h,c)=>{h.add(shell(c,-.25,.35,PI*.42,.06));const r='#cf2130',w='#fbfbf8';const t=mesh(new T.TorusGeometry(R+.03,.14,5,14),mat(w),0,.34,0);t.rotation.x=PI/2;h.add(cap(r,.34,.05),t);for(let i=0;i<6;i++)h.add(ball(r,.09*i*i*.2+.02*i,.62+.115*i-.018*i*i,-.03*i,.5-.07*i));h.add(ball(w,.66,.72,-.18,.17))}},
{id:'mujer-delgada',n:'Mujer delgada',f:1,skin:'#f6cfb2',hair:'#e6b84c',brow:'#a87a26',eye:'#2f6fb5',lip:'#d0596a',top:'#e2a21f',draw:zip('#e2a21f','#8f6210'),legs:'#3d5b8c',shoe:'#7a4a2c',tw:1.32,td:.64,aw:.54,lw:.6,shape:woman,
 hairdo:(h,c)=>{h.add(cap(c,.36),shell(c,-.12,.42,PI*.46));h.add(ball(c,-.22,.42,.5,.4,.13,.16,.35),ball(c,.36,.4,.44,.22,.12,.16,-.6),ball(c,0,.3,-.78,.2),ball(c,0,-.16,-.9,.2,.52,.18));
  const b=mesh(new T.TorusGeometry(R+.13,.045,5,14,PI),mat('#f4f4f4'),0,.05,0);h.add(b);for(const s of[-1,1])h.add(ball('#d84a78',s*.72,.02,0,.15,.25,.25))}},
{id:'mujer-gorda',n:'Mujer gorda',f:1,smile:1,skin:'#8a5636',hair:'#1d1414',eye:'#5a3418',lip:'#9c2742',top:'#12807f',draw:coat('#12807f','#f3e3b5'),legs:'#3a2a4a',shoe:'#241b2b',tw:2.2,td:1.24,aw:.98,lw:1.1,shape:fatW,skirt:['#12807f',.5,1.14],scarf:'#f0c23b',
 hairdo:(h,c)=>{h.add(cap(c,.36,.12));for(let k=0;k<4;k++)for(let i=0;i<11;i++){const a=PI*(k<2?.3:.38)+i*(2*PI-2*PI*(k<2?.3:.38))/10,y=.5-k*.3;h.add(ball(c,Math.sin(a)*.72,y,Math.cos(a)*.72,.23))}for(let i=0;i<7;i++){const a=-1+i/3;h.add(ball(c,Math.sin(a)*.6,.5,Math.cos(a)*.6,.18))}for(let i=0;i<8;i++){const a=i*PI/4;h.add(ball(c,Math.sin(a)*.4,.68,Math.cos(a)*.4,.24))}}}
];

// Muñeco R15: cabeza, tronco superior e inferior y, por cada lado,
// brazo, antebrazo, mano, muslo, pierna y pie (1 + 2 + 12 = 15 piezas)
function build(p,z){
  const root=new T.Group(),hips=new T.Group(),up=new T.Group(),skin=z?dead(p.skin):p.skin,arms=[],legs=[];
  const fm=p.shape===fatM,fw=p.shape===fatW;let skirt=null;
  hips.position.y=2;up.position.y=.42;hips.add(up);root.add(hips);   // "up" gira en la cintura
  const joint=(par,x,y)=>{const g=new T.Group();g.position.set(x,y,0);par.add(g);return g};
  // tronco: las dos piezas comparten forma y dibujo, cortadas en t=.21
  const plain=mat(p.top),ft=new T.MeshStandardMaterial({roughness:.72,map:tex(256,256,(g,w,h)=>{g.fillStyle=p.top;g.fillRect(0,0,w,h);p.draw(g)})});
  const side=p.wrap?ft:plain,trunk=(a,b,y)=>{const h=2*(b-a),g=rbox(p.tw,h,p.td,.1,p.shape&&((q,t)=>p.shape(q,a+(b-a)*t))),U=g.attributes.uv;
    for(let i=0;i<U.count;i++)U.setY(i,a+(b-a)*U.getY(i));return mesh(g,[side,side,plain,plain,ft,side],0,a+b-y,0)};
  hips.add(trunk(0,.23,0));up.add(trunk(.2,1,.42));
  if(p.skirt){const [c,len,k]=p.skirt,b=fw?1.1:1;hips.add(skirt=mesh(rbox(p.tw*b*1.02,len+.2,p.td*b*1.1,.1,(q,t)=>{const f=1+(k-1)*(1-t);q.x*=f;q.z*=f*1.08}),c,0,.1-len/2,fw?.1:0));
    skirt.castShadow=skirt.receiveShadow=true;skirt.userData={base:skirt.geometry.attributes.position.array.slice(),half:y=>p.td*b*.55*1.08*(1+(k-1)*(.5-y/(len+.2)))}}
  else hips.add(mesh(rbox(p.tw*(fm?1.05:.985),.3,p.td*(fm?1.12:.98),.08),p.legs,0,-.04,fm?.06:0));
  // rótula: cilindro que tapa el hueco al doblar codo o rodilla
  const hinge=(w,d,c)=>{const m=mesh(new T.CylinderGeometry(d/2,d/2,w,10),c);m.rotation.z=PI/2;return m};
  const taper=(a,b)=>(q,t)=>{const k=a+(b-a)*t;q.x*=k;q.z*=k};
  for(const s of[-1,1]){
    const w=p.aw,d=Math.min(w*1.08,1.05),dark=mix(p.top,'#000000',.25);
    const sh=joint(up,s*(p.tw/2+w/2+.02),1.3),el=joint(sh,0,-.5),wr=joint(el,0,-.8);
    sh.add(mesh(rbox(w,.86,d,.13,taper(.93,1)),p.top,0,-.13,0));
    el.add(hinge(w*.9,d*.9,p.top),mesh(rbox(w*.95,.82,d*.95,.11,taper(.94,1)),p.top,0,-.39,0),mesh(rbox(w*1,.15,d*1.02,.06),dark,0,-.76,0));
    wr.add(mesh(rbox(w*.82,.42,w*.88,.13),skin,0,-.2,0));
    sh.userData.out=s*(fm||fw?.17:.05);arms.push({sh,el,wr});
    const l=p.lw,D=Math.min(l*1.04,1.12);
    const hp=joint(root,s*(l/2+.015),2),kn=joint(hp,0,-.92),an=joint(kn,0,-.74);
    hp.add(mesh(rbox(l,1.0,D,.1,taper(.93,1)),p.legs,0,-.44,0));
    kn.add(hinge(l*.9,D*.9,p.legs),mesh(rbox(l*.94,.84,D*.94,.1,taper(.93,1)),p.legs,0,-.38,0));
    an.add(mesh(rbox(l*1.02,.4,l*1.26,.13),p.shoe,0,-.14,l*.1));
    legs.push({hp,kn,an});
  }
  if(p.bag){const b=mesh(rbox(.75,.6,.3,.08),p.bag,0,-.72,0);b.rotation.y=PI/2;const t=mesh(new T.TorusGeometry(.24,.04,5,14),mat(p.bag),0,-.42,0);t.rotation.y=PI/2;arms[1].wr.add(b,t)}
  // cabeza
  const h=new T.Group();h.position.y=2.18;
  h.add(mesh(headG,skin));
  const f=mesh(faceG,new T.MeshStandardMaterial({map:face(p,z),transparent:true,roughness:.72,polygonOffset:true,polygonOffsetFactor:-2}));f.castShadow=false;h.add(f);
  const hd=new T.Group();p.hairdo(hd,p.hair);h.add(hd);
  if(p.glasses){const m=mat(p.glasses);for(const s of[-1,1]){const g=mesh(new T.TorusGeometry(.165,.024,5,14),m,s*.205,.03,.655);g.rotation.y=s*.22;h.add(g);const t=mesh(new T.BoxGeometry(.03,.035,.62),m,s*.6,.06,.32);t.rotation.y=s*-.34;t.position.x=s*.52;h.add(t)}h.add(mesh(new T.BoxGeometry(.1,.03,.03),m,0,.06,.69))}
  up.add(h);
  if(p.scarf){const t=mesh(new T.TorusGeometry(.56,.17,5,14),mat(p.scarf),0,1.6,0);t.rotation.x=PI/2;t.scale.z=.85;const k=mesh(rbox(.36,.95,.14,.06),p.scarf,.3,1.08,p.td/2*(p.shape===fatW?1.12:1.02)+.05);k.rotation.z=.06;up.add(t,k)}
  root.scale.setScalar(p.s||1);
  const spin=new T.Group();spin.add(root);
  return Object.assign(spin,{p,z,root,hips,skirt,up,arms,legs,head:h,ph:Math.random()*6});
}


// Dos huesos: dobla la articulación media y orienta la primera para llegar al punto
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),v1=V(),v2=V();
function reachTo(j,mid,l1,l2,target,sign){
  v1.copy(target).sub(j.position);const d=Math.min(v1.length(),(l1+l2)*.9995),a=PI-Math.acos(Math.max(-1,Math.min(1,(l1*l1+l2*l2-d*d)/(2*l1*l2))));
  mid.rotation.set(sign*a,0,0);v2.set(0,-l1-l2*Math.cos(a),-sign*l2*Math.sin(a)).normalize();
  j.quaternion.setFromUnitVectors(v2,v1.normalize());
}

const cloth=()=>{};
/* ---------- fotogramas clave ----------
   Cada acción es una lista de pistas {pista:[[segundo,valor],...]}. Medidas en studs, giros en radianes.
   hip: cadera [x,y,z]   hr, up, hd: giro de cadera, cintura y cuello
   fR, fL: pie [x,y,z,inclinación]   aR, aL: brazo [hombro x, y, z (hacia fuera), codo, muñeca]
   El personaje mira hacia +z; su derecha es -x. */
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),sm=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)},lerp=(a,b,k)=>a+(b-a)*k;
// Curva suave que no se pasa de los valores marcados
function K(tr,t){
  if(!tr)return null;const n=tr.length;if(t<=tr[0][0])return[].concat(tr[0][1]);if(t>=tr[n-1][0])return[].concat(tr[n-1][1]);
  let i=0;while(t>tr[i+1][0])i++;const [t0,a]=tr[i],[t1,b]=tr[i+1],h=t1-t0,u=(t-t0)/h;
  const g=(q,j)=>{if(q<=0||q>=n-1)return 0;const v=x=>[].concat(tr[x][1])[j],d0=(v(q)-v(q-1))/(tr[q][0]-tr[q-1][0]),d1=(v(q+1)-v(q))/(tr[q+1][0]-tr[q][0]);return d0*d1<=0?0:2*d0*d1/(d0+d1)};
  return[].concat(a).map((A,j)=>{const B=[].concat(b)[j],u2=u*u,u3=u2*u;return A*(2*u3-3*u2+1)+B*(3*u2-2*u3)+h*(g(i,j)*(u3-2*u2+u)+g(i+1,j)*(u3-u2))});
}
const N=(tr,t,d=0)=>tr?K(tr,t)[0]:d;
// Los pies se levantan solos cuando cambian de sitio
function footK(tr,t){const f=K(tr,t);for(let i=0;i<tr.length-1;i++){const [a,A]=tr[i],[b,B]=tr[i+1];if(t>a&&t<b&&!A[1]&&!B[1]){const d=Math.hypot(A[0]-B[0],A[2]-B[2]);if(d>.05)f[1]+=Math.sin((t-a)/(b-a)*PI)*Math.min(.42,d*.4)}}return f}
const REST=()=>({hip:[0,1.985,0],hr:[0,0,0],up:[.02,0,0],hd:[0,0,0],fR:[0,0,0,0],fL:[0,0,0,0],aR:[.04,0,.03,-.16,-.05],aL:[.04,0,.03,-.16,-.05],ik:[null,null]});
function sample(tr,t){const p=REST();for(const k in tr)if(k in p)p[k]=k[0]==='f'?footK(tr[k],t):K(tr[k],t);return p}

/* ---------- del dato al muñeco: 15 piezas ---------- */
const o1=V(),o2=V(),dir=V(),qF=new T.Quaternion();
function rig(c,p,t){
  const k=c.p.s||1,br=Math.sin(t*1.9)*.012;
  c.position.set(0,0,0);c.rotation.set(0,0,0);
  // tobillos: el pie apoya en la punta o en el talón según su inclinación
  const feet=['fR','fL'].map((n,i)=>{const s=i?1:-1,f=p[n],a=f[3]||0,l=c.p.lw,low=.34*Math.cos(a)+Math.max(l*.6*Math.sin(a),-l*.45*Math.sin(a));return[s*(l/2+.015)+f[0],f[1]+low,f[2],a,f[1]]});
  let hy=p.hip[1];const L=1.652;
  feet.forEach((f,i)=>{const s=i?1:-1,dx=f[0]-(p.hip[0]+s*(c.p.lw/2+.015)),dz=f[2]-p.hip[2];if(f[4]<.25)hy=Math.min(hy,f[1]+Math.sqrt(Math.max(.3,L*L-dx*dx-dz*dz)))});
  c.root.position.set(p.hip[0]*k,(hy-2)*k,p.hip[2]*k);
  c.hips.rotation.set(...p.hr);c.up.rotation.set(p.up[0]+br,p.up[1]-p.hr[1],p.up[2]||0);c.head.rotation.set(p.hd[0]-br,p.hd[1],p.hd[2]||0);
  c.legs.forEach((l,i)=>{const f=feet[i];tg.set(f[0]-p.hip[0],f[1]-(hy-2),f[2]-p.hip[2]);reachTo(l.hp,l.kn,.92,.74,tg,1);
    Q1.copy(l.hp.quaternion).multiply(Q2.setFromEuler(l.kn.rotation)).invert();l.an.quaternion.copy(Q1).multiply(Q2.setFromAxisAngle(tmp.set(1,0,0),f[3]))});
  c.updateMatrixWorld(true);
  c.arms.forEach((a,i)=>{const s=i?1:-1,q=p[i?'aL':'aR'],I=p.ik[i];
    a.sh.rotation.set(q[0],s*q[1],a.sh.userData.out+s*(q[2]+br));let e=q[3];
    if(I&&I.w>0){qF.copy(a.sh.quaternion);tg.copy(I.p);c.up.worldToLocal(tg);dir.copy(tg).sub(a.sh.position).normalize();tg.addScaledVector(dir,-(I.off==null?.2:I.off));
      reachTo(a.sh,a.el,.5,.8,tg,-1);const e2=a.el.rotation.x;if(I.sw)a.sh.quaternion.premultiply(Q2.setFromAxisAngle(dir,-s*I.sw));
      Q1.copy(a.sh.quaternion);a.sh.quaternion.copy(qF).slerp(Q1,I.w);e=lerp(e,e2,I.w)}
    a.el.rotation.set(e,0,0);a.wr.rotation.set(q[4]||0,I&&I.roll||0,0)});
  if(c.skirt)cloth(c);
  c.updateMatrixWorld(true);
}
const tmp=V(),tg=V();

/* ---------- andar, trotar, correr y agacharse: un ciclo con distintos números ----------
   v: studs por segundo, T: segundos por ciclo de dos pasos, d: parte del ciclo con el pie en el suelo */
const GAIT={
 caminar:{v:4,T:.98,d:.6,hy:1.965,bob:.03,lean:.04,arm:.42,el:-.35,lift:.32,kick:.55,tw:.12},
 trotar:{v:8,T:.72,d:.37,hy:1.9,bob:.1,lean:.13,arm:.5,el:-1.3,lift:.75,kick:1.0,tw:.2},
 correr:{v:16.5,T:.5,d:.235,hy:1.9,bob:.12,lean:.3,arm:.78,el:-1.45,lift:1.12,kick:1.35,tw:.3},
 agachado:{v:2.2,T:1.05,d:.64,hy:1.2,bob:.02,lean:.62,arm:.16,el:-1.15,lift:.26,kick:.35,tw:.08,low:1}};
function gait(c,g,t,w=1){
  const p=REST(),long=c.p.skirt&&c.p.skirt[1]>1?.72:1,Tc=g.T*long,L=g.v*Tc*g.d*w,q=t/Tc;
  const foot=f=>{f-=Math.floor(f);const zf=L*.47;
    if(f<g.d){const u=f/g.d;return[0,0,zf-u*L,w*(u<.2?-.22*(1-u/.2):u>.62?(u-.62)/.38*.6:0)]}
    const u=(f-g.d)/(1-g.d),e=u*u*(3-2*u),over=Math.sin(Math.min(1,u*2.2)*PI)*L*.12;return[0,w*g.lift*long*Math.pow(Math.sin(PI*Math.pow(u,.72)),1.2),zf-L+e*L*1.04-over*(1-u)-L*.04*sm(.9,1,u),w*(u<.3?lerp(.6,g.kick,u/.3):lerp(g.kick,-.22,sm(.3,.95,u)))]};
  p.fR=foot(q);p.fL=foot(q+.5);
  const a=2*PI*(q-g.d/2),sw=Math.cos(a+PI*g.d);           // sw: pierna derecha delante o detrás
  p.hip=[0,g.hy-w*g.bob*Math.cos(2*a),0];p.hr=[0,-sw*.09*w,Math.sin(a+PI/2)*.025*w];
  p.up=[g.lean,sw*g.tw*w,0];p.hd=[-g.lean*.8,-sw*g.tw*.7*w,0];
  for(const [n,s] of[['aR',1],['aL',-1]]){const m=sw*s*w;p[n]=[g.low?-.85+m*g.arm:m*g.arm+(g.el<-1?.22:0),0,g.el<-1?.1:.03,g.el+(m<0?m*.12:m*.3),0]}
  return p;
}
const mixP=(a,b,k)=>{const o={ik:[null,null]};for(const n in a)if(n!=='ik')o[n]=a[n].map((x,i)=>lerp(x||0,(b[n][i]||0),k));return o};


const SWEEP={
 hip:[[0,[0,1.88,-.1]],[.45,[0,1.82,-.25]],[.85,[0,1.84,.25]],[1.3,[0,1.86,.1]],[2,[0,1.88,-.1]]],
 fL:[[0,[.1,0,.65,0]],[2.6,[.1,0,.65,0]]],fR:[[0,[-.15,0,-.65,.1]],[.45,[-.15,0,-.65,0]],[.8,[-.15,0,-.65,.55]],[1.3,[-.15,0,-.65,.4]],[1.9,[-.15,0,-.65,.1]]],
 hr:[[0,[0,-.1,0]],[.45,[0,-.35,0]],[.85,[0,.35,0]],[1.3,[0,.2,0]],[2,[0,-.1,0]]],
 up:[[0,[.08,-.15,0]],[.45,[.05,-.85,0]],[.88,[.2,.75,0]],[1.25,[.15,.6,0]],[2,[.08,-.15,0]]],
 hd:[[0,[0,.1,0]],[.45,[0,.6,0]],[.88,[-.1,-.45,0]],[1.25,[0,-.35,0]],[2,[0,.1,0]]],
 aR:[[0,[-.7,0,.15,-1.3,.2]],[.45,[-1.5,0,1.25,-1.1,-.2]],[.6,[-1.5,0,1.1,-.35,.9]],[.85,[-1.45,0,-.45,-.1,1.1]],[1.1,[-1.2,0,-.75,-.7,.7]],[2,[-.7,0,.15,-1.3,.2]]],
 aL:[[0,[-.8,0,.05,-1.7,0]],[.45,[-1.2,0,.1,-1.2,0]],[.88,[.35,0,.3,-1.3,0]],[1.3,[.1,0,.2,-1.4,0]],[2,[-.8,0,.05,-1.7,0]]]};

const KDT=1.12;
const KICK={
 hip:[[.2,[0,1.985,0]],[.6,[0,1.86,-.15]],[.95,[.12,1.94,.0]],[KDT,[.1,1.96,.22]],[1.3,[.1,1.95,.2]],[1.75,[0,1.88,0]],[2.3,[0,1.985,0]]],
 fL:[[.2,[0,0,0,0]],[.55,[.05,0,.25,0]],[2,[.05,0,.25,0]],[2.35,[0,0,0,0]]],
 fR:[[.2,[0,0,0,0]],[.55,[-.05,0,-.5,.3]],[.65,[-.05,.05,-.5,.5]],[.95,[0,1.55,.55,-.25]],[KDT,[-.15,2.05,1.78,-1.4]],[1.22,[-.15,2.05,1.78,-1.4]],[1.45,[0,1.45,.65,-.3]],[1.85,[0,.0,-.1,0]],[2.35,[0,0,0,0]]],
 hr:[[.5,[0,-.15,0]],[KDT,[-.1,.3,0]],[1.8,[0,0,0]]],
 up:[[.2,[.02,0,0]],[.6,[.15,-.25,0]],[.95,[.05,-.1,0]],[KDT,[-.32,.3,0]],[1.3,[-.25,.25,0]],[1.8,[.12,0,0]],[2.4,[.02,0,0]]],
 hd:[[.2,[0,0,0]],[.6,[-.1,.15,0]],[KDT,[.3,-.2,0]],[1.8,[-.05,0,0]],[2.4,[0,0,0]]],
 aR:[[.2,[.04,0,.03,-.16,0]],[.6,[-.7,0,.1,-1.7,0]],[KDT,[.85,0,.5,-.45,0]],[1.3,[.75,0,.45,-.6,0]],[1.8,[-.6,0,.1,-1.5,0]],[2.4,[.04,0,.03,-.16,0]]],
 aL:[[.2,[.04,0,.03,-.16,0]],[.6,[-.9,0,.1,-1.7,0]],[KDT,[-.7,0,.5,-1.2,0]],[1.8,[-.7,0,.1,-1.6,0]],[2.4,[.04,0,.03,-.16,0]]]};

const GUARD=[-.95,0,.05,-1.95,0];
const BOX={
 hip:[[0,[0,1.86,-.1]],[.4,[0,1.85,.15]],[.6,[0,1.84,.0]],[.82,[0,1.84,.42]],[1.3,[0,1.86,-.1]],[2.7,[0,1.86,-.1]]],
 fL:[[0,[.05,0,.6,0]]],fR:[[0,[-.1,0,-.6,.35]],[.6,[-.1,0,-.6,.2]],[.82,[-.1,0,-.6,.7]],[1.3,[-.1,0,-.6,.35]]],
 hr:[[0,[0,-.2,0]],[.6,[0,-.25,0]],[.82,[0,.35,0]],[1.3,[0,-.2,0]]],
 up:[[0,[.1,-.25,0]],[.4,[.14,-.5,0]],[.6,[.1,-.4,0]],[.82,[.22,.6,0]],[1.0,[.18,.45,0]],[1.35,[.1,-.25,0]]],
 hd:[[0,[.02,.22,0]],[.4,[0,.42,0]],[.82,[-.08,-.5,0]],[1.35,[.02,.22,0]]],
 aR:[[0,GUARD]],aL:[[0,[-1.15,0,.02,-1.75,0]]]};

// Cada articulación por separado: cadera, rodilla, tobillo, cintura, cuello, hombro, codo y muñeca
function pose(c,t){
  const z=c.z,k=c.p.s||1,q=t*(z?3.3:6.2)+c.ph,br=slow?0:Math.sin(t*1.7+c.ph),old=c.p.old?.1:0,W=S.walk?1:0;
  const A=(z?.34:.52)*(c.p.skirt&&c.p.skirt[1]>1?.4:1)*W,kk=c.p.skirt&&c.p.skirt[1]>1?.5:1;let reach=0;
  c.legs.forEach((l,i)=>{const f=q+i*PI,drag=z&&i;           // el zombie arrastra una pierna
    const hip=-A*(drag?.65:1)*Math.sin(f)-(W?.06:0),kn=W*(kk*(drag?.12:z?.5:.95)*Math.max(0,Math.cos(f))+.1)+(z&&!i&&!W?.1:0);
    l.hp.rotation.x=hip-(z&&!i&&!W?.05:0);l.kn.rotation.x=kn;l.an.rotation.x=-(l.hp.rotation.x+kn)*(drag?.4:.75);
    reach=Math.max(reach,.92*Math.cos(l.hp.rotation.x)+1.08*Math.cos(l.hp.rotation.x+kn))});
  if(c.skirt){ // la falda o el abrigo se abre por donde empuja cada pierna
    const K=c.skirt,b=K.userData.base,at=K.geometry.attributes.position,D=Math.min(c.p.lw*1.04,1.12)/2+.07,h=c.legs.map(l=>l.hp.rotation.x),oz=K.position.z;
    for(let i=0;i<b.length;i+=3){const u=Math.max(0,-(b[i+1]+K.position.y)),m=Math.max(0,Math.min(1,b[i]/c.p.lw*2+.5)),w=m,g=b[i+2]>0?1:-1;
      const e=a=>g*-u*Math.sin(a)+D/Math.cos(a),x0=e(h[0]),x1=e(h[1]),mid=Math.max(x0,x1),leg=(w<.5?x0+(mid-x0)*w*2:mid+(x1-mid)*(w*2-1))-g*oz;b[i+2]&&(at.array[i+2]=b[i+2]*Math.max(1,leg/K.userData.half(b[i+1])))}
    at.needsUpdate=true}
  c.root.position.y=(reach-2)*k;                              // el pie que apoya no se despega del suelo
  const sw=Math.sin(q);
  c.hips.rotation.y=-sw*.07*W;c.hips.rotation.z=z?Math.cos(q)*.04*W:0;
  c.up.rotation.set(old+(z?.13:.02*W)+br*.012,sw*(z?.1:.16)*W,z?.05+Math.cos(q)*.05*W:0);
  c.head.rotation.set(-old*.8-(z?.06:0)-br*.01,-sw*(z?.03:.09)*W,z?.13:0);
  c.arms.forEach((a,i)=>{const s=i?1:-1,g=Math.sin(q+(i?0:PI));   // cada brazo va con la pierna contraria
    a.sh.rotation.z=a.sh.userData.out+s*br*.012;
    if(z){a.sh.rotation.x=-.12-(i?.16:0)-old-W*(.22+g*.1);a.el.rotation.x=-.28-(i?.2:0)-W*.2;a.wr.rotation.x=.45}
    else{a.sh.rotation.x=-g*.5*W-old+.04;a.el.rotation.x=-.14-W*(.42+Math.max(0,g)*.35);a.wr.rotation.x=-.05}});
}

const SHIRT = c => g => { g.fillStyle = '#1b1b1f'; for (const k of [1, -1]) { g.beginPath(); g.moveTo(128, 170); g.lineTo(128 + k * 62, 0); g.lineTo(128 + k * 128, 0); g.lineTo(128 + k * 128, 256); g.lineTo(128, 256); g.fill(); } g.fillStyle = '#c9ced2'; for (const y of [186, 212, 238]) { g.beginPath(); g.arc(128, y, 4, 0, 7); g.fill(); } g.fillStyle = c; g.beginPath(); g.moveTo(128, 22); g.lineTo(96, 6); g.lineTo(96, 40); g.lineTo(128, 24); g.lineTo(160, 40); g.lineTo(160, 6); g.fill(); };

return{T,P,build,rig,reachTo,gait,GAIT,REST,sample,mixP,SWEEP,KICK,BOX,pose,S,SHIRT,mesh,mat,rbox,sm,lerp,clamp,dead,col}})();