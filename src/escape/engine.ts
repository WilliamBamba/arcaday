import { copyItems, type EscapeLevel, type Item, type Kind, type Platform, type Position } from './levels';

export const DT = 1 / 60;
export const widthOf = (kind: Kind) => kind === 'bridge' ? 2 : 1;
const EPS = 0.001;
const overlap = (a: Platform, b: Platform) => a.x < b.x + b.w - EPS && a.x + a.w > b.x + EPS && a.y < b.y + b.h - EPS && a.y + a.h > b.y + EPS;
const itemBox = (item: Item): Platform => ({
  x: item.position!.col, y: item.position!.row - (item.kind === 'crate' ? 1 : item.kind === 'spring' ? 0.25 : 0),
  w: widthOf(item.kind), h: item.kind === 'crate' ? 1 : 0.16,
});
const surfaces = (level: EscapeLevel, items: Item[]) => [
  ...level.platforms,
  ...items.filter(i => i.position && i.kind !== 'spring').map(itemBox),
];
const supports = (solids: Platform[], x: number, y: number) => solids.some(s => x >= s.x - EPS && x <= s.x + s.w + EPS && Math.abs(y - s.y) < EPS);
// Bridges can anchor into the side of a fixed wall at the same height.
const abutment = (level: EscapeLevel, x: number, y: number) => level.platforms.some(s => x >= s.x && x <= s.x + s.w && y >= s.y && y < s.y + s.h);

function legalPosition(level: EscapeLevel, items: Item[], item: Item): boolean {
  if (!item.position) return item.kind !== 'crate';
  const { col, row } = item.position;
  if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || col + widthOf(item.kind) > 8 || row < 1 || row > 8) return false;
  const box = itemBox(item);
  const others = items.filter(i => i.id !== item.id);
  if (level.platforms.some(p => overlap(box, p)) || others.some(i => i.position && overlap(box, itemBox(i)))) return false;
  // Keep the departure and the flag accessible and visible.
  if ([level.start, level.flag].some(p => overlap(box, { x: p.x - 0.35, y: p.y - 0.9, w: 0.7, h: 0.9 }))) return false;
  if (item.kind === 'bridge') {
    return supports(level.platforms, col - 0.05, row) && abutment(level, col + 2.05, row)
      && !supports(level.platforms, col + 0.5, row) && !supports(level.platforms, col + 1.5, row);
  }
  const ground = surfaces(level, others);
  return supports(ground, col + 0.1, row) && supports(ground, col + 0.9, row);
}

/** Placement is transactional: moving a support may not strand another object. */
export function place(level: EscapeLevel, items: Item[], id: Kind, position: Position | null): Item[] | null {
  const next = copyItems(items);
  const item = next.find(i => i.id === id);
  if (!item) return null;
  item.position = position;
  return next.every(i => legalPosition(level, next, i)) ? next : null;
}

export function targets(level: EscapeLevel, items: Item[], id: Kind): Position[] {
  const positions: Position[] = [];
  for (let row = 1; row <= 8; row++) for (let col = 0; col < 8; col++) {
    if (place(level, items, id, { col, row })) positions.push({ col, row });
  }
  return positions;
}

export interface Frame {
  x: number; y: number; vy: number; grounded: boolean;
  status: 'running' | 'won' | 'lost';
  reason: string;
  bounce: boolean;
}

/** Fixed 60 Hz simulation, independent of display refresh rate or user input. */
export function simulate(level: EscapeLevel, items: Item[]): Frame[] {
  const solids = surfaces(level, items);
  let state: Frame = { ...level.start, vy: 0, grounded: true, status: 'running', reason: '', bounce: false };
  const frames = [{ ...state }];
  const usedSprings = new Set<Kind>();
  for (let tick = 0; tick < 600 && state.status === 'running'; tick++) {
    const old = state;
    state = { ...old, bounce: false };
    const spring = items.find(i => i.kind === 'spring' && i.position && !usedSprings.has(i.id)
      && old.grounded && Math.abs(old.y - i.position.row) < 0.02
      && old.x >= i.position.col + 0.48 && old.x <= i.position.col + 0.58);
    if (spring) { state.vy = -8.2; state.grounded = false; state.bounce = true; usedSprings.add(spring.id); }
    state.x += 1.8 * DT;
    state.vy += 13 * DT;
    state.y += state.vy * DT;
    state.grounded = false;
    const landings = solids.filter(s => state.vy >= 0 && old.y <= s.y + EPS && state.y >= s.y
      && state.x + 0.21 > s.x + EPS && state.x - 0.21 < s.x + s.w - EPS).sort((a, b) => a.y - b.y);
    if (landings[0]) { state.y = landings[0].y; state.vy = 0; state.grounded = true; }
    const body = { x: state.x - 0.21, y: state.y - 0.7, w: 0.42, h: 0.7 };
    if (solids.some(s => overlap(body, s))) {
      state.status = 'lost';
      state.reason = items.some(i => i.kind === 'crate' && i.position && overlap(body, itemBox(i)))
        ? 'La caisse bloque le passage. Où pourriez-vous la ranger ?'
        : 'Le mur est trop haut à cet endroit. Déplacez le point de saut.';
    } else if (state.y > 9.5 || state.x > 8.5) {
      state.status = 'lost'; state.reason = 'Tombé dans la fosse. Il manque un appui sur le parcours.';
    } else if (state.grounded && Math.abs(state.x - level.flag.x) < 0.2 && Math.abs(state.y - level.flag.y) < 0.05) {
      state.status = 'won'; state.reason = 'Chaque chose à sa place. Bien joué !';
    }
    frames.push({ ...state });
  }
  if (state.status === 'running') {
    frames.push({ ...state, status: 'lost', reason: 'Le drapeau est encore hors de portée. Essayez une autre disposition.' });
  }
  return frames;
}
