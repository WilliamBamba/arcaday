import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import type {Level} from '../../../src/escape/v2/model';
import {simulate} from '../../../src/escape/v2/engine';
import {solve} from './solver';
export {make,candidates} from './explore';
import {candidates} from './explore';
export function generate(){
 const start=performance.now(),seed=Number(process.env.SEED??1),budget=Number(process.env.BUDGET??250000);
 if(!Number.isInteger(seed)||!Number.isInteger(budget)||budget<1)throw new Error('Invalid seed/budget');
 const explore=process.env.MODE==='explore';
 const sources:{seed:number;source:string;level:Level}[]=explore
  ?candidates(seed).filter(l=>!process.env.FAMILY||l.id.startsWith(process.env.FAMILY)).map(level=>({seed,source:level.id,level}))
  :JSON.parse(readFileSync('data/escape/v2/references.json','utf8'));
 const accepted=[],rejected:Record<string,number>={};let simulations=0;
 for(const source of sources){
  const audit=solve(source.level,budget);simulations+=audit.simulations;
  if(audit.status!=='unique'||!audit.allObjectsNecessary){const reason=audit.status==='unique'?'unnecessary-stock':audit.status;rejected[reason]=(rejected[reason]??0)+1;console.log('REJECT',source.level.id,reason);continue;}
  const trace=simulate(source.level,audit.solutions[0]!);
  const events=[...new Set(trace.flatMap(f=>f.events))];
  accepted.push({...source,audit,quality:{legalConfigurations:audit.simulations,plausibleFailures:audit.simulations-1,objects:source.level.items.length,events,durationTicks:trace.at(-1)!.tick}});
  console.log('CERTIFIED',source.level.id,audit.simulations,audit.elapsedMs+'ms',events.join(', '));
 }
 const report={version:2,seed,candidates:sources.length,accepted:accepted.length,rejected,simulations,elapsedMs:Math.round(performance.now()-start),levels:accepted};
 mkdirSync('data/escape/v2',{recursive:true});
 writeFileSync(explore?'data/escape/v2/exploration.json':'data/escape/v2/audit.json',JSON.stringify(report,null,2)+'\n');
 if(!explore){
  if(accepted.length!==sources.length)throw new Error('Reference catalogue not fully certified; public file unchanged');
  // Deliberate public projection: no witness, solver, proof or quality route events.
  writeFileSync('src/escape/v2/catalogue.json',JSON.stringify(accepted.map(e=>e.level),null,2)+'\n');
 }
 console.log(JSON.stringify({...report,levels:undefined}));
}
