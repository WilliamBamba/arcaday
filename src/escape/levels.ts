export type Kind = 'crate' | 'bridge' | 'spring';
export interface Position { col: number; row: number }
export interface Item { id: Kind; kind: Kind; position: Position | null }
export interface Platform { x: number; y: number; w: number; h: number }
export interface EscapeLevel {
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
];

export const copyItems = (items: Item[]): Item[] => items.map(item => ({
  ...item, position: item.position ? { ...item.position } : null,
}));
