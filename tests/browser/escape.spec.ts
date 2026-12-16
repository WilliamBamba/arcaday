import { expect, test, type Page } from '@playwright/test';

const select = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).tap();
const put = async (page: Page, name: string, col: number, row: number) => {
  await select(page, name);
  await page.getByRole('button', { name: `Placer ${name} colonne ${col + 1}, hauteur ${row}`, exact: true }).tap();
};
const start = (page: Page) => page.getByRole('button', { name: /PLAY Lancer/ }).tap();
const mode = (page: Page, value: string) => expect(page.locator('#escape')).toHaveAttribute('data-mode', value, { timeout: 8000 });
async function solve(page: Page, level: number) {
  if (level !== 1) await page.getByRole('button', { name: `Niveau ${level}`, exact: true }).tap();
  if (level !== 2) await put(page, 'Caisse', 1, 4);
  if (level > 1) { await put(page, 'Pont', level === 2 ? 2 : 4, 7); await put(page, 'Trampoline', 4, 7); }
}
const world = (page: Page, x: number, y: number) => page.locator('#board').evaluate((node, point) => {
  const svg = node as SVGSVGElement;
  const p = svg.createSVGPoint(); p.x = point.x; p.y = point.y;
  const result = p.matrixTransform(svg.getScreenCTM()!);
  return { x: result.x, y: result.y };
}, { x, y });

test.beforeEach(async ({ page }) => { await page.goto('/escape.html'); });

test('idle hero, failed route, preserved configuration and successful retry', async ({ page }) => {
  const original = await page.locator('#hero').getAttribute('transform');
  await page.waitForTimeout(150);
  await expect(page.locator('#hero')).toHaveAttribute('transform', original!);
  await start(page); await mode(page, 'lost');
  await expect(page.locator('#outcome-message')).toContainText('caisse');
  await expect(page.locator('#attempts')).toHaveText('1');
  await page.getByRole('button', { name: /MODIFIER/ }).tap();
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(120 280)');
  await solve(page, 1); await start(page); await mode(page, 'won');
  await expect(page.locator('#attempts')).toHaveText('2');
  await expect(page.locator('#actions')).toHaveText('1');
});

for (const level of [2, 3]) test(`level ${level} is solvable using only touch preparation and PLAY`, async ({ page }) => {
  await solve(page, level);
  await expect(page.locator('#actions')).toHaveText(String(level));
  await start(page); await mode(page, 'won');
  await expect(page.locator('#outcome-title')).toHaveText('La voie est libre !');
});

test('wrong takeoff fails, editing preserves the bridge and moving the spring solves it', async ({ page }) => {
  await page.getByRole('button', { name: 'Niveau 3', exact: true }).tap();
  await put(page, 'Caisse', 1, 4); await put(page, 'Pont', 4, 7); await put(page, 'Trampoline', 3, 7);
  await start(page); await mode(page, 'lost');
  await page.getByRole('button', { name: /MODIFIER/ }).tap();
  await expect(page.locator('#objects [data-item="bridge"]')).toHaveAttribute('transform', 'translate(160 280)');
  await put(page, 'Trampoline', 4, 7); await start(page); await mode(page, 'won');
});

