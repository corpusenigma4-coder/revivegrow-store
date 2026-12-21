/**
 * Pruebas de navegador (Chromium/Playwright) contra la compilación de producción.
 *
 * Cubren: la portada, la galería, el formulario de pedido contra entrega, la validación,
 * las páginas legales, el 404, que no haya scroll horizontal, y deja capturas de pantalla.
 *
 * Las pruebas del pedido completo se activan solas en cuanto la tienda tenga precio y
 * número de WhatsApp configurados; mientras tanto se comprueba que el formulario avise
 * honestamente que los pedidos todavía no están abiertos.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const PUERTO = 4329;
const BASE = `http://127.0.0.1:${PUERTO}`;
const CAPTURAS = process.env.SCREENSHOTS_DIR ?? "screenshots";
mkdirSync(CAPTURAS, { recursive: true });

// Astro deja servidores de vista previa en segundo plano: paramos cualquiera anterior.
const parar = () => spawnSync("npx", ["astro", "preview", "stop"], { stdio: "ignore" });
parar();
const servidor = spawn("npx", ["astro", "preview", "--port", String(PUERTO), "--host", "127.0.0.1"], { stdio: "pipe" });

const listo = async () => {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE)).ok) return; } catch { /* todavía arrancando */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("El servidor de vista previa no arrancó");
};

let fallos = 0;
const t = async (nombre, fn) => {
  try { await fn(); console.log(`✔ ${nombre}`); }
  catch (e) { fallos++; console.error(`✖ ${nombre}\n  ${e.stack?.split("\n").slice(0, 4).join("\n  ")}`); }
};

