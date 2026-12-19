export type Kind = 'crate' | 'bridge' | 'spring';
export interface Position { col: number; row: number }
export interface Item { id: string; kind: Kind; position: Position | null }
export interface Platform { x: number; y: number; w: number; h: number }
export interface EscapeLevel {
  columns?: number;
  rows?: number;
  name: string;
  subtitle: string;
  hint: string;
  platforms: Platform[];
  start: { x: number; y: number };
  flag: { x: number; y: number };
  items: Item[];
}

export const levels: EscapeLevel[] = [
  {
    name: 'Faites de la place', subtitle: '01 / LA CAISSE',
    hint: 'Il avance tout droit. Déplacez la caisse pour libérer sa route.',
    start: { x: 0.5, y: 7 }, flag: { x: 7.5, y: 7 },
    platforms: [{ x: 0, y: 7, w: 8, h: 2 }, { x: 1, y: 4, w: 2, h: 0.45 }],
    items: [{ id: 'crate', kind: 'crate', position: { col: 3, row: 7 } }],
  },
  {
    name: 'Le grand saut', subtitle: '02 / PONT + TRAMPOLINE',
    hint: 'Un pont de deux cases. Un trampoline. À vous de choisir le point de saut.',
    start: { x: 0.5, y: 7 }, flag: { x: 7.5, y: 5 },
    platforms: [
      { x: 0, y: 7, w: 2, h: 2 }, { x: 4, y: 7, w: 2, h: 2 },
      { x: 6, y: 5, w: 2, h: 4 },
    ],
    items: [{ id: 'bridge', kind: 'bridge', position: null }, { id: 'spring', kind: 'spring', position: null }],
  },
  {
    name: 'Tout est une question de place', subtitle: '03 / À VOUS DE COMBINER',
    hint: 'La fosse est au pied du mur. Un objet peut aussi en porter un autre…',
    start: { x: 0.5, y: 7 }, flag: { x: 7.5, y: 5 },
    platforms: [
      { x: 0, y: 7, w: 4, h: 2 }, { x: 6, y: 5, w: 2, h: 4 },
      { x: 1, y: 4, w: 2, h: 0.45 },
    ],
    items: [
      { id: 'crate', kind: 'crate', position: { col: 2, row: 7 } },
      { id: 'bridge', kind: 'bridge', position: null }, { id: 'spring', kind: 'spring', position: null },
    ],
  },
  {
    name: 'Les appuis du vertige', subtitle: '04 / LE DÉFI',
    hint: 'Six objets. Deux fosses. À vous de construire le chemin jusqu’au sommet.',
    columns: 10, rows: 11,
    start: { x: 0.5, y: 9 }, flag: { x: 9.5, y: 5 },
    platforms: [
      { x: 0, y: 9, w: 3, h: 2 }, { x: 5, y: 8, w: 1, h: 3 },
      { x: 8, y: 8, w: 1, h: 3 }, { x: 9, y: 5, w: 1, h: 6 },
      { x: 6, y: 4, w: 1, h: 2 },
    ],
    items: [
      { id: 'crate-1', kind: 'crate', position: null }, { id: 'crate-2', kind: 'crate', position: null },
      { id: 'bridge-1', kind: 'bridge', position: null }, { id: 'bridge-2', kind: 'bridge', position: null },
      { id: 'spring-1', kind: 'spring', position: null }, { id: 'spring-2', kind: 'spring', position: null },
    ],
  },
];

export const copyItems = (items: Item[]): Item[] => items.map(item => ({
  ...item, position: item.position ? { ...item.position } : null,
}));

export const columnsOf = (level: EscapeLevel) => level.columns ?? 8;
export const rowsOf = (level: EscapeLevel) => level.rows ?? 9;
