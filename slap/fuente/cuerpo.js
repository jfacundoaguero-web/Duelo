// Cuerpos: superficie continua calculada a partir de músculos y huesos (campo de distancias), con piel que sigue 17 huesos.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const BN=['hips','spine','chest','neck','head','uaR','faR','haR','uaL','faL','haL','thR','shR','ftR','thL','shL','ftL'],BI={};BN.forEach((n,i)=>BI[n]=i);
// Pieza: c cápsula con dos radios (z aplastada con dz) · e elipsoide
const cap=(b,a,c,r1,r2,k=.03,dz=1)=>({t:0,b:BI[b],a,c,r1,r2,k,dz}),ell=(b,a,r,k=.03)=>({t:1,b:BI[b],a,r,k});
function dist(p,x,y,z){
  if(p.t){const X=x-p.a[0],Y=y-p.a[1],Z=z-p.a[2],r=p.r,u=X/r[0],v=Y/r[1],w=Z/r[2],k0=Math.sqrt(u*u+v*v+w*w);
    if(k0<1e-4)return -Math.min(r[0],r[1],r[2]);const a=u/r[0],b=v/r[1],c=w/r[2];return k0*(k0-1)/Math.sqrt(a*a+b*b+c*c)}
  const ax=p.a[0],ay=p.a[1],az=p.a[2],bx=p.c[0]-ax,by=p.c[1]-ay,bz=p.c[2]-az,X=x-ax,Y=y-ay,Z=z-az;
  const t=clamp((X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz),0,1),qx=X-bx*t,qy=Y-by*t,qz=(Z-bz*t)/p.dz;
  return (Math.sqrt(qx*qx+qy*qy+qz*qz)-(p.r1+(p.r2-p.r1)*t))*Math.min(1,p.dz)}
const field=(ps,inf=0,ks=1)=>(x,y,z)=>{let d=9;for(let i=0;i<ps.length;i++){const e=dist(ps[i],x,y,z),k=ps[i].k*ks,h=k-Math.abs(d-e);d=(d<e?d:e)-(h>0?h*h/(4*k):0)}return d-inf};
// Superficie (surface nets) saltando los bloques que quedan lejos
function surface(f,lo,hi,c){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/c)+2),[nx,ny,nz]=n,N=nx*ny*nz,g=new Float32Array(N).fill(1),B=5,id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const h=B/2,m=f(lo[0]+(i+h)*c,lo[1]+(j+h)*c,lo[2]+(k+h)*c),far=Math.abs(m)>c*B*1.35;
    for(let w=k;w<Math.min(k+B,nz);w++)for(let v=j;v<Math.min(j+B,ny);v++)for(let u=i;u<Math.min(i+B,nx);u++)
      g[id(u,v,w)]=far?m:f(lo[0]+u*c,lo[1]+v*c,lo[2]+w*c)}
  const vi=new Int32Array(N).fill(-1),pos=[],idx=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let s=0,X=0,Y=0,Z=0,q=0;const G=[];for(let e=0;e<8;e++){const v=g[id(i+(e&1),j+(e>>1&1),k+(e>>2))];G.push(v);if(v<0)s++}
    if(!s||s===8)continue;
    for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const A=G[a],C=G[a|b];if(A<0!==C<0){const t=A/(A-C);X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);q++}}
    vi[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+X/q)*c,lo[1]+(j+Y/q)*c,lo[2]+(k+Z/q)*c)}
  const D=[1,nx,nx*ny];
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k),a=g[o]<0;
    for(let d=0;d<3;d++)if(a!==g[o+D[d]]<0){const u=D[(d+1)%3],v=D[(d+2)%3],q=[vi[o],vi[o-u],vi[o-u-v],vi[o-v]];
      if(q.some(e=>e<0))continue;if(a)idx.push(q[0],q[1],q[2],q[0],q[2],q[3]);else idx.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
  return{pos,idx}}
function volume(m){let v=0;const p=m.pos;for(let i=0;i<m.idx.length;i+=3){const a=m.idx[i]*3,b=m.idx[i+1]*3,c=m.idx[i+2]*3;
  v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}return Math.abs(v/6)}

