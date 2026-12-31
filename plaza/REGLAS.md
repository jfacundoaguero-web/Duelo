# Reglas y valores de «La plaza zombie»

Todos los valores de habilidades, armas y objetos están en `deporte.js`. Los de movimiento, zombies y rondas están en `REG`, al principio de `juego.js`. Si se cambia un número, hay que cambiarlo también aquí.

Las líneas marcadas con (P) se eligieron al programar.

## Pantalla de inicio

1. Se elige personaje. El que ya ha cogido otro no se puede elegir.
2. Se tiran 3 dados de 20 caras, numerados del 11 al 30. La suma (de 33 a 90) son los puntos.
3. Se reparten entre las 5 habilidades con los botones −1, +1 y +5. Cada una empieza en 4, que es el mínimo, y esos 20 puntos salen de la tirada. No hay máximo.
4. Hay 3 minutos. La cuenta empieza cuando todos los que están en la pantalla han tirado, o un minuto después de la primera tirada (P).
5. La partida empieza cuando todos pulsan «Listo» o cuando se acaba el tiempo. Los puntos que falten se reparten al azar.
6. No se ve lo que eligen los demás, solo quién está listo.
7. Quien llega con la partida en marcha tiene sus propios 3 minutos.
8. Salir y volver a entrar no da otra tirada: el móvil guarda la tirada, el nivel y lo que se lleva. Se puede volver a tirar cuando han pasado 3 horas sin jugar en esa sala (P).

## Habilidades

Con 12 puntos todo queda como antes de que hubiera habilidades.

| Habilidad | Qué hace | Por cada punto |
|---|---|---|
| Fuerza | Daño cuerpo a cuerpo y peso que se carga | 2 % de daño; 0,5 kg, desde 15 kg |
| Destreza | Daño a distancia, velocidad y que te oigan de menos lejos | 2 % de daño; 0,8 % de velocidad, entre −10 % y +30 % (P); 1,2 % menos de distancia, como mucho un 60 % menos (P) |
| Constitución | Toques que se aguantan y rapidez de curación | 4 % (P). Con 12 puntos, 10 toques de un zombie de la ronda 1 |
| Inteligencia | Vida que da cada venda | 3 % (P). Con 12 puntos, 40 de vida |
| Suerte | Probabilidad de encontrar algo en un zombie | 4 % (P). Con 12 puntos, 50 de cada 100; como mucho, 95 |

## Daño

Un zombie de la ronda 1 tiene 60 de vida, y en cada ronda tiene 18 más (véase «Experiencia y niveles»). Los golpes para matar de la tabla son los de la ronda 1; los carteles del juego los dicen para la ronda en la que se está. Cada punto por encima del mínimo del arma suma un 2 % de daño. Las armas sin mínimo cuentan desde 12 puntos, y por debajo de 12 cada punto resta un 2 %.

| Arma | Habilidad | Mínimo | Daño | Golpes para matar | Segundos entre golpes (P) |
|---|---|---|---|---|---|
| Pelota de tenis | Destreza | no | 6 | 10 | 0,6 |
| Puños | Fuerza | no | 10 | 6 | 0,55 |
| Raqueta de tenis | Fuerza | no | 12 | 5 | 0,7 |
| Porra | Fuerza | no | 20 | 3 | 0,9 |
| Cadena de bici | Fuerza | no | 30 | 2 | 1,25 |
| Palo de hockey | Fuerza | 16 | 25 | 3 | 1,1 |
| Bola de petanca | Fuerza | 18 | 30 | 2 | 1 |
| Mancuerna | Fuerza | 20 | 35 | 2 | 1,2 |
| Bate de béisbol | Fuerza | 24 | 40 | 2 | 1,1 |
| Arco básico | Destreza | 12 | 30 | 2 | 1,1 |
| Jabalina | Destreza | 24 | 45 | 2 | 1,3 |
| Arco de competición | Destreza | 30 | 60 | 1 | 1,2 |
| Ballesta | Destreza | 60 | 100 | 1 | 3 |

Las de las tiendas de las zonas (P). Los golpes para matar son los de la ronda 1 en la zona de la tienda, con los puntos justos:

