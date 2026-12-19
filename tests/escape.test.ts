import { describe, expect, it } from 'vitest';
import { copyItems, levels, type EscapeLevel, type Item } from '../src/escape/levels';
import { place, simulate } from '../src/escape/engine';

import { arrange, solutions } from './fixtures/escape';
const result = (level: EscapeLevel, items: Item[]) => simulate(level, items).at(-1)!;

describe('Daily Escape: actual autonomous routes', () => {
  it.each([0, 1, 2, 3])('level %i starts unsolved and can be won with the supplied inventory', index => {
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
  it('rejects unsupported, overlapping, out-of-bounds and spawn placements', () => {
    const level = levels[0]!;
    for (const position of [{ col: -1, row: 7 }, { col: 8, row: 7 }, { col: 4, row: 3 }, { col: 1, row: 8 }, { col: 0, row: 7 }, { col: 2.5, row: 7 }]) {
      expect(place(level, level.items, 'crate', position)).toBeNull();
    }
    expect(place(level, level.items, 'crate', null)).not.toBeNull();
    expect(place(level, level.items, 'crate', { col: 7, row: 7 })).not.toBeNull();
    expect(place(level, level.items, 'bridge', { col: 1, row: 7 })).toBeNull();
  });
  it('allows physically supported losing bridges, including flat ground and lower anchors', () => {
    const level = levels[1]!;
    for (const p of [{ col: 0, row: 7 }, { col: 2, row: 8 }, { col: 4, row: 7 }]) {
      expect(place(level, level.items, 'bridge', p)).not.toBeNull();
    }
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


describe('multiple independent copies', () => {
  it('uses each spring once independently and wins the advanced route', () => {
    const frames = simulate(levels[3]!, arrange(3));
    expect(frames.filter(f => f.bounce).map(f => f.springId)).toEqual(['spring-1', 'spring-2']);
    expect(frames.at(-1)?.status).toBe('won');
  });
  it('moving and recovering one copy never moves or duplicates the other', () => {
    const level = levels[3]!;
    let items = arrange(3, solutions[3]!.slice(0, 2));
    items = place(level, items, 'crate-1', { col: 2, row: 9 })!;
    expect(items.filter(i => i.kind === 'crate' && i.position)).toHaveLength(2);
    expect(items.find(i => i.id === 'crate-2')!.position).toEqual({ col: 8, row: 8 });
    items = place(level, items, 'crate-1', null)!;
    expect(items.filter(i => i.kind === 'crate' && i.position)).toHaveLength(1);
    expect(items).toHaveLength(6);
    expect(place(level, items, 'not-in-inventory', { col: 2, row: 9 })).toBeNull();
  });
  it('rejects overlapping copies and a crate resting on a spring', () => {
    const level = levels[3]!;
    const items = arrange(3, [['crate-1', { col: 5, row: 8 }], ['spring-1', { col: 2, row: 9 }]]);
    expect(place(level, items, 'crate-2', { col: 5, row: 8 })).toBeNull();
    expect(place(level, items, 'crate-2', { col: 2, row: 9 })).toBeNull();
    expect(place(level, items, 'crate-2', { col: 2, row: 8 })).toBeNull();
    expect(place(level, items, 'spring-2', { col: 2, row: 9 })).toBeNull();
  });
  it('rejects recovery of an occupied support and restores it after removing dependents', () => {
    const level = levels[3]!;
    let items = arrange(3);
    expect(place(level, items, 'crate-1', null)).toBeNull();
    items = place(level, items, 'spring-2', null)!;
    items = place(level, items, 'bridge-2', null)!;
    expect(place(level, items, 'crate-1', null)).not.toBeNull();
  });
  it('the former alternate route now hits the low ceiling', () => {
    const items = arrange(3, [['bridge-1', { col: 3, row: 9 }], ['bridge-2', { col: 6, row: 8 }],
      ['crate-1', { col: 6, row: 8 }], ['crate-2', { col: 7, row: 8 }],
      ['spring-1', { col: 4, row: 9 }], ['spring-2', { col: 7, row: 7 }]]);
    expect(result(levels[3]!, items).status).toBe('lost');
  });
});

it('identical instance labels and their array order do not alter the advanced route', () => {
  const items = arrange(3).reverse().map(i => ({ ...i, id: i.id.endsWith('-1') ? i.id.replace('-1', '-2') : i.id.replace('-2', '-1') }));
  expect(result(levels[3]!, items).status).toBe('won');
});

it('two bridge ends cannot support each other after their central support is removed', () => {
  const level: EscapeLevel = { ...levels[0]!, platforms: [
    { x: 0, y: 7, w: 2, h: 2 }, { x: 6, y: 7, w: 2, h: 2 }, { x: 4, y: 8, w: 1, h: 1 },
  ], items: [
    { id: 'crate', kind: 'crate', position: null },
    { id: 'left', kind: 'bridge', position: null }, { id: 'right', kind: 'bridge', position: null },
  ] };
  let items = place(level, level.items, 'crate', { col: 4, row: 8 })!;
  items = place(level, items, 'left', { col: 2, row: 7 })!;
  items = place(level, items, 'right', { col: 4, row: 7 })!;
  expect(items).not.toBeNull();
  expect(place(level, items, 'crate', null)).toBeNull();
});