// Esqueleto y músculos. Medidas de un cuerpo de 1,78 m; la derecha del personaje es -x y mira hacia +z
function anatomy(H,g,fat,fem){
  const u=H/1.78,hu=Math.sqrt(u)*(fem?.95:1),P=(x,y,z)=>[x*u,y*u,z*u],w=fem?.9:1,ar=(fem?.86:1)*g*u,t=g*u,J={},ps=[];
  const sm=sst(0,1,fat),lp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  Object.assign(J,{hips:P(0,.97,0),spine:P(0,1.09,0),chest:P(0,1.25,-.01),neck:P(0,1.5,-.02),head:P(0,1.585,0)});
  ps.push(ell('hips',P(0,.98,0),[.158*t*(fem?1.07:1),.125*u,.108*t]),cap('spine',P(0,1.03,.005),P(0,1.18,0),.138*t*(fem?.88:1),.142*t*(fem?.86:1),.06,.76),
    ell('chest',P(0,1.31,-.005),[.166*t*w,.185*u,.116*t*w],.05),cap('neck',P(0,1.46,-.022),P(0,1.6,-.004),.063*t*w,.057*Math.sqrt(g)*hu*(fem?.86:1),.035));
  if(fat>.01)ps.push(ell('spine',P(0,1.085,.04+.03*fat),[.15*t*(1+.12*sm),.15*u,.12*t*(1+.3*sm)],.06));
  for(const[s,q]of[[-1,'R'],[1,'L']]){
    const hip=P(s*.092,.93,0),kn=P(s*.104,.505,.012),an=P(s*.108,.085,-.02),sh=P(s*.188*w,1.445,-.012),d=[s*Math.SQRT1_2,-Math.SQRT1_2,0],
      el=[sh[0]+d[0]*.3*u,sh[1]+d[1]*.3*u,sh[2]-.004*u],wr=[el[0]+d[0]*.258*u,el[1]+d[1]*.258*u,el[2]+.012*u];
    Object.assign(J,{['th'+q]:hip,['sh'+q]:kn,['ft'+q]:an,['ua'+q]:sh,['fa'+q]:el,['ha'+q]:wr});
    ps.push(ell('hips',P(s*.072,.925,-.055),[.088*t,.092*u,.078*t],.04),
      cap('th'+q,lp(hip,kn,.06),kn,.092*t*(fem?1.03:1),.058*t,.04),ell('th'+q,[hip[0]*1.05,mix(hip[1],kn[1],.42),.028*u],[.062*t,.17*u,.055*t],.05),
      cap('sh'+q,kn,an,.054*t,.037*Math.sqrt(g)*u,.03),ell('sh'+q,[kn[0]*1.02,.39*u,-.026*u],[.05*t,.105*u,.047*t],.04),
      ell('chest',P(s*.072*w,1.352,.066),[.084*t*w,(fem?.062:.058)*u,(fem?.056:.042)*t],.04),ell('chest',P(s*.112*w,1.29,-.035),[.062*t*w,.13*u,.068*t],.05),
      cap('chest',P(0,1.525,-.035),P(s*.15*w,1.462,-.022),.043*t*w,.036*t,.05),cap('chest',P(s*.05,1.43,-.01),P(s*.15*w,1.435,-.012),.062*ar,.06*ar,.05),
      ell('ua'+q,[sh[0]+s*.012*u,sh[1]-.012*u,sh[2]],[.068*ar,.07*ar,.066*ar],.045),cap('ua'+q,sh,el,.053*ar,.041*ar,.035),
      ell('ua'+q,[...lp(sh,el,.55).slice(0,2),sh[2]+.017*u],[.042*ar,.042*ar,.036*ar],.05),
      cap('fa'+q,el,wr,.043*ar,.027*Math.sqrt(g)*u*(fem?.9:1),.03),cap('fa'+q,lp(el,wr,.1),lp(el,wr,.42),.045*ar,.038*ar,.04))}
  return{J,ps,u,hu,g,fem,fat,H}}
