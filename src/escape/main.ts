import { columnsOf, rowsOf, copyItems, levels, type Item, type Kind, type Position } from './levels';
import { DT, place, simulate, widthOf, type Frame } from './engine';
import { heroArt, icon, objectArt } from './art';
import './style.css';

const root = document.querySelector<HTMLElement>('#escape')!;
const names: Record<Kind, string> = { crate: 'Caisse', bridge: 'Pont', spring: 'Trampoline' };
interface Progress { items: Item[]; history: Item[][]; attempts: number; actions: number; won: boolean }
const progress: Progress[] = levels.map(l => ({ items: copyItems(l.items), history: [], attempts: 0, actions: 0, won: false }));
let index = 0;
let selected: string | null = null;
let mode: 'edit' | 'running' | 'won' | 'lost' = 'edit';
let trace: Frame[] = [];
let frameIndex = 0;
let accumulator = 0;
let previousTime = 0;
let animation = 0;
interface Gesture {
  id: number; item: Item | null; fromStock: boolean; previousSelection: string | null;
  x: number; y: number; grabX: number; grabY: number; moved: boolean;
}
let pointer: Gesture | null = null;
let returning: Animation | null = null;
const level = () => levels[index]!;
const session = () => progress[index]!;

root.innerHTML = `
  <header class="brand"><a href="/" aria-label="Ouvrir Daily Impossible, prototype en pause">ARCADAY<span> / NUSINI</span></a><span class="lab-tag">PLAY LAB · 03</span></header>
  <div class="game-heading"><div><p class="eyebrow">PRÉPAREZ. LANCEZ. ÉVADEZ-VOUS.</p><h1>Daily Escape<span>↗</span></h1></div><button id="help" aria-label="Règles du jeu">?</button></div>
  <nav class="levels" aria-label="Niveaux de démonstration">${levels.map((_, i) => `<button data-level="${i}" aria-label="Niveau ${i + 1}"><span class="level-number">0${i + 1}</span> ${['Déplacer', 'Franchir', 'Combiner', 'Défi'][i]}<span class="completion" aria-hidden="true"></span></button>`).join('')}</nav>
  <section class="level-heading"><div><p id="level-subtitle" class="eyebrow"></p><h2 id="level-name"></h2></div><div class="counters"><span><b id="attempts">0</b> essais</span><span><b id="actions">0</b> actions</span></div></section>
  <div class="stage">
    <div class="stage-label"><span id="phase">● PRÉPARATION</span><span>AUTO-RUN →</span></div>
    <svg id="board" viewBox="-16 64 352 320" aria-label="Parcours de profil : départ à gauche, drapeau à droite">
      <defs><pattern id="earth" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#35473c"/><path d="M5 18H9M26 30H30M18 7H20" stroke="#59604a" stroke-width="2"/></pattern></defs>
      <g aria-hidden="true"><path d="M-16 300V232L22 232V196H53V219H78V178H117V227H147V201H175V235H202V189H235V211H274V174H305V216H336V384H-16Z" fill="#d9dbc1"/><path d="M16 119H52M25 112H43M235 96H278M245 89H263" stroke="#faf3df" stroke-width="6"/><path d="M146 99V109M141 104H151M299 138V146M295 142H303" stroke="#b9c3aa" stroke-width="2"/></g>
      <g id="terrain"></g><g id="flag"></g><g id="objects"></g>
      <g id="hero" aria-label="Personnage autonome">${heroArt}</g>
    </svg>
    <div id="outcome" hidden><span id="outcome-icon" aria-hidden="true"></span><h2 id="outcome-title"></h2><p id="outcome-message"></p></div>
  </div>
  <svg id="ghost" aria-hidden="true"></svg>
  <p id="message" role="status" aria-live="polite"></p>
  <section class="toolbox" aria-label="Inventaire limité"><div class="toolbox-heading"><span>VOTRE ATELIER</span><div><button id="return" disabled>Ranger</button><button id="undo" aria-label="Annuler la dernière action" disabled>↶ Annuler</button></div></div><div id="inventory"></div></section>
  <div class="launch-row"><button id="reset" aria-label="Réinitialiser la disposition">↺</button><button id="play"><span>▶</span> PLAY <small>Lancer le parcours</small></button><button id="next" hidden>Niveau suivant →</button></div>
  <dialog id="rules"><form method="dialog"><p class="eyebrow">DAILY ESCAPE · PROTOTYPE</p><h2>Vous préparez.<br>Il se débrouille.</h2><p>Votre petit explorateur avance toujours vers la droite. À vous de lui ouvrir la route jusqu’au drapeau.</p><ol><li><b>Observez</b> le parcours entièrement visible.</li><li><b>Déplacez</b> les objets avec un doigt. Depuis la réserve ou directement sur le terrain. Vous pouvez aussi toucher un objet, puis toucher sa destination.</li><li><b>PLAY</b> : regardez votre plan prendre vie ! Après un échec, votre disposition est conservée.</li></ol><p>Le pont couvre deux cases. Le trampoline déclenche toujours le même saut. Caisses et ponts peuvent porter des objets. Retouchez l’objet sélectionné pour annuler sa sélection. Pour récupérer un objet, glissez-le vers l’inventaire ou sélectionnez-le puis touchez Ranger.</p><p>Les quatre niveaux sont libres d’accès. Les essais et actions restent en mémoire jusqu’au rechargement de la page.</p><button>À moi de jouer</button></form></dialog>`;

