# REVIVEGROW — tienda de un producto para Ecuador

Tienda de **un solo producto**, en español de Ecuador y dólares, con **pago contra
entrega** y confirmación por **WhatsApp**. Se publica en **https://revivegrow.store**
(GitHub Pages).

> **Estado: estructura lista, faltan los datos del producto.**
> La web compila, se ve y navega completa, pero el botón de pedir está desactivado
> hasta que se configuren el precio y el número de WhatsApp.
> Ejecuta **`npm run pendientes`** para ver exactamente qué falta.

---

## Cómo funciona un pedido

No hay servidor ni base de datos: es un sitio estático.

1. El cliente llena el formulario **en la misma página** (`#pedido`): cantidad, nombre,
   celular, provincia, ciudad, dirección y referencia.
2. El navegador valida los datos, calcula el total según la provincia y genera un
   número de pedido (`RG-261217-7KQ2M`).
3. Se abre **WhatsApp con el mensaje del pedido ya escrito**, y el cliente lo envía.
4. El cliente queda en `/pedido-recibido/`, que le recuerda el número y **vuelve a
   ofrecer el botón de enviar** por si el mensaje no llegó a salir.
5. Tú confirmas por WhatsApp, despachas, y **el cliente paga al repartidor**.

**Límite que hay que conocer:** el pedido solo existe cuando el cliente **pulsa enviar**
en WhatsApp. Si escribe todo y cierra la app, ese pedido no llega a ningún lado y no
queda registro. Es el precio de no tener servidor. Por eso la página de confirmación
insiste con el botón. Si algún día se quiere registro propio de pedidos, hace falta un
backend (una función en Cloudflare Pages, por ejemplo) y dejaría de ser un sitio estático.

---

## Dónde se edita cada cosa

| Qué | Archivo |
|---|---|
| Marca, **número de WhatsApp**, envío, cobertura, datos legales, píxel de Meta | `src/config/tienda.ts` |
| Nombre del producto, **precio**, beneficios, secciones, paquetes, video | `src/config/producto.ts` |
| **Imágenes** (solo dejar los archivos) | `src/assets/img/` — ver **[IMAGENES.md](IMAGENES.md)** |
| Nombres y medidas de los huecos de imagen, textos alternativos | `src/config/huecos.ts` |
| Preguntas frecuentes | `src/data/faq.ts` |
| Reseñas (arranca vacío, solo reseñas reales) | `src/data/resenas.ts` |
| Envíos, devoluciones, términos, privacidad | `src/data/legal.ts` |
| Colores de la marca (una variable) | `src/styles/global.css` → `--acento` |

Los valores en `null` **no están confirmados**: la web los muestra como
«por confirmar» en lugar de inventarlos.

---

## Para empezar a vender hacen falta tres cosas

En `src/config/tienda.ts` y `src/config/producto.ts`:

1. `TIENDA.whatsapp.numero` — el número donde llegan los pedidos, en formato
   internacional sin `+`. El celular `0991234567` se escribe `"593991234567"`.
2. `PRODUCTO.precioCentavos` — el precio de una unidad en centavos. `2990` = `$29,90`.
3. `PRODUCTO.nombre`, `gancho`, `descripcion` y `beneficios` — el contenido real.

Con esos tres datos el formulario se activa solo y la tienda queda vendiendo.
Los datos legales (`razonSocial`, `ruc`, `direccion`) no bloquean las ventas, pero
sí son exigibles por la Ley Orgánica de Defensa del Consumidor: conviene completarlos.

---

## Comandos

```bash
npm ci
npm run dev          # http://localhost:4321
npm run pendientes   # qué falta antes de abrir ventas
npm test             # pruebas unitarias + compilación + navegador (Playwright)
npm run build        # compilación de producción en dist/
```

---

## Estructura

```
src/
  config/     tienda.ts · producto.ts · huecos.ts · media.ts
  lib/        pedido.ts (dinero, validación, mensaje) · provincias.ts · ruta.ts
  components/ Galeria · AntesDespues · VideoVertical · ComoFunciona · Resenas
              FormularioPedido (el checkout) · Footer · Logo · Icon
  pages/      index · pedido-recibido · contacto · [pagina] (legales) · 404
              robots.txt · sitemap.xml
  scripts/    pedido.ts (formulario) · seguimiento.ts (cookies + píxel)
  styles/     global.css
  assets/img/ las imágenes del producto
```

### Las secciones de la portada, en orden

1. Producto: galería, precio y botón de pedir
2. Tres beneficios
3. Detalle del producto (imagen + texto)
4. Comparador antes / después
5. Cómo se usa (imagen o video + texto)
6. **Cómo funciona el pago contra entrega** — los tres pasos
7. Reseñas (oculta mientras no haya reseñas reales)
8. **El formulario de pedido**
9. Preguntas frecuentes
10. Cierre con botón

---

## Publicación

Cada cambio en `main` compila y se publica en GitHub Pages
(`.github/workflows/pages.yml`). El dominio `revivegrow.store` y el HTTPS están
configurados en los ajustes de Pages del repositorio.

Las ramas `feat/**` pasan por las pruebas (`.github/workflows/quality.yml`) pero no
se publican.

---

## La tienda anterior

Esta tienda reemplazó a **REVIVE GROW UK** (Christmas Wellness Gift Set, en libras).
Esa versión no se perdió: sigue en el historial de git y en sus ramas. Para verla:

```bash
git checkout 65e6442     # último commit de la tienda del Reino Unido
```

## Respaldo de pedidos por correo

Cada pedido, además de ir por WhatsApp, se envía a `TIENDA.respaldo.correo` mediante
FormSubmit, para que perder el teléfono no signifique perder los pedidos.

**Hay que activarlo una vez:** la primera vez FormSubmit manda un correo con un botón
*Activate*. Hasta pulsarlo no llegan pedidos. Haz un pedido de prueba y confírmalo antes
de abrir anuncios. Las pruebas automáticas nunca mandan correos reales.