function handPrims(A,q){const s=q==='R'?-1:1,o=A.J['ha'+q],k=A.u*(A.fem?.9:1),r=k*Math.pow(A.g,.35),d=[s*Math.SQRT1_2,-Math.SQRT1_2],n=[-s*Math.SQRT1_2,-Math.SQRT1_2],
  P=(x,y,z)=>[o[0]+(d[0]*x+n[0]*y)*k,o[1]+(d[1]*x+n[1]*y)*k,o[2]+z*k],b='ha'+q,out=[cap(b,P(-.02,0,0),P(.02,0,0),.026*r,.027*r,.02)];
  [[.03,.074],[.0105,.083],[-.009,.077],[-.028,.06]].forEach(([z,l])=>{out.push(cap(b,P(.02,0,z*.72),P(.088,.001,z),.0155*r,.0125*r,.018));
    out.push(cap(b,P(.088,.001,z),P(.088+l*.52,.004,z*1.08),.0102*r,.0092*r,.004),cap(b,P(.088+l*.52,.004,z*1.08),P(.088+l,.013,z*1.1),.0092*r,.0076*r,.004))});
  out.push(cap(b,P(.012,.004,.022),P(.05,.012,.05),.019*r,.0125*r,.015),cap(b,P(.05,.012,.05),P(.092,.012,.064),.012*r,.009*r,.004),ell(b,P(.045,.008,-.022),[.03*r,.03*r,.014*r],.02));
  return out}
function headPrims(A){const h=A.hu,f=1+.35*A.fat,m=A.fem?0:1,o=A.J.head,P=(x,y,z)=>[o[0]+x*h,o[1]+y*h,o[2]+z*h],e=(a,r,k)=>ell('head',P(...a),r.map(v=>v*h),k*h),c=(a,b,r,q,k)=>cap('head',P(...a),P(...b),r*h,q*h,k*h);
  const out=[e([0,.106,-.014],[.075,.09,.096],.02),e([0,.06,.02],[.063,.085,.066],.03),e([0,-.021,.066],[.022+.004*m,.018,.018],.03)];
  for(const s of[-1,1])out.push(c([s*(.046+.004*m),.012,-.002],[s*.012,-.02,.06],.021*f,.018*f,.03),e([s*.044,.052,.052],[.024,.017,.024],.022),e([s*.042,.018,.04],[.024*f,.03,.03*f],.03),
    c([s*.008,.0985,.075],[s*.047,.098,.055],.011+.0025*m,.0105,.018),e([s*.0115,.0475,.09],[.0085,.0078,.011],.008),e([s*.078,.07,-.012],[.0085,.031,.018],.006),e([s*.0815,.074,-.016],[.0075,.027,.0115],.006));
  out.push(c([0,.086,.081],[0,.053,.103],.0082+.001*m,.0118,.012),e([0,.0225,.084],[.0225,.006,.0085],.008),e([0,.0115,.0835],[.0195,.0065+.0012*(1-m),.009],.008));
  return out}
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0);return Math.max(a,b)+h*h/(4*k)};
function headField(A,ps){const f=field(ps),h=A.hu,o=A.J.head;return(x,y,z)=>{let d=f(x,y,z);const X=Math.abs(x)/h,Y=(y-o[1])/h,Z=z/h;
  const u=X-.031,v=Y-.077,w=Z-.089;d=smax(d,-(Math.sqrt(u*u*.55+v*v*1.5+w*w)-.0165)*h,.014*h);return d}}

function skinGeo(m,f,ps,A,soft=.022){
  const n=m.pos.length/3,N=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),e=.003,W=new Float64Array(BN.length);
  for(let i=0;i<n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2];
    let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;N[i*3]=a/l;N[i*3+1]=b/l;N[i*3+2]=c/l;
    let mn=9;const D=ps.map(p=>{const d=dist(p,x,y,z);if(d<mn)mn=d;return d});W.fill(0);ps.forEach((p,j)=>{const w=Math.exp(-(D[j]-mn)/(soft*A.u));if(w>W[p.b])W[p.b]=w});
    const o=[...W.keys()].sort((p,q)=>W[q]-W[p]).slice(0,4);let s=0;o.forEach(j=>s+=W[j]);o.forEach((j,k)=>{si[i*4+k]=j;sw[i*4+k]=W[j]/s})}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(m.pos,3));G.setAttribute('normal',new T.BufferAttribute(N,3));
  G.setAttribute('skinIndex',new T.BufferAttribute(si,4));G.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G.setIndex(m.idx);return G}

