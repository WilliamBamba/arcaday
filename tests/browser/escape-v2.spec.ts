import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Audit} from '../../scripts/escape/v2/solver';
const proof=JSON.parse(readFileSync('data/escape/v2/audit.json','utf8')) as {levels:{level:Level;audit:Audit}[]};
import type {Item,Level} from '../../src/escape/v2/model';
import {place} from '../../src/escape/v2/placement';
const world=(page:Page,x:number,y:number)=>page.locator('#board').evaluate((n,p)=>{const s=n as SVGSVGElement,q=s.createSVGPoint();q.x=p.x*40;q.y=p.y*40;const r=q.matrixTransform(s.getScreenCTM()!);return{x:r.x,y:r.y};},{x,y});
async function put(page:Page,i:Item,drag=false){
 const stock=page.locator(`[data-stock="${i.kind}"]`),p=i.position!;
 const to=await world(page,p.col+(i.kind==='bridge'?1:.5),p.row-.5);
 if(drag){const b=(await stock.boundingBox())!;await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:10});await page.mouse.up();}
 else {await stock.tap();await page.touchscreen.tap(to.x,to.y);}
}
function ordered(index:number){const entry=proof.levels[index]!,l=entry.level as Level;let items=l.items as Item[];const pending=[...entry.audit.solutions[0]!] as Item[],result:Item[]=[];
 for(let pass=0;pass<l.items.length;pass++)for(const i of [...pending]){const next=place(l,items,i.id,i.position);if(next&&next.filter(i=>i.position).length===items.filter(i=>i.position).length+1){items=next;result.push(i);pending.splice(pending.indexOf(i),1);}}return result;
}
for(let i=0;i<10;i++)test(`V2 ${i+1}: ${i%2?'drag':'tap'} plan and autonomous victory`,async({page})=>{
 await page.goto('/escape-v2.html?level='+i);
 for(const item of ordered(i))await put(page,item,i%2===1);
 await expect(page.locator('#actions')).toHaveText(String(ordered(i).length));
 await page.locator('#play').tap();await expect(page.locator('#level-select')).toBeDisabled();
 await expect(page.locator('#escape')).toHaveAttribute('data-mode','won',{timeout:31000});
 await page.locator('#play').tap();await expect(page.locator('#objects [data-item]')).toHaveCount(ordered(i).length);
});
test('direct selection, dependent recovery, undo, invalid placement and sub-cell drag',async({page})=>{
 await page.goto('/escape-v2.html?level=6');for(const i of ordered(6))await put(page,i);
 const offset=9-proof.levels[6]!.audit.solutions[0]!.find(i=>i.kind==='metal')!.position!.row;
 const tap=async(x:number,y:number)=>{const p=await world(page,x,y>0?y-offset:y);await page.touchscreen.tap(p.x,p.y);};
 await tap(4.5,8.5);await expect(page.locator('[data-item="metal-0"]')).toHaveClass(/selected/);
 await tap(5.5,8.03);await expect(page.locator('[data-item="bridge-1"]')).toHaveClass(/selected/);
 await tap(5.5,7.7);await expect(page.locator('[data-item="spring-2"]')).toHaveClass(/selected/);
 await tap(4.5,8.5);await page.locator('#return').tap();
 await expect(page.locator('#objects [data-item]')).toHaveCount(1);
 await page.locator('#undo').tap();await expect(page.locator('#objects [data-item]')).toHaveCount(4);
 const from=await world(page,4.5,8.5-offset);await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(from.x+9,from.y);
 const first=await page.locator('#ghost g').getAttribute('style');await page.mouse.move(from.x+12,from.y+1);expect(await page.locator('#ghost g').getAttribute('style')).not.toBe(first);
 await page.mouse.move(1,1);await page.mouse.up();await expect(page.locator('#objects [data-item]')).toHaveCount(4);
 await expect(page.locator('#ghost g')).toHaveCount(0);
 await page.locator('#reset').tap();await page.locator('[data-stock="metal"]').tap();await tap(0,0);
 await expect(page.locator('#objects [data-item]')).toHaveCount(0);
 await page.locator('[data-stock="metal"]').tap();await expect(page.locator('.tool.selected')).toHaveCount(0);
});
test('all geometry, inventory and PLAY visible on short portrait screens; training link',async({page})=>{
 await page.goto('/escape.html');await page.locator('#training').tap();await page.getByRole('link',{name:/Laboratoire V2/}).tap();
 await page.locator('#collection').selectOption('history');
 for(const size of [{width:320,height:568},{width:390,height:664},{width:430,height:844}]){
  await page.setViewportSize(size);await page.locator('#level-select').selectOption('9');
  for(const id of ['board','inventory','play']){const b=(await page.locator('#'+id).boundingBox())!;expect(b.y).toBeGreaterThanOrEqual(0);expect(b.y+b.height).toBeLessThanOrEqual(size.height);}
  expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(size.height);
 }
 await expect(page.locator('[data-col],#targets,.placement')).toHaveCount(0);
});