const el = <T extends Element = HTMLElement>(id: string) => document.getElementById(id)! as unknown as T;
const say = (message: string) => { el('message').textContent = message; };
function positionHero(frame?: Frame) {
  const p = frame ?? level().start;
  el('hero').setAttribute('transform', `translate(${p.x * 40} ${p.y * 40})`);
  el('hero').classList.toggle('walking', mode === 'running' && Boolean(frame?.grounded));
  el('hero').classList.toggle('airborne', mode === 'running' && !frame?.grounded);
}
function renderObjects() {
  const scale = el<SVGSVGElement>('board').getScreenCTM()?.a || 1;
  const hit = Math.max(44, 44 / scale);
  el('objects').innerHTML = session().items.filter(i => i.position).map(i => `<g class="object ${selected === i.id ? 'selected' : ''}" data-item="${i.id}" role="button" tabindex="${mode === 'edit' ? 0 : -1}" aria-disabled="${mode !== 'edit'}" aria-label="${names[i.kind]} ${session().items.filter(item => item.kind === i.kind).findIndex(item => item.id === i.id) + 1} sur le terrain" transform="translate(${i.position!.col * 40} ${i.position!.row * 40})"><rect class="object-hit" x="${(widthOf(i.kind) * 40 - Math.max(widthOf(i.kind) * 40, hit)) / 2}" y="${4 - hit}" width="${Math.max(widthOf(i.kind) * 40, hit)}" height="${hit}" fill="transparent"/>${objectArt(i.kind)}</g>`).join('');
}
function refresh() {
  root.dataset.mode = mode;
  el('attempts').textContent = String(session().attempts);
  el('actions').textContent = String(session().actions);
  el('phase').textContent = mode === 'edit' ? '● PRÉPARATION' : mode === 'running' ? '▶ SIMULATION' : mode === 'won' ? '✓ ÉVASION RÉUSSIE' : '↶ NOUVELLE IDÉE ?';
  root.querySelectorAll<HTMLButtonElement>('[data-level]').forEach((button, i) => {
    button.setAttribute('aria-current', i === index ? 'step' : 'false');
    button.disabled = mode === 'running';
    button.querySelector('.completion')!.textContent = progress[i]!.won ? '✓' : '';
  });
  el<HTMLButtonElement>('undo').disabled = mode !== 'edit' || session().history.length === 0;
  el<HTMLButtonElement>('return').disabled = mode !== 'edit' || !selected || !session().items.find(i => i.id === selected)?.position;
  el<HTMLButtonElement>('reset').disabled = mode === 'running';
  el<HTMLButtonElement>('help').disabled = mode === 'running';
  el<HTMLButtonElement>('play').disabled = mode === 'running';
  el('play').innerHTML = mode === 'edit' ? '<span>▶</span> PLAY <small>Lancer le parcours</small>' : mode === 'running' ? '<span class="running-dot">●</span> EN ROUTE…' : '<span>↶</span> MODIFIER <small>Garder mon plan</small>';
  el('next').hidden = mode !== 'won' || index === levels.length - 1;
  el('outcome').hidden = mode === 'edit' || mode === 'running';
  const kinds = (['crate', 'bridge', 'spring'] as Kind[]).filter(kind => session().items.some(i => i.kind === kind));
  el('inventory').style.setProperty('--stock-groups', String(kinds.length));
  el('inventory').innerHTML = kinds.map(kind => {
    const stock = session().items.filter(i => i.kind === kind);
    const free = stock.filter(i => !i.position).length;
    return `<button data-stock="${kind}" class="tool" aria-label="${names[kind]} : ${free} disponibles sur ${stock.length}" ${!free || mode !== 'edit' ? 'disabled' : ''}>${icon(kind)}<span>${names[kind]}<small>${free} / ${stock.length} en réserve</small></span><b class="stock-count">${free}</b></button>`;
  }).join('');
  renderObjects();
  markSelection();
}

