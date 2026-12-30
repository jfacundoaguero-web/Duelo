# Duelo

Duelo de puñetazos en 3D para dos móviles, en una página web. Los dos jugadores abren el mismo enlace, eligen personaje y se ven de frente.

`index.html` lleva dentro [three.js](https://threejs.org) y [PeerJS](https://peerjs.com), ambos con licencia MIT.

## La plaza zombie (`plaza/`)

Juego para 1 a 4 móviles en una reconstrucción de la Grote Markt de Malinas: https://jfacundoaguero-web.github.io/Duelo/plaza/

- El primero que abre el enlace hace de anfitrión y los demás se conectan a él directamente (WebRTC). PeerJS solo los presenta. Si el anfitrión se va, otro jugador ocupa su sitio y la partida sigue.
- La sala va en el enlace, detrás de `#`.
- Cada jugador tira 3 dados y reparte los puntos entre 5 habilidades. Las reglas y todos los valores están en [`plaza/REGLAS.md`](plaza/REGLAS.md).
- `mundo.js` carga la plaza y calcula choques, puertas y caminos; `munecos.js` dibuja jugadores y zombies; `red.js` conecta los móviles; `juego.js` tiene las reglas, los mandos y la pantalla. `musica.js` pasa de una versión a otra de la música, que es original, y `objetos.js` pone las bicicletas. `deporte.js` tiene los valores de habilidades, armas y objetos, y dibuja los de la tienda de deporte; `dados.js` dibuja los dados de la pantalla de inicio. Las calles, casas, puentes y parques de alrededor de la plaza salen de Overture Maps y OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL). `luz.js` pone la luz de noche (con un mapa de luz calculado de antemano, dentro de `texturas.json`), los rincones oscurecidos, la nieve y los copos. `personajes.js`, `texturas.json` y los `.bin.gz` son archivos generados.
- La planta de los edificios sale de OpenStreetMap: © colaboradores de OpenStreetMap, licencia ODbL (https://www.openstreetmap.org/copyright). El interior de los locales es inventado. La muralla sigue la ronda actual, que va por donde iba la antigua; de sus 12 puertas, solo la Brusselpoort sigue en pie y está hecha a partir de fotos, y el aspecto de las demás es en gran parte inventado. El juego no tiene relación con los negocios que aparecen.
- Bibliotecas: three.js, PeerJS y qrcode-generator (Kazuhiko Arase), las tres con licencia MIT.

## Slap Champ, simulador del bofetón (`slap/`)

Prueba de la bofetada para un jugador, con dos dedos: https://jfacundoaguero-web.github.io/Duelo/slap/

- El dedo izquierdo gira el cuerpo y el derecho mueve la mano. La velocidad de la mano es la suma de los dos giros, y cuenta más si el cuerpo gira rápido en el momento del golpe.
- Los cuerpos se calculan con su peso y su altura. La fuerza y el umbral de K.O. son estimaciones, no medidas.
- `index.html` es un solo archivo, creado con `python3 slap/fuente/montar.py`: `cuerpo.js` hace los cuerpos y `juego.js` la postura, el golpe y la pantalla. Usa three.js y qrcode-generator (MIT).

## Elementos del Bosco (`bosco/`)

129 elementos de cuadros y dibujos del Bosco y de su taller, modelados en 3D, con sus páginas. Todavía no están en el juego. Ver [`bosco/README.md`](bosco/README.md).
