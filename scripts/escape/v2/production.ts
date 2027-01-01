import {writeFileSync,readFileSync} from 'node:fs';
import {make} from './explore';
import {families} from './families';
import {solve} from './solver';
import {beams,beamHits,body,simulate,outcome} from '../../../src/escape/v2/engine';
import {legal} from '../../../src/escape/v2/placement';
import {clone,type Level,type Item,type Kind} from '../../../src/escape/v2/model';

export function productionCandidates(seed=20270101,count=6000):Level[]{
 let state=seed>>>0;const rand=(n:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n;};
 const result:Level[]=[];
 for(let n=0;n<count;n++){
  const columns=5+rand(4),rows=8,wrapX=rand(2)===0;
  const family=n%6;
  // Floor profiles, suspended balconies and interrupted floors create different
  // topologies. Inventories express causal hypotheses, never restricted slots.
  const heights=Array.from({length:columns},()=>4+rand(4));
  const platforms:Level['platforms']=heights.flatMap((y,x)=>rand(8)===0?[]:[{x,y,w:1,h:rows-y}]);
  if(platforms.length<3)continue;
  if((family===1||family===4)&&n%3===0){
   for(const p of platforms)p.y=7,p.h=1;
   const x=rand(columns-2),y=3+rand(2);
   platforms.push({x,y,w:2,h:.35});
  }
  const a=platforms[rand(platforms.length)]!,b=platforms[rand(platforms.length)]!;
  if(a===b)continue;
  const stock:Kind[]=family===0?['spring','turn']:family===1?['crate','spring','turn']:family===2?['metal','spring']:family===3?['bridge','spring']:family===4?['portal','spring','turn']:['crate','spring','turn'];
  const level=make(`v2-${seed}-${n}`,platforms,stock,{x:a.x+.5,y:a.y},{x:b.x+.5,y:b.y},{columns,rows,wrapX,direction:rand(2)?1:-1});
  if(family===4){const p=platforms[rand(platforms.length)]!;level.exit={x:p.x+.5,y:p.y};}
  if(family===2||family===5){
   const p=platforms[rand(platforms.length)]!;
   level.switches=[{id:'A',x:p.x+.5,y:p.y}];
   const d=platforms[rand(platforms.length)]!;
   level.doors=[{x:d.x+.8,y:d.y-2,w:.2,h:2,switchId:'A'}];
  }
  // A barrier shields the start naturally; unsafe candidates are rejected later.
  if(n%7===0){const p=platforms[rand(platforms.length)]!;level.lasers=[{x:p.x+.05,y:p.y-.5,direction:1}];}
  if(n%11===0){const p=platforms[rand(platforms.length)]!;level.spikes=[{x:p.x+.2,y:p.y-.15,w:.6,h:.15}];}
  level.theme=['Retours','Appuis combinés','Mécanismes','Franchissements','Téléportation','Chaînes'][family]!;
  result.push(level);
 }
 return [...families(seed),...result];
}
export function safeStart(l:Level){
 const b=body(l.start);
 return !beams(l,l.items,[]).some(ray=>beamHits(ray,b))
  &&!beams({...l,lasers:l.turrets},l.items,[]).some(ray=>beamHits(ray,b))
  &&!l.spikes.some(p=>b.x<p.x+p.w&&b.x+b.w>p.x&&b.y<p.y+p.h&&b.y+b.h>p.y);
}
const eventsOf=(trace:ReturnType<typeof simulate>)=>{
 const events:string[]=[];let last='';
 for(const f of trace)for(const e of f.events){if(e!==last)events.push(e);last=e;}
 return events;
};
export function quality(l:Level,solution:Item[],alternatives:Item[][]){
 const trace=simulate(l,solution),events=eventsOf(trace),route=new Set(trace.map(f=>`${Math.floor(f.x)},${Math.floor(f.y)}`));
 const choices=solution.map(i=>{
  let count=0,independent=0;
  for(let row=1;row<l.rows;row++)for(let col=0;col<l.columns;col++){
   const plan=solution.map(j=>j.id===i.id?{...j,position:{col,row}}:j);
   if(plan.every(j=>legal(l,plan,j)))count++;
   const alone=l.items.map(j=>({...j,position:j.id===i.id?{col,row}:null}));
   if(alone.every(j=>legal(l,alone,j)))independent++;
  }
  return {kind:i.kind,count,independent};
 });
 let credible=0;const reasons=new Set<string>();
 for(const plan of alternatives){const t=simulate(l,plan);const cells=new Set(t.map(f=>`${Math.floor(f.x)},${Math.floor(f.y)}`));
  if([...route].filter(c=>cells.has(c)).length/route.size>=.4&&t.at(-1)!.status==='lost'){credible++;reasons.add(t.at(-1)!.reason);}
 }
 const push=events.some(e=>e.startsWith('push:'));
 const droppedTool=solution.some(i=>i.kind==='spring'&&trace.some(f=>{const p=f.items.find(j=>j.id===i.id)?.position;return p&&i.position&&p.row>i.position.row+.8;}));
 const turns=events.filter(e=>e.startsWith('turn:')).length,wraps=events.filter(e=>e==='wrap:hero').length;
 const mechanismChanges=trace.reduce((n,f,i)=>n+(i>0&&f.open.join()!==trace[i-1]!.open.join()?1:0),0);
 const sequence=events.map(e=>e.split(':')[0]).filter((e,i,a)=>i===0||e!==a[i-1]);
 const heights=new Set(trace.filter(f=>f.grounded).map(f=>Math.round(f.y*10)/10));
 const difficulty=push&&droppedTool||mechanismChanges>1||turns>1||wraps>1?'Difficile':solution.length>=3||turns||wraps?'Intermédiaire':'Facile';
 // Causal fingerprint intentionally ignores absolute coordinates and direction.
 // Reject coordinate/mirror variants of the same interaction and support structure.
 const dependencies=solution.map(i=>`${i.kind}:${solution.filter(j=>j.id!==i.id&&j.position&&i.position&&Math.abs(i.position.row-(j.position.row-(j.kind==='bridge'?0:1)))<.01&&i.position.col>=j.position.col&&i.position.col<j.position.col+(j.kind==='bridge'?2:1)).map(j=>j.kind).sort().join('+')}`).sort();
 const fingerprint=JSON.stringify([l.wrapX??false,solution.map(i=>i.kind).sort(),sequence,dependencies,Math.min(3,heights.size),mechanismChanges,l.doors.length,l.spikes.length,l.lasers.length,Boolean(l.exit)]);
 return {choices,credibleAlternatives:credible,sampledAlternatives:alternatives.length,failureReasons:[...reasons],push,droppedTool,turns,wraps,mechanismChanges,sequence,visitedHeights:heights.size,difficulty,fingerprint,ticks:trace.at(-1)!.tick};
}
export function produce(){
 const seed=Number(process.env.SEED??20270101),count=Number(process.env.COUNT??6000),budget=Number(process.env.BUDGET??4000);
 if(!Number.isSafeInteger(seed)||!Number.isInteger(count)||count<0||count>50000||!Number.isInteger(budget)||budget<1)throw new Error('Invalid production seed/count/budget');
 const started=performance.now(),sources=productionCandidates(seed,count),generationMs=Math.round(performance.now()-started),accepted:{seed:number;level:Level;audit:ReturnType<typeof solve>;reductions:{kind:Kind;audit:ReturnType<typeof solve>}[];quality:ReturnType<typeof quality>}[]=[],rejected:Record<string,number>={},fingerprints=new Set<string>();let simulations=0,certified=0,solveMs=0;
 const history=JSON.parse(readFileSync('data/escape/v2/audit.json','utf8')) as {levels:{level:Level;audit:{solutions:Item[][]}}[]};
 for(const h of history.levels)fingerprints.add(quality(h.level,h.audit.solutions[0]!,[]).fingerprint);
 const reject=(why:string)=>{rejected[why]=(rejected[why]??0)+1;};
 for(const [n,level] of sources.entries()){
  if(n%50===0)console.log("PROGRESS",n,accepted.length,rejected);
  if(!safeStart(level)){reject('unsafe-start');continue;}
  const alternatives:Item[][]=[];let sampled=0,sampleSeed=seed;
  const audit=solve(level,budget,(items,result)=>{if(items.every(i=>i.position)&&result.status==='lost'){sampled++;sampleSeed=(Math.imul(sampleSeed,1664525)+1013904223)>>>0;const at=sampled<=24?sampled-1:sampleSeed%sampled;if(at<24)alternatives[at]=clone(items);}});
  simulations+=audit.simulations;solveMs+=audit.elapsedMs;
  if(audit.status!=='unique'||!audit.allObjectsNecessary){reject(audit.status==='unique'?'unnecessary-stock':audit.status);continue;}
  certified++;
  const q=quality(level,audit.solutions[0]!,alternatives);
  if(q.credibleAlternatives<2){reject('few-credible-alternatives');continue;}
  if(q.choices.some(c=>c.independent<2)){reject('locally-forced-object');continue;}
  if(level.exit&&q.sequence[0]==='teleport'){reject('obvious-first-teleport');continue;}
  if(level.lasers.length&&q.choices.some(c=>c.kind==='metal'&&c.count===1)&&!q.droppedTool){reject('forced-laser-shield');continue;}
  if(level.wrapX&&!q.wraps){reject('unused-circularity');continue;}
  if(fingerprints.has(q.fingerprint)){reject('duplicate-causal-structure');continue;}
  if(accepted.filter(a=>a.level.theme===level.theme).length>=15){reject('family-quota');continue;}
  const reductions=level.items.filter((i,j,a)=>a.findIndex(k=>k.kind===i.kind)===j).map(i=>({kind:i.kind,audit:solve({...level,items:level.items.filter(j=>j.id!==i.id)},budget)}));
  simulations+=reductions.reduce((n,r)=>n+r.audit.simulations,0);solveMs+=reductions.reduce((n,r)=>n+r.audit.elapsedMs,0);
  if(reductions.some(r=>r.audit.status!=='impossible')){reject('reduced-inventory-unproven');continue;}
  fingerprints.add(q.fingerprint);
  level.name=`Atelier ${String(accepted.length+1).padStart(3,'0')}`;
  accepted.push({seed,level,audit,reductions,quality:q});
  console.log('ACCEPT',n,level.id,level.theme,q.difficulty,audit.simulations,q.sequence.join(','));
 }
 const simulationTimes:number[]=[];for(let i=0;i<200&&accepted.length;i++){const a=accepted[i%accepted.length]!,t=performance.now();outcome(a.level,a.audit.solutions[0]!);simulationTimes.push(performance.now()-t);}simulationTimes.sort((a,b)=>a-b);
 const distribution=(key:'difficulty'|'family')=>Object.fromEntries([...new Set(accepted.map(a=>key==='family'?a.level.theme:a.quality.difficulty))].map(k=>[k,accepted.filter(a=>(key==='family'?a.level.theme:a.quality.difficulty)===k).length]));
 const report={version:3,seed,profileDraws:count,generationMs,simulationBenchmark:{runs:simulationTimes.length,medianMs:simulationTimes[Math.floor(simulationTimes.length/2)]??0,p95Ms:simulationTimes[Math.floor(simulationTimes.length*.95)]??0},difficulty:distribution('difficulty'),families:distribution('family'),candidates:sources.length,certified,accepted:accepted.length,rejected,simulations,solveMs,elapsedMs:Math.round(performance.now()-started),levels:accepted};
 writeFileSync(process.env.OUTPUT?`/tmp/${process.env.OUTPUT}.json`:'data/escape/v2/production-audit.json',JSON.stringify(report,null,2)+'\n');
 if(!process.env.OUTPUT)writeFileSync('src/escape/v2/production.json',JSON.stringify(accepted.map(a=>({level:a.level,difficulty:a.quality.difficulty,family:a.level.theme})),null,2)+'\n');
 console.log(JSON.stringify({...report,levels:undefined}));
}
