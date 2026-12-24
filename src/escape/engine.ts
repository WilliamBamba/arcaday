import { columnsOf, rowsOf, copyItems, type EscapeLevel, type Item, type Kind, type Platform, type Position } from './levels';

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
// Bridges can anchor into the side of a wall or crate at the same height.
const abutment = (solids: Platform[], x: number, y: number) => solids.some(s => x >= s.x && x <= s.x + s.w && y >= s.y && y < s.y + s.h);

function legalPosition(level: EscapeLevel, items: Item[], item: Item): boolean {
  if (!item.position) return true;
  const { col, row } = item.position;
  if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || col + widthOf(item.kind) > columnsOf(level) || row < 1 || row >= rowsOf(level)) return false;
  const box = itemBox(item);
  const others = items.filter(i => i.id !== item.id);
  const restsOn = (p: Platform) => item.kind === 'bridge' && Math.abs(p.y - row) < EPS;
  if (level.platforms.some(p => overlap(box, p) && !restsOn(p)) || others.some(i => i.position
    && overlap(box, itemBox(i)) && !(i.kind === 'crate' && restsOn(itemBox(i)))
    && !(item.kind === 'crate' && i.kind === 'bridge' && i.position.row === row - 1))) return false;
  // The character occupies the spawn; blocking the flag is a legal, losing choice.
  if ([level.start].some(p => overlap(box, { x: p.x - 0.35, y: p.y - 0.9, w: 0.7, h: 0.9 }))) return false;
  const ground = surfaces(level, others);
  if (item.kind === 'bridge') {
    // Joining two unsupported bridge ends does not create an anchor.
    const anchors = [...level.platforms, ...others.filter(i => i.kind === 'crate' && i.position).map(itemBox)];
    return (abutment(anchors, col - 0.05, row) || supports(anchors, col + 0.05, row))
      && (abutment(anchors, col + 2.05, row) || supports(anchors, col + 1.95, row));
  }
  return supports(ground, col + 0.1, row) && supports(ground, col + 0.9, row);
}

/** Placement is transactional: moving a support may not strand another object. */
export function place(level: EscapeLevel, items: Item[], id: string, position: Position | null): Item[] | null {
  const next = copyItems(items);
  const item = next.find(i => i.id === id);
  if (!item) return null;
  item.position = position;
  return next.every(i => legalPosition(level, next, i)) ? next : null;
}

export interface Frame {
  x: number; y: number; vy: number; grounded: boolean;
  status: 'running' | 'won' | 'lost';
  reason: string;
  bounce: boolean;
  springId?: string;
}

/** Fixed 60 Hz simulation, independent of display refresh rate or user input. */
function run(level: EscapeLevel, items: Item[], record: boolean): Frame[] {
  const solids = surfaces(level, items);
  let state: Frame = { ...level.start, vy: 0, grounded: true, status: 'running', reason: '', bounce: false };
  const frames = [{ ...state }];
  const usedSprings = new Set<string>();
  for (let tick = 0; tick < 600 && state.status === 'running'; tick++) {
    const oldY = state.y, wasGrounded = state.grounded;
    state.bounce = false; state.springId = undefined;
    const spring = items.find(i => i.kind === 'spring' && i.position && !usedSprings.has(i.id)
      && wasGrounded && Math.abs(oldY - i.position.row) < 0.02
      && state.x >= i.position.col + 0.48 && state.x <= i.position.col + 0.58);
    if (spring) { state.vy = -8.2; state.grounded = false; state.bounce = true; state.springId = spring.id; usedSprings.add(spring.id); }
    state.x += 1.8 * DT;
    state.vy += 13 * DT;
    state.y += state.vy * DT;
    state.grounded = false;
    let landing: Platform | undefined;
    for (const surface of solids) {
      if (state.vy >= 0 && oldY <= surface.y + EPS && state.y >= surface.y
        && state.x + 0.21 > surface.x + EPS && state.x - 0.21 < surface.x + surface.w - EPS
        && (!landing || surface.y < landing.y)) landing = surface;
    }
    if (landing) { state.y = landing.y; state.vy = 0; state.grounded = true; }
    const body = { x: state.x - 0.21, y: state.y - 0.7, w: 0.42, h: 0.7 };
    if (solids.some(s => overlap(body, s))) {
      state.status = 'lost';
      state.reason = items.some(i => i.kind === 'crate' && i.position && overlap(body, itemBox(i)))
        ? 'La caisse bloque le passage. Où pourriez-vous la ranger ?'
        : 'Un mur ou un plafond bloque le passage. Revoyez le point de saut.';
    } else if (state.y > rowsOf(level) + 0.5 || state.x > columnsOf(level) + 0.5) {
      state.status = 'lost'; state.reason = 'Tombé dans la fosse. Il manque un appui sur le parcours.';
    } else if (state.grounded && Math.abs(state.x - level.flag.x) < 0.2 && Math.abs(state.y - level.flag.y) < 0.05) {
      state.status = 'won'; state.reason = 'Chaque chose à sa place. Bien joué !';
    }
    if (record) frames.push({ ...state });
  }
  if (state.status === 'running') state = { ...state, status: 'lost', reason: 'Le drapeau est encore hors de portée. Essayez une autre disposition.' };
  if (!record || frames.at(-1)?.status === 'running') frames.push({ ...state });
  return frames;
}

export const simulate = (level: EscapeLevel, items: Item[]) => run(level, items, true);
/** Same integration and collisions, without retaining animation frames. */
export const outcome = (level: EscapeLevel, items: Item[]) => run(level, items, false).at(-1)!;
