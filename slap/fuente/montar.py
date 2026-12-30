# Junta todo en ../index.html, un solo archivo que funciona sin conexión. No editar index.html a mano.
import os
d=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
o=r('plantilla.html')
for k,v in (('/*THREE*/',r('three.min.js')),('/*QR*/',r('qrcode.js')),('/*JS*/',r('cuerpo.js')+r('juego.js'))): o=o.replace(k,v.replace('</script','<\\/script'),1)
open(os.path.join(d,'..','index.html'),'w',encoding='utf-8').write(o);print(len(o))