| Zona | Arma | Habilidad | Mínimo | Daño | Golpes para matar | Segundos entre golpes |
|---|---|---|---|---|---|---|
| 2 | Llave inglesa | Fuerza | 14 | 38 | 3 | 0,9 |
| 2 | Martillo | Fuerza | 20 | 48 | 2 | 1,1 |
| 3 | Cadena antirrobo | Fuerza | 18 | 46 | 3 | 1,2 |
| 3 | Bomba de hierro | Fuerza | 23 | 56 | 3 | 1,1 |
| 4 | Sartén | Fuerza | 20 | 52 | 4 | 0,9 |
| 4 | Rodillo | Fuerza | 26 | 64 | 3 | 1 |
| 5 | Rastrillo | Fuerza | 24 | 64 | 4 | 1,2 |
| 5 | Pala | Fuerza | 29 | 78 | 3 | 1,2 |
| 6 | Remo | Fuerza | 28 | 82 | 3 | 1,3 |
| 6 | Arpones (se lanzan) | Destreza | 34 | 110 | 3 | 1,4 |
| 7 | Barra de hierro | Fuerza | 31 | 88 | 4 | 1 |
| 7 | Pico | Fuerza | 36 | 112 | 3 | 1,35 |
| 8 | Cuchillo de monte | Destreza | 32 | 78 | 4 | 0,6 |
| 8 | Arco de caza | Destreza | 42 | 115 | 3 | 1,1 |
| 8 | Ballesta de caza (atraviesa 4) | Destreza | 66 | 200 | 2 | 2,6 |
| 9 | Espada | Fuerza | 36 | 118 | 3 | 0,9 |
| 9 | Maza | Fuerza | 42 | 150 | 3 | 1,2 |
| 9 | Alabarda | Fuerza | 44 | 140 | 3 | 1,3 |
| 9 | Montante (solo en el alijo) | Fuerza | 50 | 210 | 2 | 1,3 |

- La columna de golpes vale con los puntos justos. Con más habilidad pueden ser menos.
- El palo de hockey llega a 2,8 m; la porra, a 2 m.
- El virote de la ballesta atraviesa hasta 3 zombies.
- La patada hace 20, contada con Fuerza como las armas sin mínimo (P).
- Los arcos y la ballesta no hacen ruido (P). Los demás golpes se oyen a 10 m.

### Disparar y lanzar

- Se mantiene pulsado el botón para apuntar, se arrastra el dedo para mover la mira y se suelta para disparar.
- Con un toque corto se apunta solo al zombie más cercano al centro de la pantalla, hasta 26 m (P).
- Flechas, virotes y jabalinas se quedan clavados en el zombie y se recuperan al registrar el cuerpo. Los que fallan, las pelotas y las bolas se quedan en el suelo y se recogen al pasar por encima.

## Tienda de deporte

Está en los números 1 y 2 de la Grote Markt y tiene tres plantas, unidas por escaleras. El interior es inventado. Casi todo lo que se ve es decorado. Lo que se puede coger está en expositores con el borde amarillo encendido.

| Planta | Qué se puede coger (P) | Jefe |
|---|---|---|
| Baja: lo básico | Raqueta, pelotas, zapatillas, espinilleras, guantes, linterna, vendas, bebida | |
| Primera: mejores | Palo de hockey, petanca, mancuerna, arco básico, flechas, casco, mochila | 3 veces más fuerte que un zombie normal |
| Segunda: los mejores | Bate, jabalinas, arco de competición, flechas, ballesta, virotes | 5 veces más fuerte |

Lo que no se puede usar por falta de habilidad no se puede coger, y el cartel dice cuántos puntos faltan.

### Los jefes

«Más fuerte» se aplica a la vida y al daño (P). La tabla es la de la ronda 1; los jefes también suben de nivel con cada ronda, y dan 3 y 5 veces la experiencia de un zombie de esa ronda:

| | Vida | Daño de cada toque | Porrazos con 12 de Fuerza | Experiencia (P) |
|---|---|---|---|---|
| Zombie normal | 60 | 10 | 3 | 50 |
| Jefe de la primera | 180 | 30 | 9 | 150 |
| Jefe de la segunda | 300 | 50 | 15 | 250 |

