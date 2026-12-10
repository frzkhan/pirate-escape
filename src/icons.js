// Line-art icons drawn in a -12..12 box. Stroke uses currentColor so callers can tint them.
const P = {
  ship: '<path d="M-10 4 H10 L7 9 H-7 Z"/><path d="M0 4 V-10"/><path d="M1 -9 Q8 -3 1 2 Z"/><path d="M-1 -8 Q-7 -3 -1 1"/><path d="M0 -10 L4 -11"/>',
  coin: '<circle r="9"/><circle r="6"/><path d="M0 -3 V3 M-2 -2 H2"/>',
  crown: '<path d="M-9 6 V-5 L-4 1 L0 -8 L4 1 L9 -5 V6 Z"/><path d="M-9 9 H9"/>',
  key: '<circle cx="-6" r="4"/><path d="M-2 0 H10 M6 0 V4 M9 0 V3"/>',
  sword: '<path d="M0 -11 L2 3 H-2 Z"/><path d="M-6 4 H6 M0 4 V9"/><circle cy="10.5" r="1.5"/>',
  chest: '<rect x="-9" y="-2" width="18" height="10"/><path d="M-9 -2 Q0 -11 9 -2"/><rect x="-2" y="-1" width="4" height="4"/>',
  sun: '<circle r="5"/><path d="M0 -11 V-8 M0 8 V11 M-11 0 H-8 M8 0 H11 M-8 -8 L-6 -6 M6 6 L8 8 M8 -8 L6 -6 M-6 6 L-8 8"/>',
  moon: '<circle r="9"/><circle cx="-3" cy="-2" r="2"/><circle cx="3" cy="3" r="1.5"/><circle cx="3" cy="-4" r="1"/>',
  star: '<path d="M0 -10 L2.9 -3.6 L9.5 -3.1 L4.5 1.4 L5.9 8.1 L0 4.6 L-5.9 8.1 L-4.5 1.4 L-9.5 -3.1 L-2.9 -3.6 Z"/>',
  cloud: '<path d="M-9 5 Q-12 5 -11 1 Q-10 -3 -6 -2 Q-5 -8 1 -7 Q6 -7 6 -2 Q11 -3 11 2 Q11 5 8 5 Z"/>',
  bolt: '<path d="M2 -11 L-6 1 H0 L-3 11 L7 -2 H1 Z"/>',
  rain: '<path d="M-9 1 Q-11 -3 -7 -4 Q-5 -9 1 -8 Q6 -8 7 -4 Q11 -4 10 1 Z"/><path d="M-5 4 L-7 9 M0 4 L-2 9 M5 4 L3 9"/>',
  anchor: '<circle cy="-8" r="2.5"/><path d="M0 -5.5 V10 M-5 -3 H5"/><path d="M-9 3 Q-8 10 0 10 Q8 10 9 3"/><path d="M-9 3 L-11 5 M9 3 L11 5"/>',
  bell: '<path d="M-7 6 Q-7 -8 0 -8 Q7 -8 7 6 Z"/><path d="M-9 6 H9"/><circle cy="9" r="2"/><path d="M0 -8 V-11"/>',
  hourglass: '<path d="M-6 -10 H6 M-6 10 H6"/><path d="M-5 -10 Q-5 -3 0 0 Q5 -3 5 -10 M-5 10 Q-5 3 0 0 Q5 3 5 10"/><path d="M-2 8 H2"/>',
  lantern: '<path d="M-3 -11 Q0 -13 3 -11 M-4 -9 H4"/><rect x="-5" y="-8" width="10" height="15" rx="2"/><path d="M-6 8 H6"/><path d="M0 -3 Q2 0 0 3 Q-2 0 0 -3"/>',
  skull: '<path d="M-8 2 Q-9 -10 0 -10 Q9 -10 8 2 L5 4 V8 H-5 V4 Z"/><circle cx="-3.5" cy="-2" r="2.4" fill="currentColor"/><circle cx="3.5" cy="-2" r="2.4" fill="currentColor"/><path d="M0 1 L-1 3 H1 Z" fill="currentColor"/><path d="M-2 5 V8 M2 5 V8 M0 5 V8"/>',
  knot: '<path d="M-10 4 Q-4 4 -2 0 Q0 -6 4 -6 Q8 -6 8 -2 Q8 2 3 2 Q-2 2 -2 -2 Q-2 -6 2 -9"/><path d="M2 2 Q4 6 10 6"/>',
  serpent: '<path d="M-10 8 Q-6 2 -2 7 Q2 12 4 4 Q6 -4 1 -5"/><path d="M1 -5 Q-2 -9 3 -10 Q8 -10 7 -6 Q6 -3 1 -5"/><circle cx="4.5" cy="-7.5" r="0.9" fill="currentColor"/><path d="M8 -7 L11 -6 M8 -7 L11 -9"/>',
  bone: '<path d="M-7 -3 L7 3"/><circle cx="-8.5" cy="-5" r="2.5"/><circle cx="-9.5" cy="-1" r="2.5"/><circle cx="8.5" cy="5" r="2.5"/><circle cx="9.5" cy="1" r="2.5"/>',
};

export function icon(name, { x = 0, y = 0, s = 1, color = 'currentColor', width = 1.6, rotate = 0 } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${s})" fill="none" stroke="${color}" color="${color}" stroke-width="${width / s}" stroke-linecap="round" stroke-linejoin="round">${P[name]}</g>`;
}

export function iconSvg(name, size = 28, color = 'currentColor') {
  return `<svg width="${size}" height="${size}" viewBox="-13 -13 26 26" aria-hidden="true">${icon(name, { color })}</svg>`;
}
