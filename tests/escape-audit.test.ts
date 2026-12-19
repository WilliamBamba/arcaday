import { expect, it } from 'vitest';
import { columnsOf, copyItems, levels, rowsOf, type Item } from '../src/escape/levels';
import { place, simulate } from '../src/escape/engine';

// Exhaustive audit of this finite level, not a level generator or runtime solver.
// Equivalent copies are interchangeable. Every partial inventory is also checked.
// Springs support nothing, so they can be inserted last without losing a configuration.
// Crates rest on lower surfaces; bridges anchor into fixed terrain or crates, not
// other bridges. These dependencies can be assembled bottom-up without cycles.
const canonical = (items: Item[]) => ['crate', 'bridge', 'spring'].map(kind => items
  .filter(i => i.kind === kind && i.position)
  .map(i => `${i.position!.col},${i.position!.row}`).sort().join(';')).join('|');

it('level 4 has exactly one winning spatial configuration across the complete placement lattice', () => {
  const level = levels[3]!;
  const visited = new Set<string>();
  const winners = new Set<string>();
  let simulations = 0;
  function options(items: Item[], id: string): Item[][] {
    const candidates: Item[][] = [];
    for (let row = 1; row < rowsOf(level); row++) for (let col = 0; col < columnsOf(level); col++) {
      const next = place(level, items, id, { col, row });
      if (next) candidates.push(next);
    }
    return candidates;
  }
  function evaluate(items: Item[]) {
    simulations++;
    if (simulate(level, items).at(-1)!.status === 'won') winners.add(canonical(items));
  }
  function visit(items: Item[]) {
    const key = canonical(items);
    if (visited.has(key)) return;
    visited.add(key);
    // Fail explicitly instead of silently turning an exhaustive audit into a sample.
    if (visited.size > 50000) throw new Error('Audit budget exceeded: uniqueness unproven');
    evaluate(items);
    for (const first of options(items, 'spring-1')) {
      evaluate(first);
      for (const second of options(first, 'spring-2')) {
        const a = first.find(i => i.id === 'spring-1')!.position!;
        const b = second.find(i => i.id === 'spring-2')!.position!;
        if (a.row * columnsOf(level) + a.col < b.row * columnsOf(level) + b.col) evaluate(second);
      }
    }
    for (const kind of ['crate', 'bridge']) {
      const item = items.find(i => i.kind === kind && !i.position);
      if (item) for (const next of options(items, item.id)) visit(next);
    }
  }
  visit(copyItems(level.items));
  console.log('Level 4 exhaustive audit:', { structuralStates: visited.size, simulations, winningConfigurations: winners.size });
  expect([...winners]).toEqual(['5,8;8,8|3,9;6,7|3,9;7,7']);
}, 60000);
