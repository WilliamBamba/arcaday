import { columnsOf, rowsOf, copyItems, type EscapeLevel, type Item, type Platform } from '../../src/escape/levels';
import { place, outcome } from '../../src/escape/engine';

export const canonical = (items: Item[]) => ['crate', 'bridge', 'spring'].map(kind => items
  .filter(i => i.kind === kind && i.position).map(i => `${i.position!.col},${i.position!.row}`).sort().join(';')).join('|');

const intersects = (a: Platform,b: Platform) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
export function validLevel(l: EscapeLevel): boolean {
  const cols = columnsOf(l), rows = rowsOf(l);
  return Number.isInteger(cols) && cols >= 4 && cols <= 10 && Number.isInteger(rows) && rows >= 5 && rows <= 11
    && l.platforms.length > 0 && l.platforms.every(p => [p.x,p.y,p.w,p.h].every(Number.isFinite)
      && p.x >= 0 && p.y >= 2 && p.w > 0 && p.h > 0 && p.x+p.w <= cols && p.y+p.h <= rows)
    && l.platforms.every((p,i)=>!l.platforms.slice(i+1).some(q=>intersects(p,q)))
    && [l.start,l.flag].every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > 0 && p.x < cols && p.y >= 2 && p.y < rows
      && l.platforms.some(s => s.y === p.y && p.x > s.x && p.x < s.x+s.w)
      && !l.platforms.some(s=>intersects(s,{x:p.x-.21,y:p.y-.7,w:.42,h:.7})))
    && l.start.x < l.flag.x && l.items.length <= 6 && new Set(l.items.map(i => i.id)).size === l.items.length
    && l.items.every(i => ['crate','bridge','spring'].includes(i.kind))
    && l.items.every(i => place(l,l.items,i.id,i.position) !== null);
}
export interface Audit {
  status: 'unique' | 'multiple' | 'impossible' | 'incomplete' | 'invalid';
  solutions: Item[][]; states: number; simulations: number; placements: number; elapsedMs: number;
  allObjectsNecessary: boolean;
}
/** Complete reachable placement lattice, including partial inventories. Springs
 * support nothing. All other dependencies can be assembled bottom-up. */
export function solve(level: EscapeLevel, budget = 250000): Audit {
  const start = performance.now();
  const result: Audit = { status: 'invalid', solutions: [], states: 0, simulations: 0, placements: 0, elapsedMs: 0, allObjectsNecessary: false };
  if (!validLevel(level)) return result;
  const visited = new Set<string>(), winners = new Set<string>();
  let interrupted = false;
  const stop = () => interrupted || winners.size > 1;
  function options(items: Item[], id: string, minimum = -1): Item[][] {
    const candidates: Item[][] = [];
    const item = items.find(i=>i.id===id)!;
    // Crates and springs can only rest at an existing surface height. Filtering
    // empty air here is exact, not a heuristic exclusion of losing placements.
    const heights = new Set(level.platforms.map(p=>p.y));
    for (const support of items) if (support.position && support.kind !== 'spring')
      heights.add(support.position.row-(support.kind==='crate'?1:0));
    for (let row = 1; row < rowsOf(level); row++) for (let col = 0; col < columnsOf(level); col++) {
      if (item.kind !== 'bridge' && !heights.has(row)) continue;
      if (row * columnsOf(level) + col <= minimum) continue;
      const next = place(level, items, id, {col,row});
      if (next) { candidates.push(next); result.placements++; }
    }
    return candidates;
  }
  function springs(items: Item[], minimum = -1) {
    if (stop()) return;
    if (result.simulations >= budget) { interrupted = true; return; }
    result.simulations++;
    if (outcome(level, items).status === 'won') {
      const key = canonical(items);
      if (!winners.has(key)) { winners.add(key); result.solutions.push(copyItems(items)); }
    }
    const item = items.find(i => i.kind === 'spring' && !i.position);
    if (item && !stop()) for (const next of options(items, item.id, minimum)) {
      const p = next.find(i => i.id === item.id)!.position!;
      springs(next,p.row*columnsOf(level)+p.col);
      if (stop()) break;
    }
  }
  function visit(items: Item[]) {
    if (stop()) return;
    const key = canonical(items);
    if (visited.has(key)) return;
    visited.add(key); result.states++;
    springs(items);
    for (const kind of ['crate','bridge']) {
      const item = items.find(i => i.kind === kind && !i.position);
      if (item && !stop()) for (const next of options(items,item.id)) { visit(next); if (stop()) break; }
    }
  }
  visit(level.items.map(i => ({...i,position:null})));
  result.status = winners.size > 1 ? 'multiple' : interrupted ? 'incomplete' : winners.size ? 'unique' : 'impossible';
  // Partial inventories were exhaustively searched: a unique complete plan cannot
  // have a removable unnecessary object, including removable support chains.
  result.allObjectsNecessary = result.status === 'unique' && result.solutions[0]!.every(i => i.position !== null);
  result.elapsedMs = Math.round(performance.now()-start);
  return result;
}
