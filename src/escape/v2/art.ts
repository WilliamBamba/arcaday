import {objectArt as oldArt} from '../art';
import type {Kind} from './model';
export function objectArt(k:Kind):string {
 if(k==='crate'||k==='bridge'||k==='spring')return oldArt(k);
 if(k==='metal')return '<rect x="2" y="-38" width="36" height="36" rx="3" fill="#87999b" stroke="#344b55" stroke-width="3"/><path d="M8-32H32V-8H8Z M8-32L32-8" fill="none" stroke="#bdcbd0" stroke-width="3"/><circle cx="7" cy="-7" r="2" fill="#344b55"/><circle cx="33" cy="-33" r="2" fill="#344b55"/>';
 if(k==='turn')return '<path d="M20 0V-22" stroke="#435b64" stroke-width="3"/><rect x="2" y="-24" width="36" height="17" rx="4" fill="#69a4b7" stroke="#345967" stroke-width="2"/><path d="M10-15H30M10-15L16-20M10-15L16-10M30-15L24-20M30-15L24-10" fill="none" stroke="#fff3d4" stroke-width="2"/>';
 return '<ellipse cx="20" cy="-17" rx="16" ry="17" fill="#c4b0d3" stroke="#7c5795" stroke-width="3"/><ellipse cx="20" cy="-17" rx="10" ry="12" fill="#f2e9d4"/><text x="20" y="-12" text-anchor="middle" fill="#614375" font-size="13" font-weight="bold">A</text>';
}
export const icon=(k:Kind)=>`<svg viewBox="-5 -43 ${k==='bridge'?90:50} 55" aria-hidden="true">${objectArt(k)}</svg>`;
