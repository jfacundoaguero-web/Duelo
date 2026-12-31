// Movimiento de los luchadores con sus huesos. Metros; la derecha del personaje es -x y mira hacia +z.
// El brazo va en cadena: tórax > clavícula > hombro (3 giros) > codo (bisagra) > antebrazo (pronación) > muñeca (2 giros).
const PI=Math.PI,RAD=PI/180,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Qt=()=>new T.Quaternion(),AX=[V(1),V(0,1),V(0,0,1)],rq=(i,a)=>Qt().setFromAxisAngle(AX[i],a),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,TLD=new T.TextureLoader();
// Límites de cada articulación en grados (los mismos del esqueleto alámbrico)
const LIM={h:[-45,130],e:[0,170],a:[-90,70],f:[0,145],p:[-85,85],w:[-70,80],d:[-20,35]},EASY={h:[-30,115],e:[15,115],a:[-62,45],f:[8,120],p:[-62,62],w:[-45,45],d:[-14,24]};
const REST={h:35,e:12,a:-12,f:16,p:10,w:0,d:0};
const frame=(y,z)=>{y=y.clone().normalize();z=z.clone().addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);return Qt().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
function ttex(u,col){const t=TLD.load(u);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(col)t.colorSpace=T.SRGBColorSpace;return t}
function mat(n,d){const o={map:ttex(d.map,1),roughness:d.rough,metalness:0,side:d.ds?T.DoubleSide:T.FrontSide};if(d.nor)o.normalMap=ttex(d.nor);let m;
  if(n==='skin')m=new T.MeshPhysicalMaterial({...o,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color('#ff8f70')});else m=new T.MeshStandardMaterial(o);
  if(n==='top'||n==='bottom')m.normalScale.set(1.25,1.25);if(d.alpha==='BLEND'){m.transparent=true;m.depthWrite=false}if(d.alpha==='MASK'){m.alphaTest=.3;m.transparent=true}return m}
function loadF(d){return new Promise((ok,no)=>new T.GLTFLoader().parse(b64(d.geo),'',g=>ok(makeRig(d,g.scene)),no))}
function makeRig(d,g){
  const f={d,g,B:{},par:{},J:{},dir:{},len:{},cx:{},W:{},H:d.m,u:d.m/1.78,phi:null,ms:{}};
  g.traverse(o=>{if(o.isBone)f.B[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=!/brows|lash|eyes/.test(o.material.name);o.receiveShadow=true;const n=o.name_=o.material.name;if(n==='lash'||n==='brows')o.renderOrder=2;o.material=mat(n,d.tex[n]);f.ms[n]=o}});
  const abs=n=>{if(f.J[n])return f.J[n];const b=f.B[n],p=b.parent;f.par[n]=p&&p.isBone?p.name:null;return f.J[n]=f.par[n]?abs(p.name).clone().add(b.position):b.position.clone()};for(const n in f.B)abs(n);
  const D=(a,b)=>{const v=f.J[b].clone().sub(f.J[a]);f.len[b]=v.length();return f.dir[a]=v.normalize()};f.fr={};
  for(const s of['R','L']){const U=D('arm'+s,'fore'+s),F=D('fore'+s,'hand'+s),H=D('hand'+s,'f31'+s);D('thigh'+s,'shin'+s);D('shin'+s,'foot'+s);
    const y=U.clone().negate(),ha=frame(y,F),X=V(1).applyQuaternion(ha),fy=F.clone().negate(),fa=frame(fy,X.clone().cross(fy)),ac=f.J['f21'+s].clone().sub(f.J['f51'+s]),hh=frame(H.clone().negate(),ac),e=new T.Euler().setFromQuaternion(fa.clone().invert().multiply(hh),'YZX');
    f.fr[s]={ha:ha.invert(),fa:fa.invert(),hh:hh.clone().invert(),p0:e.y};
    const across=ac.normalize(),pal=H.clone().cross(across).normalize();for(let i=1;i<6;i++)for(let j=1;j<4;j++){let ax=across.clone().multiplyScalar(s==='R'?1:-1);if(i===1)ax=pal.clone().multiplyScalar(-1);f.cx['f'+i+j+s]=ax}}
  // Medidas del cuerpo para los choques: cabeza y tronco como elipses ajustadas a su propia malla
  const P=(n,t)=>{const m=f.ms[n];if(!m)return;const p=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;for(let i=0;i<p.count;i++){let b=0,k=0;for(let q=0;q<4;q++){const w=sw.getComponent(i,q);if(w>b){b=w;k=si.getComponent(i,q)}}t(p.getX(i),p.getY(i),p.getZ(i),m.skeleton.bones[k].name)}};
  const bx=()=>({a:V(9,9,9),b:V(-9,-9,-9)}),h=bx(),c=bx(),ex=(o,x,y,z)=>{o.a.min(V(x,y,z));o.b.max(V(x,y,z))},el=o=>({c:o.a.clone().add(o.b).multiplyScalar(.5),r:o.b.clone().sub(o.a).multiplyScalar(.5)}),cy=mix(f.J.chest.y,f.J.neck.y,.45);
  P('skin',(x,y,z,b)=>{if(b==='head'&&y>f.J.head.y-.02&&Math.abs(x)<.085)ex(h,x,y,z)});for(const n of['top','skin'])P(n,(x,y,z,b)=>{if(/chest|spine|clav/.test(b)&&y>f.J.spine.y&&y<f.J.armR.y-.06&&Math.abs(x)<Math.abs(f.J.armR.x)-.02)ex(c,x,y,z)});
  f.eh=el(h);f.ec=el(c);f.ec.y0=f.J.hips.y-.1;f.ec.y1=f.J.armR.y+.02;
  const ey=f.ms.eyes.geometry;ey.computeBoundingBox();const E=ey.boundingBox;f.eye=V((E.max.x)-.0145,(E.min.y+E.max.y)/2,E.max.z);
  // Centro de la mejilla: rayo desde el lado de la cara, por debajo del ojo
  {const y=f.eye.y-.045,z=f.eye.z-.047;let bst=0;P('skin',(x,yy,zz,b)=>{const q=Math.hypot(yy-y,zz-z);if(b==='head'&&q<.013&&x>bst)bst=x});f.ck=V(bst||.062,y,z)}
  f.L={ua:f.len.foreR,fa:f.len.handR,ha:f.len.f31R*.82};return f}
