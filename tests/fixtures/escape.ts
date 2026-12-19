import { copyItems, levels, type Position } from '../../src/escape/levels';
import { place } from '../../src/escape/engine';
export const solutions: [string, Position][][] = [
  [['crate', { col: 1, row: 4 }]],
  [['bridge', { col: 2, row: 7 }], ['spring', { col: 4, row: 7 }]],
  [['crate', { col: 1, row: 4 }], ['bridge', { col: 4, row: 7 }], ['spring', { col: 4, row: 7 }]],
  [['crate-1', { col: 5, row: 8 }], ['crate-2', { col: 8, row: 8 }],
    ['bridge-1', { col: 3, row: 9 }], ['bridge-2', { col: 6, row: 7 }],
    ['spring-1', { col: 3, row: 9 }], ['spring-2', { col: 7, row: 7 }]],
];
export function arrange(index: number, placements = solutions[index]!) {
  const level = levels[index]!;
  let items = copyItems(level.items);
  for (const [id, position] of placements) {
    const next = place(level, items, id, position);
    if (!next) throw new Error(`Invalid fixture placement: ${id} at ${JSON.stringify(position)}`);
    items = next;
  }
  return items;
}