function loadLevel(i: number) {
  cancelPointer(); index = i; mode = 'edit'; selected = null;
  el('board').setAttribute('viewBox', `-16 64 ${columnsOf(level()) * 40 + 32} ${rowsOf(level()) * 40 - 40}`);
  el('level-name').textContent = level().name;
  el('level-subtitle').textContent = level().subtitle;
  el('terrain').innerHTML = level().platforms.map(p => `<g><rect x="${p.x * 40}" y="${p.y * 40}" width="${p.w * 40}" height="${p.h * 40}" fill="url(#earth)"/><path d="M${p.x * 40} ${p.y * 40 + 3}h${p.w * 40}" stroke="#87a57a" stroke-width="6"/><path d="M${p.x * 40} ${p.y * 40 + 8}h${p.w * 40}" stroke="#253a33" stroke-width="3"/></g>`).join('');
  const f = level().flag;
  el('flag').innerHTML = `<path d="M${f.x * 40 - 7} ${f.y * 40}v-47" stroke="#34493d" stroke-width="3"/><path class="flag-cloth" d="M${f.x * 40 - 5} ${f.y * 40 - 46}h24l-7 9 7 9h-24Z" fill="#e07a52"/><path d="M${f.x * 40 + 1} ${f.y * 40 - 38}l4 4 7-8" fill="none" stroke="#fff0cf" stroke-width="2"/><text x="${level().start.x * 40}" y="${level().start.y * 40 + 24}" class="start-label" text-anchor="middle">START</text>`;
  refresh(); positionHero(); say(level().hint);
}
function markSelection() {
  const item = session().items.find(i => i.id === selected);
  el('objects').querySelectorAll<HTMLElement>('[data-item]').forEach(node => {
    const active = node.dataset.item === selected;
    node.classList.toggle('selected', active); node.setAttribute('aria-pressed', String(active));
  });
  el('inventory').querySelectorAll<HTMLButtonElement>('[data-stock]').forEach(node => {
    const active = Boolean(item && !item.position && node.dataset.stock === item.kind);
    node.classList.toggle('selected', active); node.setAttribute('aria-pressed', String(active));
  });
  el<HTMLButtonElement>('return').disabled = mode !== 'edit' || !item?.position;
}
function select(id: string | null) {
  if (mode !== 'edit') return;
  const item = session().items.find(i => i.id === id);
  // Preserve the touched node so touchstart can cancel native browser gestures.
  selected = item?.id ?? null; markSelection();
  say(item ? `${names[item.kind]} · Touchez sa destination ou glissez l’objet.` : level().hint);
}
function commit(items: Item[]) {
  if (JSON.stringify(items) === JSON.stringify(session().items)) return;
  session().history.push(copyItems(session().items));
  session().items = items; session().actions++;
  selected = null; refresh(); say('En place. Vous pouvez encore déplacer les objets, ou lancer PLAY.');
}
function drop(position: Position | null) {
  if (!selected || mode !== 'edit') return false;
  const items = place(level(), session().items, selected, position);
  if (items) commit(items);
  else say('Impossible ici. Objet conservé : vérifiez les appuis et superpositions.');
  return Boolean(items);
}
function edit() {
  mode = 'edit'; selected = null; refresh(); positionHero(); say('Votre plan est conservé. Ajustez-le, puis relancez PLAY.');
}
function finish(frame: Frame) {
  mode = frame.status === 'won' ? 'won' : 'lost';
  if (mode === 'won') session().won = true;
  el('outcome-icon').textContent = mode === 'won' ? '✦' : '↶';
  el('outcome-title').textContent = mode === 'won' ? 'La voie est libre !' : 'Presque… On ajuste ?';
  el('outcome-message').textContent = frame.reason;
  refresh(); positionHero(frame); say(mode === 'won' ? 'Évasion réussie ! Rejouez votre plan ou explorez un autre niveau.' : 'Votre disposition est intacte. Touchez MODIFIER pour réessayer.');
}
function tick(time: number) {
  if (mode !== 'running') return;
  // Pausing a hidden tab never advances or skips the simulated route.
  if (!previousTime) previousTime = time;
  accumulator += Math.min((time - previousTime) / 1000, 0.1);
  previousTime = time;
  let bounced: string | undefined;
  while (accumulator >= DT && frameIndex < trace.length - 1) {
    frameIndex++; accumulator -= DT;
    bounced = trace[frameIndex]!.springId ?? bounced;
  }
  const frame = trace[frameIndex]!;
  positionHero(frame);
  if (bounced) {
    const spring = el('objects').querySelector('[data-item="' + bounced + '"]');
    spring?.classList.add('boing');
  }
  if (frame.status !== 'running') finish(frame);
  else animation = requestAnimationFrame(tick);
}
function play() {
  if (mode === 'running') return;
  if (mode !== 'edit') { edit(); return; }
  cancelPointer(); selected = null;
  session().attempts++; mode = 'running';
  trace = simulate(level(), copyItems(session().items)); frameIndex = 0; accumulator = 0; previousTime = 0;
  refresh(); say('Il avance tout seul. Regardez votre plan prendre vie.');
  animation = requestAnimationFrame(tick);
}

