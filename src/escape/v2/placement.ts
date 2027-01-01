import { periodic, block, box, clone, height, overlaps, supports, width, type Item, type Level } from './model';
import type { Position, Platform } from '../levels';
const on = (surfaces: Platform[],x:number,y:number) => surfaces.some(s=>x>=s.x-.001 && x<=s.x+s.w+.001 && Math.abs(y-s.y)<.002);
const anchor = (surfaces: Platform[],x:number,y:number) => surfaces.some(s=>x>=s.x && x<=s.x+s.w && y>=s.y-.001 && y<s.y+s.h);
export function supported(level:Level,items:Item[],item:Item): boolean {
  if (!item.position) return true;
  const {col:x,row:y}=item.position;
  const solids=periodic(level,[...level.platforms,...items.filter(i=>i.id!==item.id && i.position && supports(i)).map(box)]);
  if(item.kind==='bridge') {
    const anchors=periodic(level,[...level.platforms,...items.filter(i=>i.id!==item.id && i.position && block(i.kind)).map(box)]);
    return (anchor(anchors,x-.05,y)||on(anchors,x+.05,y))&&(anchor(anchors,x+2.05,y)||on(anchors,x+1.95,y));
  }
  return on(solids,x+.1,y)&&on(solids,x+.9,y);
}
export function legal(level:Level,items:Item[],item:Item):boolean {
  if(!item.position)return true;
  const {col,row}=item.position;
  if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col+width(item.kind)>level.columns||row<1||row>=level.rows)return false;
  if(item.kind==='portal'&&!level.exit)return false;
  const b=box(item);
  const touchingTop=(p:Platform)=>item.kind==='bridge'&&Math.abs(p.y-row)<.001;
  if(level.platforms.some(p=>overlaps(b,p)&&!touchingTop(p)))return false;
  if(level.doors.some(p=>overlaps(b,p)))return false;
  if(overlaps(b,{x:level.start.x-.21,y:level.start.y-.7,w:.42,h:.7}))return false;
  if(items.some(i=>i.id!==item.id&&i.position&&overlaps(b,box(i))
    &&!(block(i.kind)&&touchingTop(box(i)))
    &&!(block(item.kind)&&i.kind==='bridge'&&i.position.row===row-1)))return false;
  return supported(level,items,item);
}
/** Remove unsupported dependents transitively; the UI records this as one undoable edit. */
export function place(level:Level,items:Item[],id:string,position:Position|null):Item[]|null {
  const next=clone(items),target=next.find(i=>i.id===id);
  if(!target)return null;
  target.position=position;
  for(let pass=0;pass<next.length;pass++)for(const i of next)if(i.id!==id&&i.position&&!supported(level,next,i))i.position=null;
  return next.every(i=>legal(level,next,i))?next:null;
}
/** Exact visible geometry first; proximity only breaks ties outside every silhouette. */
export function hitTest(items:Item[],x:number,y:number,tolerance:number):Item|undefined {
  const distances=items.filter(i=>i.position).map(i=>{
    const p=i.position!,h=height(i.kind),w=width(i.kind);
    const top=p.row-(i.kind==='bridge'?.12:h),bottom=p.row+(i.kind==='bridge'?.12:0);
    return {i,d:Math.hypot(Math.max(p.col-x,0,x-p.col-w),Math.max(top-y,0,y-bottom))};
  });
  return distances.filter(v=>v.d<=tolerance).sort((a,b)=>a.d-b.d || (a.i.kind==='bridge'?-1:1))[0]?.i;
}
