import {clone,type Item,type Level} from './model';
import {legal} from './placement';
export const STORAGE_KEY='arcaday.escape.v2.training.v1';
export interface Progress {items:Item[];history:Item[][];attempts:number;actions:number;won:boolean}
export const fresh=(l:Level):Progress=>({items:clone(l.items),history:[],attempts:0,actions:0,won:false});
export function restore(l:Level,value:unknown):Progress{
 const clean=fresh(l);if(!value||typeof value!=='object')return clean;
 const v=value as Partial<Progress>;
 const plan=(a:unknown):a is Item[]=>Array.isArray(a)&&a.length===l.items.length&&a.every((i,j)=>i&&i.id===l.items[j]!.id&&i.kind===l.items[j]!.kind&&(i.position===null||typeof i.position==='object'&&i.position!==null&&Number.isInteger(i.position.col)&&Number.isInteger(i.position.row)))&&a.every(i=>legal(l,a,i));
 if(!plan(v.items))return clean;
 clean.items=clone(v.items);clean.history=Array.isArray(v.history)?v.history.slice(-50).filter(plan).map(clone):[];
 for(const k of ['attempts','actions'] as const)if(Number.isSafeInteger(v[k])&&v[k]!>=0)clean[k]=v[k]!;
 clean.won=v.won===true;return clean;
}
export function readProgress(storage:Pick<Storage,'getItem'>,levels:Level[]):Progress[]{
 try{const data=JSON.parse(storage.getItem(STORAGE_KEY)??'{}');return levels.map(l=>restore(l,data?.[l.id]));}catch{return levels.map(fresh);}
}
export function writeProgress(storage:Pick<Storage,'setItem'>,levels:Level[],progress:Progress[]):boolean{
 try{storage.setItem(STORAGE_KEY,JSON.stringify(Object.fromEntries(levels.map((l,i)=>[l.id,progress[i]]))));return true;}catch{return false;}
}
