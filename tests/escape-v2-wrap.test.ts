import {describe,it,expect} from 'vitest';
import {make} from '../scripts/escape/v2/explore';
import {simulate,outcome} from '../src/escape/v2/engine';
import {place} from '../src/escape/v2/placement';
import type {Item,Level} from '../src/escape/v2/model';
const base=():Level=>make('wrap',[{x:0,y:6,w:6,h:1}],[],{x:5.5,y:6},{x:1.5,y:6},{rows:7,wrapX:true});
const spring:Item={id:'s',kind:'spring',position:{col:5,row:6}};
describe('horizontal circular maps',()=>{
 it.each([1,-1] as const)('wraps in direction %i without changing altitude or direction',direction=>{
  const l={...base(),direction,start:{x:direction===1?5.5:.5,y:6},flag:{x:direction===1?1.5:4.5,y:6}};
  const trace=simulate(l,[]),f=trace.find(f=>f.events.includes('wrap:hero'))!;
  expect(f).toBeDefined();expect(f.y).toBe(6);expect(f.direction).toBe(direction);expect(trace.at(-1)!.status).toBe('won');
 });
 it('preserves a jump at the seam and collides with the far side ceiling',()=>{
  const l={...base(),flag:{x:3.5,y:6}};
  const t=simulate(l,[spring]),i=t.findIndex(f=>f.events.includes('wrap:hero'));
  expect(i).toBeGreaterThan(0);expect(t[i]!.grounded).toBe(false);expect(t[i]!.vy).toBeCloseTo(t[i-1]!.vy+13/60);expect(t[i]!.y).toBeLessThan(6);
  expect(outcome({...l,platforms:[...l.platforms,{x:0,y:1,w:1,h:3}]},[spring]).status).toBe('lost');
 });
 it('falls through the seam without snapping to a platform, hazards apply immediately',()=>{
  const l={...base(),platforms:[{x:4,y:4,w:1,h:.3}],start:{x:4.5,y:4},flag:{x:2.5,y:4}};
  const t=simulate(l,[]),f=t.find(f=>f.events.includes('wrap:hero'))!;
  expect(f).toBeDefined();expect(f.y).toBeGreaterThan(4);expect(f.vy).toBeGreaterThan(0);expect(f.grounded).toBe(false);
  expect(outcome({...base(),spikes:[{x:0,y:5.6,w:.3,h:.4}]},[]).reason).toContain('pics');
 });
 it('detects an exact repeated orbit, handles turn latches and agrees with outcome',()=>{
  const l={...base(),flag:{x:2.5,y:3}};
  const f=outcome(l,[]);expect(f.reason).toContain('boucle');expect(f.tick).toBeLessThan(1800);
  const items:Item[]=[{id:'t',kind:'turn',position:{col:0,row:6}}];
  const t=simulate({...base(),flag:{x:4.5,y:6}},items);
  expect(t.flatMap(f=>f.events)).toContain('turn:t');expect(t.at(-1)).toEqual(outcome({...base(),flag:{x:4.5,y:6}},items));
 });
 it('pushes a crate across with periodic collision and support, but forbids split preparation',()=>{
  const c:Item={id:'c',kind:'crate',position:{col:5,row:6}};
  const l={...base(),start:{x:4.5,y:6},flag:{x:2.5,y:6}};
  const t=simulate(l,[c]);expect(t.some(f=>f.items[0]?.position&&f.items[0].position.col<1)).toBe(true);
  expect(outcome({...l,platforms:[...l.platforms,{x:0,y:4,w:1,h:2}]},[c]).status).toBe('lost');
  expect(place(l,[c],'c',{col:6,row:6})).toBeNull();
 });
});
it('seam hazards and moving supports are deterministic, including opposite-side projectiles',()=>{
 const l={...base(),turrets:[{x:.05,y:5.5,direction:-1 as const,period:20,phase:1}],start:{x:5.8,y:6},flag:{x:2.5,y:6}};
 expect(outcome(l,[])).toEqual(simulate(l,[]).at(-1));
 const c:Item={id:'c',kind:'crate',position:{col:5,row:6}},s:Item={id:'s',kind:'spring',position:{col:5,row:5}};
 const t=simulate({...base(),start:{x:4.5,y:6},flag:{x:3.5,y:6}},[c,s]);
 expect(t.some(f=>f.items[0]?.position&&f.items[0].position.col<1)).toBe(true);
 expect(t.some(f=>f.items[1]?.position&&f.items[1].position.row>5.5)).toBe(true);
 expect(s.position).toEqual({col:5,row:5});
});