root.addEventListener('click', event => {
  if (mode === 'running') return;
  const target = event.target as Element;
  const button = target.closest<HTMLElement>('button, [data-item]');
  if (!button) return;
  if (button.dataset.level !== undefined) { loadLevel(Number(button.dataset.level)); return; }
  if (event.detail === 0 && (button.dataset.stock || button.dataset.item)) {
    const id = button.dataset.item ?? session().items.find(i => i.kind === button.dataset.stock && !i.position)?.id;
    if (id) select(selected === id ? null : id);
    return;
  }
  switch (button.id) {
    case 'play': play(); break;
    case 'next': loadLevel(index + 1); break;
    case 'help': el<HTMLDialogElement>('rules').showModal(); break;
    case 'return': drop(null); break;
    case 'reset':
      cancelPointer();
      if (mode !== 'edit') edit();
      commit(copyItems(level().items)); selected = null; refresh(); positionHero(); say('Disposition de départ rétablie. Vos compteurs sont conservés.'); break;
    case 'undo': {
      cancelPointer();
      const previous = session().history.pop();
      if (previous) { session().items = previous; session().actions++; selected = null; refresh(); say('Dernier placement annulé.'); }
      break;
    }
  }
});
root.addEventListener('keydown', event => {
  const target = (event.target as Element).closest<HTMLElement>('g[data-item]');
  if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (event.key === 'Escape' && mode === 'edit') { cancelPointer(); selected = null; refresh(); say(level().hint); }
});
function boardPoint(x: number, y: number) {
  const board = el<SVGSVGElement>('board');
  const point = board.createSVGPoint(); point.x = x; point.y = y;
  return point.matrixTransform(board.getScreenCTM()!.inverse());
}
function snap(x: number, y: number, grabX: number, grabY: number): Position {
  const p = boardPoint(x, y);
  return { col: Math.round((p.x - grabX) / 40), row: Math.round((p.y + grabY) / 40) };
}
function inside(id: string, x: number, y: number) {
  const r = el(id).getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}
