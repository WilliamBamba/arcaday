import { expect, it } from 'vitest';
import { levels } from '../src/escape/levels';
import { solve, canonical } from '../scripts/escape/solver';
it('level 4 retains its unique six-object solution across the complete lattice', () => {
  const result=solve(levels[3]!);
  console.log('Level 4 exhaustive audit:',{...result,solutions:result.solutions.map(canonical)});
  expect(result.status).toBe('unique');
  expect(result.states).toBe(2235);
  expect(result.simulations).toBe(102960);
  expect(result.allObjectsNecessary).toBe(true);
  expect(result.solutions.map(canonical)).toEqual(['5,8;8,8|3,9;6,7|3,9;7,7']);
},60000);