const put=(f,n,q)=>{f.W[n]=q;const p=f.par[n];f.B[n].quaternion.copy(p?f.W[p].clone().invert().multiply(q):q)};
// posición de un hueso en el espacio del personaje, siguiendo la cadena
const pos=(f,n)=>{const p=f.par[n],o=f.B[n].position.clone();return p?o.applyQuaternion(f.W[p]).add(pos(f,p)):o};
const ypr=[0,0,0];
function armQ(C,s,h,e,a){return C.clone().multiply(rq(1,-s*h)).multiply(rq(2,s*e)).multiply(rq(1,-s*a))}
function fingers(f,s,cu){for(let i=1;i<6;i++)for(let k=1;k<4;k++){const n='f'+i+k+s,c=cu*(i===1?.35:1)*(k===1?.8:1)*(1+(i-3)*.06);f.W[n]=f.W[f.par[n]].clone().multiply(Qt().setFromAxisAngle(f.cx[n],c));f.B[n].quaternion.setFromAxisAngle(f.cx[n],c)}}
// Coloca el brazo a partir de los ángulos de sus articulaciones
function setArm(f,s,A,f1,p,w,d,cu){const g=s==='R'?-1:1,r=f.fr[s];put(f,'arm'+s,A.clone().multiply(r.ha));const F=A.clone().multiply(rq(0,-f1));put(f,'fore'+s,F.clone().multiply(r.fa));
  const p0=-g*r.p0;put(f,'twist'+s,F.clone().multiply(rq(1,-g*(p-p0)*.5)).multiply(r.fa));put(f,'hand'+s,F.clone().multiply(rq(1,-g*p)).multiply(rq(2,-g*w)).multiply(rq(0,-d)).multiply(r.hh));fingers(f,s,cu)}
