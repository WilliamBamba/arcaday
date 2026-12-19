import { type Kind } from './levels';

// Original, code-drawn sprites: no external assets, fonts or requests.
export function objectArt(kind: Kind): string {
  if (kind === 'crate') return `<rect x="3" y="-37" width="34" height="34" rx="2" fill="#c68c51" stroke="#493c2c" stroke-width="3"/><path d="M8-32H32V-8H8ZM9-31L31-9M31-31L9-9" fill="none" stroke="#805733" stroke-width="3"/><path d="M7-35H33" stroke="#f3c68b" stroke-width="2"/>`;
  if (kind === 'bridge') return `<path d="M-3 5H83" stroke="#453f32" stroke-width="5"/><rect x="0" y="-3" width="80" height="7" rx="1" fill="#e8b44e" stroke="#55452e" stroke-width="2"/><path d="M10-2V3M25-2V3M40-2V3M55-2V3M70-2V3" stroke="#9b732e" stroke-width="2"/><path d="M2 9V-7M78 9V-7" stroke="#ddd1aa" stroke-width="3"/>`;
  return `<path d="M8-1L14-5L9-9L15-13M32-1L26-5L31-9L25-13" fill="none" stroke="#ef835d" stroke-width="3"/><rect x="2" y="-17" width="36" height="6" rx="2" fill="#e77b57" stroke="#693e32" stroke-width="2"/><path d="M5-18H35" stroke="#f5c69c" stroke-width="2"/><path d="M5 0H35" stroke="#3a4037" stroke-width="3"/>`;
}
export function icon(kind: Kind): string {
  return `<svg viewBox="-5 -43 ${kind === 'bridge' ? 90 : 50} 55" aria-hidden="true">${objectArt(kind)}</svg>`;
}
export const heroArt = `<ellipse class="hero-shadow" cx="0" cy="1" rx="10" ry="2" fill="#263a3333"/>
<g class="hero-body"><path d="M-8-27H7V-14H-8Z" fill="#f2c99e"/><path d="M-10-29H7V-24H12V-21H-10Z" fill="#df7453"/><path d="M3-23H6V-19H3Z" fill="#253d35"/><path d="M-9-15H7V-5H-9Z" fill="#3b887b"/><path d="M-11-15H-7V-9H-11ZM7-14H11V-8H7Z" fill="#f2c99e"/><path d="M-9-16H8V-13H-9Z" fill="#f5be5d"/><path d="M-12-16H-8V-10H-15V-13H-12Z" fill="#f5be5d"/>
<path class="foot foot-a" d="M-8-5H-2V0H-10V-3H-8Z" fill="#283c35"/><path class="foot foot-b" d="M2-5H8V-3H10V0H2Z" fill="#283c35"/></g>`;
