import {clone as copyItems,width as widthOf,kinds,names,box,type Level,type Item} from './model';
import type {Position} from '../levels';
import {place,hitTest} from './placement';
import {DT,simulate,beams,type Frame} from './engine';
import {objectArt,icon} from './art';
import {heroArt} from '../art';
import data from './catalogue.json';
import '../style.css';
import './style.css';
const levels=data as Level[];
const root=document.querySelector<HTMLElement>('#escape')!;
const progress=levels.map(l=>({items:copyItems(l.items),history:[] as Item[][],attempts:0,actions:0}));
let index=0,selected:string|null=null,mode:'edit'|'running'|'won'|'lost'='edit';
let trace:Frame[]=[],frameIndex=0,previousTime=0,accumulator=0,animation=0;
interface Gesture {id:number;item:Item|null;fromStock:boolean;previousSelection:string|null;x:number;y:number;grabX:number;grabY:number;moved:boolean}
let pointer:Gesture|null=null,returning:Animation|null=null;
const level=()=>levels[index]!,session=()=>progress[index]!;
const el=<T extends Element=HTMLElement>(id:string)=>document.getElementById(id)! as unknown as T;
const say=(text:string)=>{el('message').textContent=text;};
root.innerHTML=`<header class="brand"><a href="/escape.html">← DAILY ESCAPE</a><span>LABORATOIRE V2</span><button id="help" aria-label="Règles V2">?</button></header>
<div class="level-heading"><label>Niveau <select id="level-select" aria-label="Niveau V2">${levels.map((l,i)=>`<option value="${i}">${i+1}. ${l.name}</option>`).join('')}</select></label><div class="counters"><span><b id="attempts">0</b>essais</span><span><b id="actions">0</b>actions</span></div></div>
<div class="stage"><div class="stage-label"><span id="phase">PRÉPARATION</span><span id="theme"></span></div><svg id="board" aria-label="Parcours V2 entièrement visible"><defs><pattern id="earth" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#35473c"/><path d="M5 18H9M26 30H30" stroke="#59604a" stroke-width="2"/></pattern></defs><g id="terrain"></g><g id="mechanisms"></g><g id="flag"></g><g id="objects"></g><g id="hero">${heroArt}</g></svg><div id="outcome" hidden><h2 id="outcome-title"></h2><p id="outcome-message"></p></div></div>
<svg id="ghost" aria-hidden="true"></svg><p id="message" role="status" aria-live="polite"></p>
<section class="toolbox"><div class="toolbox-heading"><span>ATELIER</span><div><button id="return">Ranger</button><button id="undo">↶ Annuler</button></div></div><div id="inventory"></div></section>
<div class="launch-row"><button id="reset" aria-label="Réinitialiser">↺</button><button id="play">▶ PLAY</button><button id="next" aria-label="Niveau suivant">→</button></div>
<dialog id="rules"><form method="dialog"><h2>Préparez la chaîne.</h2><p>Touchez un objet puis sa destination, ou glissez-le. L’aimantement se fait au relâchement. Ranger un support range aussi ses dépendants ; Annuler restaure tout.</p><p><b>Bois :</b> poussé au sol, tombe sans appui. <b>Métal :</b> ne se pousse pas, arrête lasers et projectiles. Les objets posés dessus ne sont pas emportés lorsqu’un support bouge.</p><p><b>Pont :</b> deux cases, deux ancrages sur terrain ou blocs. <b>Trampoline :</b> saut fixe, dans le sens de marche. <b>Inverseur ↔ :</b> fait demi-tour au centre, une fois par passage. <b>Entrée A :</b> rejoint la sortie A fixe, une fois par simulation, garde le sens et annule la vitesse verticale. Les caisses ne se téléportent pas.</p><p>Un bloc centré sur une plaque ouvre les portes de même lettre, seulement tant qu’il reste dessus. Les pics et lasers sont mortels ; le métal résiste. Les autres objets sont détruits au contact des dangers. Les tourelles tirent à cadence fixe, indiquée sur le terrain, dès le même instant à chaque essai. Les murs et le métal arrêtent les tirs.</p><p>Après PLAY, aucune intervention. Une boucle ou un parcours dépassant 30 secondes échoue. Le quotidien V1 est indépendant.</p><button>Jouer</button></form></dialog>`;
function positionHero(f?:Frame){const p=f??level().start;el('hero').setAttribute('transform',`translate(${p.x*40} ${p.y*40}) scale(${f?.direction??level().direction} 1)`);el('hero').classList.toggle('walking',mode==='running'&&Boolean(f?.grounded));}
function renderObjects(items=session().items){
 el('objects').innerHTML=items.filter(i=>i.position).map(i=>{const b=box(i);return `<g class="object ${selected===i.id?'selected':''}" data-item="${i.id}" role="button" aria-label="${names[i.kind]}" transform="translate(${i.position!.col*40} ${i.position!.row*40})"><rect class="object-hit" x="0" y="${i.kind==='bridge'?-5:(b.y-i.position!.row)*40}" width="${widthOf(i.kind)*40}" height="${i.kind==='bridge'?10:b.h*40}" fill="transparent"/>${objectArt(i.kind)}</g>`;}).join('');
}
function mechanisms(f?:Frame){
 const l=level(),open=f?.open??l.switches.filter(s=>session().items.some(i=>i.position&&(i.kind==='crate'||i.kind==='metal')&&i.position.row===s.y&&i.position.col+.5===s.x)).map(s=>s.id);
 const rays=f?.beams??beams(l,session().items,open);
 el('mechanisms').innerHTML=l.switches.map(s=>`<path d="M${(s.x-.4)*40} ${s.y*40-2}h32" stroke="${open.includes(s.id)?'#4cbb83':'#c59647'}" stroke-width="5"/><text x="${s.x*40}" y="${s.y*40+16}" class="mechanism-label">${s.id}</text>`).join('')+
 l.doors.map(d=>`<rect x="${d.x*40}" y="${d.y*40}" width="${d.w*40}" height="${d.h*40}" fill="${open.includes(d.switchId)?'#7ba78a33':'#b9894d'}" stroke="#86623a" stroke-dasharray="${open.includes(d.switchId)?'4 4':'0'}"/><text x="${d.x*40}" y="${d.y*40-5}" class="mechanism-label">${d.switchId}</text>`).join('')+
 l.spikes.map(p=>`<path d="${Array.from({length:Math.ceil(p.w*4)},(_,j)=>`M${p.x*40+j*10} ${(p.y+p.h)*40}l5 ${-p.h*40} 5 ${p.h*40}`).join(' ')}" fill="#b35951"/>`).join('')+
 rays.map(b=>`<path d="M${b.x*40} ${b.y*40}H${b.end*40}" stroke="#d65355" stroke-width="3"/><circle cx="${b.x*40}" cy="${b.y*40}" r="5" fill="#763d43"/>`).join('')+
 (mode==='edit'?beams({...l,lasers:l.turrets},session().items,open).map(b=>`<path d="M${b.x*40} ${b.y*40}H${b.end*40}" stroke="#9c7e91" stroke-width="1" stroke-dasharray="3 5"/>`).join(''):'')+
 l.turrets.map(t=>`<path d="M${t.x*40} ${t.y*40}h${t.direction*16}" stroke="#694e66" stroke-width="7"/><text x="${t.x*40}" y="${t.y*40-12}" text-anchor="${t.direction===1?'start':'end'}" class="mechanism-label">${(t.phase/60).toFixed(2)}s · ${(t.period/60).toFixed(2)}s</text>`).join('')+
 (f?.shots??[]).map(p=>`<circle cx="${p.x*40}" cy="${p.y*40}" r="4" fill="#b95760"/>`).join('')+
 (l.exit?`<g transform="translate(${l.exit.x*40-20} ${l.exit.y*40})" opacity=".8">${objectArt('portal')}<path d="M30-15h14m-5-5 5 5-5 5" fill="none" stroke="#614375" stroke-width="3"/></g>`:'');
}
function markSelection(){
 el('objects').querySelectorAll<HTMLElement>('[data-item]').forEach(n=>n.classList.toggle('selected',n.dataset.item===selected));
 const item=session().items.find(i=>i.id===selected);
 el('inventory').querySelectorAll<HTMLElement>('[data-stock]').forEach(n=>n.classList.toggle('selected',Boolean(item&&!item.position&&n.dataset.stock===item.kind)));
 el<HTMLButtonElement>('return').disabled=mode!=='edit'||!item?.position;
}
function refresh(){
 root.dataset.mode=mode;el('attempts').textContent=String(session().attempts);el('actions').textContent=String(session().actions);
 el('phase').textContent=mode==='edit'?'● PRÉPARATION':mode==='running'?'▶ SIMULATION':mode==='won'?'✓ RÉUSSI':'↶ À REVOIR';
 el('outcome').hidden=mode==='edit'||mode==='running';
 el<HTMLButtonElement>('play').disabled=mode==='running';el('play').textContent=mode==='edit'?'▶ PLAY':mode==='running'?'EN ROUTE…':'↶ MODIFIER';
 for(const id of ['reset','next','help','level-select'])el<HTMLButtonElement>(id).disabled=mode==='running';
 el<HTMLButtonElement>('undo').disabled=mode!=='edit'||!session().history.length;
 const stock=kinds.filter(k=>session().items.some(i=>i.kind===k));el('inventory').style.setProperty('--stock-groups',String(Math.min(3,stock.length)));
 el('inventory').innerHTML=stock.map(k=>{const n=session().items.filter(i=>i.kind===k&&!i.position).length;return `<button class="tool" data-stock="${k}" ${!n||mode!=='edit'?'disabled':''}>${icon(k)}<span>${names[k]}</span><b class="stock-count">${n}</b></button>`;}).join('');
 renderObjects();mechanisms();markSelection();
}
function select(id:string|null){selected=id;markSelection();say(id?`${names[session().items.find(i=>i.id===id)!.kind]} · Touchez la destination ou glissez.`:'Préparez les interactions, puis PLAY.');}
function commit(items:Item[]){if(JSON.stringify(items)===JSON.stringify(session().items))return;session().history.push(copyItems(session().items));session().items=items;session().actions++;selected=null;refresh();say('Plan mis à jour. Annuler restaure aussi les objets rangés automatiquement.');}
function drop(position:Position|null){if(!selected||mode!=='edit')return false;const next=place(level(),session().items,selected,position);if(next)commit(next);else say('Placement incompatible. Votre plan est conservé.');return Boolean(next);}
function loadLevel(i:number){cancelPointer();cancelAnimationFrame(animation);index=i;mode='edit';selected=null;
 el<HTMLSelectElement>('level-select').value=String(i);el('theme').textContent=level().theme;
 el('board').setAttribute('viewBox',`-8 0 ${level().columns*40+16} ${level().rows*40+8}`);
 el('terrain').innerHTML=level().platforms.map(p=>`<rect x="${p.x*40}" y="${p.y*40}" width="${p.w*40}" height="${p.h*40}" fill="url(#earth)"/><path d="M${p.x*40} ${p.y*40+2}h${p.w*40}" stroke="#87a57a" stroke-width="4"/>`).join('');
 const f=level().flag;el('flag').innerHTML=`<path d="M${f.x*40} ${f.y*40}v-42" stroke="#34493d" stroke-width="3"/><path d="M${f.x*40} ${f.y*40-42}h23l-7 9 7 9h-23Z" fill="#de7952"/>`;
 refresh();positionHero();say('Préparez les interactions, puis PLAY.');
}
function tick(t:number){if(mode!=='running')return;if(!previousTime)previousTime=t;accumulator+=Math.min((t-previousTime)/1000,.1);previousTime=t;
 while(accumulator>=DT&&frameIndex<trace.length-1){frameIndex++;accumulator-=DT;}
 const f=trace[frameIndex]!;renderObjects(f.items);mechanisms(f);positionHero(f);
 if(f.status!=='running'){mode=f.status;refresh();renderObjects(f.items);mechanisms(f);positionHero(f);el('outcome-title').textContent=mode==='won'?'Évasion réussie !':'Une autre idée ?';el('outcome-message').textContent=f.reason;say('MODIFIER retrouve votre préparation intacte.');}
 else animation=requestAnimationFrame(tick);
}
root.addEventListener('click',e=>{
 if(mode==='running')return;const b=(e.target as Element).closest('button');if(!b)return;
 switch(b.id){
 case 'play':cancelPointer();if(mode!=='edit'){mode='edit';refresh();positionHero();return;}selected=null;session().attempts++;trace=simulate(level(),session().items);frameIndex=0;accumulator=0;previousTime=0;mode='running';refresh();animation=requestAnimationFrame(tick);break;
 case 'return':drop(null);break;
 case 'undo':{cancelPointer();const prev=session().history.pop();if(prev){session().items=prev;session().actions++;selected=null;refresh();say('Action complète annulée.');}break;}
 case 'reset':cancelPointer();mode='edit';commit(copyItems(level().items));refresh();positionHero();break;
 case 'next':loadLevel((index+1)%levels.length);break;
 case 'help':el<HTMLDialogElement>('rules').showModal();break;
 }
});
el('level-select').addEventListener('change',()=>loadLevel(Number(el<HTMLSelectElement>('level-select').value)));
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
  const p = boardPoint(event.clientX,event.clientY);
  const item = (event.target as Element).closest('#board') ? hitTest(session().items,p.x/40,p.y/40,6/(el<SVGSVGElement>('board').getScreenCTM()!.a*40)) : session().items.find(i=>i.kind===source?.dataset.stock&&!i.position);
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
  } else if (p.item && p.previousSelection && session().items.find(i=>i.id===p.previousSelection)?.position) {
    select(p.item.id);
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

if(levels.length)loadLevel(Math.max(0,Math.min(levels.length-1,Number(new URLSearchParams(location.search).get("level"))||0)));
