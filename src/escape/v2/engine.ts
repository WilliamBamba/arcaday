import { periodic, wrap, block, box, clone, overlaps, supports, type Item, type Level, type Point } from './model';
import { supported } from './placement';
import type { Platform } from '../levels';
export const DT=1/60;
export interface Shot extends Point { direction:-1|1 }
export interface Beam { x:number; y:number; end:number }
export interface Frame extends Point {
  vy:number; grounded:boolean; direction:-1|1; status:'running'|'won'|'lost'; reason:string;
  items:Item[]; open:string[]; shots:Shot[]; beams:Beam[]; events:string[]; tick:number;
}
export const body=(p:Point):Platform=>({x:p.x-.21,y:p.y-.7,w:.42,h:.7});
function active(level:Level,items:Item[]) {
  return level.switches.filter(s=>items.some(i=>i.position&&block(i.kind)&&Math.abs(i.position.row-s.y)<.02&&Math.abs(i.position.col+.5-s.x)<.16)).map(s=>s.id);
}
function solids(level:Level,items:Item[],open:string[]) {
  return periodic(level,[...level.platforms,...level.doors.filter(d=>!open.includes(d.switchId)),...items.filter(i=>i.position&&supports(i)).map(box)]);
}
export function beams(level:Level,items:Item[],open:string[]):Beam[] {
  const walls=[...level.platforms,...level.doors.filter(d=>!open.includes(d.switchId)),...items.filter(i=>i.position&&i.kind==='metal').map(box)];
  return level.lasers.map(e=>{
    let end=e.direction===1?level.columns:0;
    for(const s of walls)if(e.y>s.y+.001&&e.y<s.y+s.h-.001){
      const edge=e.direction===1?s.x:s.x+s.w;
      if((edge-e.x)*e.direction>=0&&(edge-end)*e.direction<0)end=edge;
    }
    return {x:e.x,y:e.y,end};
  });
}
export const beamHits=(b:Beam,p:Platform)=>b.y>p.y+.001&&b.y<p.y+p.h-.001&&Math.max(b.x,b.end)>p.x+.001&&Math.min(b.x,b.end)<p.x+p.w-.001;
/** One deterministic kernel, optionally retaining snapshots for animation. No random values or wall clock. */
export function simulate(level:Level,plan:Item[],record=true):Frame[] {
  const items=clone(plan);
  let s:Frame={...level.start,vy:0,grounded:true,direction:level.direction,status:'running',reason:'',items,open:active(level,items),shots:[],beams:[],events:[],tick:0};
  const frames:Frame[]=[];
  const seen=new Set<string>();
  const bodies=(p:Point)=>periodic(level,[body(p)]);
  const hitHero=(p:Platform)=>bodies(s).some(b=>overlaps(p,b));
  const latch=new Set<string>(),teleported=new Set<string>(),velocities=new Map<string,number>();
  const save=()=>{if(record)frames.push({...s,items:clone(items),open:[...s.open],shots:s.shots.map(p=>({...p})),beams:s.beams.map(b=>({...b})),events:[...s.events]});};
  const lose=(reason:string)=>{s.status='lost';s.reason=reason;};
  save();
  for(let tick=1;tick<=1800&&s.status==='running';tick++){
    s.tick=tick;s.events=[];
    // Bottom-up gravity; supports do not magically carry their payload when pushed.
    for(const i of [...items].filter(i=>i.position).sort((a,b)=>b.position!.row-a.position!.row||a.position!.col-b.position!.col||a.kind.localeCompare(b.kind))){
      if(!i.position)continue;
      if(supported(level,items,i)){velocities.set(i.id,0);continue;}
      const old=box(i),v=(velocities.get(i.id)??0)+13*DT,dy=v*DT;
      const floors=solids(level,items.filter(j=>j.id!==i.id),s.open);
      let floor:Platform|undefined;
      for(const p of floors)if(old.y+old.h<=p.y+.13&&old.y+old.h+dy>=p.y&&old.x<p.x+p.w-.01&&old.x+old.w>p.x+.01&&(!floor||p.y<floor.y))floor=p;
      if(floor){
        i.position.row=floor.y;velocities.set(i.id,0);
        if(i.kind==='bridge'&&!supported(level,items,i)){i.position=null;s.events.push('break:'+i.id);continue;}
      }
      else {i.position.row+=dy;velocities.set(i.id,v);}
      if(i.position.row>level.rows+1){i.position=null;s.events.push('fall:'+i.id);}
      else if(hitHero(box(i))&&block(i.kind))lose('Un objet vous écrase.');
    }
    s.open=active(level,items);
    s.beams=beams(level,items,s.open);
    // Metal absorbs hazards; other objects are destroyed on contact.
    for(const i of items)if(i.position&&i.kind!=='metal'&&(s.beams.some(b=>periodic(level,[box(i)]).some(p=>beamHits(b,p)))||periodic(level,level.spikes).some(p=>overlaps(box(i),p)))){
      i.position=null;s.events.push('destroy:'+i.id);
    }
    for(const e of level.turrets)if(tick>=e.phase&&(tick-e.phase)%e.period===0)s.shots.push({x:e.x,y:e.y,direction:e.direction});
    s.shots=s.shots.filter(p=>{
      p.x+=p.direction*3*DT;
      if(p.x<0||p.x>level.columns)return false;
      const bullet={x:p.x-.08,y:p.y-.08,w:.16,h:.16};
      if([...level.platforms,...level.doors.filter(d=>!s.open.includes(d.switchId))].some(w=>overlaps(bullet,w)))return false;
      const target=items.find(i=>i.position&&periodic(level,[box(i)]).some(b=>overlaps(bullet,b)));
      if(target){if(target.kind!=='metal'){target.position=null;s.events.push('destroy:'+target.id);}return false;}
      if(hitHero(bullet)){lose('Touché par un projectile.');return false;}
      return true;
    });
    if(s.status!=='running'){save();break;}
    for(const id of [...latch]){const i=items.find(i=>i.id===id);if(!i?.position||Math.abs(s.x-i.position.col-.5)>.65||Math.abs(s.y-i.position.row)>.15)latch.delete(id);}
    const trigger=items.find(i=>i.position&&!block(i.kind)&&i.kind!=='bridge'&&!latch.has(i.id)&&s.grounded
      &&Math.abs(s.y-i.position.row)<.02&&Math.abs(s.x-i.position.col-.5)<.055);
    if(trigger&&trigger.position){
      latch.add(trigger.id);
      if(trigger.kind==='spring'){s.vy=-8.2;s.grounded=false;s.events.push('bounce:'+trigger.id);}
      if(trigger.kind==='turn'){s.direction=s.direction===1?-1:1;s.events.push('turn:'+trigger.id);}
      if(trigger.kind==='portal'&&level.exit&&!teleported.has(trigger.id)){
        teleported.add(trigger.id);s.x=level.exit.x;s.y=level.exit.y;s.vy=0;s.grounded=false;s.events.push('teleport:'+trigger.id);
      }
    }
    const oldY=s.y;
    const nextX=s.x+s.direction*1.8*DT;
    const nextBody=body({x:nextX,y:s.y});
    const crate=items.find(i=>i.kind==='crate'&&i.position&&periodic(level,[box(i)]).some(p=>overlaps(nextBody,p)));
    if(crate?.position&&s.grounded&&Math.abs(crate.position.row-s.y)<.02){
      const moved={...crate,position:{...crate.position,col:s.direction===1?nextX+.211:nextX-1.211}};
      const obstacles=solids(level,items.filter(i=>i.id!==crate.id),s.open);
      // Payloads touching the top are left behind and settle on the next tick.
      if(!obstacles.some(p=>overlaps(box(moved),p))){crate.position=moved.position;if(level.wrapX)crate.position.col=wrap(crate.position.col,level.columns);s.events.push('push:'+crate.id);}
    }
    s.x=level.wrapX?wrap(nextX,level.columns):nextX;if(level.wrapX&&Math.abs(s.x-nextX)>1)s.events.push('wrap:hero');s.vy+=13*DT;s.y+=s.vy*DT;s.grounded=false;
    const ground=solids(level,items,s.open);
    let landing:Platform|undefined;
    for(const p of ground)if(s.vy>=0&&oldY<=p.y+.001&&s.y>=p.y&&s.x+.21>p.x+.001&&s.x-.21<p.x+p.w-.001&&(!landing||p.y<landing.y))landing=p;
    if(landing){s.y=landing.y;s.vy=0;s.grounded=true;}
    if(ground.some(p=>overlaps(body(s),p)))lose('Un obstacle bloque le passage.');
    else if(s.beams.some(b=>bodies(s).some(p=>beamHits(b,p))))lose('Le rayon atteint le personnage.');
    else if(periodic(level,level.spikes).some(p=>overlaps(body(s),p)))lose('Attention aux pics.');
    else if(s.x<-.5||s.x>level.columns+.5||s.y>level.rows+.5||s.y<.7)lose('Le parcours quitte le terrain.');
    else if(s.grounded&&Math.abs(s.x-level.flag.x)<.2&&Math.abs(s.y-level.flag.y)<.05){s.status='won';s.reason='La chaîne fonctionne. Évasion réussie !';}
    if(level.wrapX&&s.status==='running'){
      // Exact repeated state only: never infer a cycle from approximate positions.
      // Cadence, latches, object velocities and one-use portals are part of the state.
      const key=JSON.stringify([s.x,s.y,s.vy,s.grounded,s.direction,items,s.open,s.shots,
        [...latch].sort(),[...teleported].sort(),[...velocities].sort(),
        level.turrets.map(t=>tick<t.phase?tick-t.phase:(tick-t.phase)%t.period)]);
      if(seen.has(key))lose('Le parcours se répète : boucle.');else seen.add(key);
    }
    save();
  }
  if(s.status==='running'){lose('Parcours trop long ou boucle : revoyez le plan.');save();}
  if(!record)frames.push(s);
  return frames;
}
export const outcome=(level:Level,items:Item[])=>simulate(level,items,false)[0]!;
