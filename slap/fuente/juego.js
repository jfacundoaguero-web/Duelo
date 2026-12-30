const $=i=>document.getElementById(i),PI=Math.PI,RAD=PI/180,ES=!/^(en|nl|fr|de)/i.test(navigator.language||'es'),L=(a,b)=>ES?a:b,Q=(...a)=>new T.Quaternion(...a),qy=a=>Q(0,Math.sin(a/2),0,Math.cos(a/2)),qx=a=>Q(Math.sin(a/2),0,0,Math.cos(a/2)),qz=a=>Q(0,0,Math.sin(a/2),Math.cos(a/2));
const X=V(1),Y=V(0,1),Z=V(0,0,1);
/* ---------- postura ---------- */
const basis=(a,b)=>{const x=a.clone().normalize(),z=x.clone().cross(b).normalize(),y=z.clone().cross(x);return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const turn=(a0,b0,a,b)=>basis(a,b).multiply(basis(a0,b0).invert());
const set=(F,n,p,q)=>{const b=F.bones[BI[n]];b.position.copy(p);b.quaternion.copy(q)},J=(F,n)=>V(...F.J[n]);
const follow=(F,n,m,pm,qm)=>J(F,n).sub(J(F,m)).applyQuaternion(qm).add(pm);
function twoBone(S,W,pole,a,b){const d=W.clone().sub(S);let l=d.length();const mx=(a+b)*.995;d.normalize();if(l>mx){l=mx;W=S.clone().addScaledVector(d,l)}l=Math.max(l,Math.abs(a-b)+.03);
  const c=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return{E:S.clone().addScaledVector(d,a*c).addScaledVector(p,a*Math.sqrt(1-c*c)),W}}
function arm(F,q,S,palm,d,n,pole){d=d.clone().normalize();n=n.clone().addScaledVector(d,-n.dot(d)).normalize();
  const s=q==='R'?-1:1,k=Math.SQRT1_2,a0=V(s*k,-k,0),back=V(0,0,-1),r=twoBone(S,palm.clone().addScaledVector(d,-F.L.ha).addScaledVector(n,-.018),pole,F.L.ua,F.L.fa),th=q==='R'?d.clone().cross(n):n.clone().cross(d);
  set(F,'ua'+q,S,turn(a0,back,r.E.clone().sub(S),pole));const fb=th.negate().multiplyScalar(.6).addScaledVector(pole.clone().normalize(),.4);
  set(F,'fa'+q,r.E,turn(a0,back,r.W.clone().sub(r.E),fb));set(F,'ha'+q,r.W,turn(a0,V(-s*k,-k,0),d,n));return r}
function pose(F,s,atk){
  const u=F.A.u,th=s.th||0,ln=(s.lean||0),sw=s.sway||0,qh=qy(-th*.42).multiply(qx(ln*.4)).multiply(qz(sw*.3)),qs=qy(-th*.72).multiply(qx(ln*.75)).multiply(qz(sw*.7)),qc=qy(-th).multiply(qx(ln)).multiply(qz(sw));
  const ph=J(F,'hips').add(V((s.hx||0)*u,-(s.dip||.018)*u,(s.hz||0)*u));set(F,'hips',ph,qh);
  const ps=follow(F,'spine','hips',ph,qh);set(F,'spine',ps,qs);const pc=follow(F,'chest','spine',ps,qs);set(F,'chest',pc,qc);
  const pn=follow(F,'neck','chest',pc,qc),qH=qy(-th*(atk?.12:.9)+(s.hy||0)).multiply(qz((s.hr||0)+sw*.5)).multiply(qx((s.hp||0)+ln*.25)),qn=qc.clone().slerp(qH,.5);set(F,'neck',pn,qn);
  set(F,'head',follow(F,'head','neck',pn,qn),qH);
  for(const q of['R','L']){const sd=q==='R'?-1:1,ft=(s.feet||{})[q]||[sd*.02,0,0,sd*.2],S=follow(F,'th'+q,'hips',ph,qh),lift=ft[4]||0,W=J(F,'ft'+q).add(V(ft[0]*u,(ft[1]+lift*.075)*u,ft[2]*u)),fw=V(Math.sin(ft[3]),0,Math.cos(ft[3])),r=twoBone(S,W,fw.clone().addScaledVector(X,sd*.18),F.L.th,F.L.sh);
    set(F,'th'+q,S,turn(J(F,'sh'+q).sub(J(F,'th'+q)),Z,r.E.clone().sub(S),fw));set(F,'sh'+q,r.E,turn(J(F,'ft'+q).sub(J(F,'sh'+q)),Z,r.W.clone().sub(r.E),fw));set(F,'ft'+q,r.W,qy(ft[3]).multiply(qx(lift*.7)))}
  const SR=follow(F,'uaR','chest',pc,qc),SL=follow(F,'uaL','chest',pc,qc),inC=(x,y,z)=>V(x*u,y*u,z*u).sub(J(F,'chest')).applyQuaternion(qc).add(pc),dC=(x,y,z)=>V(x,y,z).applyQuaternion(qc);
  let info={SR,qc,pc};
  if(atk){
    const k=s.lift,hang=inC(-.30-.03*F.A.g,.9,.06),A=s.az,R=s.R,P=V(-Math.sin(A)*R,s.y,Math.cos(A)*R),rad=V(-Math.sin(A),0,Math.cos(A)),tan=V(Math.cos(A),0,Math.sin(A));
    const d=rad.clone().addScaledVector(tan,-(s.lag||0)).add(V(0,.16,0)),pal=hang.lerp(P,k),dd=dC(-.1,-1,.12).lerp(d,k),n=dC(1,0,.1).lerp(tan,k),pole=dC(-.35,0,-.9).lerp(V(0,-1,0).addScaledVector(tan,-.55),k);
    const r=arm(F,'R',SR,pal,dd,n,pole);info.reach=r.W.distanceTo(SR)/(F.L.ua+F.L.fa);info.palm=pal;
    const b=s.lift*.9,g=(s.guard||0);arm(F,'L',SL,inC(.3+.03*F.A.g,.9,.06).lerp(inC(.2+.1*g,1.2+.05*g,.33-.2*g),b),dC(.1,-1,.12).lerp(dC(-.35,.75,.7),b),dC(-1,0,.1).lerp(dC(-1,-.1,-.2),b),dC(.35,0,-.9).lerp(dC(.65,-.75,-.3),b));
  }else{const o=s.loose||0,z=-.155-.06*(F.A.g-1);for(const q of['R','L']){const e=q==='R'?-1:1;arm(F,q,q==='R'?SR:SL,inC(e*.045,.985+(e>0?.03:0),z-(e>0?.03:0)).lerp(inC(e*(.36+.1*o),1.02,.1),o),dC(-e*.9,-.35,-.05).lerp(dC(e*.4,-1,.2),o),dC(0,0,-1).lerp(dC(-e,0,.1),o),dC(e*.8,.1,-.75).lerp(dC(e*.3,0,-.9),o))}}
  return info}
/* ---------- escena ---------- */
const cv=$('c'),ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene();sc.background=lin('#0c1118');sc.fog=new T.Fog(0x010204,4,11);const cam=new T.PerspectiveCamera(45,1,.05,40);
sc.add(new T.HemisphereLight('#c9d8ee','#3a2c26',.55));const key=new T.SpotLight('#fff0dc',2.6,12,.62,.5,1);key.position.set(-2.1,4.3,-.9);key.target.position.set(0,1.1,.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.camera.near=1.5;sc.add(key,key.target);
const fill=new T.DirectionalLight('#8fb4ff',.55);fill.position.set(3,2.2,-1);sc.add(fill);const rim=new T.DirectionalLight('#ffb27a',1.3);rim.position.set(1.4,3,4);sc.add(rim);
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
{const t=canvasTex(1024,1024,x=>{x.fillStyle='#d9d4c8';x.fillRect(0,0,1024,1024);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${i%2?'255,255,255':'70,60,50'},.05)`;x.fillRect(Math.random()*1024,Math.random()*1024,3,3)}
    x.strokeStyle='#b3202b';x.lineWidth=26;x.beginPath();x.arc(512,512,430,0,7);x.stroke();x.translate(512,512);x.rotate(-PI/2);x.fillStyle='#b3202b';x.textAlign='center';x.font='900 150px system-ui,sans-serif';x.fillText('SLAP',0,-215);x.fillText('CHAMP',0,330)});
 const m=new T.Mesh(new T.CylinderGeometry(2.7,2.7,.5,72),[new T.MeshStandardMaterial({color:lin('#7c1620'),roughness:.6}),new T.MeshStandardMaterial({map:t,roughness:.8}),new T.MeshBasicMaterial({color:'#000'})]);m.position.set(0,-.25,.38);m.receiveShadow=true;sc.add(m);
 const fl=new T.Mesh(new T.CircleGeometry(16,40),new T.MeshStandardMaterial({color:lin('#171b22'),roughness:.9}));fl.rotation.x=-PI/2;fl.position.y=-.5;sc.add(fl);
 // Público en gradas, sin caras
 const N=420,hd=new T.InstancedMesh(new T.SphereGeometry(.115,8,6),new T.MeshStandardMaterial({roughness:1}),N),bd=new T.InstancedMesh(new T.LatheGeometry([[.001,.3],[.055,.3],[.07,.24],[.19,.2],[.225,.1],[.2,-.1],[.19,-.35]].map(p=>new T.Vector2(...p)),12).scale(1,1,.62),new T.MeshStandardMaterial({roughness:1}),N),M=new T.Matrix4(),C=new T.Color(),pal=['#3b4a63','#5a3037','#2f4b45','#55503f','#404048','#6a5a4a'];
 for(let i=0;i<N;i++){const r=i%6,a=(i/N)*PI*2*6+r*.4,d=4.6+r*.85,y=-.5+.62+r*.42+Math.random()*.12;M.makeTranslation(Math.sin(a)*d,y+.37,.4+Math.cos(a)*d);hd.setMatrixAt(i,M);hd.setColorAt(i,C.set(['#b98a6c','#8b5e45','#d0a184'][i%3]).convertSRGBToLinear().multiplyScalar(.6));M.makeRotationY(a+PI);M.setPosition(Math.sin(a)*d,y,.4+Math.cos(a)*d);bd.setMatrixAt(i,M);bd.setColorAt(i,C.set(pal[(i*7)%6]).convertSRGBToLinear())}sc.add(hd,bd);
 const lm=new T.MeshBasicMaterial({color:lin('#ffe9c4'),fog:false});for(let i=0;i<14;i++){const a=i/14*PI*2,l=new T.Mesh(new T.CircleGeometry(.13,14),lm);l.position.set(Math.sin(a)*6.4,4.3,.4+Math.cos(a)*6.4);l.lookAt(0,1,.4);sc.add(l)}}
// Marca en la mejilla y altura de la mano
const ring=new T.Mesh(new T.RingGeometry(.031,.037,40),new T.MeshBasicMaterial({color:'#ffe14d',transparent:true,depthTest:false,side:T.DoubleSide})),dot=new T.Mesh(new T.CircleGeometry(.013,20),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false,side:T.DoubleSide}));ring.renderOrder=9;dot.renderOrder=10;sc.add(ring,dot);
const PN=70,pg=new T.BufferGeometry(),pp=new Float32Array(PN*3),pv=[];pg.setAttribute('position',new T.BufferAttribute(pp,3));const dust=new T.Points(pg,new T.PointsMaterial({size:.028,color:'#fff6ea',transparent:true,opacity:0,depthWrite:false,map:canvasTex(32,32,x=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)})}));dust.frustumCulled=false;sc.add(dust);
/* ---------- jugadores ---------- */
const KG=[60,70,77,84,93,120],LOOK={me:{m:{skin:'#c98f6c',hair:'#2a1c14',iris:'#5b3d25',style:'short',beard:0,tee:'#b3202b',shorts:'#20242c',shoe:'#e9e6df'},f:{skin:'#d29a78',hair:'#3a2114',iris:'#4b5f3a',style:'tail',tee:'#b3202b',shorts:'#20242c',shoe:'#e9e6df'}},
  ri:{m:{skin:'#d8a583',hair:'#5a3620',iris:'#47708f',style:'buzz',beard:.75,tee:'#24508f',shorts:'#e2ddd0',shoe:'#23262d'},f:{skin:'#a86f4e',hair:'#1a1210',iris:'#43301f',style:'tail',tee:'#24508f',shorts:'#e2ddd0',shoe:'#23262d'}}};
let cfg={me:{fem:false,W:77,H:1.78},ri:{fem:false,W:77,H:1.84}};try{const s=JSON.parse(localStorage.slapCfg);if(s.me&&s.ri){cfg=s;s.ri.fem=s.me.fem}}catch(e){}
const slot={me:new T.Group(),ri:new T.Group()};slot.ri.rotation.y=PI;sc.add(slot.me,slot.ri);let me,ri,D=.76;
function build(k){const c=cfg[k],f=makeFighter({...LOOK[k][c.fem?'f':'m'],...c});const old=k==='me'?me:ri;if(old){slot[k].remove(old.G);old.dispose()}slot[k].add(f.G);if(k==='me')me=f;else ri=f;
  if(me)D=.56*me.A.u+.125+.09*Math.max(0,(ri?ri.A.g:1)+me.A.g-2.15);slot.ri.position.z=D}
/* ---------- física del golpe ---------- */
const fresh=()=>({t:0,th:0,thv:0,ph:30*RAD,phv:0,y:0,yv:0,lift:0,az:30*RAD,R:.7,lag:0}),still=()=>({hy:0,hyv:0,hr:0,hrv:0,hp:0,sway:0,swv:0,th:0,thv:0,tilt:0,tv:0,ko:false,loose:0,shut:0,mark:0,dent:0,dv:0,feet:null});
let A=fresh(),B=still(),fin={L:null,R:null},tg={th:0,ph:30*RAD,y:0,on:0},mode='ready',hit=null,rec=[],peak=0,tPost=0,scale=1,loaded=false,best=0;try{best=+localStorage.slapBest||0}catch(e){}
const S0=()=>clamp(Math.min(innerWidth*.5,innerHeight*.6)*.62,95,190),shY=()=>me.J.uaR[1]-.02;
function cheek(){ri.G.updateWorldMatrix(true,true);const h=ri.A.hu;return ri.bones[4].localToWorld(V(.06*h,.034*h,.036*h))}
const muscles=()=>({at:50*Math.pow(77/cfg.me.W,.22),aa:360*Math.pow(1.78/cfg.me.H,.6)*Math.pow(77/cfg.me.W,.08)});
const drive=(x,v,t,w,am,dt)=>{const a=clamp(w*w*(t-x)-2*w*.8*v,-am,am);v+=a*dt;return[x+v*dt,v]};
let C0=V();
function step(dt){
  const m=muscles(),s=A;s.t+=dt;
  [s.th,s.thv]=drive(s.th,s.thv,tg.th,12,m.at,dt);[s.ph,s.phv]=drive(s.ph,s.phv,tg.ph,42,m.aa,dt);s.phv=clamp(s.phv,-20,20);
  [s.y,s.yv]=drive(s.y,s.yv,tg.y,34,90,dt);s.lift+=(tg.on-s.lift)*(1-Math.exp(-dt*(tg.on?16:7)));
  const w=s.thv*.92+s.phv;s.az=s.th*.92+s.ph;s.lag+=(clamp(-w*.028,-.5,.42)-s.lag)*(1-Math.exp(-dt*30));
  const rc=Math.hypot(C0.x,C0.z),q=Math.sin(clamp(s.ph,0,PI/2));s.R=mix(rc,.2*me.A.u+(me.L.ua+me.L.fa+me.L.ha)*.93,q*q);if(mode==='hit'&&!hit.air)s.R-=.05*sst(0,.12,s.t-hit.t);
  if(mode==='ready'){
    if(s.th>.2||s.ph>50*RAD)loaded=true;if(-s.thv>peak&&s.thv<0)peak=-s.thv;if(s.th>.1&&s.thv>=0)peak=0;
    const ac=Math.atan2(-C0.x,C0.z)+.035;if(s.lift>.85&&s.az<ac&&w<-.8)impact(-w,-s.thv*.92,rc);
  }
  const b=B;b.hyv+=(-(b.ko?60:120)*b.hy-(b.ko?7:11)*b.hyv)*dt;b.hy=clamp(b.hy+b.hyv*dt,-1.25,.7);b.hrv+=(-130*b.hr-12*b.hrv)*dt;b.hr=clamp(b.hr+b.hrv*dt,-.3,.75);
  b.swv+=(-55*b.sway-8*b.swv)*dt;b.sway+=b.swv*dt;b.thv+=(-60*b.th-9*b.thv)*dt;b.th+=b.thv*dt;b.dv+=(-9000*b.dent-55*b.dv)*dt;b.dent+=b.dv*dt;
  if(b.ko){const L2=.62*ri.A.H;if(b.tilt<1.5){b.tv+=9.81/L2*Math.sin(b.tilt+.05)*1.15*dt;b.tilt+=b.tv*dt;if(b.tilt>=1.5){b.tilt=1.5;if(b.tv>.9){snd.thud();shake=.03}b.tv*=-.12}}else b.tilt=Math.min(1.5,b.tilt);if(b.tv<0){b.tv+=9*dt;b.tilt+=b.tv*dt}b.loose=Math.min(1,b.loose+dt*2.6);b.shut=1}
  else{b.tv+=(-26*b.tilt-6*b.tv)*dt;b.tilt+=b.tv*dt;b.shut=Math.max(0,b.shut-dt*(hit&&hit.F>90?.9:2))}
}
const G9=9.81;
function impact(w,wb,rc){
  const h=ri.A.hu,e=(shY()+A.y-C0.y)/h,v=rc*w,vb=clamp(rc*wb,0,v),sync=clamp(wb/6.7,0,1),kg=cfg.me.W,Fk=205*Math.pow(cfg.ri.W/77,.62),ae=Math.abs(e);
  let zone=e>.172||e<-.27?'air':e>.1?'top':e>.047?'ear':e>=-.047?'cheek':e>-.105?'jaw':'neck';
  const q=zone==='cheek'?1-.3*Math.pow(ae/.047,2):.75,F=.0118*kg*(.5+.8*sync)*v*1.25/.011/G9*q;
  hit={t:A.t,v,vb,sync,F,Fk,zone,air:zone==='air',e,ko:zone==='cheek'&&F>=Fk,grow:-A.thv>=peak*.97,peak,turned:peak>3,ok:zone==='cheek'};
  mode='hit';tPost=0;$('pads').hidden=true;if(hit.air){snd.whoosh(v);return}
  const k=clamp(F/Fk,0,1.5),b=B;A.phv*=.55;A.thv*=.8;b.hyv=-4-17*k;b.hrv=(zone==='jaw'||zone==='neck'?-1:1)*(1.2+5*k);b.swv=.5+2.6*k;b.thv=1+4.2*k;b.tv=.12+.75*k;b.dv=.35+2.3*k;b.shut=1;b.ko=hit.ko;if(hit.ko){b.tv=1.35;b.tilt=.06}
  b.mark=clamp(.25+k*.85,0,1);const hb=ri.J.head;ri.skin.U.uHit.value.set(hb[0]+.062*h,hb[1]+(.034+clamp(e,-.1,.12))*h,.046*h);
  if(zone==='cheek'||zone==='jaw'||zone==='ear')puff(k);snd.slap(k);if(navigator.vibrate)try{navigator.vibrate(hit.ko?[70,40,120]:25+50*k)}catch(e){}
  shake=.008+.02*k;scale=.07;
}
function puff(k){for(let i=0;i<PN;i++){pp[i*3]=C0.x-.02;pp[i*3+1]=shY()+A.y;pp[i*3+2]=C0.z-.02;const a=Math.random()*7,r=Math.random();pv[i]=V(-.5*r+Math.cos(a)*.7*r,Math.sin(a)*.9*r+.15,-.35*r+Math.random()*.5).multiplyScalar(.6+k)}dust.material.opacity=.35+.4*k}
/* ---------- del estado a la imagen ---------- */
let blink=0;
function show(a,b,time){
  const r=clamp(-(a.th-.0)/.6,0,1),l=clamp(a.th/.9,0,1),bt=Math.sin(time*1.7)*.006;
  const pm={...a,y:shY()+a.y,lean:.06+.13*r*a.lift+bt*.5,hx:-.05*l+.045*r,hz:-.03*l+.055*r,dip:.03+.02*l,guard:r,feet:{L:[.03,0,.13,.22],R:[-.05,0,-.2,-.55+.75*r-.1*l,r*.9]}};
  const im=pose(me,pm,true),ko=b.ko?sst(0,.5,b.tilt):0;
  pose(ri,{...b,lean:.02-bt*.5,dip:.02+.1*ko*(1-sst(.7,1.4,b.tilt)),feet:b.ko?{L:[.02,0,0,.2,ko*.6],R:[-.03,0,-.02,-.25,0]}:{L:[.035,0,.02,.22],R:[-.035,0,-.03,-.22]}},false);
  const t=b.tilt,y=sst(.6,1.5,t);ri.G.quaternion.copy(qz(t)).multiply(qy(-.7*y));ri.G.position.set(0,Math.sin(t)*.13*ri.A.g*ri.A.u,0);
  blink=time%3.7<.13?1:0;ri.lids.forEach(m=>m.rotation.x=mix(-.42,.62,Math.max(blink,clamp(b.shut*1.6,0,1))));me.lids.forEach(m=>m.rotation.x=time%4.3<.13?.62:-.42);
  ri.skin.U.uMark.value=b.mark;ri.skin.U.uDent.value=clamp(b.dent,-.014,.022);return im}
/* ---------- cámara ---------- */
let shake=0,cp=V(-.62,2,-1.9),cl=V(0,1.5,.6),view=0;
function camera(dt,snap){const as=innerWidth/innerHeight,p=as<1,h=me.A.H,hr=ri.A.H;let P,Lk,fov=p?52:32;
  if(view===1){P=V(-1.65,hr*.95,D*.5-.35);Lk=V(0,hr*.8,D*.52);fov=p?62:46}
  else if(mode==='hit'&&hit&&!hit.air&&tPost>.02&&B.ko&&tPost>.5){P=V(-1.7,1.75,2.1);Lk=V(.4,p?.45:.7,.55);fov=p?64:46}
  else{const hi=Math.max(0,h-hr+.04);P=V(-.5-hi*1.5,h+.2+hi*.25,-1.15);Lk=V(-.04,hr*.83+(p?-.1:0),D);if(mode==='hit'&&hit&&!hit.air){P=V(-1.02,hr*.98,-.62);Lk=V(.05,hr*.86,D)}}
  const k=snap?1:1-Math.exp(-dt*(view===1?30:mode==='hit'?9:5));cp.lerp(P,k);cl.lerp(Lk,k);cam.position.copy(cp);if(shake>.0005){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;shake*=Math.exp(-dt*7)}
  cam.fov+=(fov-cam.fov)*k;cam.aspect=as;if(p&&view!==1)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.09,innerWidth,innerHeight);else cam.clearViewOffset();cam.lookAt(cl);cam.updateProjectionMatrix()}
/* ---------- sonido ---------- */
const snd=(()=>{let c,m,nb;const on=()=>{if(!c){try{c=new(window.AudioContext||webkitAudioContext)();m=c.createGain();m.gain.value=.8;m.connect(c.destination);nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}if(c&&c.state==='suspended')c.resume()};
  const n=(type,f,q,g,a,d,f2,dl=0)=>{if(!c||snd.off)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain(),t=c.currentTime+dl;s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);b.Q.value=q;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(b);b.connect(v);v.connect(m);s.start(t,Math.random());s.stop(t+a+d+.05)};
  return{on,off:false,slap(k){n('highpass',1500,.5,.55+.4*k,.001,.055);n('bandpass',900,1.1,1+.6*k,.001,.11,420);n('lowpass',190,.8,.9*k+.1,.002,.16,70);n('bandpass',650,.7,.05+.2*k,.25,1.3+k,480,.18);n('bandpass',1050,.9,.03+.12*k,.3,1+k,820,.22)},whoosh(v){n('bandpass',500,1.2,clamp(v/22,.1,.7),.06,.2,1500)},thud(){n('lowpass',150,.9,1.5,.003,.28,45)}}})();
/* ---------- dedos ---------- */
const tr=$('t'),tx=tr.getContext('2d'),trail=[];
const live=()=>mode==='ready'&&!document.querySelector('.sheet:not([hidden])');
function down(e){snd.on();if(!live())return;e.preventDefault();const k=e.pointerType==='mouse'?'R':e.clientX<innerWidth/2?'L':'R';if(fin[k])return;fin[k]={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,h:[]};if(k==='R'){tg.on=1;tg.ph=30*RAD;trail.length=0;clearTimeout(back.R)}else clearTimeout(back.L);hint()}
const back={};
function move(e){for(const k of['L','R']){const f=fin[k];if(!f||f.id!==e.pointerId)continue;const n=e.timeStamp;f.cx=e.clientX;f.cy=e.clientY;f.h.push([n,e.clientX]);while(f.h.length>2&&n-f.h[0][0]>70)f.h.shift();aim(k,(f.cx-f.x)/S0(),(f.cy-f.y)/S0());if(k==='R')trail.push([f.cx,f.cy,performance.now()])}}
function aim(k,x,y){if(k==='L')tg.th=clamp(x*58,-38,58)*RAD;else{tg.ph=clamp(30+x*75,-70,88)*RAD;tg.y=clamp(-y*.34,-.5,.62)}}
function up(e){for(const k of['L','R']){const f=fin[k];if(!f||f.id!==e.pointerId)continue;fin[k]=null;const a=f.h[0],b=f.h[f.h.length-1],v=a&&b&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0])/S0()*1000:0;
  if(v<-2.2){if(k==='L')tg.th=-38*RAD;else tg.ph=-70*RAD}else if(mode==='ready'&&k==='L')tg.th=0;else if(mode==='ready')tg.ph=30*RAD;
  back[k]=setTimeout(()=>{if(mode!=='ready')return;if(k==='L')tg.th=0;else{tg.on=0;tg.ph=30*RAD;tg.y=0}},v<-2.2?420:60);hint()}}
tr.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);tr.addEventListener('contextmenu',e=>e.preventDefault());for(const n of['touchstart','touchmove'])tr.addEventListener(n,e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.code==='Space'&&live()){e.preventDefault();tg.th=58*RAD}});addEventListener('keyup',e=>{if(e.code==='Space'&&mode==='ready'){tg.th=-38*RAD;clearTimeout(back.L);back.L=setTimeout(()=>mode==='ready'&&(tg.th=0),420)}});
function hint(){$('padL').classList.toggle('on',!!fin.L);$('padR').classList.toggle('on',!!fin.R)}
function drawFingers(){const d=Math.min(devicePixelRatio||1,2);if(tr.width!==Math.round(innerWidth*d)||tr.height!==Math.round(innerHeight*d)){tr.width=innerWidth*d;tr.height=innerHeight*d}tx.setTransform(d,0,0,d,0,0);tx.clearRect(0,0,innerWidth,innerHeight);const n=performance.now();
  while(trail.length&&n-trail[0][2]>700)trail.shift();tx.lineCap='round';for(let i=1;i<trail.length;i++){const a=1-(n-trail[i][2])/700;tx.strokeStyle=`rgba(255,225,77,${a*.8})`;tx.lineWidth=2+7*a;tx.beginPath();tx.moveTo(trail[i-1][0],trail[i-1][1]);tx.lineTo(trail[i][0],trail[i][1]);tx.stroke()}
  for(const k of['L','R']){const f=fin[k];if(!f)continue;tx.strokeStyle='rgba(255,255,255,.5)';tx.lineWidth=2;tx.beginPath();tx.arc(f.x,f.y,9,0,7);tx.stroke();tx.fillStyle=k==='L'?'rgba(120,190,255,.55)':'rgba(255,225,77,.55)';tx.beginPath();tx.arc(f.cx,f.cy,34,0,7);tx.fill()}}
/* ---------- resultado ---------- */
const ZN={cheek:L('En la mejilla','On the cheek'),ear:L('Falta: en la oreja','Foul: on the ear'),top:L('Falta: en lo alto de la cabeza','Foul: top of the head'),jaw:L('Falta: en la mandíbula','Foul: on the jaw'),neck:L('Falta: en el cuello','Foul: on the neck'),air:L('Al aire','Missed')};
function verdict(h){if(h.air)return h.e>0?L('La mano pasó por encima. Baja un poco el dedo derecho.','Your hand went over. Lower your right finger a little.'):L('La mano pasó por debajo. Sube un poco el dedo derecho.','Your hand went under. Raise your right finger a little.');
  if(!h.ok)return h.e>0?L('Baja un poco el dedo derecho para dar en la mejilla.','Lower your right finger a little to reach the cheek.'):L('Sube un poco el dedo derecho para dar en la mejilla.','Raise your right finger a little to reach the cheek.');
  if(!h.turned)return L('Pegó solo el brazo. Gira el cuerpo con el dedo izquierdo.','Only your arm hit. Turn your body with the left finger.');if(h.sync>.84)return L('Cuerpo y brazo llegaron juntos.','Body and arm arrived together.');
  return h.grow?L('El brazo llegó antes que el cuerpo. Suelta antes el dedo izquierdo.','The arm got there before the body. Release the left finger earlier.'):L('El brazo llegó tarde, el giro ya se acababa. Suelta antes el dedo derecho.','The arm was late and the turn was ending. Release the right finger earlier.')}
function result(){const h=hit;$('rz').textContent=h.ko?'K.O.':ZN[h.zone];$('rz').className=h.ok?'ok':'bad';$('rv').textContent=Math.round(h.v*3.6);$('rs').textContent=verdict(h);
  const mx=Math.max(h.Fk*1.35,h.F*1.05);$('rf').hidden=h.air;$('fb').style.width=h.F/mx*100+'%';$('fk').style.left=h.Fk/mx*100+'%';$('fn').textContent=L('Fuerza: ','Force: ')+Math.round(h.F)+' kg';$('fkn').textContent='K.O. '+Math.round(h.Fk)+' kg';
  $('sb').style.flexGrow=Math.max(.001,h.vb);$('sa').style.flexGrow=Math.max(.001,h.v-h.vb);const p=Math.round(h.vb/h.v*100);$('sn').textContent=L(`Velocidad: cuerpo ${p} %, brazo ${100-p} %`,`Speed: body ${p}%, arm ${100-p}%`);
  if(h.ok&&h.F>best){best=h.F;try{localStorage.slapBest=best}catch(e){}$('rs').textContent+=L(' Es tu mejor golpe.',' Your best hit.')}$('best').textContent=best?L('Mejor: ','Best: ')+Math.round(best)+' kg':'';$('res').hidden=false}
function reset(){A=fresh();B=still();tg={th:0,ph:30*RAD,y:0,on:0};fin={L:null,R:null};mode='ready';hit=null;rec=[];peak=0;loaded=false;scale=1;view=0;play=null;dust.material.opacity=0;$('res').hidden=true;$('pads').hidden=false;hint()}
let play=null;function replay(){$('res').hidden=true;view=1;play={t:rec.find(r=>r.a.t>hit.t-.55)?.a.t??rec[0].a.t,done:false};camera(0,true)}
/* ---------- bucle ---------- */
let last=0,acc=0,run=false,slowQ=0,fr=0,ratio=Math.min(devicePixelRatio||1,2);
function size(){ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight,false);if(me&&ri)camera(0,true)}addEventListener('resize',size);
function tick(dt){
  if(play){const n=play.t<hit.t-.02?.32:play.t<hit.t+.12?.07:.4;play.t+=dt*n;let i=rec.findIndex(r=>r.a.t>=play.t);if(i<0||play.t>hit.t+(hit.ko?1.5:.75)){play=null;view=0;result();i=rec.length-1}const r=rec[i];if(play&&r.a.t>=hit.t&&!play.done){play.done=true;if(!hit.air)snd.slap(clamp(hit.F/hit.Fk,0,1.5)*.7)}show(r.a,r.b,r.time);camera(dt);return}
  if(mode==='hit'){tPost+=dt;scale=hit.air?1:tPost<.32?.07:tPost<.75?.35:1;if(tPost>(hit.ko?3:hit.air?.8:1.9)&&$('res').hidden)result()}
  if(!(mode==='hit'&&!$('res').hidden)){acc+=Math.min(dt,.05)*scale;while(acc>1/480){acc-=1/480;step(1/480)}if(!hit||A.t-hit.t<2)rec.push({a:{...A},b:{...B},time:last/1000});if(rec.length>900)rec.splice(0,300)}
  show(A,B,last/1000);if(mode==='ready')C0=cheek();
  const g=mode==='ready';ring.visible=g;dot.visible=g&&A.lift>.4;if(g){ring.position.copy(C0);ring.lookAt(cam.position);dot.position.set(C0.x,shY()+A.y,C0.z);dot.lookAt(cam.position);const e=Math.abs(shY()+A.y-C0.y)/ri.A.hu;dot.material.color.set(e<.047?'#7dff8a':'#ffffff');ring.material.opacity=.55+.3*Math.sin(last/260)}
  if(dust.material.opacity>.01){for(let i=0;i<PN;i++){pv[i].multiplyScalar(Math.exp(-dt*scale*5));pv[i].y-=dt*scale*.25;pp[i*3]+=pv[i].x*dt*scale;pp[i*3+1]+=pv[i].y*dt*scale;pp[i*3+2]+=pv[i].z*dt*scale}pg.attributes.position.needsUpdate=true;dust.material.opacity*=Math.exp(-dt*scale*2.6)}
  camera(dt)}
function loop(n){if(!run)return;requestAnimationFrame(loop);const dt=Math.min((n-last)/1000,.1);last=n;tick(dt);ren.render(sc,cam);drawFingers();if(++fr>30&&ratio>1){slowQ=slowQ*.95+dt*.05;if(slowQ>.03){ratio=Math.max(1,ratio-.35);slowQ=.016;fr=0;ren.setPixelRatio(ratio);ren.setSize(innerWidth,innerHeight,false)}}}
/* ---------- pantallas ---------- */
const txt={hL:L('Mano izquierda: el cuerpo','Left hand: your body'),hR:L('Mano derecha: la bofetada','Right hand: the slap'),dL:L('Desliza a la derecha para cargar y a la izquierda para soltar','Slide right to wind up, left to release'),dR:L('Abre la mano a la derecha y llévala hasta la cara','Open to the right, then sweep to the face'),again:L('Otra vez','Again'),rep:L('Ver repetición','Watch replay'),bBody:L('Cuerpos','Bodies'),bHow:L('Cómo se pega','How to slap'),bShare:L('Compartir','Share'),tBody:L('Cuerpos','Bodies'),tMe:L('Tú','You'),tRi:L('Rival','Rival'),go:L('Listo','Done'),tHow:L('Cómo se pega','How to slap'),goH:L('A probar','Try it'),tShare:L('Comparte el simulador','Share the simulator'),dShare:L('Se abre en cualquier móvil, sin instalar nada.','Opens on any phone, nothing to install.'),doShare:L('Enviar enlace','Send link'),cShare:L('Cerrar','Close'),loadT:L('Creando los cuerpos…','Building the bodies…')};
for(const k in txt)$(k).textContent=txt[k];document.documentElement.lang=ES?'es':'en';
$('steps').innerHTML=(ES?['Pon un dedo de cada mano en la pantalla.','<b>Carga.</b> Desliza los dos dedos hacia la derecha: el izquierdo gira el cuerpo y el derecho abre la mano.','<b>Apunta.</b> Sube o baja el dedo derecho hasta que el punto entre en el círculo de la mejilla.','<b>Suelta.</b> Lleva a la izquierda primero el dedo izquierdo y, un instante después, el derecho.']:['Put one finger of each hand on the screen.','<b>Wind up.</b> Slide both fingers right: the left one turns your body, the right one opens your hand.','<b>Aim.</b> Move your right finger up or down until the dot is inside the circle on the cheek.','<b>Release.</b> Sweep the left finger to the left first and, a moment later, the right one.']).map(s=>`<li>${s}</li>`).join('');
// Como en la liga, no se mezclan hombres y mujeres
function panel(){$('p_sex').innerHTML=[0,1].map(f=>`<button data-f="${f}" aria-pressed="${!!f===cfg.me.fem}">${f?L('Mujeres','Women'):L('Hombres','Men')}</button>`).join('');$('p_sex').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg.me.fem=cfg.ri.fem=b.dataset.f==='1';dirty.me=dirty.ri=1;panel()};for(const k of['me','ri']){const c=cfg[k],el=$('p_'+k);el.innerHTML=`<p class="lb">${L('Peso','Weight')}</p><div class="kg">${KG.map(w=>`<button data-w="${w}" aria-pressed="${w===c.W}">${w} kg</button>`).join('')}</div><label class="lb" for="h_${k}">${L('Altura','Height')} <b id="hv_${k}">${c.H.toFixed(2).replace('.',ES?',':'.')} m</b></label><input type="range" id="h_${k}" min="1.55" max="2.05" step=".01" value="${c.H}">`;
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.w)c.W=+b.dataset.w;dirty[k]=1;panel()};$('h_'+k).oninput=e=>{c.H=+e.target.value;dirty[k]=1;$('hv_'+k).textContent=c.H.toFixed(2).replace('.',ES?',':'.')+' m'}}}
let dirty={};const open=id=>{$(id).hidden=false},close=id=>{$(id).hidden=true},url=location.protocol==='file:'?'https://jfacundoaguero-web.github.io/Duelo/slap/':location.href.split(/[?#]/)[0];
$('bBody').onclick=()=>{if(play)return;panel();open('sBody')};$('bHow').onclick=()=>open('sHow');$('goH').onclick=()=>{close('sHow');try{localStorage.slapSeen=1}catch(e){}snd.on()};
$('go').onclick=()=>{close('sBody');try{localStorage.slapCfg=JSON.stringify(cfg)}catch(e){}if(!dirty.me&&!dirty.ri)return;$('load').hidden=false;setTimeout(()=>{for(const k of['me','ri'])if(dirty[k])build(k);if(me)build2();dirty={};best=0;try{localStorage.slapBest=0}catch(e){}$('best').textContent='';reset();$('load').hidden=true;last=performance.now()},60)};
function build2(){D=.56*me.A.u+.125+.09*Math.max(0,ri.A.g+me.A.g-2.15);slot.ri.position.z=D}
$('bShare').onclick=()=>{const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:8,scalable:true});$('link').textContent=url.replace(/^https?:\/\//,'');open('sShare')};$('cShare').onclick=()=>close('sShare');
$('doShare').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Slap Champ',url});else{await navigator.clipboard.writeText(url);$('doShare').textContent=L('Enlace copiado','Link copied')}}catch(e){}};
$('again').onclick=reset;$('rep').onclick=replay;document.addEventListener('visibilitychange',()=>{if(!document.hidden)last=performance.now()});
setTimeout(()=>{const t=performance.now();build('me');build('ri');build2();show(A,B,1);C0=cheek();size();run=true;window.SLAP={ms:performance.now()-t,get s(){return{A,B,hit,mode,D,me,ri,C0,tg,rec}},cfg,build,build2,reset,step,show,aim,S0,cheek,shY,look(p,l,f){cam.clearViewOffset();cam.position.set(...p);cam.fov=f;cam.lookAt(...l);cam.updateProjectionMatrix();ren.render(sc,cam);return cv.toDataURL()},stop(){run=false},info:()=>show(A,B,1)};$('load').hidden=true;$('best').textContent=best?L('Mejor: ','Best: ')+Math.round(best)+' kg':'';let seen;try{seen=localStorage.slapSeen}catch(e){}if(!seen)open('sHow');last=performance.now();requestAnimationFrame(loop)},50);