const over=(v,l)=>v<l[0]?l[0]-v:v>l[1]?v-l[1]:0;
// Cuánto se mete un punto (con radio) en la cabeza o en el tronco propios
function inside(f,p,r){let m=0,q=p.clone().sub(f.hP).applyQuaternion(f.hQ).add(f.J.head).sub(f.eh.c),R=f.eh.r;let k=Math.hypot(q.x/(R.x+r),q.y/(R.y+r),q.z/(R.z+r));if(k<1)m=Math.max(m,(1-k)*(R.x+r));
  q=p.clone().sub(f.cP).applyQuaternion(f.cQ).add(f.J.chest);if(q.y>f.ec.y0&&q.y<f.ec.y1){q.sub(f.ec.c);R=f.ec.r;k=Math.hypot(q.x/(R.x+r),q.z/(R.z+r));if(k<1)m=Math.max(m,(1-k)*(R.z+r))}return m}
// Busca el codo: la mano está fijada y el codo puede girar en un círculo. Se queda el sitio que respeta los límites y no toca el cuerpo
function ik(f,s,palm,d,n,free,out){const g=s==='R'?-1:1,S=pos(f,'arm'+s),C=f.W.chest,Ci=C.clone().invert(),a=f.L.ua,b=f.L.fa;d=d.clone().normalize();n=n.clone().addScaledVector(d,-n.dot(d)).normalize();
  const Hw=frame(d.clone().negate(),n.clone().multiplyScalar(-g).cross(d.clone().negate())),Wr=palm.clone().addScaledVector(d,-f.L.ha).addScaledVector(n,-.018),v=Wr.clone().sub(S);let l=v.length();v.normalize();l=clamp(l,Math.abs(a-b)+.05,(a+b)*.994);const W=S.clone().addScaledVector(v,l);
  const ca=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),sa=Math.sqrt(1-ca*ca),e1=V(0,-1,0).addScaledVector(v,v.y).normalize(),e2=v.clone().cross(e1);
  const tryA=th=>{const p=e1.clone().multiplyScalar(Math.cos(th)).addScaledVector(e2,Math.sin(th)),E=S.clone().addScaledVector(v,a*ca).addScaledVector(p,a*sa),y=S.clone().sub(E).normalize(),x=v.clone().cross(p),Aw=Qt().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
    const q=Ci.clone().multiply(Aw),dn=V(0,-1,0).applyQuaternion(q),e=Math.acos(clamp(-dn.y,-1,1)),h=Math.atan2(dn.z,g*dn.x),fl=Math.acos(clamp((E.clone().sub(S).normalize()).dot(W.clone().sub(E).normalize()),-1,1));
    const r=rq(2,-g*e).multiply(rq(1,g*h)).multiply(q);let aa=-g*2*Math.atan2(r.y,r.w);aa=Math.atan2(Math.sin(aa),Math.cos(aa));
    const u=new T.Euler().setFromQuaternion(Aw.clone().multiply(rq(0,-fl)).invert().multiply(Hw),'YZX'),J={h:h/RAD,e:e/RAD,a:aa/RAD,f:fl/RAD,p:-g*u.y/RAD,w:-g*u.z/RAD,d:-u.x/RAD};
    let c=0;for(const k in J)c+=6*over(J[k],LIM[k])**2+.22*over(J[k],EASY[k])**2;c+=.004*((J.a+18)**2+(J.p+12)**2)+.02*J.w**2;
    let pe=0;for(const[t,A,B,rr]of[[.55,S,E,.045],[.8,S,E,.045],[0,E,W,.045],[.35,E,W,.042],[.7,E,W,.036],[1,E,W,.032]])pe=Math.max(pe,inside(f,A.clone().lerp(B,t),rr*f.u));pe=Math.max(pe,inside(f,palm,.015));c+=pe*pe*9e5+pe*400;
    if(free!==null){const z=Math.atan2(Math.sin(th-free),Math.cos(th-free));c+=26*z*z}return{c,th,J,Aw,E,W,pe}};
  let B=null;for(let i=0;i<30;i++){const r=tryA(i/30*2*PI-PI);if(!B||r.c<B.c)B=r}for(let st=.1;st>.004;st*=.5)for(const k of[1,-1]){const r=tryA(B.th+k*st);if(r.c<B.c)B=r}
  B.S=S;return B}
