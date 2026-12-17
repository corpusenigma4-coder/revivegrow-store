# Imágenes y videos de la tienda

Guía para quien (persona o IA) vaya a producir el material visual.
**No hay que tocar código.** La web busca sola las imágenes por su nombre de archivo.

---

## El producto

**Kit Alivio Menstrual REVIVEGROW.** Un combo de seis piezas:

| Pieza | Cómo es |
|---|---|
| Cinturón térmico | Felpa gris, acolchado en secciones, un botón de encendido, tira larga con velcro blanco |
| Batería portátil | Negra, compacta, cuatro luces de carga, cable negro al cinturón |
| Estuche | Rosado tipo gamuza, con cierre, etiqueta tejida blanca «ReviveGrow» |
| Parches térmicos | Sobres rosados, «Parches térmicos menstruales» |
| Toallas sanitarias | Envoltura blanca con flores rosadas |
| Bolsas para desechos | Paquete rosado, etiqueta «Desechos» |

**Público:** mujeres en Ecuador con cólicos menstruales. **Tono:** cuidado, calma,
cotidiano. Nada de estética clínica ni de "fitness". Paleta del producto: rosado
empolvado, gris y blanco, sobre textiles claros.

---

## La regla, en una línea

Deja el archivo en **`src/assets/img/`** con el **nombre exacto** del hueco.
La extensión da igual: `.jpg`, `.jpeg`, `.png`, `.webp` o `.avif`.

```
src/assets/img/producto-1.jpg       ✅ funciona
src/assets/img/producto-1.webp      ✅ funciona
src/assets/img/Producto1.jpg        ❌ nombre equivocado, se ignora
src/assets/img/fotos/producto-1.jpg ❌ no puede ir en subcarpeta
```

Si un hueco no tiene foto, la web **no se rompe**: muestra un damero crema que dice
«aquí va la foto». Se pueden ir poniendo de a poco.

No hay que redimensionar ni comprimir a mano: Astro genera solo las versiones
WebP/AVIF y los tamaños para móvil y escritorio al compilar.

---

## Los 10 huecos de imagen

| Archivo | Qué debe mostrar | Proporción | Mínimo |
|---|---|---|---|
| `producto-1` | **La más importante.** El kit completo, las seis piezas ordenadas. Es la portada de la galería y la miniatura al compartir por WhatsApp | 1:1 | 1400 × 1400 px |
| `producto-2` | El cinturón térmico solo, extendido, con el velcro y el botón visibles | 1:1 | 1400 × 1400 px |
| `producto-3` | El estuche abierto con los parches, las toallas y las bolsas dentro | 1:1 | 1400 × 1400 px |
| `producto-4` | El kit en uso: una mujer con el cinturón puesto | 1:1 | 1400 × 1400 px |
| `detalle-1` | El cinturón ajustado a la cintura, velcro cerrado | 1:1 | 1200 × 1200 px |
| `detalle-2` | El estuche abierto, visto desde arriba | 1:1 | 1200 × 1200 px |
| `antes` | Mujer con cólico, encogida en el sofá | 1:1 | 1200 × 1200 px |
| `despues` | **La misma mujer**, aliviada y de pie, con el cinturón puesto | 1:1 | 1200 × 1200 px |
| `cierre` | El kit ordenado, foto luminosa (va sobre **fondo verde oscuro**) | 1:1 | 1200 × 1200 px |
| `logo` | Logo REVIVEGROW, **fondo transparente** | horizontal | 400 px de ancho |

---

## Lo que más se equivoca

**Recorte cuadrado a sangre.** Las fotos se recortan en cuadrado y se muestran
llenando el marco (`object-fit: cover`). **El producto no debe tocar los bordes**: deja
aire alrededor o se corta.

**`antes` y `despues` tienen que calzar.** El comparador las superpone y desliza una
sobre otra. Mismo encuadre, misma distancia, misma luz, misma ropa, misma habitación.
Si cambia el encuadre, el efecto se ve falso.

**`cierre` va sobre verde oscuro.** Una foto luminosa resalta; una oscura se pierde.

**`logo` necesita transparencia.** Va sobre crema en la cabecera y sobre gris oscuro
en el pie: con fondo blanco se vería un recuadro. Si no hay logo, la web escribe
«REVIVEGROW» con su tipografía serif y se ve bien.

---

## Los 3 videos

Verticales **9:16**, H.264, **sin audio**, idealmente menos de 3 MB cada uno.
Salen juntos en la sección «Así se usa el kit».

| Archivo | Qué muestra |
|---|---|
| `public/media/video-1.mp4` | **Cómo se pone el cinturón.** Se coloca en la cintura, se ajusta el velcro, se presiona el botón |
| `public/media/video-2.mp4` | **Cómo se conecta la batería.** Se enchufa el cable, se encienden las luces, se guarda la batería en el bolsillo o la cintura |
| `public/media/video-3.mp4` | **Qué trae el estuche.** Se abre el cierre y se muestran los parches, las toallas y las bolsas, una por una |

Cada uno necesita además su imagen de portada:
`video-1-poster.jpg`, `video-2-poster.jpg`, `video-3-poster.jpg` (9:16, mismo encuadre
que el primer fotograma).

Después hay que **activarlos** en `src/config/producto.ts`, cambiando `activo: false`
a `true` en cada entrada de `videos`. Un video en `true` sin archivo deja un recuadro
vacío: `npm run pendientes` avisa de eso.

Los videos se reproducen solos y en silencio cuando entran en pantalla, así que la
**primera medio segundo tiene que entenderse sin sonido y sin contexto**.

---

## Los textos alternativos

Cada imagen tiene su descripción en **`src/config/huecos.ts`** (campo `alt`), ya
escrita para este producto. Si la foto final muestra algo distinto, vale la pena
ajustarla: sirve para accesibilidad, para quien no carga imágenes y para Google.
Es el **único** archivo que se toca, y es opcional.

---

## Comprobar que quedó bien

```bash
npm run pendientes   # qué huecos y videos faltan
npm run dev          # ver la tienda en http://localhost:4321
npm test             # pruebas y compilación de producción
```

---

## Qué NO hacer

- **Nada de promesas médicas.** No se puede mostrar ni sugerir que cura, que elimina
  el dolor, que reemplaza un medicamento, ni resultados garantizados. El calor local
  alivia una molestia y punto. Una imagen también afirma, y aquí eso es publicidad
  engañosa ante la Ley Orgánica de Defensa del Consumidor.
- **Sin grados, horas ni niveles.** No poner «45 °C», «3 niveles de calor» ni
  «8 horas»: el proveedor todavía no confirmó esos datos.
- Sin marcas de agua, sin logos de otra tienda, sin texto en inglés encima.
- No borrar `_placeholder.png`: es el marcador que evita que la web se rompa cuando
  falta una foto. Si se borra, se regenera con `npm run placeholder`.
