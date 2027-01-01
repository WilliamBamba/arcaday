import { kinds, block, box, overlaps, type Item, type Level } from '../../../src/escape/v2/model';
import { legal } from '../../../src/escape/v2/placement';
import { outcome, type Frame } from '../../../src/escape/v2/engine';
export const canonical=(items:Item[])=>kinds.map(k=>items.filter(i=>i.kind===k&&i.position).map(i=>`${i.position!.col},${i.position!.row}`).sort().join(';')).join('|');
export function validLevel(l:Level){
  return (l.wrapX===undefined||typeof l.wrapX==='boolean')&&Number.isInteger(l.columns)&&l.columns>=4&&l.columns<=10&&Number.isInteger(l.rows)&&l.rows>=5&&l.rows<=13
    &&l.items.length<=7&&new Set(l.items.map(i=>i.id)).size===l.items.length&&l.items.every(i=>kinds.includes(i.kind))
    &&l.platforms.length>0&&l.platforms.every(p=>[p.x,p.y,p.w,p.h].every(Number.isFinite)&&p.x>=0&&p.y>=1&&p.w>0&&p.h>0&&p.x+p.w<=l.columns&&p.y+p.h<=l.rows)
    &&l.platforms.every((p,i)=>!l.platforms.slice(i+1).some(q=>overlaps(p,q)))
    &&[l.start,l.flag,...(l.exit?[l.exit]:[])].every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>0&&p.x<l.columns&&p.y>=1&&p.y<l.rows)
    &&(l.direction===1||l.direction===-1)&&l.doors.every(d=>l.switches.some(s=>s.id===d.switchId))
    &&l.turrets.every(t=>Number.isInteger(t.period)&&t.period>0&&Number.isInteger(t.phase)&&t.phase>=1)
    &&new Set(l.switches.map(s=>s.id)).size===l.switches.length
    &&l.switches.every(s=>Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.x>0&&s.x<l.columns&&s.y>0&&s.y<l.rows)
    &&[...l.lasers,...l.turrets].every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.x>=0&&e.x<=l.columns&&e.y>=0&&e.y<l.rows&&(e.direction===1||e.direction===-1))
    &&[...l.doors,...l.spikes].every(p=>[p.x,p.y,p.w,p.h].every(Number.isFinite)&&p.x>=0&&p.y>=0&&p.w>0&&p.h>0&&p.x+p.w<=l.columns&&p.y+p.h<=l.rows)
    &&[l.start,l.flag].every(p=>l.platforms.some(s=>p.x>s.x&&p.x<s.x+s.w&&p.y===s.y)
      &&!l.platforms.some(s=>overlaps(s,{x:p.x-.21,y:p.y-.7,w:.42,h:.7})))
    &&!l.doors.some(s=>overlaps(s,{x:l.start.x-.21,y:l.start.y-.7,w:.42,h:.7}))
    &&l.items.every(i=>!i.position||legal(l,l.items,i));
}
export interface Audit {
  status:'invalid'|'incomplete'|'unique'|'multiple'|'impossible'; solutions:Item[][];
  simulations:number; states:number; elapsedMs:number; allObjectsNecessary:boolean;
  /** Exhaustive omission classes (remove one indistinguishable copy of each kind). */
  omissions:Partial<Record<Item['kind'],{tested:number;winning:number}>>;
}
export function solve(level:Level,budget=150000, observe?:(items:Item[],result:Frame)=>void):Audit {
  const start=performance.now();
  const result:Audit={status:'invalid',solutions:[],simulations:0,states:0,elapsedMs:0,allObjectsNecessary:false,omissions:{}};
  if(!validLevel(level))return result;
  for(const kind of kinds)if(level.items.some(i=>i.kind===kind))result.omissions[kind]={tested:0,winning:0};
  const seen=new Set<string>();let interrupted=false;
  const stop=()=>interrupted||result.solutions.length>1;
  function visit(items:Item[]){
    if(stop())return;
    const key=canonical(items);if(seen.has(key))return;seen.add(key);result.states++;
    if(result.simulations>=budget){interrupted=true;return;}
    result.simulations++;
    const final=outcome(level,items);observe?.(items,final);
    const won=final.status==='won';
    for(const kind of kinds)if(items.some(i=>i.kind===kind&&!i.position)){const o=result.omissions[kind]!;o.tested++;if(won)o.winning++;}
    if(won)result.solutions.push(items.map(i=>({...i,position:i.position?{...i.position}:null})));
    // All supports are assembled before non-supporting objects. Any legal stable
    // configuration has this acyclic bottom-up ordering. Partial stock is simulated.
    for(const kind of kinds){
      const target=items.find(i=>i.kind===kind&&!i.position);if(!target||stop())continue;
      if((block(kind)||kind==='bridge')&&items.some(i=>i.position&&!block(i.kind)&&i.kind!=='bridge'))continue;
      const heights=new Set(level.platforms.map(p=>p.y));
      for(const i of items)if(i.position&&(block(i.kind)||i.kind==='bridge'))heights.add(box(i).y);
      for(let row=1;row<level.rows;row++)for(let col=0;col<level.columns;col++){
        if(kind!=='bridge'&&!heights.has(row))continue;
        const next=items.map(i=>i.id===target.id?{...i,position:{col,row}}:i);
        if(next.every(i=>legal(level,next,i)))visit(next);
        if(stop())return;
      }
    }
  }
  visit(level.items.map(i=>({...i,position:null})));
  result.status=result.solutions.length>1?'multiple':interrupted?'incomplete':result.solutions.length?'unique':'impossible';
  result.allObjectsNecessary=result.status==='unique'&&result.solutions[0]!.every(i=>i.position)&&Object.values(result.omissions).every(o=>o.winning===0);
  result.elapsedMs=Math.round(performance.now()-start);return result;
}
