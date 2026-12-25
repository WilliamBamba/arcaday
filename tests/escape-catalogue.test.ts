import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import publicData from '../src/escape/catalogue.json';
import type { CatalogueEntry } from '../src/escape/daily';
import { canonical, solve, validLevel, type Audit } from '../scripts/escape/solver';
import { candidate, refine, structure, routeKey } from '../scripts/escape/generate';
import { outcome, simulate } from '../src/escape/engine';
const data=JSON.parse(readFileSync(new URL('../data/escape/catalogue-audit.json',import.meta.url),'utf8')) as {
  report:{attempts:number;accepted:number;rejected:number;rejects:Record<string,number>};
  levels:(CatalogueEntry & {audit:Audit})[];
};
it('catalogue accounting, structural diversity and public projection are consistent',()=>{
  expect(data.levels.length).toBeGreaterThan(0);
  expect(data.report.accepted).toBe(data.levels.length);
  expect(data.report.attempts).toBe(data.report.accepted+data.report.rejected);
  expect(Object.values(data.report.rejects).reduce((a,b)=>a+b,0)).toBe(data.report.rejected);
  expect(new Set(data.levels.map(e=>e.id)).size).toBe(data.levels.length);
  expect(new Set(data.levels.map(e=>structure(e.level))).size).toBe(data.levels.length);
  expect(new Set(data.levels.map(e=>routeKey(e.level,e.audit.solutions[0]!))).size).toBe(data.levels.length);
  expect(publicData).toEqual(data.levels.map(({id,seed,difficulty,level})=>({id,seed,difficulty,level})));
  expect(JSON.stringify(publicData)).not.toMatch(/solutions|allObjectsNecessary|winningConfigurations|dependencies/);
});
for(const entry of data.levels) it(`${entry.id}: complete proof, required objects and animated victory`,()=>{
  expect(validLevel(entry.level)).toBe(true);
  const audit=solve(entry.level,30000);
  expect(audit.status).toBe('unique');
  expect(audit.allObjectsNecessary).toBe(true);
  expect(audit.solutions.map(canonical)).toEqual(entry.audit.solutions.map(canonical));
  expect(audit.simulations).toBe(entry.audit.simulations);
  expect(outcome(entry.level,audit.solutions[0]!)).toEqual(simulate(entry.level,audit.solutions[0]!).at(-1));
  expect(outcome(entry.level,audit.solutions[0]!).status).toBe('won');
},30000);
it('seed-to-inventory refinement is reproducible and small searches stay bounded',()=>{
  for(const entry of data.levels.slice(0,3)){
    const raw=candidate(entry.seed),audit=solve(raw,30000);
    const reconstructed=refine(raw,audit)!;
    expect(reconstructed.platforms).toEqual(entry.level.platforms);
    expect(reconstructed.items).toEqual(entry.level.items);
    expect(audit.elapsedMs).toBeLessThan(10000);
  }
},30000);