- Son más grandes (1,3 y 1,5 veces) y un golpe los para 3 y 5 veces menos tiempo. Si ya están atacando, el golpe no los para (P).
- No salen de su planta. Si se les mata, vuelven en la ronda siguiente. No hace falta matarlos para acabar la ronda (P).
- Los zombies normales sí suben las escaleras detrás de un jugador.

### Lo que se lleva puesto

Casco, espinilleras, guantes, zapatillas y mochila solo hacen efecto puestos. Al cogerlos sale el botón «Ponerse» durante 25 segundos, y en el panel del personaje se ponen y se quitan cuando se quiera. Se ven en el jugador, también en los demás móviles. Con el casco, el animal o el sombrero del personaje queda encima.


| Objeto | Para qué | Peso (P) |
|---|---|---|
| Casco | Puesto: 10 % menos de daño | 1 kg |
| Espinilleras | Puestas: 10 % menos de daño | 1 kg |
| Guantes de boxeo | Puestos: los puñetazos hacen el doble | 1 kg |
| Zapatillas de correr | Puestas: 10 % más de velocidad | 1 kg |
| Mochila | Puesta: 10 kg más de carga | 1 kg |
| Linterna | Alumbra delante (en la calle) | 1 kg |
| Vendas (de 2 en 2) | Curan | 1 kg hasta 20 |
| Bebida deportiva | Recupera todo el aire al cogerla | |
| Flechas y virotes (de 12 en 12) | Munición | 1 kg cada 12 |
| Pelotas de tenis (de 6 en 6) | Se lanzan | 1 kg cada 12 |
| Bolas de petanca (de 3 en 3) | Se lanzan | 2 kg cada 3 |
| Jabalinas (de 2 en 2) | Se lanzan | 1 kg cada una |

Porra, raqueta, palo, bate y arco básico pesan 1 kg; la cadena, 2; el arco de competición, 3; la ballesta, 4; y la mancuerna, 8 (P).

- De cada objeto se lleva uno. La munición se repone cuando quedan menos que un paquete (P).
- Vendas y bebida se cogen una vez por ronda (P).
- Lo que se suelta lo puede coger otro jugador, si puede usarlo.

## Experiencia y niveles

Los valores están en `deporte.js` (`TOTAL` y `zombie`). El estudio del que salen está en <https://claude.ai/artifact/AXy9auWXVP3gFxxyU6tUBk>.

El nivel de los zombies es el número de la ronda, 2 más por cada zona después de la primera (véase «Las zonas») y 5 más en las mazmorras (véase «Las mazmorras»):

| Ronda | Experiencia por zombie | Vida | Daño |
|---|---|---|---|
| 1 | 50 | 60 | 10 |
| 2 | 100 | 78 | 12 |
| 3 | 200 | 96 | 14 |
| 4 | 450 | 114 | 16 |
| 5 | 700 | 132 | 18 |
| 6 | 1100 | 150 | 20 |
| 7 | 1800 | 168 | 22 |
| 8 | 2300 | 186 | 24 |
| 9 | 2900 | 204 | 26 |
| 10 | 3900 | 222 | 28 |

- La experiencia por zombie es la de los monstruos de Dragones y Mazmorras. De la ronda 11 a la 22 sigue su tabla: 5000, 5900, 7200, 8400, 10.000, 11.500, 13.000, 15.000, 18.000, 20.000, 22.000 y 25.000. Después, 3000 más por ronda (P).
- La vida sube 18 y el daño 2 en cada ronda, como el 30 % y el 20 % de Risk of Rain 2.
- La experiencia es igual para todo el equipo.
- Para pasar del nivel 1 al 2 hacen falta 300, y después 600, 1800, 3800, 7500, 9000, 11.000, 14.000, 16.000 (nivel 10), 21.000, 15.000, 20.000, 20.000, 25.000, 30.000, 30.000, 40.000, 40.000 y 50.000 (nivel 20), como en Dragones y Mazmorras.
- Desde el nivel 21, la experiencia total sube un 25 % por nivel, redondeada a miles, como en Diablo 2. El tope es el nivel 99 (P).
- Una ficha guardada antes de este cambio conserva el nivel, los puntos y la parte que llevaba del nivel siguiente (P).
- Cada nivel da 10 puntos: 1 a cada habilidad y 5 libres, que se reparten en el panel del personaje (se abre tocando el nivel).

