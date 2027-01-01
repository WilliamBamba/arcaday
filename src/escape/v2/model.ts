import type { Platform, Position } from '../levels';
export type Kind = 'crate' | 'metal' | 'bridge' | 'spring' | 'turn' | 'portal';
export interface Item { id: string; kind: Kind; position: Position | null }
export interface Point { x: number; y: number }
export interface Switch extends Point { id: string }
export interface Door extends Platform { switchId: string }
export interface Emitter extends Point { direction: -1 | 1 }
export interface Level {
  id: string; name: string; theme: string; columns: number; rows: number;
  wrapX?: boolean;
  platforms: Platform[]; start: Point; direction: -1 | 1; flag: Point; items: Item[];
  switches: Switch[]; doors: Door[]; spikes: Platform[]; lasers: Emitter[];
  turrets: (Emitter & { period: number; phase: number })[]; exit?: Point;
}
export const kinds: Kind[] = ['crate','metal','bridge','spring','turn','portal'];
export const names: Record<Kind,string> = {crate:'Bois',metal:'Métal',bridge:'Pont',spring:'Trampoline',turn:'Inverseur',portal:'Entrée A'};
export const width = (kind: Kind) => kind === 'bridge' ? 2 : 1;
export const block = (kind: Kind) => kind === 'crate' || kind === 'metal';
export const height = (kind: Kind) => block(kind) ? 1 : kind === 'bridge' ? 0 : kind === 'portal' ? .8 : kind === 'turn' ? .55 : .4;
export const clone = (items: Item[]): Item[] => items.map(i=>({...i,position:i.position?{...i.position}:null}));
export const box = (i: Item): Platform => ({x:i.position!.col,y:i.position!.row-height(i.kind),w:width(i.kind),h:i.kind==='bridge'?.12:height(i.kind)});
export const overlaps = (a: Platform,b: Platform) => a.x < b.x+b.w-.001 && a.x+a.w > b.x+.001 && a.y < b.y+b.h-.001 && a.y+a.h > b.y+.001;
export const supports = (i: Item) => block(i.kind) || i.kind === 'bridge';

/** Periodic collision images; preparation still uses whole, in-bounds objects. */
export const periodic = (level:Level, shapes:Platform[]):Platform[] => level.wrapX
  ? shapes.flatMap(p=>[p,{...p,x:p.x-level.columns},{...p,x:p.x+level.columns}]) : shapes;
export const wrap = (x:number,columns:number) => Math.round((((x%columns)+columns)%columns)*1e9)/1e9 % columns;
