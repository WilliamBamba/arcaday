import { copyItems, levels, type Item, type Kind, type Position } from './levels';
import { DT, place, simulate, targets, widthOf, type Frame } from './engine';
import { heroArt, icon, objectArt } from './art';
import './style.css';

const root = document.querySelector<HTMLElement>('#escape')!;
const names: Record<Kind, string> = { crate: 'Caisse', bridge: 'Pont', spring: 'Trampoline' };
const descriptions: Record<Kind, string> = {
  crate: 'Rangez-la hors du chemin. Elle reste sur le terrain.',
  bridge: 'Deux cases de long, avec un appui à chaque extrémité.',
  spring: 'Un saut vers la droite. Le point de départ compte !',
};
interface Progress { items: Item[]; history: Item[][]; attempts: number; actions: number; won: boolean }
const progress: Progress[] = levels.map(l => ({ items: copyItems(l.items), history: [], attempts: 0, actions: 0, won: false }));
let index = 0;
let selected: Kind | null = null;
let mode: 'edit' | 'running' | 'won' | 'lost' = 'edit';
let trace: Frame[] = [];
let frameIndex = 0;
let accumulator = 0;
let previousTime = 0;
let animation = 0;
let pointer: { id: number; kind: Kind; x: number; y: number; moved: boolean } | null = null;
let suppressClick = false;
const level = () => levels[index]!;
const session = () => progress[index]!;

root.innerHTML = `
  <header class="brand"><a href="/" aria-label="Ouvrir Daily Impossible, prototype en pause">ARCADAY<span> / NUSINI</span></a><span class="lab-tag">PLAY LAB · 01</span></header>
  <div class="game-heading"><div><p class="eyebrow">PRÉPAREZ. LANCEZ. ÉVADEZ-VOUS.</p><h1>Daily Escape<span>↗</span></h1></div><button id="help" aria-label="Règles du jeu">?</button></div>
  <nav class="levels" aria-label="Niveaux de démonstration">${levels.map((_, i) => `<button data-level="${i}" aria-label="Niveau ${i + 1}"><span class="level-number">0${i + 1}</span> ${['Déplacer', 'Franchir', 'Combiner'][i]}<span class="completion" aria-hidden="true"></span></button>`).join('')}</nav>
  <section class="level-heading"><div><p id="level-subtitle" class="eyebrow"></p><h2 id="level-name"></h2></div><div class="counters"><span><b id="attempts">0</b> essais</span><span><b id="actions">0</b> actions</span></div></section>
  <div class="stage">
    <div class="stage-label"><span id="phase">● PRÉPARATION</span><span>AUTO-RUN →</span></div>
    <svg id="board" viewBox="-16 64 352 320" aria-label="Parcours de profil : départ à gauche, drapeau à droite">
      <defs><pattern id="earth" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#35473c"/><path d="M5 18H9M26 30H30M18 7H20" stroke="#59604a" stroke-width="2"/></pattern></defs>
      <g aria-hidden="true"><path d="M-16 300V232L22 232V196H53V219H78V178H117V227H147V201H175V235H202V189H235V211H274V174H305V216H336V384H-16Z" fill="#d9dbc1"/><path d="M16 119H52M25 112H43M235 96H278M245 89H263" stroke="#faf3df" stroke-width="6"/><path d="M146 99V109M141 104H151M299 138V146M295 142H303" stroke="#b9c3aa" stroke-width="2"/></g>
      <g id="terrain"></g><g id="flag"></g><g id="objects"></g><g id="targets"></g>
      <g id="hero" aria-label="Personnage autonome">${heroArt}</g><g id="ghost" opacity="0.7" pointer-events="none"></g>
    </svg>
    <div id="outcome" hidden><span id="outcome-icon" aria-hidden="true"></span><h2 id="outcome-title"></h2><p id="outcome-message"></p></div>
  </div>
  <p id="message" role="status" aria-live="polite"></p>
  <section class="toolbox" aria-label="Inventaire limité"><div class="toolbox-heading"><span>VOTRE ATELIER</span><div><button id="return" disabled>Ranger</button><button id="undo" aria-label="Annuler la dernière action" disabled>↶ Annuler</button></div></div><div id="inventory"></div></section>
  <div class="launch-row"><button id="reset" aria-label="Réinitialiser la disposition">↺</button><button id="play"><span>▶</span> PLAY <small>Lancer le parcours</small></button><button id="next" hidden>Niveau suivant →</button></div>
  <dialog id="rules"><form method="dialog"><p class="eyebrow">DAILY ESCAPE · PROTOTYPE</p><h2>Vous préparez.<br>Il se débrouille.</h2><p>Votre petit explorateur avance toujours vers la droite. À vous de lui ouvrir la route jusqu’au drapeau.</p><ol><li><b>Observez</b> le parcours entièrement visible.</li><li><b>Déplacez</b> les objets avec un doigt. Ou touchez un objet, puis un emplacement pointillé.</li><li><b>PLAY</b> : regardez votre plan prendre vie ! Après un échec, votre disposition est conservée.</li></ol><p>Le pont couvre deux cases. Le trampoline déclenche toujours le même saut. La caisse doit rester sur le terrain.</p><p>Les trois niveaux sont libres d’accès. Les essais et actions restent en mémoire jusqu’au rechargement de la page.</p><button>À moi de jouer</button></form></dialog>`;

