import {describe,it,expect} from 'vitest';
import {fresh,restore,readProgress,writeProgress,STORAGE_KEY} from '../src/escape/v2/progress';
import {make} from '../scripts/escape/v2/explore';
const level=make('persistent',[{x:0,y:6,w:6,h:1}],['crate','spring'],{x:.5,y:6},{x:5.5,y:6},{rows:7});
describe('V2 training persistence',()=>{
 it('round-trips preparation, undo, counters and completion without writing V1',()=>{
  const data=new Map([['arcaday.escape.daily','untouched']]);
  const store={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,v:string)=>{data.set(key,v);}};
  const p=fresh(level);p.history=[p.items];p.items=p.items.map((i,n)=>({...i,position:{col:2,row:n?5:6}}));p.won=true;p.actions=4;p.attempts=2;
  expect(writeProgress(store,[level],[p])).toBe(true);expect(readProgress(store,[level])).toEqual([p]);expect(data.get('arcaday.escape.daily')).toBe('untouched');expect([...data.keys()]).toEqual(['arcaday.escape.daily',STORAGE_KEY]);
 });
 it('rejects malformed, overlapping, out-of-bounds and incompatible saves',()=>{
  expect(restore(level,{items:[null,null]})).toEqual(fresh(level));
  expect(restore(level,{...fresh(level),items:level.items.map(i=>({...i,position:{col:2,row:6}}))})).toEqual(fresh(level));
  expect(restore(level,{...fresh(level),items:level.items.map(i=>({...i,position:{col:90,row:6}}))})).toEqual(fresh(level));
  expect(readProgress({getItem:()=>'{broken'},[level])).toEqual([fresh(level)]);
 });
 it('handles unavailable storage and bounds the undo history',()=>{
  expect(readProgress({getItem:()=>{throw Error();}},[level])).toEqual([fresh(level)]);
  expect(writeProgress({setItem:()=>{throw Error();}},[level],[fresh(level)])).toBe(false);
  expect(restore(level,{...fresh(level),history:Array.from({length:80},()=>level.items)}).history).toHaveLength(50);
 });
});