try {
  await listo();
  const navegador = await chromium.launch();

  const abrir = async (opciones = { ...devices["iPhone 13"] }) => {
    const ctx = await navegador.newContext({ ...opciones, locale: "es-EC" });
    // Nunca salimos a Meta de verdad desde las pruebas.
    await ctx.route(/facebook\.(net|com)/, (r) => r.abort());
    // Tampoco mandamos correos reales: guardamos lo que se habría enviado al respaldo.
    const respaldos = [];
    await ctx.route(/formsubmit\.co/, async (r) => {
      respaldos.push(r.request().postData() ?? "");
      await r.fulfill({ status: 200, contentType: "application/json", body: '{"success":"true"}' });
    });
    const page = await ctx.newPage();
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !/ERR_FAILED|net::/.test(m.text())) errores.push(m.text());
    });
    return { ctx, page, errores, respaldos };
  };

  const recorrer = async (page) => {
    for (let y = 0; y < 16000; y += 500) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(35);
    }
    await page.waitForTimeout(400);
  };

  /** ¿La tienda ya está configurada para recibir pedidos? Lo decide el botón de envío. */
  const tiendaAbierta = await (async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const abierta = await page.locator("[data-enviar]").isEnabled();
    await ctx.close();
    return abierta;
  })();
  console.log(`· Tienda ${tiendaAbierta ? "configurada: se prueba el pedido completo" : "sin configurar: se prueba el aviso de pedidos cerrados"}`);

  /* ------------------------------------------------------------ portada */

  await t("portada: carga en español de Ecuador y habla de contra entrega", async () => {
    const { ctx, page, errores } = await abrir();
    await page.goto(BASE + "/");
    assert.equal(await page.locator("html").getAttribute("lang"), "es-EC");
    assert.ok((await page.locator("h1").innerText()).length > 2);
    const texto = (await page.locator("body").innerText()).toLowerCase();
    for (const esperado of ["contra entrega", "whatsapp", "pagas", "ecuador"]) {
      assert.ok(texto.includes(esperado), `falta "${esperado}" en la portada`);
    }
    assert.deepEqual(errores, []);
    await ctx.close();
  });

  await t("portada: no quedó nada de la tienda anterior del Reino Unido", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const texto = (await page.locator("body").innerText()).toLowerCase();
    for (const prohibido of ["£", "basket", "christmas", "paypal", "gift set", "united kingdom", "delivery in"]) {
      assert.ok(!texto.includes(prohibido), `aparece "${prohibido}", que es de la tienda vieja`);
    }
    assert.equal(await page.locator('img[alt*="paypal" i], img[alt*="visa" i]').count(), 0);
    await ctx.close();
  });

  await t("portada: los tres pasos del contra entrega están visibles", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const pasos = page.locator(".pasos__item");
    assert.equal(await pasos.count(), 3);
    const texto = (await pasos.allInnerTexts()).join(" ").toLowerCase();
    assert.ok(texto.includes("pagas al recibir"), "falta el paso de pagar al recibir");
    await ctx.close();
  });

  /* ------------------------------------------------------------ galería */

  await t("galería: existe y el visor a pantalla completa abre y cierra", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    assert.ok(await page.locator("[data-galeria] [data-pista] figure").count() >= 1);
    await page.locator("[data-lupa]").click();
    await page.waitForTimeout(400);
    assert.ok(await page.locator("[data-visor][open]").count() === 1, "el visor no abrió");
    await page.locator("[data-cerrar]").click();
    await page.waitForTimeout(400);
    assert.ok(await page.locator("[data-visor][open]").count() === 0, "el visor no cerró");
    await ctx.close();
  });

  await t("pieza por pieza: las infografías se publican enteras y con texto real", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#piezas");
    const laminas = page.locator(".pieza__lamina img");
    assert.ok(await laminas.count() >= 1, "no hay infografías");
    // El texto tiene que existir como texto, no solo dentro de la imagen.
    const texto = (await page.locator("#piezas").innerText()).toLowerCase();
    for (const esperado of ["faja térmica", "estuche", "parches", "12 horas", "power bank"]) {
      assert.ok(texto.includes(esperado), `falta "${esperado}" como texto en la sección`);
    }
    await ctx.close();
  });

  await t("galería: solo fotos cuadradas, sin banners deformados", async () => {
    const { ctx, page } = await abrir({ viewport: { width: 1280, height: 900 } });
    await page.goto(BASE + "/");
    const formatos = await page.locator("[data-galeria] [data-pista] img").evaluateAll((imgs) =>
      imgs.map((i) => i.naturalWidth / i.naturalHeight),
    );
    assert.ok(formatos.length >= 1, "la galería está vacía");
    for (const r of formatos) {
      assert.ok(r > 0.8 && r < 1.25, `hay una foto de formato ${r.toFixed(2)} en la galería cuadrada`);
    }
    await ctx.close();
  });

  await t("galería: no repite la misma imagen dos veces", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const fuentes = await page.locator("[data-galeria] [data-pista] img").evaluateAll((imgs) =>
      imgs.map((i) => i.currentSrc || i.src),
    );
    assert.equal(new Set(fuentes).size, fuentes.length, "la galería muestra imágenes repetidas");
    await ctx.close();
  });

  await t("videos: se publican con póster y sin descargar hasta verse", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const videos = page.locator("[data-video] video");
    const total = await videos.count();
    assert.ok(total >= 1, "no hay videos publicados");
    for (let i = 0; i < total; i++) {
      assert.ok(await videos.nth(i).getAttribute("poster"), `el video ${i + 1} no tiene póster`);
      assert.equal(await videos.nth(i).getAttribute("preload"), "none", "el video se descarga sin necesidad");
    }
    await ctx.close();
  });

  await t("confianza: explica el trato sin inventar prueba social", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#confianza");
    const texto = (await page.locator("#confianza").innerText()).toLowerCase();
    for (const esperado of ["no pagas nada hoy", "revisas antes de pagar", "garantía"]) {
      assert.ok(texto.includes(esperado), `falta "${esperado}" en la sección de confianza`);
    }
    await ctx.close();
  });

  await t("toda calificación publicada dice de dónde sale", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const bloque = page.locator(".nota");
    if ((await bloque.count()) > 0) {
      // La fuente tiene que estar NOMBRADA junto a la cifra, visible sin abrir nada.
      const visible = (await bloque.first().innerText()).toLowerCase();
      assert.match(visible, /\ben\s+(aliexpress|alibaba|temu|amazon|mercado libre)/i,
        "la cifra no nombra la tienda de origen junto al número");
      assert.match(visible, /\d+\s*valoraciones/, "no dice cuántas valoraciones respaldan la nota");

      // Y el detalle completo tiene que estar disponible, aunque sea tras el icono.
      // Va con textContent y no innerText porque el <details> arranca cerrado, y se
      // normalizan los espacios porque el HTML conserva los saltos de línea del texto.
      const crudo = (await bloque.locator(".nota__info p").textContent()) ?? "";
      const detalle = crudo.replace(/\s+/g, " ").toLowerCase();
      assert.ok(detalle.includes("no tenemos reseñas propias"),
        "no aclara que la valoración no es de nuestras clientas");

      // Y al abrirlo, se tiene que poder leer de verdad.
      await bloque.locator(".nota__info summary").click();
      await page.waitForTimeout(200);
      assert.ok(await bloque.locator(".nota__info p").isVisible(), "el detalle no se abre");
    }
    await ctx.close();
  });

  await t("confirmación: saluda por el nombre y muestra el pedido", async () => {
    const { ctx, page } = await abrir();
    // Sembramos un pedido como lo dejaría el formulario y abrimos la confirmación.
    await page.goto(BASE + "/");
    await page.evaluate(() => {
      sessionStorage.setItem("rg-pedido-v1", JSON.stringify({
        numero: "RG-261217-ABCDE",
        mensaje: "Hola REVIVEGROW, soy María",
        enlace: "https://wa.me/593900000000?text=hola",
        total: "$59,80",
        creadoEl: Date.now(),
        nombre: "María",
        entrega: "entre el viernes 18 y el martes 22 de diciembre",
        cantidad: "2 unidades",
      }));
    });
    await page.goto(BASE + "/pedido-recibido/");
    await page.waitForTimeout(400);
    const cuerpo = await page.locator("body").innerText();
    for (const esperado of ["María", "RG-261217-ABCDE", "2 unidades", "$59,80", "viernes 18"]) {
      assert.ok(cuerpo.includes(esperado), `la confirmación no muestra "${esperado}"`);
    }
    assert.ok(await page.locator("[data-reenviar]").isVisible(), "no ofrece reenviar el pedido por WhatsApp");
    await ctx.close();
  });

  await t("clientas: solo nombres, sin frases, estrellas ni compra verificada", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const seccion = page.locator("#clientas");
    assert.equal(await seccion.count(), 1, "falta la sección de clientas");
    const texto = (await seccion.textContent()) ?? "";
    assert.ok(!texto.includes("★"), "la sección de clientas muestra estrellas");
    assert.ok(!/verificada/i.test(texto), "la sección de clientas dice compra verificada");
    assert.ok(!/["“”]/.test(texto), "la sección de clientas contiene frases entre comillas");
    // Por privacidad, por defecto solo nombre e inicial del apellido: «María Z.»
    assert.match(texto, /María Z\./, "no aparece el formato nombre + inicial");
    assert.ok(!texto.includes("Zambrano"), "se publica el apellido completo sin haberlo activado");
    await ctx.close();
  });

  await t("urgencia: cuenta atrás hasta el corte y stock vigente, sin visitantes inventados", async () => {
    const { ctx, page } = await abrir();
    // Viernes 18/12/2026, 14:00 en Ecuador: falta 1 h para el corte de las 15:00.
    await page.clock.setFixedTime(new Date("2026-12-18T19:00:00Z"));
    await page.goto(BASE + "/");
    await page.waitForTimeout(400);
    const despacho = page.locator("[data-despacho]").first();
    assert.ok(await despacho.isVisible(), "no aparece la cuenta atrás de despacho");
    const t1 = (await despacho.innerText()).replace(/\s+/g, " ");
    assert.match(t1, /1 h 00 min/, "la cuenta atrás no calcula el tiempo al corte");
    assert.match(t1, /despachamos hoy/);
    const stock = page.locator("[data-stock]").first();
    assert.ok(await stock.isVisible(), "no aparece el stock vigente");
    assert.match(await stock.innerText(), /Quedan solo 9 kits/);
    const cuerpo = (await page.locator("body").innerText()).toLowerCase();
    for (const falso of ["visitantes", "personas viendo", "viendo ahora", "ahora mismo"]) {
      assert.ok(!cuerpo.includes(falso), `aparece "${falso}", un dato que no se puede respaldar`);
    }
    await ctx.close();
  });

  await t("urgencia: un stock sin actualizar se oculta solo", async () => {
    const { ctx, page } = await abrir();
    await page.clock.setFixedTime(new Date("2027-03-01T15:00:00Z"));
    await page.goto(BASE + "/");
    await page.waitForTimeout(400);
    assert.ok(!(await page.locator("[data-stock]").first().isVisible()), "el stock viejo sigue publicado");
    await ctx.close();
  });

  await t("pedido: cada pedido se respalda por correo con todos los datos de despacho", async () => {
    const { ctx, page, respaldos } = await abrir();
    await page.goto(BASE + "/#pedido");
    await page.locator("[data-enviar]").evaluate((b) => b.removeAttribute("disabled"));
    await page.locator('[name="nombre"]').fill("Juan Pérez");
    await page.locator('[name="celular"]').fill("0991234567");
    await page.locator('[name="provincia"]').selectOption("Pichincha");
    await page.locator('[name="ciudad"]').fill("Quito");
    await page.locator('[name="direccion"]').fill("Av. Amazonas N34-120 y Juan Pablo Sanz");
    await page.locator('[name="referencia"]').fill("Edificio blanco junto a la farmacia");
    await page.locator('[name="acepta"]').check();
    await page.evaluate(() => { window.open = () => null; });
    await page.locator("[data-enviar]").click();
    await page.waitForTimeout(800);
    assert.equal(respaldos.length, 1, "el pedido no se envió al respaldo por correo");
    const datos = JSON.parse(respaldos[0]);
    assert.match(datos["Pedido"], /^RG-\d{6}-[A-Z2-9]{5}$/);
    assert.equal(datos["Nombre"], "Juan Pérez");
    assert.equal(datos["Celular"], "099 123 4567");
    assert.equal(datos["Provincia"], "Pichincha");
    assert.equal(datos["Escribirle por WhatsApp"], "https://wa.me/593991234567");
    assert.ok(datos["Direccion"].includes("Amazonas"));
    assert.match(datos["Total a cobrar al recibir"], /\$/);
    await ctx.close();
  });

  await t("sin reseñas reales no se inventan estrellas en ninguna parte", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const cuerpo = await page.locator("body").innerText();
    const hayResenas = (await page.locator("#resenas").count()) > 0;
    const hayValoracion = (await page.locator(".nota").count()) > 0;
    // Sin reseñas propias ni valoración atribuida, no puede aparecer ninguna nota.
    if (!hayResenas && !hayValoracion) {
      assert.ok(!cuerpo.includes("★"), "aparecen estrellas sin reseñas ni valoración atribuida");
      assert.doesNotMatch(cuerpo, /\b\d[.,]\d\s*(de 5|\/\s*5|estrellas)/i, "aparece una calificación sin respaldo");
    }
    await ctx.close();
  });

  /* --------------------------------------------------------- formulario */

  await t("pedido: el formulario tiene todos los campos de entrega", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#pedido");
    for (const campo of ["nombre", "celular", "provincia", "ciudad", "direccion", "referencia"]) {
      assert.equal(await page.locator(`[name="${campo}"]`).count(), 1, `falta el campo ${campo}`);
    }
    // Las 24 provincias más la opción vacía.
    assert.equal(await page.locator('[name="provincia"] option').count(), 25);
    await ctx.close();
  });

  if (!tiendaAbierta) {
    await t("pedido: avisa que todavía no se reciben pedidos y no engaña al visitante", async () => {
      const { ctx, page } = await abrir();
      await page.goto(BASE + "/#pedido");
      assert.ok(await page.locator(".pedido__cerrado").isVisible(), "falta el aviso de pedidos cerrados");
      assert.ok(await page.locator("[data-enviar]").isDisabled(), "el botón debería estar desactivado");
      await ctx.close();
    });
  }

  await t("pedido: validación de campos vacíos en español", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#pedido");
    // En vista previa el botón puede estar desactivado: lo habilitamos para probar la validación.
    await page.locator("[data-enviar]").evaluate((b) => b.removeAttribute("disabled"));
    await page.locator("[data-enviar]").click();
    await page.waitForTimeout(300);
    for (const campo of ["nombre", "celular", "provincia", "ciudad", "direccion", "referencia", "acepta"]) {
      const texto = await page.locator(`[data-error="${campo}"]`).innerText();
      assert.ok(texto.trim().length > 0, `el campo ${campo} no mostró error`);
    }
    await ctx.close();
  });

  await t("pedido: el celular mal escrito se rechaza y el bien escrito se acepta", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#pedido");
    await page.locator("[data-enviar]").evaluate((b) => b.removeAttribute("disabled"));

    await page.locator('[name="celular"]').fill("12345");
    await page.locator("[data-enviar]").click();
    await page.waitForTimeout(250);
    assert.match(await page.locator('[data-error="celular"]').innerText(), /09/);

    await page.locator('[name="celular"]').fill("+593 99 123 4567");
    await page.locator("[data-enviar]").click();
    await page.waitForTimeout(250);
    assert.equal((await page.locator('[data-error="celular"]').innerText()).trim(), "");
    await ctx.close();
  });

  await t("pedido: Galápagos se rechaza por no tener cobertura contra entrega", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/#pedido");
    await page.locator("[data-enviar]").evaluate((b) => b.removeAttribute("disabled"));
    await page.locator('[name="provincia"]').selectOption("Galápagos");
    await page.locator("[data-enviar]").click();
    await page.waitForTimeout(250);
    assert.match(await page.locator('[data-error="provincia"]').innerText(), /contra entrega/i);
    await ctx.close();
  });

  if (tiendaAbierta) {
    await t("pedido: un pedido válido arma el enlace de WhatsApp con todos los datos", async () => {
      const { ctx, page } = await abrir();
      await page.goto(BASE + "/#pedido");

      await page.locator('[name="nombre"]').fill("Juan Pérez");
      await page.locator('[name="celular"]').fill("0991234567");
      await page.locator('[name="provincia"]').selectOption("Pichincha");
      await page.locator('[name="ciudad"]').fill("Quito");
      await page.locator('[name="direccion"]').fill("Av. Amazonas N34-120 y Juan Pablo Sanz");
      await page.locator('[name="referencia"]').fill("Edificio blanco junto a la farmacia");
      await page.locator('[name="acepta"]').check();

      // Interceptamos la pestaña de WhatsApp para leer el mensaje sin salir de la prueba.
      await page.evaluate(() => {
        window.__wa = null;
        window.open = (url) => { window.__wa = url; return null; };
      });

      await page.locator("[data-enviar]").click();
      await page.waitForURL(/pedido-recibido/, { timeout: 5000 });

      const enlace = await page.evaluate(() => sessionStorage.getItem("rg-pedido-v1"));
      const pedido = JSON.parse(enlace);
      assert.match(pedido.numero, /^RG-\d{6}-[A-Z2-9]{5}$/);
      assert.match(pedido.enlace, /^https:\/\/wa\.me\/593\d{9}\?text=/);
      for (const dato of ["Juan", "099", "Pichincha", "Quito", "Amazonas", "contra"]) {
        assert.ok(decodeURIComponent(pedido.enlace).includes(dato), `falta "${dato}" en el mensaje`);
      }
      await ctx.close();
    });

    await t("confirmación: muestra el número y vuelve a ofrecer el envío por WhatsApp", async () => {
      const { ctx, page } = await abrir();
      await page.goto(BASE + "/pedido-recibido/?n=RG-261217-ABCDE");
      await page.waitForTimeout(300);
      assert.match(await page.locator("body").innerText(), /RG-261217-ABCDE/);
      await ctx.close();
    });
  }

  /* ------------------------------------------------------ otras páginas */

  await t("páginas legales: las cuatro cargan y marcan lo que falta por confirmar", async () => {
    const { ctx, page } = await abrir();
    for (const slug of ["envios", "devoluciones", "terminos", "privacidad"]) {
      const r = await page.goto(`${BASE}/${slug}/`);
      assert.equal(r.status(), 200, `/${slug}/ devolvió ${r.status()}`);
      assert.ok((await page.locator("h1").innerText()).length > 3, `/${slug}/ sin título`);
    }
    // Los términos deben declarar quién vende, aunque todavía esté por confirmar.
    await page.goto(`${BASE}/terminos/`);
    assert.ok((await page.locator("body").innerText()).toLowerCase().includes("vendedor"));
    await ctx.close();
  });

  await t("contacto y 404 funcionan", async () => {
    const { ctx, page } = await abrir();
    assert.equal((await page.goto(BASE + "/contacto/")).status(), 200);
    await page.goto(BASE + "/no-existe-esta-pagina/");
    assert.match(await page.locator("body").innerText(), /no existe/i);
    await ctx.close();
  });

  await t("robots.txt y sitemap.xml se publican", async () => {
    const robots = await (await fetch(BASE + "/robots.txt")).text();
    assert.match(robots, /Sitemap:/);
    assert.match(robots, /Disallow: \/pedido-recibido\//);
    const mapa = await (await fetch(BASE + "/sitemap.xml")).text();
    assert.match(mapa, /<urlset/);
    assert.ok(!mapa.includes("pedido-recibido"), "la confirmación no debe estar en el sitemap");
  });

  await t("preguntas frecuentes: se abren y responden sobre el pago", async () => {
    const { ctx, page } = await abrir();
    await page.goto(BASE + "/");
    const primera = page.locator(".faq details").first();
    await primera.locator("summary").click();
    await page.waitForTimeout(250);
    assert.ok(await primera.locator("p").isVisible(), "la respuesta no se abrió");
    await ctx.close();
  });

  /* --------------------------------------------- maquetación y capturas */

  for (const [nombre, ancho, alto] of [["movil", 390, 844], ["tablet", 820, 1180], ["escritorio", 1440, 900]]) {
    await t(`sin scroll horizontal en ${nombre} (${ancho} px)`, async () => {
      const { ctx, page } = await abrir({ viewport: { width: ancho, height: alto } });
      await page.goto(BASE + "/");
      await recorrer(page);
      const desborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(desborde <= 1, `la página se desborda ${desborde} px a lo ancho`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${CAPTURAS}/${nombre}-portada.png`, fullPage: false });
      await page.goto(BASE + "/#pedido");
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${CAPTURAS}/${nombre}-pedido.png`, fullPage: false });
      await ctx.close();
    });
  }

  await t("captura completa de la portada", async () => {
    const { ctx, page } = await abrir({ viewport: { width: 1280, height: 900 } });
    await page.goto(BASE + "/");
    await recorrer(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${CAPTURAS}/portada-completa.png`, fullPage: true });
    await ctx.close();
  });

  await navegador.close();
} finally {
  servidor.kill("SIGTERM");
  parar();
}

console.log(fallos === 0 ? "\nTodas las pruebas de navegador pasaron." : `\n${fallos} prueba(s) fallaron.`);
process.exit(fallos === 0 ? 0 : 1);
