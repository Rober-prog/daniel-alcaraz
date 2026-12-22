import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function chooseTime(page: Page) {
  const buttons = page.locator('.date-strip button');
  for (let i = 0; i < 7; i++) {
    await buttons.nth(i).click();
    if (await page.locator('.time-slots button').count()) {
      await page.locator('.time-slots button').first().click();
      return;
    }
  }
  throw new Error('No demo availability in next week');
}

test('landing opens at the cover, preserves section navigation and has no star ornaments', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/#galeria');
  await expect(page).toHaveURL('http://127.0.0.1:4173/');
  await expect(page.locator('.hero h1')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('.hero-art img')).toHaveCount(0);
  await expect(page.locator('.hero-art svg[role="img"]')).toBeVisible();
  await expect(page.locator('.philosophy-art img')).toHaveCount(0);
  await expect(page.locator('.philosophy-art svg[role="img"]')).toHaveCount(1);
  await expect(page.locator('.salon-visual img')).toHaveAttribute(
    'src',
    '/images/daniel-alcaraz.png',
  );
  await expect(page.locator('.gallery-item img')).toHaveCount(6);
  await expect(page.locator('body')).not.toContainText(/[✳✱★✦*]/);
  await expect(page.locator('.lucide-sparkles')).toHaveCount(0);
  await expect(page.locator('img[src*="study-"]')).toHaveCount(0);
  await page.locator('.desktop-nav').getByRole('link', { name: 'Galería', exact: true }).click();
  await expect(page).toHaveURL(/#galeria$/);
  await expect(page.locator('#galeria h2')).toBeInViewport();
  await page.reload();
  await expect(page).toHaveURL('http://127.0.0.1:4173/');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await page.locator('.footer .brand').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goto('/reservar');
  await expect(page.locator('.booking-aside img')).toHaveCount(0);
  await expect(page.locator('.booking-aside svg[role="img"]')).toBeVisible();
});
test('complete booking, reload, edit, notification simulation and cancellation', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1:4173')) requests.push(r.url());
  });
  await page.goto('/reservar');
  await page.getByRole('button', { name: /Corte y estilo/ }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await chooseTime(page);
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Rellenar datos ficticios' }).click();
  await page.getByLabel('Quiero simular').check();
  await page.getByLabel('Confirmo que').check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar reserva simulada' }).click();
  await expect(page.getByRole('heading', { name: 'Reserva simulada', exact: true })).toBeVisible();
  const url = page.url();
  await page.reload();
  await expect(page.getByText('Demo', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Modificar', exact: true }).click();
  await page.getByRole('button', { name: /Coloración/ }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await chooseTime(page);
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByLabel('Confirmo que').check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar cambios simulados' }).click();
  await expect(page.getByRole('heading', { name: 'Reserva simulada', exact: true })).toBeVisible();
  await expect(page.locator('.booking-summary')).toContainText('Coloración');
  await page.getByRole('link', { name: 'Ver en la agenda demo' }).click();
  await page.getByRole('button', { name: 'Adelantar 24 h' }).click();
  await page.getByRole('button', { name: 'Simular envío' }).click();
  const notifications = await page.locator('.notification-item').count();
  await page.getByRole('button', { name: 'Simular envío' }).click();
  expect(await page.locator('.notification-item').count()).toBe(notifications);
  await page.goto(url);
  await page.getByRole('button', { name: 'Cancelar reserva', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, cancelar cita' }).click();
  await expect(page.getByRole('heading', { name: 'Reserva cancelada' })).toBeVisible();
  expect(requests).toEqual([]);
});
test('mobile menu keyboard, gallery lightbox and Catalan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menú', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Menú', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'CA', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'El teu cabell.La teva essència.',
  );
  await page.getByRole('button', { name: 'Color', exact: true }).click();
  await expect(page.locator('.gallery-item')).toHaveCount(3);
  await page.locator('.gallery-item').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute(
    'src',
    '/images/trabajo1.webp',
  );
  await page.getByRole('dialog').getByRole('button', { name: 'Continua', exact: true }).click();
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute(
    'src',
    '/images/trabajo2.webp',
  );
  await page.getByRole('dialog').getByRole('button', { name: 'Continua', exact: true }).click();
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute(
    'src',
    '/images/trabajo5.png',
  );
  await page.getByRole('dialog').getByRole('button', { name: 'Continua', exact: true }).click();
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute(
    'src',
    '/images/trabajo1.webp',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Saló', exact: true }).click();
  await expect(page.locator('.gallery-item')).toHaveCount(1);
  await expect(page.locator('.gallery-item img')).toHaveAttribute('src', '/images/salon1.webp');
  await page.goto('/reservar');
  await expect(page.getByRole('heading', { name: 'Què necessita el teu cabell?' })).toBeVisible();
  await page.getByRole('button', { name: /Tall i estil/ }).click();
  await page.getByRole('button', { name: 'Continua', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Amb qui t’agradaria?' })).toBeVisible();
});
test('agenda blocks, terminal states, filters, week and reset', async ({ page }) => {
  await page.goto('/demo/agenda');
  await page.getByRole('button', { name: 'Semana', exact: true }).click();
  await expect(page.locator('.agenda-day')).toHaveCount(7);
  await page.getByRole('button', { name: 'Día', exact: true }).click();
  await page.getByRole('button', { name: 'Bloquear horario' }).click();
  const future = new Date(Date.now() + 86400000 * 10).toISOString().slice(0, 10);
  await page.getByLabel('Fecha', { exact: true }).last().fill(future);
  await page.getByRole('button', { name: 'Guardar bloqueo' }).click();
  await expect(page.locator('.closures-panel')).toContainText('Bloqueos');
  await page.getByRole('button', { name: 'Quitar bloqueo' }).click();
  await expect(page.locator('.closures-panel')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reiniciar demo', exact: true }).click();
  await page.getByRole('button', { name: 'Conservar datos' }).click();
  await page.getByRole('button', { name: 'Reiniciar demo', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, reiniciar demo' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const bookings = await page.evaluate(
    () => JSON.parse(localStorage.getItem('da-demo-v1')!).bookings,
  );
  const first = bookings[0];
  await page.getByLabel('Fecha', { exact: true }).fill(first.startUtc.slice(0, 10));
  await page.getByRole('button', { name: 'Marcar completada' }).first().click();
  await expect(page.locator('.appointment-card.completed')).toHaveCount(1);
  await page.getByLabel('Filtrar estado').selectOption('completed');
  await expect(page.locator('.appointment-card')).toHaveCount(1);
  await page.getByLabel('Filtrar estado').selectOption('');
});
test('responsive pages and screenshots', async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/reservar', '/demo/agenda', '/privacidad']) {
      await page.goto(path);
      await page.locator('h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        `${path} at ${width}px`,
      ).toBe(true);
      await page.getByRole('button', { name: 'CA', exact: true }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        `${path} CA at ${width}px`,
      ).toBe(true);
      await page.getByRole('button', { name: 'ES', exact: true }).click();
    }
  }
  for (const [width, height, path, name] of [
    [1440, 1000, '/', 'home-desktop'],
    [1440, 1000, '/demo/agenda', 'agenda-desktop'],
    [390, 844, '/', 'home-mobile'],
    [390, 844, '/reservar', 'booking-mobile'],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    await page.locator('h1').waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager';
          return img.decode().catch(() => {});
        }),
      );
    });
    await page.screenshot({
      path: `docs/screenshots/${name}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  }
  expect(errors).toEqual([]);
});
test('automated WCAG AA checks on public, booking and management screens', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/reservar', '/demo/agenda', '/privacidad']) {
      await page.goto(path);
      await page.locator('h1').waitFor();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect
        .soft(
          results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
          `${path} ${width}px`,
        )
        .toEqual([]);
    }
  }
});
