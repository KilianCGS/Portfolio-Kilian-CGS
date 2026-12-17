import { expect, test, type Page } from '@playwright/test';

const corvusButton = (page: Page) => page.locator('.hotspot-corvus');
const frameOf = (page: Page) => page.locator('.scene .corvus-body').evaluate((element) => (element as HTMLElement).style.backgroundPosition);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-lang', 'es'));
});

test.describe('Corvus en la habitación', () => {
  test('está posado sobre la cama y tiene un botón accesible', async ({ page }) => {
    await page.goto('/');
    const sprite = page.locator('.scene .corvus');
    await expect(sprite).toBeVisible();
    await expect(corvusButton(page)).toHaveAccessibleName(/Hablar con Corvus/);
    // La cama ocupa la mitad izquierda de la habitación; Corvus debe quedar dentro de la escena y no tapar la luna.
    const room = (await page.locator('.scene').boundingBox())!;
    const bird = (await sprite.boundingBox())!;
    expect(bird.x).toBeGreaterThan(room.x);
    expect(bird.x + bird.width).toBeLessThan(room.x + room.width * 0.4);
    expect(bird.y).toBeGreaterThan(room.y + room.height * 0.5);
  });

  test('al pasar el ratón brilla y muestra «Hablar con Corvus»', async ({ page }) => {
    await page.goto('/');
    const label = corvusButton(page).locator('.label');
    await expect(label).toHaveCSS('opacity', '0');
    await corvusButton(page).hover();
    await expect(label).toHaveCSS('opacity', '1');
    await expect(label).toContainText('Hablar con Corvus');
    await expect(page.locator('.scene .corvus')).not.toHaveCSS('filter', 'none');
  });

  test('inclina la cabeza al acercarse el ratón', async ({ page }) => {
    await page.goto('/');
    const before = await frameOf(page);
    await corvusButton(page).hover();
    await expect.poll(() => frameOf(page)).not.toBe(before);
  });

  test('parpadea o se mueve por sí solo, sin cambiar de sitio', async ({ page }) => {
    test.setTimeout(30_000);
    await page.goto('/');
    const place = await page.locator('.scene .corvus').boundingBox();
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      seen.add(await frameOf(page));
      await page.waitForTimeout(250);
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(await page.locator('.scene .corvus').boundingBox()).toEqual(place);
  });

  test('con movimiento reducido se queda quieto', async ({ page }) => {
    test.setTimeout(30_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const first = await frameOf(page);
    await page.waitForTimeout(9000);
    expect(await frameOf(page)).toBe(first);
    await corvusButton(page).hover();
    expect(await frameOf(page)).toBe(first);
    await expect(page.locator('.scene .corvus-body')).toHaveCSS('animation-name', 'none');
  });
});

test.describe('Chat de Corvus', () => {
  test('se abre con el ratón, saluda y se cierra devolviendo el foco', async ({ page }) => {
    await page.goto('/');
    await corvusButton(page).click();
    await expect(page).toHaveURL(/\/cuervo$/);
    const dialog = page.getByRole('dialog', { name: 'Corvus' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Craa… Soy Corvus, el cuervo de Kilian. ¿Qué quieres saber sobre su trabajo?');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
    await expect(corvusButton(page)).toBeFocused();
  });

  test('se abre con el teclado', async ({ page }) => {
    await page.goto('/');
    for (let i = 0; i < 20 && !(await corvusButton(page).evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(corvusButton(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Corvus' })).toBeVisible();
  });

  test('responde a una pregunta sugerida con estado de espera y fuentes enlazadas', async ({ page }) => {
    await page.goto('/cuervo');
    await page.getByRole('button', { name: '¿Quién es Kilian?' }).click();
    const log = page.getByRole('log');
    await expect(log).toContainText('¿Quién es Kilian?');
    await expect(log).toContainText('Corvus está pensando…');
    await expect(log).toContainText('versión de prueba');
    await expect(log.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '/proyectos');
  });

  test('permite escribir una pregunta y enviarla con Enter; no envía vacío', async ({ page }) => {
    await page.goto('/cuervo');
    const send = page.getByRole('button', { name: 'Enviar' });
    await expect(send).toBeDisabled();
    await page.getByLabel('Tu pregunta para Corvus').fill('¿Qué experiencia tiene?');
    await page.getByLabel('Tu pregunta para Corvus').press('Enter');
    await expect(page.getByRole('log')).toContainText('¿Qué experiencia tiene?');
    await expect(page.getByLabel('Tu pregunta para Corvus')).toHaveValue('');
    await expect(page.getByLabel('Tu pregunta para Corvus')).toBeFocused();
  });

  test('limita la longitud de la pregunta', async ({ page }) => {
    await page.goto('/cuervo');
    const input = page.getByLabel('Tu pregunta para Corvus');
    await expect(input).toHaveAttribute('maxlength', '300');
  });

  test('conserva el historial al cerrar y volver a abrir, y respeta el idioma', async ({ page }) => {
    await page.goto('/');
    await corvusButton(page).click();
    await page.getByRole('button', { name: '¿Quién es Kilian?' }).click();
    await expect(page.getByRole('log')).toContainText('versión de prueba');
    await page.keyboard.press('Escape');
    await corvusButton(page).click();
    await expect(page.getByRole('log')).toContainText('¿Quién es Kilian?');
    await page.getByRole('dialog').getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('log')).toContainText("Caw… I'm Corvus, Kilian's raven.");
    await expect(page.getByRole('log')).toContainText('test version');
  });
});

test.describe('Diseño del chat', () => {
  test('cabecera con avatar, subtítulo, idioma y cierre visibles', async ({ page }) => {
    await page.goto('/cuervo');
    const dialog = page.getByRole('dialog', { name: 'Corvus' });
    await expect(dialog.locator('.raven-avatar img')).toHaveJSProperty('complete', true);
    await expect(dialog.getByText('Asistente del portfolio')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Español' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeVisible();
    await expect(dialog.locator('.raven-feather')).toHaveCount(2);
  });

  test('el teclado recorre idioma, cierre, preguntas sugeridas, campo y envío', async ({ page }) => {
    await page.goto('/cuervo');
    const order: string[] = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.replace('✕', '').trim() || document.activeElement?.tagName || ''));
    }
    const at = (name: string) => order.indexOf(name);
    expect(at('Español')).toBeGreaterThanOrEqual(0);
    expect(at('English')).toBe(at('Español') + 1);
    expect(at('Cerrar')).toBe(at('English') + 1);
    expect(at('¿Quién es Kilian?')).toBeGreaterThan(at('Cerrar'));
    expect(order.some((name) => name === 'INPUT' || name === 'Tu pregunta para Corvus' || name === '')).toBe(true);
  });

  test('móvil: sin desbordes horizontales y con el campo de escritura a la vista', async ({ browser }) => {
    for (const width of [320, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 640 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await page.addInitScript(() => localStorage.setItem('portfolio-lang', 'es'));
      await page.goto('/cuervo');
      const dialog = page.getByRole('dialog', { name: 'Corvus' });
      const box = (await dialog.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      expect(await page.locator('.panel-body').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      const input = (await page.getByLabel('Tu pregunta para Corvus').boundingBox())!;
      expect(input.y + input.height).toBeLessThanOrEqual(640);
      await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeVisible();
      await context.close();
    }
  });
});

test.describe('Corvus en móvil', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('tiene tarjeta propia, se puede tocar y abre el chat', async ({ page }) => {
    await page.goto('/');
    const card = corvusButton(page);
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    expect(box.width).toBeGreaterThan(300);
    expect(box.height).toBeGreaterThan(44);
    await expect(card.locator('.corvus')).toBeVisible();
    await expect(card.locator('.label')).toContainText('Hablar con Corvus');
    await card.tap();
    await expect(page.getByRole('dialog', { name: 'Corvus' })).toBeVisible();
  });
});

test('el resto del portfolio sigue funcionando', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Proyectos' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Proyectos' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('/sobre-mi');
  await expect(page.getByRole('dialog', { name: 'Sobre mí' })).toBeVisible();
});
