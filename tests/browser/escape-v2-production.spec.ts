import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {place} from '../../src/escape/v2/placement';
import type {Item,Level} from '../../src/escape/v2/model';
const report=JSON.parse(readFileSync('data/escape/v2/production-audit.json','utf8')) as {levels:{level:Level;audit:{solutions:Item[][]};quality:{difficulty:string;droppedTool:boolean}}[]};
async function put(page:Page,item:Item,drag:boolean){
 const stock=page.locator(`[data-stock="${item.kind}"]`);
 const to=await page.locator('#board').evaluate((node,item)=>{const s=node as SVGSVGElement,p=s.createSVGPoint();p.x=(item.position!.col+(item.kind==='bridge'?1:.5))*40;p.y=(item.position!.row-.5)*40;const v=p.matrixTransform(s.getScreenCTM()!);return{x:v.x,y:v.y};},item);
 if(drag){const b=(await stock.boundingBox())!;await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:9});await page.mouse.up();}
 else{await stock.tap();await page.touchscreen.tap(to.x,to.y);}
}
const picks=[...new Set([report.levels.findIndex(e=>e.level.wrapX),report.levels.findIndex(e=>e.level.exit),report.levels.findIndex(e=>e.quality.droppedTool)])].filter(i=>i>=0);
for(const idx of picks)test(`production ${idx}: preparation survives reload, both gestures, autonomous win`,async({page})=>{
 const entry=report.levels[idx]!,l=entry.level;
 await page.goto('/escape-v2.html');await page.locator('#collection').selectOption('catalogue');await page.locator('#difficulty').selectOption('Toutes');await page.locator('#level-select').selectOption(String(10+idx));
 let items=l.items;const pending=[...entry.audit.solutions[0]!];
 for(let pass=0;pass<l.items.length;pass++)for(const item of [...pending]){const next=place(l,items,item.id,item.position);if(next&&next.filter(i=>i.position).length===items.filter(i=>i.position).length+1){await put(page,item,pass%2===0&&item.kind!=='spring');items=next;pending.splice(pending.indexOf(item),1);}}
 expect(pending).toHaveLength(0);await expect(page.locator('#actions')).toHaveText(String(l.items.length));
 await page.reload();await expect(page.locator('#level-select')).toHaveValue(String(10+idx));await expect(page.locator('#objects [data-item]')).toHaveCount(l.items.length);
 if(l.wrapX)await expect(page.locator('#theme')).toContainText('CIRCULAIRE');
 await page.locator('#play').tap();await expect(page.locator('#collection')).toBeDisabled();await expect(page.locator('#escape')).toHaveAttribute('data-mode','won',{timeout:31000});
 await page.reload();await expect(page.locator('#attempts')).toHaveText('1');await expect(page.locator('#level-select option:checked')).toContainText('✓');
 await expect(page.locator('#objects [data-item]')).toHaveCount(l.items.length);
});
test('difficulty navigation and V1 storage remain independent',async({page})=>{
 await page.goto('/escape-v2.html');await page.evaluate(()=>localStorage.setItem('v1-sentinel','unchanged'));
 for(const difficulty of [...new Set(report.levels.map(e=>e.quality.difficulty))]){
  await page.locator('#difficulty').selectOption(difficulty);
  expect(await page.locator('#level-select option').count()).toBe(report.levels.filter(e=>e.quality.difficulty===difficulty).length);
  await page.locator('#next').tap();await expect(page.locator('#difficulty')).toHaveValue(difficulty);
 }
 await page.locator('#collection').selectOption('history');await expect(page.locator('#level-select option')).toHaveCount(10);await expect(page.locator('#difficulty')).toBeDisabled();
 expect(await page.evaluate(()=>localStorage.getItem('v1-sentinel'))).toBe('unchanged');
});
