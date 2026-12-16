import { describe, expect, it } from 'vitest';
import { copyItems, levels, type EscapeLevel, type Item, type Kind, type Position } from '../src/escape/levels';
import { place, simulate, targets } from '../src/escape/engine';

const arrange = (index: number, placements: [Kind, Position][]) => {
  const level = levels[index]!;
  let items = copyItems(level.items);
  for (const [kind, position] of placements) {
    const next = place(level, items, kind, position);
    expect(next, `${kind} at ${JSON.stringify(position)}`).not.toBeNull();
    items = next!;
  }
  return items;
};
const result = (level: EscapeLevel, items: Item[]) => simulate(level, items).at(-1)!;
export const solutions: [Kind, Position][][] = [
  [['crate', { col: 1, row: 4 }]],
  [['bridge', { col: 2, row: 7 }], ['spring', { col: 4, row: 7 }]],
  [['crate', { col: 1, row: 4 }], ['bridge', { col: 4, row: 7 }], ['spring', { col: 4, row: 7 }]],
];

describe('Daily Escape: actual autonomous routes', () => {
  it.each([0, 1, 2])('level %i starts unsolved and can be won with the supplied inventory', index => {
    const level = levels[index]!;
    expect(result(level, level.items).status).toBe('lost');
    const items = arrange(index, solutions[index]!);
    const frames = simulate(level, items);
    expect(frames.at(-1)?.status).toBe('won');
    expect(frames.length).toBeLessThan(360);
    expect(items).toEqual(arrange(index, solutions[index]!));
    if (index > 0) {
      expect(frames.some(f => f.bounce)).toBe(true);
      expect(Math.min(...frames.map(f => f.y))).toBeLessThan(5);
    }
  });
  it('is deterministic and does not mutate the preparation', () => {
    const items = arrange(2, solutions[2]!);
    const before = copyItems(items);
    expect(simulate(levels[2]!, items)).toEqual(simulate(levels[2]!, items));
    expect(items).toEqual(before);
  });
  it('cannot cross the gap without a bridge', () => {
    const items = arrange(1, [['spring', { col: 4, row: 7 }]]);
    expect(result(levels[1]!, items)).toMatchObject({ status: 'lost', reason: expect.stringContaining('fosse') });
  });
  it('cannot climb the wall with only a bridge', () => {
    const items = arrange(1, [['bridge', { col: 2, row: 7 }]]);
    expect(result(levels[1]!, items)).toMatchObject({ status: 'lost', reason: expect.stringContaining('mur') });
  });
  it.each([3, 5])('level 3 fails when the spring is at column %i instead of the correct takeoff', col => {
    const items = arrange(2, [...solutions[2]!.slice(0, 2), ['spring', { col, row: 7 }]]);
    expect(result(levels[2]!, items).status).toBe('lost');
  });
  it('moving the crate onto the landing platform still obstructs the escape', () => {
    const items = arrange(2, [['crate', { col: 6, row: 5 }], ...solutions[2]!.slice(1)]);
    expect(result(levels[2]!, items).status).toBe('lost');
  });
});

describe('bounded, reversible preparation', () => {
  it('rejects unsupported, overlapping, out-of-bounds, start and flag placements', () => {
    const level = levels[0]!;
    for (const position of [{ col: -1, row: 7 }, { col: 8, row: 7 }, { col: 4, row: 3 }, { col: 1, row: 8 }, { col: 0, row: 7 }, { col: 7, row: 7 }, { col: 2.5, row: 7 }]) {
      expect(place(level, level.items, 'crate', position)).toBeNull();
    }
    expect(place(level, level.items, 'crate', null)).toBeNull();
    expect(place(level, level.items, 'bridge', { col: 1, row: 7 })).toBeNull();
  });
  it('requires both bridge anchors and exactly two empty cells', () => {
    const level = levels[1]!;
    expect(targets(level, level.items, 'bridge')).toEqual([{ col: 2, row: 7 }]);
    expect(place(level, level.items, 'bridge', { col: 3, row: 7 })).toBeNull();
  });
  it('supports a spring on a bridge and prevents moving its support away', () => {
    const level = levels[2]!;
    expect(place(level, level.items, 'spring', { col: 4, row: 7 })).toBeNull();
    const items = arrange(2, solutions[2]!);
    expect(place(level, items, 'bridge', null)).toBeNull();
    const removed = place(level, items, 'spring', null)!;
    expect(place(level, removed, 'bridge', null)).not.toBeNull();
    expect(items.find(i => i.id === 'spring')!.position).toEqual({ col: 4, row: 7 });
  });
});
