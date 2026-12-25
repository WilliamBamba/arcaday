import {describe,it,expect} from 'vitest';
import catalogue from '../src/escape/v2/catalogue.json';
import audit from '../data/escape/v2/audit.json';
import {solve,canonical} from '../scripts/escape/v2/solver';
import {simulate,outcome} from '../src/escape/v2/engine';
import {legal,place} from '../src/escape/v2/placement';
import type {Level,Item} from '../src/escape/v2/model';
describe('V2 published reference certification',()=>{
 for(const [index,l] of (catalogue as Level[]).entries())it(`${l.id}: exhaustive uniqueness, omissions and exact animated outcome`,()=>{
  const a=solve(l,100000);expect(a.status).toBe('unique');expect(a.allObjectsNecessary).toBe(true);
  expect(a.simulations).toBe(audit.levels[index]!.audit.simulations);
  expect(canonical(a.solutions[0]!)).toBe(canonical(audit.levels[index]!.audit.solutions[0] as Item[]));
  expect(Object.values(a.omissions).every(o=>o.tested>0&&o.winning===0)).toBe(true);
  const plan=a.solutions[0]!;
  expect(plan.every(i=>legal(l,plan,i))).toBe(true);
  expect(simulate(l,plan).at(-1)).toEqual(outcome(l,plan));
  // Re-run the reduced inventories independently, not only remove from the witness.
  for(const kind of new Set(l.items.map(i=>i.kind))){const removed=l.items.find(i=>i.kind===kind)!;
   expect(solve({...l,items:l.items.filter(i=>i.id!==removed.id)},100000).status).toBe('impossible');
  }
  let prepared=l.items.map(i=>({...i,position:null} as Item));const pending=[...plan];
  for(let pass=0;pass<plan.length;pass++)for(const i of [...pending]){const next=place(l,prepared,i.id,i.position);if(next&&next.filter(i=>i.position).length===prepared.filter(i=>i.position).length+1){prepared=next;pending.splice(pending.indexOf(i),1);}}
  expect(pending).toHaveLength(0);expect(canonical(prepared)).toBe(canonical(plan));
 },30000);
 it('exports only terrain and inventory, never solutions or proof data',()=>{
  expect(catalogue).toHaveLength(10);
  expect(JSON.stringify(catalogue)).not.toMatch(/solutions|omissions|elapsedMs|winning|audit/);
 });
});
