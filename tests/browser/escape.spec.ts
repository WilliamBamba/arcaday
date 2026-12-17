import { expect, test, type Page } from '@playwright/test';
import { solutions } from '../fixtures/escape';

const mode = (page: Page, value: string) => expect(page.locator('#escape')).toHaveAttribute('data-mode', value, { timeout: 9000 });
const start = (page: Page) => page.getByRole('button', { name: /PLAY Lancer/ }).tap();
const stock = (page: Page, kind: string) => page.locator(`[data-stock="${kind}"]`);
const object = (page: Page, id: string) => page.locator(`#objects [data-item="${id}"]`);
const world = (page: Page, x: number, y: number) => page.locator('#board').evaluate((node, point) => {
  const svg = node as SVGSVGElement;
  const p = svg.createSVGPoint(); p.x = point.x; p.y = point.y;
  const result = p.matrixTransform(svg.getScreenCTM()!);
  return { x: result.x, y: result.y };
}, { x, y });
async function center(page: Page, id: string) {
  const item = object(page, id);
  const box = await (await item.count() ? item : stock(page, id.split('-')[0]!)).boundingBox();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
}
async function destination(page: Page, id: string, col: number, row: number) {
  const item = object(page, id);
  // Preserve the actual grab point when repositioning a placed instance.
  if (await item.count()) {
    const from = await center(page, id);
    return item.evaluate((node, args) => {
      const svg = document.querySelector<SVGSVGElement>('#board')!;
      const p = svg.createSVGPoint(); p.x = args.from.x; p.y = args.from.y;
      const grab = p.matrixTransform(svg.getScreenCTM()!.inverse());
      const transform = (node as SVGGraphicsElement).transform.baseVal.consolidate()!.matrix;
      p.x = args.col * 40 + grab.x - transform.e;
      p.y = args.row * 40 + grab.y - transform.f;
      const result = p.matrixTransform(svg.getScreenCTM()!);
      return { x: result.x, y: result.y };
    }, { from, col, row });
  }
  return world(page, col * 40 + (id.startsWith('bridge') ? 40 : 20), row * 40 - 20);
}
async function move(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 }); await page.mouse.up();
}
async function put(page: Page, id: string, col: number, row: number) {
  await move(page, await center(page, id), await destination(page, id, col, row));
}
async function solve(page: Page, index: number) {
  await page.getByRole('button', { name: `Niveau ${index + 1}`, exact: true }).tap();
  for (const [id, p] of solutions[index]!) await put(page, id, p.col, p.row);
}

test.beforeEach(async ({ page }) => { await page.goto('/escape.html'); });

for (const index of [0, 1, 2, 3]) test(`level ${index + 1} is solvable with direct dragging and PLAY`, async ({ page }) => {
  await solve(page, index);
  await expect(page.locator('#actions')).toHaveText(String(solutions[index]!.length));
  await expect(page.locator('[data-col], #targets, .placement')).toHaveCount(0);
  await start(page); await mode(page, 'won');
});

test('idle hero, failed route and unchanged preparation after retry', async ({ page }) => {
  const original = await page.locator('#hero').getAttribute('transform');
  await page.waitForTimeout(100);
  await expect(page.locator('#hero')).toHaveAttribute('transform', original!);
  await start(page); await mode(page, 'lost');
  await page.getByRole('button', { name: /MODIFIER/ }).tap();
  await expect(object(page, 'crate')).toHaveAttribute('transform', 'translate(120 280)');
  await put(page, 'crate', 1, 4); await start(page); await mode(page, 'won');
  await expect(page.locator('#attempts')).toHaveText('2');
});

