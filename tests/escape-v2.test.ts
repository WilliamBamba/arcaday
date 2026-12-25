import {describe,it,expect} from 'vitest';
import {make,candidates} from '../scripts/escape/v2/generate';
import {solve,canonical} from '../scripts/escape/v2/solver';
import {simulate,outcome} from '../src/escape/v2/engine';
import {place,hitTest} from '../src/escape/v2/placement';
import type {Item,Kind} from '../src/escape/v2/model';
const item=(kind:Kind,col:number,row=9,id=kind):Item=>({kind,id,position:{col,row}});
const flat=()=>make('test',[{x:0,y:9,w:6,h:2}],[],{x:.5,y:9},{x:5.5,y:9});
describe('Escape V2 interactions',()=>{
 it('pushes wood without pushing metal, keeps the plan intact',()=>{
  const l=flat(),wood=[item('crate',2)],before=JSON.stringify(wood);
  expect(simulate(l,wood).some(f=>f.events.some(e=>e.startsWith('push:')))).toBe(true);
  expect(JSON.stringify(wood)).toBe(before);
  const metal=outcome(l,[item('metal',2)]);expect(metal.status).toBe('lost');expect(metal.items[0]!.position!.col).toBe(2);
 });
 it('opens and closes doors according to blocks, not the hero',()=>{
  const l={...flat(),switches:[{id:'A',x:4.5,y:9}],doors:[{x:2,y:7,w:.2,h:2,switchId:'A'}],flag:{x:3.5,y:9}};
  expect(outcome(l,[]).status).toBe('lost');expect(outcome(l,[item('metal',4)]).status).toBe('won');
  expect(simulate({...flat(),switches:[{id:'A',x:2.5,y:9}]},[item('crate',2)]).some(f=>!f.open.length&&f.tick>0)).toBe(true);
 });
 it('metal stops a laser, wood burns; jumping can avoid a beam',()=>{
  const l={...flat(),lasers:[{x:5.9,y:8.5,direction:-1 as const}],flag:{x:3.5,y:9}};
  expect(outcome(l,[]).status).toBe('lost');expect(outcome(l,[item('metal',4)]).status).toBe('won');
  expect(simulate(l,[item('crate',4)]).some(f=>f.events.includes('destroy:crate'))).toBe(true);
 });
 it('projectiles have a repeatable schedule and metal absorbs them',()=>{
  const l={...flat(),turrets:[{x:5.9,y:8.5,direction:-1 as const,period:90,phase:1}],flag:{x:3.5,y:9}};
  expect(outcome(l,[]).status).toBe('lost');expect(outcome(l,[item('metal',4)]).status).toBe('won');
  expect(outcome(l,[])).toEqual(outcome(l,[]));
 });
 it('turns once per encounter, handles leftward jumps and bounds loops',()=>{
  const l={...flat(),start:{x:3.5,y:9},flag:{x:.5,y:9}};
  const frames=simulate(l,[item('turn',4)]);
  expect(frames.at(-1)!.status).toBe('won');expect(frames.flatMap(f=>f.events).filter(e=>e.startsWith('turn:'))).toHaveLength(1);
  const loop=outcome({...l,flag:{x:3.5,y:5}},[item('turn',1),item('turn',4,9,'turn2' as Kind)]);
  expect(loop.status).toBe('lost');expect(loop.tick).toBeLessThanOrEqual(1800);
 });
 it('teleports once, preserves direction, resets vertical speed and leaves constraints after the exit',()=>{
  const l={...flat(),exit:{x:3.5,y:9}};
  const frames=simulate(l,[item('portal',1)]);
  expect(frames.at(-1)!.status).toBe('won');expect(frames.flatMap(f=>f.events).filter(e=>e.startsWith('teleport:'))).toHaveLength(1);
  expect(outcome({...l,exit:{x:3.5,y:8}},[item('portal',1),item('metal',4)]).status).toBe('lost');
 });
 it('removes dependent objects transitively as one reversible preparation change',()=>{
  const l=flat(),items=[item('metal',2),item('spring',2,8)];
  expect(place(l,items,'metal',null)?.every(i=>!i.position)).toBe(true);
  expect(items.every(i=>i.position)).toBe(true);
  expect(place(l,items,'metal',{col:9,row:9})).toBeNull();
 });
 it('picks the visible bridge rather than expanded invisible crate hitboxes',()=>{
  const items=[item('crate',1),item('metal',3),item('bridge',2,8)];
  expect(hitTest(items,2.1,8,.2)?.kind).toBe('bridge');
  expect(hitTest(items,1.8,8.5,.2)?.kind).toBe('crate');
  expect(hitTest(items,3.8,8.5,.2)?.kind).toBe('metal');
  expect(hitTest(items,2.5,7.8,.2)?.kind).toBe('bridge');
 });
 it('shares terminal states with animation and enumerates omissions, never certifies a timeout',()=>{
  const l={...flat(),items:[item('metal',4)],switches:[{id:'A',x:4.5,y:9}],doors:[{x:2,y:7,w:.2,h:2,switchId:'A'}],flag:{x:3.5,y:9}};
  expect(simulate(l,l.items).at(-1)).toEqual(outcome(l,l.items));
  const a=solve(l);expect(a.status).toBe('unique');expect(a.allObjectsNecessary).toBe(true);expect(a.omissions.metal).toEqual({tested:1,winning:0});
  expect(solve(l,1).status).toBe('incomplete');
  expect(solve({...l,columns:-1}).status).toBe('invalid');
  expect(solve({...flat(),items:[item('turn',4)]}).status).toBe('multiple');
 });
 it('canonicalizes identical copies and generates reproducibly',()=>{
  expect(canonical([item('crate',1),item('crate',3,9,'b' as Kind)])).toBe(canonical([item('crate',3),item('crate',1,9,'b' as Kind)]));
  expect(candidates(17)).toEqual(candidates(17));expect(candidates(17)).not.toEqual(candidates(18));
 });
});
describe('Escape V2 physical consequences',()=>{
 it('wood is pushed away while its spring falls, then the return path uses it',()=>{
  const l=make('chain',[{x:0,y:10,w:1,h:1},{x:1,y:8,w:2,h:3},{x:3,y:10,w:3,h:1}],[],{x:3.5,y:10},{x:2.5,y:8});
  const plan=[item('crate',4,10),item('spring',4,9),item('turn',5,10)];
  const frames=simulate(l,plan);
  expect(frames.at(-1)!.status).toBe('won');
  expect(frames.some(f=>f.items[0]!.position!.col>4.5)).toBe(true);
  expect(frames.some(f=>f.items[1]!.position!.row>9.9)).toBe(true);
  expect(frames.flatMap(f=>f.events)).toContain('turn:turn');
  expect(outcome(l,[{...plan[0]!,kind:'metal'},...plan.slice(1)]).status).toBe('lost');
 });
 it('a falling block can activate a lower plate and open a remote door',()=>{
  const l={...flat(),switches:[{id:'A',x:4.5,y:9}],doors:[{x:2,y:7,w:.2,h:2,switchId:'A'}],lasers:[{x:3.5,y:8.5,direction:1 as const}],flag:{x:3,y:9}};
  const f=simulate(l,[item('crate',4,9),item('metal',4,8)]);
  expect(f.some(s=>s.events.includes('destroy:crate'))).toBe(true);
  expect(f.some(s=>s.open.includes('A'))).toBe(true);
  expect(f.at(-1)!.status).toBe('won');
 });
 it('spikes kill on contact, a jump avoids them',()=>{
  const l={...flat(),spikes:[{x:2,y:8.7,w:1,h:.3}]};
  expect(outcome(l,[]).status).toBe('lost');expect(outcome(l,[item('spring',1)]).status).toBe('won');
 });
 it('rejects overlaps, crates on trampolines, invalid bridges and out of bounds',()=>{
  const l=flat(),items=[item('spring',2),{...item('crate',3),position:null}];
  expect(place(l,items,'crate',{col:2,row:9})).toBeNull();
  expect(place(l,items,'crate',{col:-1,row:9})).toBeNull();
  expect(place(l,[{...item('bridge',2),position:null}],'bridge',{col:2,row:7})).toBeNull();
 });
});
