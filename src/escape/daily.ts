import { copyItems, type EscapeLevel, type Item } from './levels';
import { place, outcome } from './engine';

export type Difficulty = 'easy' | 'intermediate' | 'hard';
export interface CatalogueEntry { id: string; seed: number; difficulty: Difficulty; level: EscapeLevel }
export interface Progress { items: Item[]; history: Item[][]; attempts: number; actions: number; won: boolean; elapsedMs: number }
export const fresh = (level: EscapeLevel): Progress => ({items:copyItems(level.items),history:[],attempts:0,actions:0,won:false,elapsedMs:0});
export const EPOCH = Date.UTC(2026,11,24);
export function challenge(now: number, catalogue: CatalogueEntry[]) {
  const day = Math.floor((now-EPOCH)/86400000);
  return {date:new Date(now).toISOString().slice(0,10),number:day+1,entry:catalogue[((day % catalogue.length)+catalogue.length)%catalogue.length]!};
}
export const storageKey = (date: string, id: string) => `arcaday.escape.daily.v1.${date}.${id}`;
function validItems(value: unknown, level: EscapeLevel): value is Item[] {
  if (!Array.isArray(value) || value.length !== level.items.length) return false;
  return value.every((i,index) => i && i.id === level.items[index]!.id && i.kind === level.items[index]!.kind
    && (i.position === null || (i.position && Number.isInteger(i.position.col) && Number.isInteger(i.position.row))))
    && value.every(i => place(level,value,i.id,i.position) !== null);
}
export function restore(raw: string | null, level: EscapeLevel): Progress {
  if (!raw) return fresh(level);
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== 'object') return fresh(level);
    const p = v as Progress;
    if (!validItems(p.items,level) || ![p.attempts,p.actions,p.elapsedMs].every(n => Number.isSafeInteger(n) && n >= 0)
      || typeof p.won !== 'boolean' || (p.won && outcome(level,p.items).status !== 'won')) return fresh(level);
    return {...p,items:copyItems(p.items),history:Array.isArray(p.history) ? p.history.slice(-50).filter(h => validItems(h,level)).map(copyItems) : []};
  } catch { return fresh(level); }
}
export const timeLabel = (ms: number) => `${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;
