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
| Constitución | Toques que se aguantan y rapidez de curación | 4 % (P). Con 12 puntos, 10 toques |
| Inteligencia | Vida que da cada venda | 3 % (P). Con 12 puntos, 40 de vida |
| Suerte | Probabilidad de encontrar algo en un zombie | 4 % (P). Con 12 puntos, 50 de cada 100; como mucho, 95 |

## Daño

Un zombie tiene 60 de vida. Cada punto por encima del mínimo del arma suma un 2 % de daño. Las armas sin mínimo cuentan desde 12 puntos, y por debajo de 12 cada punto resta un 2 %.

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

Está en el número 2 de la Grote Markt. Lo que no se puede usar por falta de habilidad no se puede coger, y el cartel dice cuántos puntos faltan.

| Objeto | Para qué | Peso (P) |
|---|---|---|
| Casco | 10 % menos de daño | 1 kg |
| Espinilleras | 10 % menos de daño | 1 kg |
| Guantes de boxeo | Los puñetazos hacen el doble | 1 kg |
| Zapatillas de correr | 10 % más de velocidad | 1 kg |
| Mochila | 10 kg más de carga | 1 kg |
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

- 1 punto de experiencia por zombie, igual para todo el equipo.
- El primer nivel cuesta 100, y cada uno de los siguientes 50 más: 100, 150, 200, 250…
- Cada nivel da 10 puntos: 1 a cada habilidad y 5 libres, que se reparten en el panel del personaje (se abre tocando el nivel).

## Cómo viaja por la red

El móvil anfitrión lleva la ficha de cada jugador (`f`: tirada, habilidades, puntos libres, experiencia, nivel y objetos) y se la manda a su dueño cada vez que cambia. El dueño la guarda en su móvil y la manda al entrar o cuando cambia el anfitrión. El que dispara calcula el vuelo y avisa de a quién da; los demás solo lo dibujan.
