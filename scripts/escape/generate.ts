import { writeFileSync, mkdirSync } from 'node:fs';
import type { EscapeLevel, Item, Kind } from '../../src/escape/levels';
import { solve, canonical, type Audit } from './solver';
import { place, outcome } from '../../src/escape/engine';
import type { Difficulty, CatalogueEntry } from '../../src/escape/daily';

export function random(seed: number) {
  let state = seed >>> 0;
  return (n: number) => { state += 0x6D2B79F5; let t = Math.imul(state ^ state >>> 15, 1 | state); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); };
}
export function candidate(seed: number): EscapeLevel {
  const r = random(seed), columns = 8+r(3), rows = 11;
  const platforms: EscapeLevel['platforms'] = [];
  let x = 0, y = 8+r(2);
  while (x < columns) {
    const w = Math.min(x === 0 ? 2+r(3) : 1+r(3), columns-x);
    platforms.push({x,y,w,h:rows-y});
    x += w;
    if (x >= columns) break;
    x += Math.min(r(3),columns-x-1);
    y = Math.max(4,Math.min(9,y+r(5)-3));
  }
  // Some routes have a real low ceiling: it changes valid jump timing.
  if (r(3) === 0) {
    const floor = platforms[1]!;
    if (floor && floor.y >= 6) platforms.push({x:floor.x,y:floor.y-4,w:1+r(Math.min(2,floor.w)),h:1});
  }
  const ground = platforms.filter(p => p.h === rows-p.y);
  const last = ground.at(-1)!;
  const items: Item[] = [];
  const counts = [r(3),r(2)+1,r(2)+1];
  (['crate','bridge','spring'] as Kind[]).forEach((kind,k) => {
    for (let i=0;i<counts[k]!;i++) items.push({id:`${kind}-${i+1}`,kind,position:null});
  });
  return {columns,rows,name:'Évasion',subtitle:'',hint:'Observez les appuis et préparez votre parcours.',platforms,
    start:{x:.5,y:platforms[0]!.y},flag:{x:columns-.5,y:last.y},items};
}
export function structure(level: EscapeLevel) {
  // Merge visually identical adjacent floor blocks and ignore vertical translation.
  const base = level.start.y;
  const skyline = Array.from({length:level.columns!},(_,x) => {
    const floor=level.platforms.find(p=>p.x<=x && p.x+p.w>x && p.y+p.h===level.rows);
    return floor ? floor.y-base : null;
  });
  const ceilings=level.platforms.filter(p=>p.y+p.h!==level.rows).map(p=>[p.x,p.y-base,p.w,p.h]);
  return JSON.stringify([skyline,ceilings,level.items.map(i=>i.kind)]);
}
export const routeKey = (level: EscapeLevel, solution: Item[]) => JSON.stringify([
  canonical(solution.map(i=>({...i,position:i.position?{col:i.position.col,row:i.position.row-level.start.y}:null}))),
  level.flag.y-level.start.y, level.flag.x-level.start.x,
]);
export function quality(level: EscapeLevel, audit: Audit) {
  const solution=audit.solutions[0]!;
  const dependencies=solution.filter(i=>!place(level,solution,i.id,null)).length;
  const floor=level.platforms.filter(p=>p.y+p.h===level.rows);
  const gaps=floor.slice(1).filter((p,i)=>p.x>floor[i]!.x+floor[i]!.w).length;
  const rises=floor.slice(1).filter((p,i)=>p.y<floor[i]!.y).length;
  const score=level.items.length*2 + dependencies*2 + Math.log2(Math.max(1,audit.simulations))/2 + gaps+rises;
  const difficulty: Difficulty = level.items.length >= 5 || score>=23 ? 'hard' : level.items.length>=3 ? 'intermediate' : 'easy';
  return {difficulty,score:Number(score.toFixed(2)),necessaryObjects:level.items.length,dependencies,gaps,rises,
    plausibleWrongConfigurations:audit.simulations-1,legalPlacementsExplored:audit.placements};
}
export function refine(level: EscapeLevel, audit: Audit): EscapeLevel | null {
  if (!audit.solutions.length) return null;
  let witness=audit.solutions[0]!;
  // Build inventory from a winning witness, then prove uniqueness afresh. Removing
  // excess stock is not a proof: alternative placements remain fully searchable.
  for (const item of witness) {
    const next=place(level,witness,item.id,null);
    if (next && outcome(level,next).status==='won') witness=next;
  }
  const necessary=witness.filter(i=>i.position);
  if (necessary.length<2 || new Set(necessary.map(i=>i.kind)).size<2) return null;
  return {...level,items:necessary.map(i=>({...i,position:null}))};
}
export async function generate() {
  const target=Number(process.env.ESCAPE_TARGET??100),limit=Number(process.env.ESCAPE_CANDIDATES??1800);
  if (![target,limit].every(n=>Number.isSafeInteger(n) && n>0 && n<=100000)) throw new Error('Use positive integer generation bounds (at most 100000).');
  const accepted: {id:string;seed:number;level:EscapeLevel;difficulty:Difficulty;quality:ReturnType<typeof quality>;audit:Audit}[]=[];
  const rejects:Record<string,number>={}, signatures=new Set<string>(), routes=new Set<string>();
  const distribution={easy:0,intermediate:0,hard:0};
  let attempts=0,simulations=0,solverMs=0;
  const start=performance.now();
  for (let seed=1;seed<=limit && accepted.length<target;seed++) {
    attempts++;
    let level=candidate(seed), audit=solve(level,30000);
    simulations+=audit.simulations;solverMs+=audit.elapsedMs;
    const refined=refine(level,audit);
    let reason:string=audit.status;
    if (refined && refined.items.length!==level.items.length) {
      level=refined;audit=solve(level,30000);simulations+=audit.simulations;solverMs+=audit.elapsedMs;reason=audit.status;
    }
    if (!refined && audit.solutions.length) reason='trivial';
    if (reason==='unique' && !audit.allObjectsNecessary) reason='unused-object';
    const signature=structure(level);
    if (reason==='unique' && signatures.has(signature)) reason='duplicate-structure';
    const route=audit.solutions[0]?routeKey(level,audit.solutions[0]):'';
    if (reason==='unique' && routes.has(route)) reason='duplicate-winning-route';
    const q=reason==='unique'?quality(level,audit):null;
    // Avoid reaching 100 by filling the catalogue with the simplest two-piece puzzles.
    if (q && distribution[q.difficulty]>=({easy:25,intermediate:45,hard:40}[q.difficulty])) reason='difficulty-quota';
    if (reason==='unique' && q) {
      signatures.add(signature);routes.add(route);distribution[q.difficulty]++;
      const id=`escape-v1-${seed}`;
      level={...level,name:`Évasion ${String(accepted.length+1).padStart(3,'0')}`,
        subtitle:{easy:'FACILE',intermediate:'INTERMÉDIAIRE',hard:'DIFFICILE'}[q.difficulty]};
      accepted.push({id,seed,level,difficulty:q.difficulty,quality:q,audit});
      console.log('accepted',seed,accepted.length,q.difficulty,audit.simulations,audit.elapsedMs);
    } else rejects[reason]=(rejects[reason]??0)+1;
    if(seed%50===0) console.log({seed,accepted:accepted.length,distribution,rejects,elapsed:Math.round((performance.now()-start)/1000)});
  }
  const report={version:1,attempts,accepted:accepted.length,rejected:attempts-accepted.length,rejects,distribution,
    simulations,solverMs,totalMs:Math.round(performance.now()-start),budgetPerSearch:30000,
    structuralSignatures:signatures.size,winningRoutes:routes.size,limit,target};
  mkdirSync('data/escape',{recursive:true});
  writeFileSync('data/escape/catalogue-audit.json',JSON.stringify({report,levels:accepted},null,2)+'\n');
  // Explicit whitelist: solutions, search statistics and support dependencies never
  // enter the browser module graph or public assets.
  const publicCatalogue:CatalogueEntry[]=accepted.map(({id,seed,difficulty,level})=>({id,seed,difficulty,level}));
  writeFileSync('src/escape/catalogue.json',JSON.stringify(publicCatalogue,null,2)+'\n');
  console.log(report);
}
