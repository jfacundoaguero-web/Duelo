import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire('/')('playwright');
const D=new Function(fs.readFileSync('datos.js','utf8')+';return DATOS')();const L=D.flatMap(g=>g[2]);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(new URL('../hoja.html?otros',import.meta.url).href);
fs.mkdirSync('img',{recursive:true});
const r=await p.evaluate(L=>{const s=Escena(document.getElementById('c'),720,600),o={};for(const e of L){s.pon(e.id,e.t,1);s.pinta();o[e.id]=[s.ren.domElement.toDataURL('image/webp',.82),s.info.alto]}
 return o},L);
const alt={};for(const k in r){const v=Array.isArray(r[k])?r[k][0]:r[k];fs.writeFileSync('img/'+k+'.webp',Buffer.from(v.split(',')[1],'base64'));if(k[0]!='_')alt[k]=+r[k][1].toFixed(1)}fs.writeFileSync('img/alt.json',JSON.stringify(alt));console.log(alt);await b.close();