function clearGhost() {
  returning?.cancel(); returning = null;
  el('ghost').innerHTML = '';
  el('objects').querySelectorAll('.dragging').forEach(item => item.classList.remove('dragging'));
}
function moveGhost(p: Gesture, x: number, y: number) {
  const scale = el<SVGSVGElement>('board').getScreenCTM()!.a;
  // Screen coordinates: no rounding, interpolation or DOM reconstruction per move.
  el<SVGSVGElement>('ghost').firstElementChild!.setAttribute('style',
    `transform: translate(${x - p.grabX * scale}px, ${y + p.grabY * scale}px) scale(${scale})`);
}
function returnGhost(p: Gesture) {
  const ghost = el('ghost').firstElementChild as SVGElement | null;
  if (!ghost || !p.item) { clearGhost(); return; }
  const board = el<SVGSVGElement>('board'), matrix = board.getScreenCTM()!;
  let x: number, y: number;
  if (p.item.position) {
    const point = board.createSVGPoint(); point.x = p.item.position.col * 40; point.y = p.item.position.row * 40;
    const home = point.matrixTransform(matrix); x = home.x; y = home.y;
  } else {
    const box = el('inventory').querySelector(`[data-stock="${p.item.kind}"]`)!.getBoundingClientRect();
    x = box.x + box.width / 2 - widthOf(p.item.kind) * 20 * matrix.a;
    y = box.y + box.height / 2 + 20 * matrix.a;
  }
  returning = ghost.animate([
    { transform: ghost.style.transform },
    { transform: `translate(${x}px, ${y}px) scale(${matrix.a})` },
  ], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160, easing: 'ease-out', fill: 'forwards' });
  returning.onfinish = clearGhost;
}
root.addEventListener('pointerdown', event => {
  if (mode !== 'edit' || pointer || event.button !== 0 || !event.isPrimary) return;
  const source = (event.target as Element).closest<HTMLElement>('[data-item], [data-stock]');
  if (source instanceof HTMLButtonElement && source.disabled) return;
  const item = source?.dataset.item ? session().items.find(i => i.id === source.dataset.item)
    : session().items.find(i => i.kind === source?.dataset.stock && !i.position);
  if (!item && (!selected || !(event.target as Element).closest('#board'))) return;
  clearGhost();
  const point = boardPoint(event.clientX, event.clientY);
  pointer = { id: event.pointerId, item: item ?? null, fromStock: Boolean(source?.dataset.stock), previousSelection: selected,
    x: event.clientX, y: event.clientY,
    grabX: item?.position ? point.x - item.position.col * 40 : item ? widthOf(item.kind) * 20 : 0,
    grabY: item?.position ? item.position.row * 40 - point.y : 20, moved: false };
  root.setPointerCapture(event.pointerId);
  if (item && (!selected || pointer.fromStock)) select(item.id);
});
function trackPointer(event: PointerEvent) {
  if (!pointer || pointer.id !== event.pointerId) return;
  if (!pointer.moved && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7) {
    pointer.moved = true;
    if (pointer.item) {
      select(pointer.item.id);
      el('ghost').innerHTML = `<g>${objectArt(pointer.item.kind)}</g>`;
      el('objects').querySelector(`[data-item="${pointer.item.id}"]`)?.classList.add('dragging');
    }
  }
  if (!pointer.moved || !pointer.item) return;
  moveGhost(pointer, event.clientX, event.clientY);
  el('inventory').classList.toggle('receiving', inside('inventory', event.clientX, event.clientY));
}
root.addEventListener('pointermove', trackPointer);
root.addEventListener('pointerup', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  trackPointer(event); // Include the final sample even if pointermove was coalesced.
  const p = pointer; pointer = null;
  if (root.hasPointerCapture(p.id)) root.releasePointerCapture(p.id);
  el('inventory').classList.remove('receiving');
  if (p.moved) {
    if (!p.item) return; // A swipe on empty terrain is not a placement.
    moveGhost(p, event.clientX, event.clientY);
    let accepted = false;
    if (inside('inventory', event.clientX, event.clientY)) accepted = drop(null);
    else if (inside('board', event.clientX, event.clientY)) accepted = drop(snap(event.clientX, event.clientY, p.grabX, p.grabY));
    else say('Déplacement annulé. Objet conservé à sa place.');
    if (accepted) clearGhost(); else returnGhost(p);
  } else if (p.fromStock || (p.item && (!p.previousSelection || p.item.id === p.previousSelection))) {
    select(p.item!.id === p.previousSelection ? null : p.item!.id);
  } else if (selected && inside('board', event.clientX, event.clientY)) {
    const item = session().items.find(i => i.id === selected)!;
    // A tap names the centre of the object, as when dragging from inventory.
    drop(snap(event.clientX, event.clientY, widthOf(item.kind) * 20, 20));
  }
});
function cancelPointer() {
  const p = pointer; pointer = null; clearGhost();
  el('inventory').classList.remove('receiving');
  if (p && root.hasPointerCapture(p.id)) root.releasePointerCapture(p.id);
}
root.addEventListener('pointercancel', cancelPointer);
root.addEventListener('touchstart', event => {
  if ((event.target as Element).closest('[data-item], [data-stock], #board') && mode === 'edit') event.preventDefault();
}, { passive: false });
root.addEventListener('lostpointercapture', () => { if (pointer) cancelPointer(); });
window.addEventListener('blur', cancelPointer);
window.addEventListener('resize', () => { cancelPointer(); renderObjects(); });
document.addEventListener('visibilitychange', () => {
  cancelPointer(); cancelAnimationFrame(animation); previousTime = 0;
  if (!document.hidden && mode === 'running') animation = requestAnimationFrame(tick);
});
root.addEventListener('contextmenu', event => event.preventDefault());
loadLevel(0);
