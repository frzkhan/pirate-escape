import { icon } from '../icons.js';

// The nine pieces start scattered in a tray, each turned a random way.
// Drag a piece onto the frame to place it (dropping on an occupied socket swaps them);
// tap a piece without dragging to turn it a quarter turn clockwise.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}
const r = rng(9091);
const START_ROT = [2, 1, 3, 1, 2, 3, 3, 2, 1]; // quarter turns for piece 0..8; none start upright
const TRAY_SPOTS = [ // loose scatter (fractions of tray width/height), shuffled below
  [0.06, 0.08], [0.42, 0.02], [0.86, 0.12], [0.2, 0.5], [0.6, 0.42], [0.98, 0.62], [0.02, 0.94], [0.44, 0.9], [0.78, 0.98],
];
for (let i = TRAY_SPOTS.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [TRAY_SPOTS[i], TRAY_SPOTS[j]] = [TRAY_SPOTS[j], TRAY_SPOTS[i]]; }
const TILT = Array.from({ length: 9 }, () => Math.round((r() - 0.5) * 34)); // loose pieces lie askew
const LABELS = 'ABCDEFGHI'; // neutral names, so labels don't give away where a piece goes
const LABEL_OF = [4, 7, 1, 8, 0, 5, 2, 6, 3].map((k) => LABELS[k]);