// s: th giro del tronco, y altura de la palma, az/R dirección y distancia de la palma, lift 0 abajo 1 preparado, lag muñeca atrasada
const UP=[0,1,2];
function trunk(f,s,atk){const th=s.th||0,ln=s.lean||0,sw=s.sway||0,u=f.u,W=f.W;
  // el giro se reparte: cadera sobre los pies, un poco la cintura y el resto el tórax
  const qh=rq(1,-th*.55).multiply(rq(0,ln*.35)).multiply(rq(2,sw*.3)),qs=rq(1,-th*.66).multiply(rq(0,ln*.7)).multiply(rq(2,sw*.7)),qc=rq(1,-th).multiply(rq(0,ln)).multiply(rq(2,sw));
  f.B.hips.position.copy(f.J.hips).add(V((s.hx||0)*u,-(s.dip||.018)*u,(s.hz||0)*u));put(f,'hips',qh);put(f,'spine',qs);put(f,'chest',qc);
  const qH=rq(1,-th*(atk?.06:.9)+(s.hy||0)).multiply(rq(2,(s.hr||0)+sw*.5)).multiply(rq(0,(s.hp||0)+ln*.2)),qn=qc.clone().slerp(qH,.5);put(f,'neck',qn);put(f,'head',qH);
  f.cP=pos(f,'chest');f.cQ=qc.clone().invert();f.hP=pos(f,'head');f.hQ=qH.clone().invert();
  for(const q of['R','L']){const g=q==='R'?-1:1,ft=(s.feet||{})[q]||[g*.02,0,0,g*.12,0],yaw=ft[3],li=(ft[4]||0)*.62,H=pos(f,'thigh'+q),A=f.J['foot'+q],To=f.J['toe'+q],
      fq=rq(1,yaw).multiply(rq(0,li)),toe=V(To.x-A.x,-A.y+.012,To.z-A.z),ty=V(toe.x,0,toe.z).applyQuaternion(rq(1,yaw)),an=V(A.x+ft[0]*u,.012+(ft[1]||0)*u,A.z+ft[2]*u).add(ty).add(V(-toe.x,-toe.y,-toe.z).applyQuaternion(fq));
    const l1=f.len['shin'+q],l2=f.len['foot'+q],d=an.clone().sub(H),D=clamp(d.length(),.1,(l1+l2)*.9995);d.normalize();const ca=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),sa=Math.sqrt(1-ca*ca),ky=mix(-th*.55,yaw,.55),fw=V(Math.sin(ky),0,Math.cos(ky));fw.addScaledVector(d,-fw.dot(d)).normalize();
    const kn=H.clone().addScaledVector(d,l1*ca).addScaledVector(fw,l1*sa),td=kn.clone().sub(H).normalize(),sd=H.clone().addScaledVector(d,D).sub(kn).normalize(),bs=rq(1,ky);
    put(f,'thigh'+q,Qt().setFromUnitVectors(f.dir['thigh'+q].clone().applyQuaternion(bs),td).multiply(bs));put(f,'shin'+q,Qt().setFromUnitVectors(f.dir['shin'+q].clone().applyQuaternion(W['thigh'+q]),sd).multiply(W['thigh'+q]));put(f,'foot'+q,fq);put(f,'toe'+q,rq(1,yaw))}}
