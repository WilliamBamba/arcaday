import type {Kind,Level} from '../../../src/escape/v2/model';
export const make=(id:string,platforms:Level['platforms'],stock:Kind[],start={x:.5,y:9},flag={x:5.5,y:9},extra:Partial<Level>={}):Level=>({
 id,name:id,theme:id,columns:6,rows:11,platforms,start,flag,direction:1,items:stock.map((kind,i)=>({kind,id:kind+'-'+i,position:null})),switches:[],doors:[],spikes:[],lasers:[],turrets:[],...extra,
});
export function candidates(seed=1):Level[]{
 const result:Level[]=[];
 const add=(l:Level)=>result.push(l);
 // Each family explores a different causal structure; seed rotates the deterministic order.
 for(let x=1;x<5;x++)for(let y=5;y<=8;y++){
  add(make('retour-'+x+'-'+y,[{x:0,y:9,w:6,h:2},{x:0,y,w:x,h:.4}],['spring','turn'],{x:.5,y:9},{x:.5,y},{}));
  add(make('porte-'+x+'-'+y,[{x:0,y:9,w:6,h:2},{x:4,y:6,w:2,h:.4}],['metal','spring'],{x:.5,y:9},{x:5.5,y:6},{switches:[{id:'A',x:x+.5,y:9}],doors:[{x:3,y:7,w:.3,h:2,switchId:'A'}]}));
 }
 for(let x=1;x<5;x++)for(let flag=2;flag<6;flag++){
  add(make('laser-'+x+'-'+flag,[{x:0,y:9,w:6,h:2}],['metal','spring'],{x:.5,y:9},{x:flag+.5,y:9},{lasers:[{x:5.95,y:8.55,direction:-1}]}));
  add(make('tourelle-'+x+'-'+flag,[{x:0,y:9,w:6,h:2}],['metal','spring'],{x:.5,y:9},{x:flag+.5,y:9},{turrets:[{x:5.95,y:8.55,direction:-1,period:90,phase:x*20}]}));
 }
 for(let edge=2;edge<=4;edge++)for(let rise=1;rise<=3;rise++){
  const p=[{x:0,y:9,w:edge,h:2},{x:edge+2,y:9-rise,w:6-edge-2,h:2+rise}].filter(p=>p.w);
  if(p.length===2)add(make('pics-'+edge+'-'+rise,p,['bridge','spring'],{x:.5,y:9},{x:5.5,y:9-rise},{spikes:[{x:edge,y:10,w:2,h:.5}]}));
 }
 for(let exit=1;exit<5;exit++)for(let high=4;high<=7;high++)for(let reverse=0;reverse<2;reverse++){
  const p=[{x:0,y:9,w:3,h:2},{x:3,y:high,w:3,h:.4}];
  add(make('portail-'+exit+'-'+high+'-'+reverse,p,['portal','spring'],{x:.5,y:9},{x:5.5,y:high},{exit:{x:exit+.5,y:9},direction:reverse?-1:1}));
 }
 for(let top=4;top<=7;top++)for(let door=3;door<=5;door++){
  add(make('chute-'+top+'-'+door,[{x:0,y:top,w:2,h:.4},{x:2,y:9,w:1,h:2},{x:3,y:8,w:3,h:3}],['crate'],{x:.5,y:top},{x:5.5,y:8},{switches:[{id:'A',x:2.5,y:9}],doors:[{x:door,y:6,w:.3,h:2,switchId:'A'}]}));
 }
 for(let gap=2;gap<=3;gap++)for(let rise=1;rise<=3;rise++)for(let type=0;type<3;type++) {
  const p=[{x:0,y:9,w:3,h:2},{x:4,y:9,w:1,h:2},{x:5+gap,y:9-rise,w:2,h:2+rise}];
  const extra:Partial<Level>={columns:7+gap};
  if(type===0)extra.lasers=[{x:5+gap-.1,y:8.5,direction:-1}];
  if(type===1)extra.turrets=[{x:5+gap-.1,y:8.5,direction:-1,period:90,phase:1}];
  if(type===2){extra.switches=[{id:'A',x:4.5,y:9}];extra.doors=[{x:6+gap,y:7-rise,w:.2,h:2,switchId:'A'}];}
  add(make('rempart-'+gap+'-'+rise+'-'+type,p,['metal','bridge','spring','spring'],{x:.5,y:9},{x:6.5+gap,y:9-rise},extra));
 }
 for(let rise=1;rise<=3;rise++)for(let exit=3;exit<6;exit++) {
  add(make('traverse-'+rise+'-'+exit,[{x:0,y:3,w:2,h:.4},{x:2,y:1,w:1,h:9},{x:3,y:9,w:2,h:2},{x:7,y:9-rise,w:2,h:2+rise}],['portal','bridge','spring'],{x:.5,y:3},{x:8.5,y:9-rise},{columns:9,exit:{x:exit+.5,y:9}}));
 }
 for(let rise=1;rise<=3;rise++)for(let flag=3;flag<=5;flag++)for(let x=1;x<5;x++) {
  add(make('sentinelle-'+rise+'-'+flag+'-'+x,[{x:0,y:9,w:6,h:2},{x:2,y:9-rise,w:1,h:rise}],['metal','spring'],{x:.5,y:9},{x:flag+.5,y:9},{lasers:[{x:5.95,y:8.55,direction:-1}]}));
 }
 for(let x=1;x<6;x++)for(let gate=1;gate<5;gate++)for(let f=1;f<6;f++) {
  add(make('plaque-'+x+'-'+gate+'-'+f,[{x:0,y:9,w:6,h:2}],['metal'],{x:.5,y:9},{x:f+.5,y:9},{switches:[{id:'A',x:x+.5,y:9}],doors:[{x:gate,y:7,w:.2,h:2,switchId:'A'}]}));
 }
 for(let x=1;x<=4;x++)for(let y=5;y<=8;y++)for(let plate=0;plate<6;plate++) {
  add(make('retour-porte-'+x+'-'+y+'-'+plate,[{x:0,y:9,w:6,h:2},{x:0,y,w:x,h:.4}],['spring','turn','metal'],{x:.5,y:9},{x:.5,y},{switches:[{id:'A',x:plate+.5,y:9}],doors:[{x:.8,y:y-2,w:.2,h:2,switchId:'A'}]}));
 }
 // An upper chamber teleports into a lower mechanism: exit remains constrained.
 for(let type=0;type<3;type++)for(let rise=2;rise<=3;rise++){
  const p=[{x:0,y:3,w:2,h:.4},{x:2,y:1,w:1,h:4},{x:0,y:9,w:3,h:2},{x:4,y:9,w:1,h:2},{x:7,y:9-rise,w:2,h:2+rise}];
  const extra:Partial<Level>={columns:9,exit:{x:.5,y:9}};
  if(type===0)extra.lasers=[{x:6.9,y:8.5,direction:-1}];
  if(type===1)extra.turrets=[{x:6.9,y:8.5,direction:-1,period:90,phase:1}];
  if(type===2){extra.switches=[{id:'A',x:4.5,y:9}];extra.doors=[{x:8,y:7-rise,w:.2,h:2,switchId:'A'}];}
  add(make('relais-'+type+'-'+rise,p,['portal','metal','bridge','spring','spring'],{x:.5,y:3},{x:8.5,y:9-rise},extra));
 }
 let rng=seed>>>0;const rand=(n:number)=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n;};
 for(let n=0;n<1500;n++){
  const heights=Array.from({length:6},()=>rand(5)+6);
  const platforms=heights.map((y,x)=>({x,y,w:1,h:11-y}));
  const startCol=rand(6),flagCol=rand(6);if(startCol===flagCol)continue;
  const plate=rand(6),gate=rand(6);
  add(make('poussee-'+n,platforms,['crate','spring','turn'],{x:startCol+.5,y:heights[startCol]!},{x:flagCol+.5,y:heights[flagCol]!},{direction:rand(2)?1:-1,
   switches:[{id:'A',x:plate+.5,y:heights[plate]!}],doors:[{x:gate,y:heights[gate]!-2,w:.2,h:2,switchId:'A'}]}));
 }
 const wood=result.find(l=>l.id==='poussee-45');
 if(wood)for(let y=5.5;y<10;y++)for(let x=0;x<=6;x+=6)for(let phase=1;phase<=61;phase+=30){
  add({...wood,id:'chaine-tir-'+y+'-'+x+'-'+phase,items:[...wood.items,{id:'metal-3',kind:'metal',position:null}],switches:[],doors:[],turrets:[{x:x===0?.05:5.95,y,direction:x===0?1:-1,period:90,phase}]});
 }
 return result.slice(seed%result.length).concat(result.slice(0,seed%result.length));
}
