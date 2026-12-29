# Elementos del Bosco

129 elementos de cuadros y dibujos del Bosco y de su taller, modelados en 3D mirando los cuadros, para poder añadirlos al juego de la plaza. Todavía no están en el juego.

| Carpeta | Cuadro | Elementos |
|---|---|---|
| [`jardin/`](jardin/) | El jardín de las delicias (Museo del Prado, Madrid) | 33 |
| [`juicio-final/`](juicio-final/) | El Juicio Final (Academia de Bellas Artes, Viena) | 30 |
| [`tentaciones/`](tentaciones/) | Las tentaciones de San Antonio (Museu Nacional de Arte Antiga, Lisboa) | 30 |
| [`otros/`](otros/) | Nueve cuadros más y dos dibujos (El carro de heno, el Juicio Final de Brujas, Los santos ermitaños y otros) | 36 |

## Qué hay en cada carpeta

- `index.html`: la página, con todas las imágenes dentro. Solo carga three.js y las letras desde fuera.
- `modelos.js`: los modelos, hechos con three.js r128. `Bosco.E.<id>()` devuelve un elemento. Las medidas están en metros y el frente mira hacia +z o hacia la cámara.
- `datos.js`: nombre, tabla del cuadro, descripción y uso propuesto en el juego.
- `foto/`: el detalle del cuadro de cada elemento.
- `mini/`: solo en `otros/`, las imágenes de los cuadros que sirven de filtro.
- `escena.js` y `plantilla.html`: el visor y la página sin imágenes.

Los usos en el juego y los tamaños son propuestas. Los modelos tienen hasta unos 400.000 triángulos: hay que aligerarlos antes de ponerlos en el juego.

## Volver a montar una página

Hace falta Node con Playwright y Python 3.

```
cd jardin
node hornear.mjs            # dibuja las imágenes en img/
python3 ../montar.py jardin # escribe index.html
node prueba.mjs             # comprueba la página en tamaño de móvil
node hoja.mjs               # todos los modelos en una sola imagen
```

## Origen de las fotos

Los cuadros son de dominio público. Las fotos vienen de Wikimedia Commons:

- [El jardín de las delicias](https://commons.wikimedia.org/wiki/File:The_Garden_of_earthly_delights.jpg)
- [El Juicio Final](https://commons.wikimedia.org/wiki/File:Last_judgement_Bosch.jpg)
- [Las tentaciones de San Antonio](https://commons.wikimedia.org/wiki/File:Temptation_of_Saint_Anthony.jpg)
- Las de `otros/` están enlazadas una a una al pie de su página.

three.js tiene licencia MIT.