export default {
  id: 'medallion',
  title: 'The Broken Medallion',
  place: 'Deep in the sea cave',
  intro: 'Beside the chest lies a gold medallion, broken into nine square pieces and scattered across the wet stone. A frame carved into the rock has nine empty sockets waiting for them. Whoever made this curse wanted it hard to undo.',
  hints: [
    'The curse broke it and flung the pieces wide. Each piece has exactly one home, and only one way to face.',
    'Begin with the heart, which grins back at you. The four corners are the loneliest pieces: only a curve of rim and darkness beyond it.',
    'The rim is one unbroken circle, and its words march clockwise, standing upright all the way round.',
  ],
  answer: 'Drag the skull piece to the middle socket, jaw at the bottom. Each corner socket takes a piece showing only a curved rim with darkness outside it, turned so the curve bows outward toward its own corner. The four edge pieces carry a band of rim and lettering: put each in the middle of the frame’s side, with the rim on the outside edge and the letters reading clockwise. Tap a piece to turn it.',
  outro: 'The last piece clicks home. The medallion is whole again, warm as skin and humming. Out in the bay the cursed ship rings its bell once. You pocket the medallion and climb toward the moonlit shore, where the ship lies anchored.',

  mount(root, api) {
    const rot = [...START_ROT];
    const slotOf = Array(9).fill(null); // piece -> socket index, or null if in the tray
    const pieceIn = Array(9).fill(null); // socket -> piece
    let done = false;

    const pieceHtml = (p) => {
      const x = (p % 3) * 120;
      const y = Math.floor(p / 3) * 120;
      return `<div class="piece" data-piece="${p}" role="button" tabindex="0" aria-label="Medallion piece ${LABEL_OF[p]}">
        <svg viewBox="${x} ${y} 120 120" style="transform: rotate(${rot[p] * 90}deg)" aria-hidden="true"><use href="#medallion"/></svg>
      </div>`;
    };

    root.innerHTML = `
      <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <radialGradient id="medgold" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#f6dc9a"/><stop offset="0.55" stop-color="#c7963e"/><stop offset="1" stop-color="#5e3f10"/></radialGradient>
          <path id="medtext" d="M180 180 m-142 0 a142 142 0 1 1 284 0 a142 142 0 1 1 -284 0"/>
          <g id="medallion">
            <rect width="360" height="360" fill="#0a0806"/>
            <circle cx="180" cy="180" r="170" fill="url(#medgold)" stroke="#3a2608" stroke-width="4"/>
            <circle cx="180" cy="180" r="120" fill="none" stroke="#5e3f10" stroke-width="3"/>
            <circle cx="180" cy="180" r="160" fill="none" stroke="#5e3f10" stroke-width="1.5"/>
            <text font-size="19" letter-spacing="2" fill="#3a2608" font-family="Georgia, serif"><textPath href="#medtext">BOUND BY GOLD ✦ BOUND BY BLOOD ✦ BOUND BY GOLD ✦ BOUND BY BLOOD ✦</textPath></text>
            <circle cx="180" cy="180" r="112" fill="#b38234" opacity="0.6"/>
            <path d="M118 262 L242 98 M118 98 L242 262" stroke="#2e1d06" stroke-width="7" stroke-linecap="round" opacity="0.3"/>
            ${icon('skull', { x: 180, y: 176, s: 5, color: '#2e1d06', width: 3 })}
            ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k * Math.PI) / 4 + Math.PI / 8; return `<circle cx="${180 + 102 * Math.cos(a)}" cy="${180 + 102 * Math.sin(a)}" r="4" fill="#2e1d06"/>`; }).join('')}
          </g>
        </defs>
      </svg>
      <div class="med-wrap">
        <div class="med-board" aria-label="Stone frame with nine sockets">
          ${Array.from({ length: 9 }, (_, k) => `<div class="socket" data-socket="${k}"></div>`).join('')}
        </div>
        <div class="med-tray" aria-label="Scattered pieces">
          ${Array.from({ length: 9 }, (_, p) => pieceHtml(p)).join('')}
        </div>
      </div>
      <p class="muted small" style="text-align:center">Drag a piece onto the frame. Tap a piece to turn it.</p>`;

    const board = root.querySelector('.med-board');
    const tray = root.querySelector('.med-tray');
    const sockets = [...root.querySelectorAll('[data-socket]')];
    const pieces = [...root.querySelectorAll('[data-piece]')];

    // Scatter pieces in the tray.
    const toTray = (el, fx, fy) => {
      el.style.position = 'absolute';
      el.style.left = `calc((100% - var(--ps)) * ${fx})`;
      el.style.top = `calc((100% - var(--ps)) * ${fy})`;
      el.style.transform = `rotate(${TILT[+el.dataset.piece]}deg)`;
      tray.appendChild(el);
    };
    pieces.forEach((el, p) => toTray(el, TRAY_SPOTS[p][0], TRAY_SPOTS[p][1]));

    const place = (p, k) => {
      const el = pieces[p];
      el.style.position = '';
      el.style.left = '';
      el.style.top = '';
      el.style.transform = '';
      sockets[k].appendChild(el);
      slotOf[p] = k;
      pieceIn[k] = p;
    };
    const unplace = (p) => {
      if (slotOf[p] != null) { pieceIn[slotOf[p]] = null; slotOf[p] = null; }
    };

    const turn = (p) => {
      rot[p] += 1;
      pieces[p].querySelector('svg').style.transform = `rotate(${rot[p] * 90}deg)`;
    };

    function check() {
      const filled = pieceIn.every((p) => p != null);
      const right = pieceIn.every((p, k) => p === k && rot[p] % 4 === 0);
      if (right) {
        done = true;
        board.classList.add('done');
        api.say('The seams between the pieces glow green and then fade. The medallion is whole.', 'good');
        setTimeout(() => api.solved(), 700);
      } else if (filled) {
        api.say('Every socket is full, but the gold stays cold. Something is out of place, or facing the wrong way.', 'bad');
      }
    }

    // Pointer-driven drag. Move/up are tracked on the window: the dragged piece is
    // re-parented to <body>, which would drop any pointer capture on the element itself.
    // A press that barely moves counts as a tap (turn the piece).
    let drag = null;
    function onMove(e) {
      if (!drag) return;
      const { el } = drag;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        el.classList.add('dragging');
        el.style.width = `${drag.w}px`;
        el.style.height = `${drag.w}px`;
        el.style.position = 'fixed';
        el.style.transform = '';
        document.body.appendChild(el);
      }
      el.style.left = `${e.clientX - drag.ox}px`;
      el.style.top = `${e.clientY - drag.oy}px`;
    }
    function onUp(e) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (!drag) return;
      const d = drag;
      drag = null;
      const { el, p } = d;
      if (!d.moved) { if (e.type === 'pointerup') { turn(p); check(); } return; }
      // While it still has .dragging the piece ignores pointer hits, so this finds what is underneath it.
      const under = document.elementFromPoint(e.clientX, e.clientY);
      el.classList.remove('dragging');
      el.style.width = '';
      el.style.height = '';
      const sock = under && under.closest('[data-socket]');
      const from = slotOf[p];
      if (sock) {
        const k = +sock.dataset.socket;
        const other = pieceIn[k];
        unplace(p);
        if (other != null && other !== p) {
          unplace(other);
          if (from != null) place(other, from);
          else toTray(pieces[other], TRAY_SPOTS[other][0], TRAY_SPOTS[other][1]);
        }
        place(p, k);
      } else {
        // Dropped anywhere else: back into the tray where it was let go (clamped to the tray).
        unplace(p);
        const t = tray.getBoundingClientRect();
        const fx = Math.min(Math.max((e.clientX - d.ox - t.left) / (t.width - d.w), 0), 1);
        const fy = Math.min(Math.max((e.clientY - d.oy - t.top) / (t.height - d.w), 0), 1);
        toTray(el, fx, fy);
      }
      check();
    }
    pieces.forEach((el) => {
      const p = +el.dataset.piece;
      el.addEventListener('pointerdown', (e) => {
        if (done || drag || e.button > 0) return;
        e.preventDefault();
        const box = el.getBoundingClientRect();
        drag = { p, el, sx: e.clientX, sy: e.clientY, ox: e.clientX - box.left, oy: e.clientY - box.top, w: el.offsetWidth, moved: false };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
      el.addEventListener('keydown', (e) => {
        if (done) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(p); check(); }
      });
    });

    api.say('Cold gold scattered on wet stone. Drag the pieces into the frame and turn them until the medallion is whole.');

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      pieces.forEach((el) => el.remove());
    };
  },
};