test('simulation locks editing and navigation; failure preserves a losing legal plan', async ({ page }) => {
  await page.getByRole('button', { name: 'Niveau 3', exact: true }).tap();
  await put(page, 'crate', 1, 4); await put(page, 'bridge', 4, 7); await put(page, 'spring', 3, 7);
  await start(page);
  await expect(page.getByRole('button', { name: 'Niveau 4', exact: true })).toBeDisabled();
  await expect(stock(page, 'spring')).toBeDisabled();
  await expect(page.locator('#reset')).toBeDisabled();
  await object(page, 'crate').dispatchEvent('pointerdown', { pointerId: 7, isPrimary: true, button: 0 });
  await mode(page, 'lost'); await page.getByRole('button', { name: /MODIFIER/ }).tap();
  await expect(object(page, 'bridge')).toHaveAttribute('transform', 'translate(160 280)');
  await put(page, 'spring', 4, 7); await start(page); await mode(page, 'won');
});

test('six copies: stock depletion, recovery by dragging, replacement, undo and reset', async ({ page }) => {
  await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 2 disponibles sur 2');
  await put(page, 'crate-1', 5, 8); await put(page, 'crate-2', 8, 8);
  await expect(stock(page, 'crate')).toBeDisabled();
  await expect(page.locator('#objects [data-item^="crate"]')).toHaveCount(2);
  const box = (await page.locator('#inventory').boundingBox())!;
  await move(page, await center(page, 'crate-1'), { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  await expect(object(page, 'crate-1')).toHaveCount(0);
  await expect(object(page, 'crate-2')).toHaveAttribute('transform', 'translate(320 320)');
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 1 disponibles sur 2');
  await put(page, 'crate-1', 5, 8);
  await expect(page.locator('#objects [data-item^="crate"]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Annuler la dernière action', exact: true }).tap();
  await expect(object(page, 'crate-1')).toHaveCount(0);
  await page.locator('#reset').tap();
  await expect(page.locator('#objects [data-item]')).toHaveCount(0);
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 2 disponibles sur 2');
});

test('overlap, crate on spring, unsupported and out-of-board drops restore source and stock', async ({ page }) => {
  await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
  await put(page, 'crate-1', 5, 8);
  await put(page, 'crate-2', 5, 8);
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 1 disponibles sur 2');
  await put(page, 'spring-1', 2, 9); await put(page, 'crate-2', 2, 9);
  await expect(object(page, 'crate-2')).toHaveCount(0);
  await put(page, 'crate-1', 3, 4);
  await expect(object(page, 'crate-1')).toHaveAttribute('transform', 'translate(200 320)');
  const playBox = (await page.locator('#play').boundingBox())!;
  await move(page, await center(page, 'crate-1'), { x: playBox.x + 20, y: playBox.y + 20 });
  await mode(page, 'edit');
  await expect(object(page, 'crate-1')).toHaveAttribute('transform', 'translate(200 320)');
  await expect(page.locator('#actions')).toHaveText('2');
  await expect(page.locator('#objects .dragging')).toHaveCount(0);
});

test('support cannot be recovered while occupied, then returns once dependents are removed', async ({ page }) => {
  await solve(page, 3);
  await object(page, 'crate-1').tap(); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await expect(page.locator('#message')).toContainText('Impossible ici');
  await expect(object(page, 'crate-1')).toHaveCount(1);
  await object(page, 'spring-2').tap(); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await object(page, 'bridge-2').tap(); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await object(page, 'crate-1').tap(); await page.getByRole('button', { name: 'Ranger', exact: true }).tap();
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 1 disponibles sur 2');
});

test('navigation keeps each plan; hiding the page pauses the same attempt', async ({ page }) => {
  await put(page, 'crate', 1, 4);
  await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
  await expect(page.locator('#actions')).toHaveText('0');
  await page.getByRole('button', { name: 'Niveau 1', exact: true }).tap();
  await expect(object(page, 'crate')).toHaveAttribute('transform', 'translate(40 160)');
  await start(page); await page.waitForTimeout(200);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const paused = await page.locator('#hero').getAttribute('transform');
  await page.waitForTimeout(150); await expect(page.locator('#hero')).toHaveAttribute('transform', paused!);
  await page.evaluate(() => { Reflect.deleteProperty(document, 'hidden'); document.dispatchEvent(new Event('visibilitychange')); });
  await mode(page, 'won'); await expect(page.locator('#attempts')).toHaveText('1');
});

test('cancelled gestures never consume stock or change the plan', async ({ page }) => {
  await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
  for (const event of ['pointercancel', 'lostpointercapture', 'blur', 'resize']) {
    const from = await center(page, 'crate-1'), to = await destination(page, 'crate-1', 5, 8);
    await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 5 });
    if (event === 'blur' || event === 'resize') await page.evaluate(name => window.dispatchEvent(new Event(name)), event);
    else await page.locator('#escape').dispatchEvent(event);
    await page.mouse.up();
    await expect(page.locator('#ghost')).toBeEmpty();
    await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 2 disponibles sur 2');
    await expect(page.locator('#actions')).toHaveText('0');
  }
});