## La ciudad y la muralla

- Se anda por toda la ciudad hasta la muralla, y por fuera hasta 34 m más allá, donde hay una valla de madera (P).
- La ciudad está dividida en 9 zonas (véase «Las zonas»).
- La muralla solo se cruza por sus 12 puertas, que están siempre abiertas (P). Los zombies también pasan por ellas. Por los arcos del río no se pasa.
- Hay 63 bicis, una de ellas cerca de cada puerta por dentro (P).
- Al lado de una puerta, la pantalla dice su nombre, y en el mapa entero salen las 12.
- El número de zombies no cambia con el tamaño de la ciudad: salen siempre alrededor de los jugadores.

## Las zonas

La ciudad se recorre en orden, siguiendo las agujas del reloj. Se empieza en el centro.

| Zona | Nivel de los zombies en la ronda 1 | Vida | Daño | Experiencia |
|---|---|---|---|---|
| 1. Centro | 1 | 60 | 10 | 50 |
| 2. Koepoort | 3 | 96 | 14 | 200 |
| 3. Nekkerspoel | 5 | 132 | 18 | 700 |
| 4. Zandpoort | 7 | 168 | 22 | 1800 |
| 5. Kruidtuin | 9 | 204 | 26 | 2900 |
| 6. Hanswijk | 11 | 240 | 30 | 5000 |
| 7. Brusselpoort | 13 | 276 | 34 | 7200 |
| 8. Adegem | 15 | 312 | 38 | 10.000 |
| 9. Begijnhof | 17 | 348 | 42 | 13.000 |

- Son 2 niveles más por zona (`REG.zona`), y cada ronda suma otro en todas (P). Un zombie conserva el nivel de la zona en la que salió, aunque persiga a alguien hasta otra (P).
- Entre una zona y la siguiente hay un solo paso, con un cartel colgado y una verja cerrada con candado. Se abre con la llave de esa zona (véase «Los jefes de zona»). Las demás calles de la frontera están cortadas con cajas, también por fuera de la muralla.
- De la 9 al centro se cruza con un botón, y solo en ese sentido (P). Hace falta la llave de la 9.
- Quien cae vuelve a la entrada de su zona, con 3 segundos sin que le hagan daño; en el centro y en las mazmorras, a Den Beer (P).
- La ficha guarda la zona (`zo`): quien sale y vuelve a entrar en la misma sala empieza en la entrada de la zona en la que estaba (P).
- Los zombies que se quedan lejos de todos salen otra vez cerca del jugador que menos tiene alrededor. Si alguien se queda casi sin zombies por estar en otra zona, se le mandan los que nadie ve (P).
- Los datos están en `zonas.json`, que hace `planta-zonas/juego.py`. Las casillas de los cortes se cierran al cargar (`cierra` en `mundo.js`).

### Los jefes de zona, las llaves y el alijo

Al final de cada zona, cerca del paso a la siguiente, hay una tienda con un jefe. Al caer da la llave del paso y suelta un alijo.

| Zona | Tienda (P) | A cuánto está del paso | Para luchar (P) | Arma del alijo (P) |
|---|---|---|---|---|
| 1. Centro | Tienda de deporte, segunda planta | 190 m | lo de siempre | Martillo |
| 2. Koepoort | Ferretería | 34 m | llave inglesa, martillo | Bomba de hierro |
| 3. Nekkerspoel | Taller de bicis | 40 m | cadena antirrobo, bomba de hierro | Rodillo |
| 4. Zandpoort | Cocina y menaje | 12 m | sartén, rodillo | Pala |
| 5. Kruidtuin | Jardinería | 21 m | rastrillo, pala | Pico |
| 6. Hanswijk | Tienda de pesca | 15 m | remo, arpones | Maza |
| 7. Brusselpoort | Materiales de obra | 13 m | barra de hierro, pico | Arco de caza |
| 8. Adegem | Caza y tiro con arco | 89 m | cuchillo de monte, arco de caza, ballesta de caza | Alabarda |
| 9. Begijnhof | Anticuario | 10 m | espada, maza, alabarda | Montante |

