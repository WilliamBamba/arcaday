import { expect, it } from 'vitest';
import { levels, copyItems } from '../src/escape/levels';
import { simulate, outcome } from '../src/escape/engine';
import { canonical, solve } from '../scripts/escape/solver';
import { candidate } from '../scripts/escape/generate';
import { solutions } from './fixtures/escape';

it('generation is reproducible and explores different routes and inventories', () => {
  expect(candidate(42)).toEqual(candidate(42));
  const sample = Array.from({length:50},(_,i) => candidate(i+1));
  expect(new Set(sample.map(l => JSON.stringify(l.platforms))).size).toBeGreaterThan(40);
  expect(new Set(sample.map(l => l.items.map(i => i.kind).join(','))).size).toBeGreaterThan(5);
});
it('solver rejects invalid, impossible, ambiguous and interrupted searches explicitly', () => {
  expect(solve({...levels[0]!,platforms:[...levels[0]!.platforms,levels[0]!.platforms[0]!]}).status).toBe('invalid');
  expect(solve({...levels[0]!,columns:100}).status).toBe('invalid');
  expect(solve({...levels[1]!,items:[]}).status).toBe('impossible');
  expect(solve(levels[0]!).status).toBe('multiple');
  const interrupted = solve(levels[3]!,1);
  expect(interrupted.status).toBe('incomplete');
  expect(interrupted.allObjectsNecessary).toBe(false);
});
it('outcome-only execution matches every animated result including historical wins', () => {
  for (let index=0;index<4;index++) {
    const level=levels[index]!, items=copyItems(level.items);
    for (const [id,p] of solutions[index]!) items.find(i=>i.id===id)!.position=p;
    expect(outcome(level,items)).toEqual(simulate(level,items).at(-1));
    expect(outcome(level,items).status).toBe('won');
    expect(outcome(level,level.items)).toEqual(simulate(level,level.items).at(-1));
  }
  for (let seed=1;seed<30;seed++) {
    const l=candidate(seed);
    expect(outcome(l,l.items)).toEqual(simulate(l,l.items).at(-1));
  }
});
it('equivalent copies and order do not change the spatial key', () => {
  const items = copyItems(levels[3]!.items);
  items[0]!.position={col:5,row:8}; items[1]!.position={col:8,row:8};
  const swapped=copyItems(items).reverse();
  swapped.forEach((i,j)=>i.id=String(j));
  expect(canonical(items)).toBe(canonical(swapped));
});