const el = <T extends Element = HTMLElement>(id: string) => document.getElementById(id)! as unknown as T;
const say = (message: string) => { el('message').textContent = message; };
function positionHero(frame?: Frame) {
  const p = frame ?? level().start;
  el('hero').setAttribute('transform', `translate(${p.x * 40} ${p.y * 40})`);
  el('hero').classList.toggle('walking', mode === 'running' && Boolean(frame?.grounded));
  el('hero').classList.toggle('airborne', mode === 'running' && !frame?.grounded);
}
function renderTargets() {
  el('targets').innerHTML = selected && mode === 'edit' ? targets(level(), session().items, selected).map(p => {
    const w = widthOf(selected!) * 40;
    return `<g role="button" tabindex="0" aria-label="Placer ${names[selected!]} colonne ${p.col + 1}, hauteur ${p.row}" data-col="${p.col}" data-row="${p.row}" class="placement"><rect x="${p.col * 40 + 2}" y="${p.row * 40 - 39}" width="${w - 4}" height="38" rx="5"/><path d="M${p.col * 40 + w / 2 - 5} ${p.row * 40 - 20}h10m-5-5v10"/></g>`;
  }).join('') : '';
}
function renderObjects() {
  el('objects').innerHTML = session().items.filter(i => i.position).map(i => `<g class="object ${selected === i.id ? 'selected' : ''}" data-item="${i.id}" role="button" tabindex="${mode === 'edit' ? 0 : -1}" aria-disabled="${mode !== 'edit'}" aria-label="${names[i.kind]} sur le terrain" transform="translate(${i.position!.col * 40} ${i.position!.row * 40})"><rect class="object-hit" x="0" y="-40" width="${widthOf(i.kind) * 40}" height="44" fill="transparent"/>${objectArt(i.kind)}</g>`).join('');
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
  el<HTMLButtonElement>('return').disabled = mode !== 'edit' || !selected || selected === 'crate' || !session().items.find(i => i.id === selected)?.position;
  el<HTMLButtonElement>('reset').disabled = mode === 'running';
  el<HTMLButtonElement>('help').disabled = mode === 'running';
  el<HTMLButtonElement>('play').disabled = mode === 'running';
  el('play').innerHTML = mode === 'edit' ? '<span>▶</span> PLAY <small>Lancer le parcours</small>' : mode === 'running' ? '<span class="running-dot">●</span> EN ROUTE…' : '<span>↶</span> MODIFIER <small>Garder mon plan</small>';
  el('next').hidden = mode !== 'won' || index === levels.length - 1;
  el('outcome').hidden = mode === 'edit' || mode === 'running';
  el('inventory').innerHTML = (['crate', 'bridge', 'spring'] as Kind[]).map(kind => {
    const item = session().items.find(i => i.kind === kind);
    return `<button data-item="${kind}" class="tool ${selected === kind ? 'selected' : ''}" aria-pressed="${selected === kind}" aria-label="${names[kind]}${item ? '' : ', indisponible'}" ${!item || mode !== 'edit' ? 'disabled' : ''}>${icon(kind)}<span>${names[kind]}<small>${item ? item.position ? 'sur le terrain' : '1 disponible' : '—'}</small></span></button>`;
  }).join('');
  renderObjects(); renderTargets();
}
function loadLevel(i: number) {
  index = i; mode = 'edit'; selected = null;
  el('level-name').textContent = level().name;
  el('level-subtitle').textContent = level().subtitle;
  el('terrain').innerHTML = level().platforms.map(p => `<g><rect x="${p.x * 40}" y="${p.y * 40}" width="${p.w * 40}" height="${p.h * 40}" fill="url(#earth)"/><path d="M${p.x * 40} ${p.y * 40 + 3}h${p.w * 40}" stroke="#87a57a" stroke-width="6"/><path d="M${p.x * 40} ${p.y * 40 + 8}h${p.w * 40}" stroke="#253a33" stroke-width="3"/></g>`).join('');
  const f = level().flag;
  el('flag').innerHTML = `<path d="M${f.x * 40 - 7} ${f.y * 40}v-47" stroke="#34493d" stroke-width="3"/><path class="flag-cloth" d="M${f.x * 40 - 5} ${f.y * 40 - 46}h24l-7 9 7 9h-24Z" fill="#e07a52"/><path d="M${f.x * 40 + 1} ${f.y * 40 - 38}l4 4 7-8" fill="none" stroke="#fff0cf" stroke-width="2"/><text x="${level().start.x * 40}" y="${level().start.y * 40 + 24}" class="start-label" text-anchor="middle">START</text>`;
  refresh(); positionHero(); say(level().hint);
}
function select(kind: Kind) {
  if (mode !== 'edit' || !session().items.some(i => i.id === kind)) return;
  selected = kind; refresh(); say(`${names[kind]} · ${descriptions[kind]} Touchez une zone pointillée.`);
}
function commit(items: Item[]) {
  if (JSON.stringify(items) === JSON.stringify(session().items)) return;
  session().history.push(copyItems(session().items));
  session().items = items; session().actions++;
  selected = null; refresh(); say('En place. Vous pouvez encore déplacer les objets, ou lancer PLAY.');
}
function drop(position: Position | null) {
  if (!selected || mode !== 'edit') return;
  const items = place(level(), session().items, selected, position);
  if (items) commit(items);
  else say('Placement impossible : choisissez une zone pointillée. Retirez d’abord les objets posés dessus.');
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
  let bounced = false;
  while (accumulator >= DT && frameIndex < trace.length - 1) {
    frameIndex++; accumulator -= DT;
    bounced ||= trace[frameIndex]!.bounce;
  }
  const frame = trace[frameIndex]!;
  positionHero(frame);
  if (bounced) {
    const spring = el('objects').querySelector('[data-item="spring"]');
    spring?.classList.add('boing');
  }
  if (frame.status !== 'running') finish(frame);
  else animation = requestAnimationFrame(tick);
}
function play() {
  if (mode === 'running') return;
  if (mode !== 'edit') { edit(); return; }
  pointer = null; el('ghost').innerHTML = ''; selected = null;
  session().attempts++; mode = 'running';
  trace = simulate(level(), copyItems(session().items)); frameIndex = 0; accumulator = 0; previousTime = 0;
  refresh(); say('Il avance tout seul. Regardez votre plan prendre vie.');
  animation = requestAnimationFrame(tick);
}