- Todas las tiendas tienen también flechas, virotes, vendas y bebida, con las mismas reglas que la de deporte. Son inventadas: las casas son reales, las tiendas no.
- Se entra y se sale con el botón de la puerta (P). Los zombies de la calle no entran.
- El jefe de zona tiene el nivel de los zombies de su zona, 5 veces su vida, 1,6 veces su daño y 5 veces su experiencia (P). No sale de la tienda y no vuelve una vez que se tiene su llave (P). En el centro es el jefe de la segunda planta de la tienda de deporte, que sigue volviendo en cada ronda, pero solo da llave y alijo la primera vez (P).
- El alijo es un arma y, para cada jugador que esté en la partida, 24 flechas, 24 virotes y 6 vendas (P). Del arma hay una por jugador. Queda en el suelo y se recoge con «Coger». Está en `REG.alijo` y `REG.alijoN`.
- La llave es de todo el equipo. La verja se abre con un botón y se queda abierta para todos (P). Las llaves y los pasos abiertos se guardan en la ficha (`ll` y `ab`, un bit por zona); al entrar alguien, se juntan los suyos con los del equipo.
- En el mapa, un cuadro amarillo con una llave marca cada tienda, y se pone gris cuando se tiene su llave. En el mapa pequeño, un punto amarillo dice adónde hay que ir: a la tienda y, después, al paso (P).
- Las tiendas están en `tiendas.js`. Cada una es una sala aparte, en las filas de más del mapa (plantas 6 a 13), y se levanta la primera vez que se entra (`salas` en `mundo.js`). Los sitios los elige `planta-zonas/tiendas.py`.

## Las mazmorras

Debajo de la plaza hay una plaza más pequeña con columnas, túneles bajo los edificios de alrededor, seis calabozos, una iglesia románica bajo la catedral y, debajo de ella, una cripta. Los sótanos están a 3,5 m de hondo, los túneles a 6, la plaza a 7, la iglesia románica a 9 y la cripta a 12,4 (P).

- Hay 12 bajadas: una trampilla en cada una de las 10 tiendas y locales (en Den Beer, la puerta del sótano), una reja en la calle, al lado del Schepenhuis (P), y una escalera en una capilla del norte de la catedral (P). Se baja y se sube con un botón. En bici no se puede.
- A la cripta se baja andando por dos escaleras desde la iglesia románica.
- Los zombies de abajo tienen 5 niveles más que los de la ronda, con la vida, el daño y la experiencia de ese nivel. En la ronda 1 son de nivel 6: 150 de vida, 20 de daño y 1100 de experiencia. Está en `REG.hondo`.
- Hay 70, y 15 más por cada jugador que esté abajo cuando se llenan, además del primero (P). Se llenan una vez por ronda, cuando baja el primero (P).
- No salen a la calle, y los de la calle no bajan. No hace falta matarlos para acabar la ronda (P).
- Quien cae abajo vuelve a Den Beer, como en la calle.
- Abajo, el mapa pequeño y el entero son los de las mazmorras. La pantalla dice el sitio, el nivel de los zombies y cuántos quedan.

## Cómo viaja por la red

El móvil anfitrión lleva la ficha de cada jugador (`f`: tirada, habilidades, puntos libres, experiencia, nivel, objetos y lo que lleva puesto, `pue`) y se la manda a su dueño cada vez que cambia. El dueño la guarda en su móvil y la manda al entrar o cuando cambia el anfitrión. El que dispara calcula el vuelo y avisa de a quién da; los demás solo lo dibujan.

## Las plantas de arriba

El mapa por el que se anda tiene un solo nivel. Las dos plantas de arriba de la tienda están guardadas en unas filas de más al final de ese mapa, a una distancia fija de su sitio de verdad (`J.niveles`). Un jugador o un zombie que está arriba tiene ahí su `x` y su `z`. `W.rx` y `W.rz` dicen dónde se dibuja, y `W.suelo`, a qué altura. Las escaleras están en las dos plantas que unen, y `W.sube` cambia de una a otra a mitad de camino. Las mazmorras funcionan igual: la cripta es la planta 4 y el resto, la 5, en otras filas de más (`J.maz`), y `W.techoM` dice la altura del techo. Lo que se ve va aparte, en `maz.bin.gz`. Para medir entre dos personas que pueden estar en plantas distintas se usan `W.par`, `W.dist` y `W.vista2`.

