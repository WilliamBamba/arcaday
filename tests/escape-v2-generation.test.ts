import {describe,it,expect} from 'vitest';
import {productionCandidates,safeStart,quality} from '../scripts/escape/v2/production';
import {make} from '../scripts/escape/v2/explore';
import {solve} from '../scripts/escape/v2/solver';
import {outcome} from '../src/escape/v2/engine';
import history from '../data/escape/v2/audit.json';
import type {Level,Item} from '../src/escape/v2/model';
describe('V2 production selection',()=>{
 it('reproduces spatial motifs and seeded profiles without random browser work',()=>{
  const a=productionCandidates(21,40);expect(a).toEqual(productionCandidates(21,40));expect(a).not.toEqual(productionCandidates(22,40));
  expect(new Set(a.map(l=>l.theme)).size).toBeGreaterThan(6);expect(a.some(l=>l.wrapX)).toBe(true);expect(a.some(l=>l.exit)).toBe(true);
 });
 it('rejects immediate exposure independently of preparation, including turret lanes',()=>{
  const l=make('unsafe',[{x:0,y:8,w:6,h:1}],[],{x:.5,y:8},{x:5.5,y:8},{rows:9,lasers:[{x:5.9,y:7.5,direction:-1}]});
  expect(safeStart(l)).toBe(false);expect(safeStart({...l,lasers:[],turrets:[{...l.lasers[0]!,period:90,phase:300}]})).toBe(false);
  expect(safeStart({...l,platforms:[...l.platforms,{x:2,y:6,w:1,h:2}]})).toBe(true);
  expect(safeStart(history.levels[6]!.level as Level)).toBe(false);
 });
 it('measures delayed support consequences; coordinate translation is not diversity',()=>{
  const h=history.levels[3]!,l=h.level as Level,solution=h.audit.solutions[0] as Item[];
  const q=quality(l,solution,[]);expect(q.push).toBe(true);expect(q.droppedTool).toBe(true);expect(q.difficulty).toBe('Difficile');
  const moved={...l,rows:l.rows+1,platforms:l.platforms.map(p=>({...p,y:p.y+1})),start:{...l.start,y:l.start.y+1},flag:{...l.flag,y:l.flag.y+1}};
  const plan=solution.map(i=>({...i,position:i.position?{...i.position,row:i.position.row+1}:null}));
  expect(quality(moved,plan,[]).fingerprint).toBe(q.fingerprint);
 });
 it('never promotes an incomplete search and keeps the observation hook read-only',()=>{
  const h=history.levels[3]!,l=h.level as Level;let count=0;
  expect(solve(l,1).status).toBe('incomplete');const proof=solve(l,1000,(_,f)=>{count++;expect(['won','lost']).toContain(f.status);});
  expect(proof.status).toBe('unique');expect(count).toBe(proof.simulations);expect(outcome(l,proof.solutions[0]!).status).toBe('won');
 });
});
