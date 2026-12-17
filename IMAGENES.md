# Cómo poner las imágenes en esta tienda

Esta guía es para quien (persona o IA) vaya a colocar las fotos del producto.
**No hay que tocar nada de código.** La web busca sola las imágenes por su nombre.

---

## La regla, en una línea

Deja el archivo en **`src/assets/img/`** con el **nombre exacto** del hueco.
La extensión da igual: `.jpg`, `.jpeg`, `.png`, `.webp` o `.avif`.

```
src/assets/img/producto-1.jpg      ✅ funciona
src/assets/img/producto-1.webp     ✅ funciona
src/assets/img/producto-1.PNG      ✅ funciona
src/assets/img/Producto1.jpg       ❌ nombre equivocado, no se usa
src/assets/img/fotos/producto-1.jpg ❌ no puede ir en una subcarpeta
```

Si un hueco no tiene foto, la web **no se rompe**: muestra un damero crema que dice
«aquí va la foto» y todo lo demás sigue funcionando. Se pueden ir poniendo de a poco.

No hay que redimensionar ni comprimir nada a mano: Astro genera solo las versiones
WebP/AVIF y los distintos tamaños para móvil y escritorio al compilar.

---

## Los huecos

| Nombre del archivo | Dónde sale | Proporción | Medida mínima |
|---|---|---|---|
| `logo` | Cabecera y pie | horizontal, libre | 400 px de ancho, **fondo transparente** (PNG/WebP) |
| `producto-1` | **La más importante.** Primera foto de la galería y la que se ve al compartir el enlace en WhatsApp o Facebook | cuadrada 1:1 | 1400 × 1400 px |
| `producto-2` | Segunda foto de la galería | cuadrada 1:1 | 1400 × 1400 px |
| `producto-3` | Tercera foto de la galería | cuadrada 1:1 | 1400 × 1400 px |
| `producto-4` | Cuarta foto de la galería | cuadrada 1:1 | 1400 × 1400 px |
| `detalle-1` | Sección «El producto», al lado del texto explicativo | cuadrada 1:1 | 1200 × 1200 px |
| `detalle-2` | Sección «Cómo se usa» | cuadrada 1:1 | 1200 × 1200 px |
| `antes` | Lado izquierdo del comparador antes/después | cuadrada 1:1 | 1200 × 1200 px |
| `despues` | Lado derecho del comparador antes/después | cuadrada 1:1 | 1200 × 1200 px |
| `cierre` | Sección final, sobre **fondo verde oscuro** | cuadrada 1:1 | 1200 × 1200 px |

Todos son opcionales salvo `producto-1`, que conviene poner siempre porque es la
imagen de la galería y la de las redes sociales.

---

## Qué tener en cuenta en cada caso

**`logo`** — Fondo transparente obligatorio: va sobre crema en la cabecera y sobre
gris oscuro en el pie, así que un fondo blanco se vería como un recuadro. Si no hay
logo, la web escribe «REVIVEGROW» con su tipografía serif, y se ve bien.

**`producto-1` a `producto-4`** — Se recortan en cuadrado y se muestran a sangre
(`object-fit: cover`), así que **el producto no debe tocar los bordes**: deja aire
alrededor o se corta al recortar. Fondo claro y uniforme funciona mejor con el diseño.
Orden sugerido: 1 el producto completo de frente, 2 otro ángulo, 3 un detalle,
4 el producto en uso.

**`antes` y `despues`** — Tienen que estar tomadas con **el mismo encuadre, la misma
distancia y la misma luz**. El comparador las superpone y desliza una sobre otra:
si el encuadre cambia, el efecto se ve falso y desordenado.

**`cierre`** — Va sobre el fondo verde oscuro de la última sección. Una foto luminosa
y con fondo claro resalta; una foto oscura se pierde.

---

## Los textos alternativos

Cada imagen tiene una descripción por defecto en **`src/config/huecos.ts`**
(campo `alt`). Son genéricas a propósito. Conviene cambiarlas por lo que realmente
se ve en cada foto: sirve para la accesibilidad, para quien tiene datos lentos y no
carga imágenes, y para que Google entienda la página.

Es el **único** archivo que hay que tocar, y es opcional.

---

## Videos (opcional)

Si hay un video vertical del producto:

1. Déjalo en `public/media/producto.mp4` (9:16, H.264, **sin audio**, idealmente menos de 3 MB).
2. Deja una imagen de portada en `public/media/producto-poster.jpg`.
3. En `src/config/producto.ts` cambia `video.activo` de `false` a `true`.

Cuando el video está activo, reemplaza a la imagen `detalle-2` en la sección «Cómo se usa».

---

## Cómo comprobar que quedó bien

```bash
npm run pendientes   # lista los huecos que todavía no tienen foto
npm run dev          # abre la tienda en http://localhost:4321 para verla
npm test             # pruebas y compilación de producción
```

`npm run pendientes` imprime exactamente qué falta, por nombre de hueco. Si la lista
de imágenes sale vacía, están todas puestas.

---

## Qué NO hacer

- No usar fotos con marcas de agua, logos de otra tienda ni texto en inglés encima.
- No usar fotos que prometan resultados que el producto no puede cumplir: la web se
  construyó para no afirmar nada que no se pueda sostener, y una imagen también afirma.
- No borrar `_placeholder.png`: es el marcador que evita que la web se rompa cuando
  falta una foto. Si se borra por accidente, se regenera con `npm run placeholder`.