## Cómo se carga la ciudad

`plaza.bin.gz` trae el centro, los interiores y el mapa de por dónde se anda en toda la ciudad. Lo demás va en los `barrio_*.bin.gz`, que se bajan solos al acercarse a unos 500 m (`barrios` en `mundo.js`). Los números que se mandan por la red admiten hasta 1.023 m a cada lado de la plaza. De norte a sur van corridos 65 m, para que quepan las filas de las mazmorras.

## La música

`musica-mayor.mp3` suena en calma y `musica-oscuro.mp3` con zombies cerca, las dos a la vez y por la misma nota. Dentro de la catedral callan y suena el canto, «Redime me, Domine» (`musica-catedral.mp3`, 4 min, coro, órgano, violonchelo y flauta, sin voz sintética), haya o no zombies en la puerta. El canto se baja al acercarse a unos 110 m, se repite sin silencio y, al volver a entrar, sigue por donde iba. Está en `musica.js`.

## Gráficos

Hay tres niveles, que se cambian con el botón «Gráficos» de la pantalla de entrada o de «Tu personaje». Cada móvil guarda el suyo y puede ser distinto en la misma partida.

| | bajos | medios (de salida) | altos |
|---|---|---|---|
| Como antes de los efectos | sí | no | no |
| Halos, niebla baja, partículas, humo, huellas, cielo, banderas, capas, reflejos, olas | no | sí | sí, más chimeneas |
| Sombras cerca del jugador | no | 1.024 puntos | 2.048 puntos |
| Luces que se mueven a la vez | 0 | 2 | 4 |
| Resplandor y ajuste de color | no | sí | sí, con bordes suavizados |
| Metal y tela en jefes y armas | no | sí | sí |

Si en 3 segundos hay menos de 27 imágenes por segundo, baja la resolución; si no basta, baja un nivel y lo avisa. Quien ha elegido el nivel a mano se queda en él.

- `efectos.js`: todo lo de la tabla menos los materiales. `luz.js`: niebla, reflejos y luces dentro de los materiales (`CAL` es el nivel y `NL` el número de luces).
- El resplandor sale solo de lo que da luz: el canal alfa de la imagen dice qué es. Por eso lo transparente lleva `Luz.mate`, para no escribir en él.
- `brillos.json`: sitio de 1.893 luces y 1.441 chimeneas. Lo hace `brillos.mjs` a partir de la ciudad.

### Efectos pesados

Van con su propio botón, «Efectos pesados», al lado del de «Gráficos». De salida están desactivados y cada móvil guarda lo suyo. Se suman a los gráficos medios o altos: si se activan con los bajos, estos suben a medios; si se eligen los bajos, se desactivan. No se apagan solos; si va lento, solo baja la resolución. No cambian las reglas ni viajan por la red.

- **Sombras en toda la ciudad:** las casas tapan la luna en 210 m a la redonda. Se calculan una vez y se rehacen al andar 26 m. Las sombras de los personajes llegan a 22 m.
- **Espejos exactos:** el hielo, los charcos y el agua reflejan la escena, dibujada otra vez desde el otro lado, a la mitad de resolución.
- **Niebla con volumen:** se recorre cada rayo de la mirada en 26 pasos y se suma la luz de la luna, las farolas, las antorchas y la linterna. También en las mazmorras.
- **Tela simulada:** las 8 banderas más cercanas y las capas de los jefes tienen peso, viento y choque con la espalda. Las banderas de lejos siguen con el movimiento imitado.
- **PBR en los edificios, por fuera:** relieve, aspereza y brillo sacados de cada textura al activarlo. Los interiores de los locales no cambian.

Código en `pesado.js` y, dentro de los materiales, en `luz.js` (`PES`).

## Cosas que se rompen

Cajas, barriles, macetas con abeto, muñecos de nieve y regalos (`rompibles.js`). Están en los tres niveles, en los mismos sitios en todos los móviles, y no dan nada. Andando se rodean; se rompen al golpearlos, al pasar corriendo o en bici, con una flecha propia o cuando pasa un zombie corriendo. Lo roto sigue roto mientras quede alguien en la partida, también para quien llega después (mensaje `i`).
