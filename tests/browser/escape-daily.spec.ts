import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { challenge, type CatalogueEntry } from '../../src/escape/daily';
import { solve } from '../../scripts/escape/solver';
import { place } from '../../src/escape/engine';
const catalogue = JSON.parse(readFileSync(new URL('../../src/escape/catalogue.json',import.meta.url),'utf8')) as CatalogueEntry[];
const today = Date.parse('2026-12-24T12:00:00Z');
async function put(page: Page,kind: string,col: number,row: number) {
  await page.locator(`[data-stock="${kind}"]`).tap();
  const p = await page.locator('#board').evaluate((node,v) => {
    const svg=node as SVGSVGElement, p=svg.createSVGPoint();
    p.x=v.col*40+(v.kind==='bridge'?40:20);p.y=v.row*40-20;
    const r=p.matrixTransform(svg.getScreenCTM()!);return {x:r.x,y:r.y};
  },{kind,col,row});
  await page.touchscreen.tap(p.x,p.y);
}
test.beforeEach(async({page})=>{ await page.clock.install({time:today}); await page.goto('/escape.html'); });
test('daily plan, attempts and active time survive reload; training stays independent',async({page})=>{
  await expect(page.locator('#level-subtitle')).toHaveText('2026-12-24 · UTC');
  const entry=challenge(today,catalogue as CatalogueEntry[]).entry;
  const solution=solve(entry.level).solutions[0]!;
  // Assemble supports in the order found by the solver, using a legal first object.
  const first=solution.find(i=>place(entry.level,entry.level.items,i.id,i.position))!;
  await put(page,first.kind,first.position!.col,first.position!.row);
  await expect(page.locator('#actions')).toHaveText('1');
  await page.clock.runFor(2500);
  await page.locator('#play').tap();
  await page.clock.runFor(9000);
  const attempts=await page.locator('#attempts').textContent();
  const timer=await page.locator('#timer').textContent();
  await page.reload();
  await expect(page.locator('#attempts')).toHaveText(attempts!);
  const seconds=(text:string)=>text.split(':').reduce((n,v)=>n*60+Number(v),0);
  const resumed=seconds((await page.locator('#timer').textContent())!);
  expect(resumed).toBeGreaterThanOrEqual(seconds(timer!));
  expect(resumed).toBeLessThan(seconds(timer!)+3);
  await expect(page.locator('#actions')).toHaveText('1');
  await page.locator('#training').tap();await page.locator('#random').tap();
  const saved=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
  await expect(page.locator('#escape')).toHaveAttribute('data-activity','training');
  await page.locator('#play').tap();await page.clock.runFor(9000);
  expect(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))).toEqual(saved);
  await page.locator('#daily').tap();await expect(page.locator('#actions')).toHaveText('1');
});
test('finished daily result survives reload and cannot be overwritten by reset',async({page})=>{
  const entry=challenge(today,catalogue as CatalogueEntry[]).entry;
  const solution=solve(entry.level).solutions[0]!;
  // Retry pending items until their supports exist. No developer solution is served.
  const pending=[...solution];
  for(let pass=0;pending.length && pass<6;pass++) for(const item of [...pending]) {
    const before=await page.locator('#actions').textContent();
    await put(page,item.kind,item.position!.col,item.position!.row);
    if(await page.locator('#actions').textContent()!==before) pending.splice(pending.indexOf(item),1);
    else await page.locator(`[data-stock="${item.kind}"]`).tap();
  }
  expect(pending).toHaveLength(0);
  await page.locator('#play').tap();await page.clock.runFor(9000);
  await expect(page.locator('#escape')).toHaveAttribute('data-mode','won');
  const result=await page.locator('#outcome-message').textContent();
  await page.reload();
  await expect(page.locator('#escape')).toHaveAttribute('data-mode','won');
  await expect(page.locator('#outcome-message')).toHaveText(result!);
  await expect(page.locator('#reset')).toBeDisabled();await expect(page.locator('#play')).toBeDisabled();
});
test('UTC rollover changes the shared challenge even during a simulation',async({page})=>{
  await page.clock.setSystemTime(new Date('2026-12-24T23:59:59Z'));
  await page.locator('#play').tap();await page.clock.runFor(2000);
  await expect(page.locator('#level-subtitle')).toHaveText('2026-12-25 · UTC');
  await expect(page.locator('#level-name')).toHaveText('Défi n° 2');
  await expect(page.locator('#attempts')).toHaveText('0');
  await expect(page.locator('#escape')).toHaveAttribute('data-mode','edit');
});
test('difficulty filtering, free selection and historical access',async({page})=>{
  await page.locator('#training').tap();
  for(const d of new Set(catalogue.map(e=>e.difficulty))) {
    await page.locator('#difficulty').selectOption(d);
    await expect(page.locator('#catalogue-level option')).toHaveCount(catalogue.filter(e=>e.difficulty===d).length);
  }
  const selected=catalogue[Number(await page.locator('#catalogue-level').inputValue())-4]!;
  await page.locator('#choose').tap();
  await expect(page.locator('#escape')).toHaveAttribute('data-activity','training');
  await expect(page.locator('#level-name')).toHaveText(selected.level.name);
  await expect(page.locator('#level-subtitle')).toHaveText(selected.level.subtitle);
  await page.locator('#training').tap();await page.locator('#random').tap();
  await expect(page.locator('#level-subtitle')).toHaveText(selected.level.subtitle);
  await page.locator('#historical').tap();
  await expect(page.getByRole('button',{name:'Niveau 4',exact:true})).toBeVisible();
});

test('hidden time is excluded and storage errors do not prevent playing',async({page})=>{
  await page.clock.runFor(2000);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  const paused=await page.locator('#timer').textContent();
  await page.clock.runFor(60000);
  await expect(page.locator('#timer')).toHaveText(paused!);
  await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'));});
  await expect(page.locator('#timer')).toHaveText(paused!);
  await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('Storage disabled');};});
  await page.reload();await page.clock.runFor(1100);
  await expect(page.locator('#message')).toContainText('Sauvegarde locale indisponible');
  await expect(page.locator('#play')).toBeEnabled();
});
test('daily remains entirely visible in small portrait screens',async({page})=>{
  for(const viewport of [{width:320,height:568},{width:375,height:667},{width:390,height:844}]) {
    await page.setViewportSize(viewport);
    expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height);
    for(const selector of ['#board','#inventory','#play','#game-nav']) {
      const box=(await page.locator(selector).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);expect(box.y+box.height).toBeLessThanOrEqual(viewport.height);
    }
  }
});
