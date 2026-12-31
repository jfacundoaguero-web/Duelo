# Junta todo en un solo archivo que funciona sin conexión: python3 montar.py salida.html
import os,sys
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
o=r('plantilla.html')
for k,v in (('/*THREE*/',r('tres.min.js')),('/*QR*/',r('qrcode.js')),('/*DATOS*/',r('luchadores.js')),('/*JS*/',r('rig.js')+r('juego.js'))): o=o.replace(k,v.replace('</script','<\\/script'),1)
s=sys.argv[1] if len(sys.argv)>1 else os.path.join(d,'..','index.html');open(s,'w',encoding='utf-8').write(o);print(len(o)//1024,'KB')