const clav=(f,s,pro,up)=>{const g=s==='R'?-1:1;put(f,'clav'+s,f.W.chest.clone().multiply(rq(1,-g*pro*RAD)).multiply(rq(2,g*up*RAD)))};
function poseSlap(f,s){trunk(f,s,true);let C=f.W.chest;const k=sst(0,1,s.lift||0),th=s.th||0;
  // dirección de la mano respecto al pecho; al pasar la cara el brazo frena antes de llegar al tope del hombro
  let ph=s.az-th;if(ph<0)ph=-.4*Math.tanh(-ph/.4);const az=th+ph,cross=clamp(-ph/.4,0,1)*(s.fol||0),rad=V(-Math.sin(az),0,Math.cos(az)),az2=az-.5*cross,rd=V(-Math.sin(az2),0,Math.cos(az2)),tan=V(Math.cos(az2),0,Math.sin(az2)),fr=sst(-.2,1.3,ph);
  const y=mix(s.y,Math.min(s.y,f.J.armR.y-.06*f.u),.85*cross),Rr=mix(s.R,.5*f.u,.8*cross),P=V(-Math.sin(az)*Rr,y,Math.cos(az)*Rr);
  const cR=()=>clav(f,'R',mix(26,-10,fr)*k,(3+10*clamp((y-f.J.armR.y)/.3+.5,0,1))*k);cR();clav(f,'L',mix(-6,16,fr)*k,2*k);
  // la palma mira siempre hacia donde viaja la mano: de fuera hacia dentro
  {const v=P.clone().addScaledVector(rad,-f.L.ha).sub(pos(f,'armR')),L0=.95*(f.L.ua+f.L.fa),x=v.length()-L0,go=clamp(x<0?0:x*1.25,0,.17*f.u)*k;f.go=go;if(go>0){v.y=0;v.normalize();trunk(f,{...s,hx:(s.hx||0)+v.x*go*.8/f.u,hz:(s.hz||0)+v.z*go*.8/f.u,lean:(s.lean||0)+go*.75,dip:(s.dip||.018)+go*.12},true);C=f.W.chest;cR();clav(f,'L',mix(-6,16,fr)*k,2*k)}}
  const tilt=clamp((y-f.J.armR.y)/(.55*f.u),-.6,.8),d=rd.addScaledVector(tan,-(s.lag||0)).add(V(0,.12+tilt*.85,0)),r=ik(f,'R',P,d,tan,null),J=r.J;f.info=r;
  const cl=n=>clamp(J[n],LIM[n][0],LIM[n][1])*RAD,R0=armQ(C,-1,REST.h*RAD,REST.e*RAD,REST.a*RAD);
  setArm(f,'R',R0.slerp(r.Aw,k),mix(REST.f*RAD,J.f*RAD,k),mix(REST.p*RAD,cl('p'),k),mix(0,cl('w'),k),mix(0,cl('d'),k),mix(.38,.07,k));
  // el otro brazo hace de contrapeso
  const w=sst(-.45,.8,th),m=(a,b,c)=>mix(a,mix(c,b,w),k)*RAD;setArm(f,'L',armQ(C,1,m(REST.h,66,12),m(REST.e,44,34),m(REST.a,8,-8)),m(REST.f,66,92),m(REST.p,20,14),0,0,mix(.38,.55,k));return r}
// El que recibe: manos cogidas a la espalda (loose 1 = brazos sueltos al caer)
const HB={arm:[.42,-.82,-.42],fore:[-.72,-.55,-.42],hand:[-.9,-.3,-.2]},HL={arm:[.5,-.86,.05],fore:[.35,-.9,.25],hand:[.3,-.93,.2]};
function poseHold(f,s){trunk(f,s,false);const lo=s.loose||0,C=f.W.chest;
  for(const q of['R','L']){const g=q==='R'?-1:1,D=n=>V(...HB[n].map((x,i)=>mix(x,HL[n][i],lo))).multiply(V(-g*-1,1,1)).normalize().applyQuaternion(C);clav(f,q,-7,0);
    const aim=(n,d,pw)=>Qt().setFromUnitVectors(f.dir[n].clone().applyQuaternion(pw),d).multiply(pw),A=aim('arm'+q,D('arm'),C);put(f,'arm'+q,A);const fd=D('fore'),F=aim('fore'+q,fd,A);put(f,'fore'+q,F);const ro=-g*mix(50,0,lo)*RAD;
    put(f,'twist'+q,Qt().setFromAxisAngle(fd,ro*.5).multiply(F));put(f,'hand'+q,aim('hand'+q,D('hand'),Qt().setFromAxisAngle(fd,ro).multiply(F)));fingers(f,q,mix(.5,.3,lo))}}
// Datos que se pueden medir en la postura actual
function probe(f){const h=f.W.handR.clone().multiply(f.fr.R.hh.clone().invert()),n=V(1).applyQuaternion(h),d=V(0,-1,0).applyQuaternion(h);return{pn:n,fd:d,palm:pos(f,'handR').addScaledVector(d,f.L.ha).addScaledVector(n,.018),el:pos(f,'foreR'),wr:pos(f,'handR'),sh:pos(f,'armR')}}
