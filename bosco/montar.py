# Junta una página: python3 montar.py jardin | juicio-final | tentaciones | otros (antes, node hornear.mjs dentro de la carpeta)
import json,base64,glob,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),sys.argv[1]))
r=lambda f:open(f,encoding='utf8').read()
m=r('modelos.js').replace('window.Bosco = (() => {','window.crearBosco = () => {').rstrip(); assert m.endswith('})();'); m=m[:-5]+'};'
img={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('img/*.webp'))}
foto={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('foto/*.webp'))}
mini={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('mini/*.webp'))}
h=r('plantilla.html')
for k,v in {'/*MODELOS*/':m,'/*ESCENA*/':r('escena.js'),'/*DATOS*/':r('datos.js'),'/*FOTO*/':json.dumps(foto),'/*IMG*/':json.dumps(img),'/*MINI*/':json.dumps(mini),'/*ALTO*/':r('img/alt.json')}.items(): h=h.replace(k,v)
open('index.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