test('native single-finger inventory drags, invalid drop, recovery and repositioning', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Native touch drag uses CDP; pointer drags also run in WebKit.');
  await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
  const client = await context.newCDPSession(page);
  async function touch(from: { x: number; y: number }, to: { x: number; y: number }) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...from, id: 1 }] });
    for (let n = 1; n <= 10; n++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * n / 10, y: from.y + (to.y - from.y) * n / 10, id: 1 }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await touch(await center(page, 'crate-1'), await destination(page, 'crate-1', 5, 8));
  await touch(await center(page, 'crate-2'), await destination(page, 'crate-2', 5, 8));
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 1 disponibles sur 2');
  await touch(await center(page, 'crate-1'), await destination(page, 'crate-1', 8, 8));
  await expect(object(page, 'crate-1')).toHaveAttribute('transform', 'translate(320 320)');
  const box = (await page.locator('#inventory').boundingBox())!;
  await touch(await center(page, 'crate-1'), { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  await expect(stock(page, 'crate')).toHaveAccessibleName('Caisse : 2 disponibles sur 2');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('PLAY accepts the first native tap immediately after a drag', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Native touch drag uses CDP.');
  const client = await context.newCDPSession(page);
  const from = await center(page, 'crate'), to = await destination(page, 'crate', 1, 4);
  const play = (await page.locator('#play').boundingBox())!;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...from, id: 1 }] });
  for (let n = 1; n <= 10; n++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * n / 10, y: from.y + (to.y - from.y) * n / 10, id: 1 }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  // No timeout or intermediate assertions: catch browsers swallowing this tap.
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: play.x + play.width / 2, y: play.y + play.height / 2, id: 1 }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await mode(page, 'won');
  await expect(page.locator('#attempts')).toHaveText('1');
});

test('four levels, inventory and PLAY remain visible on small portrait screens', async ({ page }) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 430, height: 932 }]) {
    await page.setViewportSize(viewport);
    await page.getByRole('button', { name: 'Niveau 4', exact: true }).tap();
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
    expect(dimensions.width).toBeLessThanOrEqual(viewport.width);
    expect(dimensions.height).toBeLessThanOrEqual(viewport.height);
    for (const selector of ['#board', '#inventory', '#play', '.levels']) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
    await put(page, 'crate-1', 5, 8);
    await expect(object(page, 'crate-1')).toHaveAttribute('transform', 'translate(200 320)');
    const hit = (await object(page, 'crate-1').locator('.object-hit').boundingBox())!;
    expect(hit.width).toBeGreaterThanOrEqual(43.9); expect(hit.height).toBeGreaterThanOrEqual(43.9);
    await expect(page.locator('[data-col], #targets, .placement')).toHaveCount(0);
    await page.locator('#reset').tap();
  }
});

test('rules explain free dragging and recovery without showing destinations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Règles du jeu', exact: true }).tap();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('récupérer');
  await page.getByRole('button', { name: 'À moi de jouer' }).tap();
  await object(page, 'crate').tap();
  await expect(page.locator('[data-col], #targets, .placement')).toHaveCount(0);
  await expect(page.locator('#message')).not.toContainText('pointillée');
});