// La anchura del cuerpo se ajusta hasta que su volumen pesa lo que toca (unos 1.010 kg por metro cúbico)
function fitBody(H,W,fem){const bmi=W/H/H,fat=clamp((bmi-(fem?23:26.5))/10,0,1);let g=Math.sqrt(W/77*1.78/H),A;
  for(let i=0;i<4;i++){A=anatomy(H,g,fat,fem);const all=[...A.ps,...headPrims(A).slice(0,3)],m=surface(field(all),[-.75*A.u,-.02,-.35],[.75*A.u,H+.05,.45],.036);A.kg=volume(m)*1010+W*.028;g*=Math.pow(W/A.kg,.52)}
  return A}

const skinMat=(tone,o)=>{const m=new T.MeshStandardMaterial({color:lin(tone),roughness:.56,metalness:0,skinning:true});m.U={uMark:{value:0},uHit:{value:V(9,9,9)},uDent:{value:0},uH:{value:V()},uHu:{value:1},uBeard:{value:o.beard||0},uHair:{value:lin(o.hair)},uLip:{value:o.fem?1:.55},uPalm:{value:V(0,0,1)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec3 uHit;uniform float uDent;').replace('#include <begin_vertex>',`#include <begin_vertex>
      vB=position;float dh=distance(position,uHit);transformed+=vec3(-1.,0.,-.25)*uDent*(exp(-dh*dh/.0011)-.55*exp(-pow(dh-.05,2.)/.0004));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vB;uniform vec3 uHit,uH,uHair;uniform float uMark,uHu,uBeard,uLip,uU;
      float seg(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      ${m.hide}
      vec3 h=(vB-uH)/uHu;float ax=abs(h.x),fr=smoothstep(.0,.04,h.z)*step(-.06,h.y);vec3 c=diffuseColor.rgb;
      c=mix(c,c*vec3(1.05,.8,.76),.55*fr*(exp(-pow(distance(vec2(ax,h.y),vec2(.045,.04))/.022,2.))+exp(-pow(distance(vec2(ax,h.y),vec2(.0,.05))/.016,2.))));
      float ey=length(vec2((ax-.031)/.021,(h.y-.077)/.015));c*=1.-.28*fr*exp(-ey*ey*1.1);
      float mo=.017+ax*ax*2.;float lip=1.-smoothstep(.8,1.05,length(vec2(ax/.0245,(h.y-.0165)/(.0115*(1.-ax*8.)+.002))));
      c=mix(c,c*vec3(.86,.5,.5),lip*uLip*fr);c*=1.-.62*fr*(1.-smoothstep(.0007,.0022,abs(h.y-mo)))*(1.-smoothstep(.02,.027,ax));
      float br=seg(vec2(ax,h.y),vec2(.013,.0985),vec2(.036,.104),.0036)*1.;br=min(br,seg(vec2(ax,h.y),vec2(.036,.104),vec2(.049,.097),.0026));
      c=mix(c,uHair,fr*step(.03,h.z)*(1.-smoothstep(-.0012,.0016,br))*.88);
      float bd=smoothstep(.034,.02,h.y-max(0.,ax-.03)*1.3)*smoothstep(-.03,.0,h.z)*smoothstep(-.06,-.035,h.y);bd=max(bd,(1.-smoothstep(.006,.009,abs(h.y-.0335)))*(1.-smoothstep(.02,.03,ax))*fr);
      c=mix(c,uHair,bd*uBeard*(1.-lip)*.86);
      if(uMark>.001&&h.x>.0){vec2 q=vec2(vB.z-uHit.z,vB.y-uHit.y);q.x=-q.x-vB.x*.35+uHit.x*.35;
        float d=length(q/vec2(1.,1.1))-.022;d=min(d,seg(q,vec2(.01,.017),vec2(.066,.030),.0058));d=min(d,seg(q,vec2(.012,.006),vec2(.074,.013),.0058));d=min(d,seg(q,vec2(.012,-.006),vec2(.07,-.004),.0058));d=min(d,seg(q,vec2(.008,-.017),vec2(.056,-.021),.0052));
        c=mix(c,vec3(.78,.13,.12),uMark*(.88*(1.-smoothstep(-.003,.006,d))+.25*exp(-dot(q,q)/.003)));}
      diffuseColor.rgb=c;`)};m.customProgramCacheKey=()=>'piel'+m.hide;return m};
const lin=c=>new T.Color(c).convertSRGBToLinear();
// Tela: el borde se recorta en el dibujo, no en la malla, para que quede limpio y con su dobladillo
const cloth=(c,r,cut,u)=>{const m=new T.MeshStandardMaterial({color:lin(c),roughness:r,skinning:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uU={value:u};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform float uU;').replace('#include <color_fragment>',`#include <color_fragment>
    vec3 b=vB/uU;float ax=abs(b.x),e=9.;${cut}if(e<0.)discard;diffuseColor.rgb*=1.-.4*(1.-smoothstep(.0008,.0022,abs(e-.014)));if(!gl_FrontFacing)diffuseColor.rgb*=.45;`)};m.customProgramCacheKey=()=>cut;return m};
function eyeTex(iris){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#efe9e2';x.fillRect(0,0,256,128);
  const d=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(64,64,r,0,7);x.fill()};d(21,'#2a2420');d(19,iris);d(9,'#0b0908');x.fillStyle='#fff';x.beginPath();x.arc(70,57,3.6,0,7);x.fill();return Object.assign(new T.CanvasTexture(c),{encoding:T.sRGBEncoding})}

function makeFighter(o){
  const A=fitBody(o.H,o.W,o.fem),{J,u,hu}=A,G=new T.Group(),bones=BN.map(n=>{const b=new T.Bone();b.name=n;b.position.set(...J[n]);G.add(b);return b});G.updateMatrixWorld(true);
  const sk=new T.Skeleton(bones),inv=sk.boneInverses.map(m=>m.clone()),add=(g,m)=>{const e=new T.SkinnedMesh(g,m);G.add(e);e.bind(sk,new T.Matrix4());e.castShadow=true;e.receiveShadow=true;e.frustumCulled=false;return e};
  const skin=skinMat(o.skin,o);skin.U.uH.value.set(...J.head);skin.U.uHu.value=hu;
  const bw=.8*u,box=[[-bw,-.01,-.3*u*Math.max(1,A.g)],[bw,1.62*u,.34*u*Math.max(1,A.g)]];
  const f=field(A.ps);add(skinGeo(surface(f,...box,.0165*u),f,A.ps,A),skin);
  const hp=headPrims(A),hn=[A.ps[3],...hp],hf=headField(A,hn),hy=J.head[1],hc=(x,y,z)=>Math.max(hf(x,y,z),hy-.055*hu-y);
  add(skinGeo(surface(hc,[-.1*hu,hy-.07*hu,-.13*hu],[.1*hu,hy+.215*hu,.13*hu],.0052*hu),hf,hn,A,.03),skin);
  for(const q of['R','L']){const ps=[...A.ps.filter(p=>p.b===BI['fa'+q]),...handPrims(A,q)],hf2=field(ps),w=J['ha'+q],s=q==='R'?-1:1,cut=(x,y,z)=>Math.max(hf2(x,y,z),-((x-w[0])*s-(y-w[1]))*Math.SQRT1_2-.045*u);
    const r=.2*u,lo=[w[0]-(s<0?r:.07*u),w[1]-r,w[2]-.075*u],hi=[w[0]+(s<0?.07*u:r),w[1]+.07*u,w[2]+.1*u];add(skinGeo(surface(cut,lo,hi,.0046*u),hf2,ps,A,.016),skin)}
  // Ropa: el mismo cuerpo, más ancho y recortado
  const sf=.012*u,sx=(.188*(o.fem?.9:1)).toFixed(4),tp=A.ps.filter(p=>[0,1,2,5,8].includes(p.b)),tf=field(tp,sf,1.5),
    tz=(x,y,z)=>tf(x,y,z)-.009*u*(1-sst(1*u,1.16*u,y)),tee=(x,y,z)=>Math.max(tz(x,y,z),.9*u-y),
    ec=`float a=((ax-${sx})-(b.y-1.445))*.7071,c=-((ax-${sx})+(b.y-1.445))*.7071;e=min(b.y-.925,${o.fem?'.135':'.175'}-a+max(0.,c-.11)*4.);e=min(e,length(vec3(b.x,(b.z+.012)*1.05,(b.y-1.525)*.9))-${o.fem?'.088':'.076'});`;
  skin.hide=`{vec3 b=vB/uU;float ax=abs(b.x),e;${ec}if((e>.03&&b.y<1.5&&b.y>.95)||(b.y>.6&&b.y<1.01&&ax<.3&&(ax<.24||b.y<.9)))discard;}`;skin.U.uU={value:u};
  add(skinGeo(surface(tee,...box,.0155*u),tz,tp,A,.026),cloth(o.tee,.85,ec,u));
  const lp=A.ps.filter(p=>[0,1,11,14].includes(p.b)),lf=field(lp,.018*u,1.3),sho=(x,y,z)=>Math.max(lf(x,y,z),.54*u-y,y-1.06*u);
  add(skinGeo(surface(sho,...box,.0155*u),lf,lp,A,.03),cloth(o.shorts,.7,'e=min(b.y-.57,1.04-b.y);',u));
  const fp=[];for(const[s,q]of[[-1,'R'],[1,'L']]){const x=J['ft'+q][0],b='ft'+q;fp.push(cap(b,[x,.05*u,-.045*u],[x+s*.006*u,.043*u,.05*u],.042*u,.043*u,.03),cap(b,[x+s*.006*u,.043*u,.05*u],[x+s*.01*u,.036*u,.15*u],.043*u,.036*u,.03),cap('ft'+q,[x,.07*u,-.022*u],[x,.135*u,-.022*u],.045*u*Math.pow(A.g,.4),.043*u*Math.pow(A.g,.4),.03))}
  const ff=field(fp),fo=(x,y,z)=>smax(ff(x,y,z),.006-y,.006);add(skinGeo(surface(fo,[-.24*u,-.012,-.12*u],[.24*u,.2*u,.22*u],.0105*u),fo,fp,A),new T.MeshStandardMaterial({color:lin(o.shoe),roughness:.6,skinning:true}));
  // Pelo
  if(o.style!=='bald'){const th=(o.style==='buzz'?.0045:.012),q=hp.slice(0,1).map(p=>({...p})),P=(x,y,z)=>[x*hu,hy+y*hu,z*hu];
    if(o.style==='short')q.push(ell('head',P(0,.15,.035),[.062*hu,.045*hu,.055*hu],.03));if(o.style==='tail')q.push(ell('head',P(0,.15,-.108),[.028*hu,.03*hu,.03*hu],.02),cap('head',P(0,.145,-.125),P(0,.0,-.15),.026*hu,.012*hu,.02));
    const hrf=field(q,th*hu),line=(x,y,z)=>{const X=Math.abs(x)/hu,Y=(y-hy)/hu,Z=z/hu;let l=mix(.035,.082,sst(-.055,-.03,Z));l=mix(l,.142-X*.12,sst(.012,.05,Z));if(o.style==='tail'&&Z<-.09)l=-.2;return(l-Y)*.7*hu},hh=(x,y,z)=>smax(hrf(x,y,z),line(x,y,z),.005);
    add(skinGeo(surface(hh,[-.1*hu,hy-.04*hu,-.19*hu],[.1*hu,hy+.23*hu,.12*hu],.0062*hu),hh,q,A),new T.MeshStandardMaterial({color:lin(o.hair),roughness:.75,skinning:true}))}
  // Ojos y párpados
  const lids=[],tex=eyeTex(o.iris),hb=bones[4],lm=new T.MeshStandardMaterial({color:lin(o.skin).multiplyScalar(.8),roughness:.6}),eyes=[];
  for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.0305*hu,.077*hu,.0665*hu);hb.add(e);const b=new T.Mesh(new T.SphereGeometry(.0125*hu,20,14),new T.MeshStandardMaterial({map:tex,roughness:.15}));b.rotation.y=-Math.PI/2+Math.PI/2;e.add(b);b.geometry.rotateY(0);eyes.push(b);
    const up=new T.Mesh(new T.SphereGeometry(.0138*hu,20,8,0,7,0,Math.PI/2),lm),dn=new T.Mesh(new T.SphereGeometry(.0136*hu,20,8,0,7,Math.PI/2,Math.PI/2),lm);e.add(up,dn);dn.rotation.x=.42;lids.push(up)}
  return{o,A,J,G,bones,sk,skin,lids,eyes,L:{ua:.3*u,fa:Math.hypot(.258,.012)*u,th:V(...J.thR).distanceTo(V(...J.shR)),sh:V(...J.shR).distanceTo(V(...J.ftR)),ha:.07*u},dispose(){G.traverse(m=>m.geometry&&m.geometry.dispose())}}}
