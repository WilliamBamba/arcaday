import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {solve,type Audit} from '../scripts/escape/v2/solver';
import {quality,safeStart} from '../scripts/escape/v2/production';
import {simulate,outcome} from '../src/escape/v2/engine';
import {clone,type Item,type Level} from '../src/escape/v2/model';
import {legal} from '../src/escape/v2/placement';
const report=JSON.parse(readFileSync('data/escape/v2/production-audit.json','utf8')) as {seed:number;accepted:number;levels:{level:Level;audit:Audit;quality:ReturnType<typeof quality>}[]};
const publicData=JSON.parse(readFileSync('src/escape/v2/production.json','utf8')) as {level:Level;difficulty:string;family:string}[];
describe('selected V2 catalogue certification',()=>{
 for(const entry of report.levels)it(entry.level.id,()=>{
  const l=entry.level,samples:Item[][]=[];let count=0,rng=report.seed;
  const audit=solve(l,4000,(items,f)=>{if(items.every(i=>i.position)&&f.status==='lost'){count++;rng=(Math.imul(rng,1664525)+1013904223)>>>0;const at=count<=24?count-1:rng%count;if(at<24)samples[at]=clone(items);}});
  expect(safeStart(l)).toBe(true);expect(audit.status).toBe('unique');expect(audit.allObjectsNecessary).toBe(true);expect(audit.simulations).toBe(entry.audit.simulations);
  expect(audit.solutions).toEqual(entry.audit.solutions);expect(audit.solutions[0]!.every(i=>legal(l,audit.solutions[0]!,i))).toBe(true);
  expect(simulate(l,audit.solutions[0]!).at(-1)).toEqual(outcome(l,audit.solutions[0]!));
  expect(quality(l,audit.solutions[0]!,samples)).toEqual(entry.quality);
  for(const kind of new Set(l.items.map(i=>i.kind))){const remove=l.items.find(i=>i.kind===kind)!;expect(solve({...l,items:l.items.filter(i=>i.id!==remove.id)},4000).status).toBe('impossible');}
 },20000);
 it('projects only playable fields, with stable distinct IDs and causal fingerprints',()=>{
  expect(publicData.length).toBe(report.accepted);expect(report.accepted).toBeGreaterThan(0);
  expect(new Set(publicData.map(e=>e.level.id)).size).toBe(publicData.length);
  expect(new Set(report.levels.map(e=>e.quality.fingerprint)).size).toBe(report.accepted);
  expect(publicData).toEqual(report.levels.map(e=>({level:e.level,difficulty:e.quality.difficulty,family:e.level.theme})));
  expect(JSON.stringify(publicData)).not.toMatch(/"(?:solutions|audit|fingerprint|sequence|reductions)"/);
 });
});