root.addEventListener('click', event => {
  if (suppressClick) { suppressClick = false; return; }
  const target = event.target as Element;
  const button = target.closest<HTMLElement>('button, [data-col], [data-item]');
  if (!button || mode === 'running') return;
  if (button.dataset.level !== undefined) { loadLevel(Number(button.dataset.level)); return; }
  if (button.dataset.col !== undefined) { drop({ col: Number(button.dataset.col), row: Number(button.dataset.row) }); return; }
  if (button.dataset.item && event.detail === 0) { select(button.dataset.item as Kind); return; }
  switch (button.id) {
    case 'play': play(); break;
    case 'next': loadLevel(index + 1); break;
    case 'help': el<HTMLDialogElement>('rules').showModal(); break;
    case 'return': drop(null); break;
    case 'reset':
      if (mode !== 'edit') edit();
      commit(copyItems(level().items)); selected = null; refresh(); positionHero(); say('Disposition de départ rétablie. Vos compteurs sont conservés.'); break;
    case 'undo': {
      const previous = session().history.pop();
      if (previous) { session().items = previous; session().actions++; selected = null; refresh(); say('Dernier placement annulé.'); }
      break;
    }
  }
});
root.addEventListener('keydown', event => {
  const target = (event.target as Element).closest<HTMLElement>('[data-col], g[data-item]');
  if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (event.key === 'Escape' && mode === 'edit') { selected = null; refresh(); say(level().hint); }
});
function boardPoint(x: number, y: number) {
  const board = el<SVGSVGElement>('board');
  const point = board.createSVGPoint(); point.x = x; point.y = y;
  return point.matrixTransform(board.getScreenCTM()!.inverse());
}
function dragPosition(x: number, y: number, kind: Kind): Position {
  const p = boardPoint(x, y);
  return { col: Math.round(p.x / 40 - widthOf(kind) / 2), row: Math.round((p.y + 20) / 40) };
}
root.addEventListener('pointerdown', event => {
  if (mode !== 'edit' || pointer || event.button !== 0 || !event.isPrimary) return;
  const source = (event.target as Element).closest<HTMLElement>('[data-item]');
  if (!source || (source instanceof HTMLButtonElement && source.disabled)) return;
  const kind = source.dataset.item as Kind;
  suppressClick = false;
  pointer = { id: event.pointerId, kind, x: event.clientX, y: event.clientY, moved: false };
  root.setPointerCapture(event.pointerId);
  select(kind);
});
root.addEventListener('pointermove', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7) pointer.moved = true;
  if (!pointer.moved) return;
  const p = dragPosition(event.clientX, event.clientY, pointer.kind);
  const legal = place(level(), session().items, pointer.kind, p);
  el('ghost').innerHTML = `<g transform="translate(${p.col * 40} ${p.row * 40})">${objectArt(pointer.kind)}<rect x="0" y="-39" width="${widthOf(pointer.kind) * 40}" height="42" rx="4" fill="none" stroke="${legal ? '#32806b' : '#c55140'}" stroke-width="3"/></g>`;
});
root.addEventListener('pointerup', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const p = pointer; pointer = null;
  if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
  el('ghost').innerHTML = '';
  if (p.moved) {
    suppressClick = true;
    const board = el('board').getBoundingClientRect();
    if (event.clientX >= board.left && event.clientX <= board.right && event.clientY >= board.top && event.clientY <= board.bottom) drop(dragPosition(event.clientX, event.clientY, p.kind));
    else say('Déplacement annulé. Déposez l’objet sur le parcours.');
  }
});
function cancelPointer() {
  const p = pointer; pointer = null; el('ghost').innerHTML = '';
  if (p && root.hasPointerCapture(p.id)) root.releasePointerCapture(p.id);
}
root.addEventListener('pointercancel', cancelPointer);
root.addEventListener('lostpointercapture', cancelPointer);
window.addEventListener('blur', cancelPointer);
window.addEventListener('resize', cancelPointer);
document.addEventListener('visibilitychange', () => {
  cancelPointer(); cancelAnimationFrame(animation); previousTime = 0;
  if (!document.hidden && mode === 'running') animation = requestAnimationFrame(tick);
});
root.addEventListener('contextmenu', event => event.preventDefault());
loadLevel(0);