test('simulation locks inventory, placements and level navigation, then unlocks for retry', async ({ page }) => {
  await put(page, 'Caisse', 1, 4); await start(page);
  await expect(page.getByRole('button', { name: 'Niveau 2', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Caisse', exact: true })).toBeDisabled();
  await expect(page.locator('#reset')).toBeDisabled();
  await expect(page.locator('[data-col]')).toHaveCount(0);
  // Synthetic input cannot move an object once simulation has started.
  await page.locator('#objects [data-item="crate"]').dispatchEvent('pointerdown', { pointerId: 7, isPrimary: true, button: 0 });
  await expect(page.locator('#actions')).toHaveText('1');
  await mode(page, 'won');
  await page.getByRole('button', { name: /MODIFIER/ }).tap();
  await expect(page.getByRole('button', { name: 'Caisse', exact: true })).toBeEnabled();
});

test('limited inventory, occupied support protection, return, undo and reset', async ({ page }) => {
  await solve(page, 3);
  await expect(page.locator('#objects [data-item="bridge"]')).toHaveCount(1);
  await select(page, 'Pont'); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await expect(page.locator('#message')).toContainText('Retirez d’abord');
  await expect(page.locator('#objects [data-item="bridge"]')).toHaveCount(1);
  await select(page, 'Trampoline'); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await expect(page.locator('#objects [data-item="spring"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Annuler la dernière action', exact: true }).tap();
  await expect(page.locator('#objects [data-item="spring"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Réinitialiser la disposition', exact: true }).tap();
  await expect(page.locator('#objects [data-item="bridge"]')).toHaveCount(0);
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(80 280)');
  await expect(page.locator('#actions')).toHaveText('6');
});

test('navigation keeps each level’s preparation and counters independently', async ({ page }) => {
  await put(page, 'Caisse', 1, 4);
  await page.getByRole('button', { name: 'Niveau 2', exact: true }).tap();
  await expect(page.locator('#actions')).toHaveText('0');
  await put(page, 'Pont', 2, 7);
  await page.getByRole('button', { name: 'Niveau 1', exact: true }).tap();
  await expect(page.locator('#actions')).toHaveText('1');
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(40 160)');
});

test('hiding the page pauses the route and resuming completes the same attempt', async ({ page }) => {
  await solve(page, 1); await start(page);
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const paused = await page.locator('#hero').getAttribute('transform');
  await page.waitForTimeout(200);
  await expect(page.locator('#hero')).toHaveAttribute('transform', paused!);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await mode(page, 'won');
  await expect(page.locator('#attempts')).toHaveText('1');
});

test('drag from inventory and from the board; invalid and cancelled drags preserve configuration', async ({ page }) => {
  const source = await page.getByRole('button', { name: 'Caisse', exact: true }).boundingBox();
  const target = await world(page, 60, 140);
  await page.mouse.move(source!.x + source!.width / 2, source!.y + source!.height / 2);
  await page.mouse.down(); await page.mouse.move(target.x, target.y, { steps: 12 }); await page.mouse.up();
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(40 160)');
  await expect(page.locator('#actions')).toHaveText('1');
  const invalid = await world(page, 180, 120);
  await page.mouse.move(target.x, target.y); await page.mouse.down(); await page.mouse.move(invalid.x, invalid.y, { steps: 10 }); await page.mouse.up();
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(40 160)');
  // Clear selection by keyboard so the object can be grabbed directly again.
  await page.keyboard.press('Escape');
  await page.mouse.move(target.x, target.y); await page.mouse.down(); await page.mouse.move(invalid.x, invalid.y, { steps: 10 });
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.mouse.up();
  await expect(page.locator('#ghost')).toBeEmpty();
  await expect(page.locator('#actions')).toHaveText('1');
  await page.keyboard.press('Escape');
  const other = await world(page, 100, 140);
  await page.mouse.move(target.x, target.y); await page.mouse.down(); await page.mouse.move(other.x, other.y, { steps: 10 }); await page.mouse.up();
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(80 160)');
});

test('real one-finger touch drag moves the crate without page scroll', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'CDP provides native touch drag only in Chromium; WebKit covers touch taps and pointer drag separately.');
  const client = await context.newCDPSession(page);
  const from = await world(page, 140, 260); const to = await world(page, 60, 140);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...from, id: 1 }] });
  for (let n = 1; n <= 10; n++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * n / 10, y: from.y + (to.y - from.y) * n / 10, id: 1 }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('#objects [data-item="crate"]')).toHaveAttribute('transform', 'translate(40 160)');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('small portrait screens keep the complete level, inventory and PLAY visible', async ({ page }) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 430, height: 932 }]) {
    await page.setViewportSize(viewport);
    await page.getByRole('button', { name: 'Niveau 3', exact: true }).tap();
    await select(page, 'Trampoline');
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
    expect(dimensions.width).toBeLessThanOrEqual(viewport.width);
    expect(dimensions.height).toBeLessThanOrEqual(viewport.height);
    for (const selector of ['#board', '#inventory', '#play']) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
    const top = await world(page, 0, 100); const bottom = await world(page, 320, 360);
    expect(top.y).toBeGreaterThan(0); expect(bottom.y).toBeLessThan(viewport.height);
    await expect(page.getByRole('button', { name: 'Gauche', exact: true })).toHaveCount(0);
  }
});

test('keyboard preparation, accessible rules and reduced-motion mode', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Règles du jeu', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'À moi de jouer' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Caisse', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Placer Caisse colonne 2, hauteur 4', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#actions')).toHaveText('1');
});
