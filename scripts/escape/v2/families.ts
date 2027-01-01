import {make} from './explore';
import type {Level,Kind} from '../../../src/escape/v2/model';
/** Constructive spatial motifs. Certification, not the motif, determines the solution. */
export function families(seed:number):Level[]{
 const result:Level[]=[];let serial=0;
 function add(family:string,platforms:Level['platforms'],stock:Kind[],start:Level['start'],flag:Level['flag'],extra:Partial<Level>={}){
  result.push(make(`v2-${seed}-c${serial++}`,platforms,stock,start,flag,{columns:7,rows:9,theme:family,...extra}));
 }
 for(const width of [6,7,8])for(const rise of [1,2,3])for(const shelf of [1,2,3])for(const wrapX of [false,true]){
  const floor={x:0,y:8,w:width,h:1},balcony={x:0,y:8-rise,w:shelf,h:.35};
  add('Retours',[floor,balcony],['spring','turn'],{x:.5,y:8},{x:.5,y:8-rise},{columns:width,wrapX});
  for(const plate of [1,width-2])add('Appuis et portes',[floor,balcony],['metal','spring','turn'],{x:.5,y:8},{x:.5,y:8-rise},{columns:width,wrapX,switches:[{id:'A',x:plate+.5,y:8}],doors:[{x:.8,y:6-rise,w:.2,h:2,switchId:'A'}]});
  const trough=[{x:0,y:8-rise,w:shelf,h:1+rise},{x:shelf,y:8,w:width-shelf,h:1}];
  for(const startCol of [shelf,shelf+1]){
   if(startCol>=width-2)continue;
   add('Appuis combinés',trough,['crate','spring','turn'],{x:startCol+.5,y:8},{x:shelf-.5,y:8-rise},{columns:width,wrapX});
   // A second shelf makes the same objects compete for two changes of altitude.
   add('Doubles étages',[...trough,{x:width-2,y:4,w:2,h:.35}],['crate','spring','turn'],{x:startCol+.5,y:8},{x:width-.5,y:4},{columns:width,wrapX});
  }
  if(wrapX)for(const startCol of [width-3,width-2]){
   add('Jonction aérienne',trough,['spring'],{x:startCol+.5,y:8},{x:.5,y:8-rise},{columns:width,wrapX});
   add('Jonction aérienne',trough,['metal','spring'],{x:startCol+.5,y:8},{x:.5,y:8-rise},{columns:width,wrapX});
  }
 }
 // Teleportation happens after choosing an upper route, rather than in a sealed
 // starting pocket. Exit placement is fixed; a second balcony remains to reach.
 for(const width of [6,7,8])for(const left of [1,2,3])for(const top of [4,5,6])for(const exitX of [1,width-2])for(const wrapX of [false,true]){
  const p=[{x:0,y:8,w:width,h:1},{x:0,y:top,w:left,h:.3},{x:width-2,y:3,w:2,h:.3}];
  add('Correspondances',p,['portal','spring','turn'],{x:width-2.5,y:8},{x:width-.5,y:3},{columns:width,wrapX,exit:{x:exitX+.5,y:top},direction:-1});
 }
 // Spanning pits and stacked launchers, with the initial platform shielded by a wall.
 for(const width of [7,8,9])for(const gap of [1,2])for(const rise of [1,2,3])for(const danger of ['none','spikes','laser'])for(const wrapX of [false,true]){
  const p=[{x:0,y:8,w:3,h:1},{x:3+gap,y:8-rise,w:width-3-gap,h:rise+1}];
  const extra:Partial<Level>={columns:width,wrapX};
  if(danger==='spikes')extra.spikes=[{x:3,y:8.5,w:gap,h:.3}];
  if(danger==='laser')extra.lasers=[{x:width-.05,y:7.5,direction:-1}];
  add('Franchissements',p,['bridge','spring'],{x:.5,y:8},{x:width-.5,y:8-rise},extra);
  add('Constructions',p,['metal','bridge','spring'],{x:.5,y:8},{x:width-.5,y:8-rise},extra);
 }
 return result;
}
