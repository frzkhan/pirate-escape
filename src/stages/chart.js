import { icon } from '../icons.js';

const COLS = 'ABCDEFGH';
const CELL = 56;
const OX = 40;
const OY = 40;
const ANSWER = 'D6'; // B2 → 3 east (E2) → 4 south (E6) → 1 west (D6)

const cx = (c) => OX + c * CELL + CELL / 2;
const cy = (r) => OY + r * CELL + CELL / 2;

export default {
  id: 'chart',
  title: 'The Sea Chart',
  place: 'Guardroom of the gaol',
  intro: 'A sea chart is nailed to the guardroom table. Someone has inked a careful note beside it: directions to a buried strongbox. Whatever is in it was worth hiding from the guards.',
  hints: [
    "The stone skull keeps watch over the island. Start where it stares from.",
    "The sun is born on one edge of the chart and dies on the other. The cold stars hang below.",
    "Each square you cross is a league walked. Count your steps, not the landmarks.",
  ],
  answer: 'Start at Skull Rock (B2). Go 3 east to E2, 4 south to E6, then 1 west. Dig at D6.',
  outro: 'Your fingers hit wood. In the strongbox, wrapped in oilcloth, lies a brass compass. Its needle spins lazily, ignoring the north entirely.',

  mount(root, api) {
    const dug = new Set();

    const island = 'M110 120 Q150 70 240 92 Q330 60 420 96 Q480 120 470 200 Q500 270 440 330 Q470 400 380 410 Q300 450 220 400 Q130 420 110 340 Q70 260 100 200 Q80 150 110 120 Z';

    function draw() {
      const cells = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const id = `${COLS[c]}${r + 1}`;
          cells.push(`<g role="button" tabindex="0" aria-label="Square ${id}" data-cell="${id}">
            <rect class="hl" x="${OX + c * CELL + 1}" y="${OY + r * CELL + 1}" width="${CELL - 2}" height="${CELL - 2}" fill="#000" fill-opacity="0.001" stroke="transparent"/>
            ${dug.has(id) ? `<circle cx="${cx(c)}" cy="${cy(r)}" r="9" fill="#3a2a18" opacity="0.7"/><path d="M${cx(c) - 5} ${cy(r) - 5} l10 10 m0 -10 l-10 10" stroke="#8e2b2b" stroke-width="2"/>` : ''}
          </g>`);
        }
      }
      root.innerHTML = `
        <div class="map-wrap">
          <svg class="scene" viewBox="0 0 520 520" role="group" aria-label="Sea chart with an eight by eight grid">
            <defs>
              <radialGradient id="parch" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#d8c79f"/><stop offset="1" stop-color="#9c8660"/></radialGradient>
            </defs>
            <rect width="520" height="520" fill="url(#parch)"/>
            <g stroke="#7d6a4a" stroke-opacity="0.35" fill="none">
              ${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${20 + i * 44} q30 -6 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>`).join('')}
            </g>
            <path d="${island}" fill="#b9a273" stroke="#5a4428" stroke-width="2.5"/>
            <path d="${island}" fill="none" stroke="#5a4428" stroke-opacity="0.3" stroke-width="10" transform="translate(4 4)"/>

            <!-- landmarks -->
            ${icon('skull', { x: cx(1), y: cy(1), s: 1.5, color: '#3a2a18', width: 2 })}
            <text x="${cx(1)}" y="${cy(1) + 26}" text-anchor="middle" font-size="9" fill="#3a2a18">Skull Rock</text>
            <g transform="translate(${cx(6)} ${cy(1)})" stroke="#3a4a28" stroke-width="2" fill="none"><path d="M0 18 Q-3 4 0 -8"/><path d="M0 -8 Q-12 -12 -16 -2 M0 -8 Q12 -14 16 -2 M0 -8 Q-4 -18 -12 -18 M0 -8 Q6 -18 12 -18"/></g>
            <text x="${cx(6)}" y="${cy(1) + 28}" text-anchor="middle" font-size="9" fill="#3a2a18">Lone Palm</text>
            <g transform="translate(${cx(0)} ${cy(6)})" stroke="#3a2a18" stroke-width="2" fill="none"><path d="M-16 6 L14 -2 L10 8 Z"/><path d="M-2 3 L-6 -14 M6 1 L8 -10"/></g>
            <text x="${cx(0)}" y="${cy(6) + 24}" text-anchor="middle" font-size="9" fill="#3a2a18">Wreck</text>
            <ellipse cx="${cx(5) + 6}" cy="${cy(4)}" rx="34" ry="18" fill="#7f9aa3" stroke="#3a4a52"/>
            <text x="${cx(5) + 6}" y="${cy(4) + 4}" text-anchor="middle" font-size="9" fill="#1d2a30">Lagoon</text>
            <g transform="translate(${cx(2)} ${cy(4)})" stroke="#3a2a18" stroke-width="2" fill="#a28a5d"><path d="M-18 12 L-8 -10 L2 12 Z"/><path d="M-2 12 L8 -6 L18 12 Z"/></g>
            <text x="${cx(2)}" y="${cy(4) + 26}" text-anchor="middle" font-size="9" fill="#3a2a18">Twin Hills</text>
            <g transform="translate(${cx(7)} ${cy(7)})" fill="#3a2a18">${[[-10, 0], [6, -6], [4, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
            <text x="${cx(7)}" y="${cy(7) + 24}" text-anchor="middle" font-size="9" fill="#3a2a18">Reef</text>

            <!-- grid -->
            <g stroke="#3a2a18" stroke-opacity="0.45" stroke-width="1">
              ${Array.from({ length: 9 }, (_, i) => `<line x1="${OX + i * CELL}" y1="${OY}" x2="${OX + i * CELL}" y2="${OY + 8 * CELL}"/><line x1="${OX}" y1="${OY + i * CELL}" x2="${OX + 8 * CELL}" y2="${OY + i * CELL}"/>`).join('')}
            </g>
            <g font-size="14" fill="#3a2a18" text-anchor="middle">
              ${[...COLS].map((l, i) => `<text x="${cx(i)}" y="28">${l}</text><text x="${cx(i)}" y="${OY + 8 * CELL + 18}">${l}</text>`).join('')}
              ${Array.from({ length: 8 }, (_, i) => `<text x="22" y="${cy(i) + 5}">${i + 1}</text><text x="${OX + 8 * CELL + 18}" y="${cy(i) + 5}">${i + 1}</text>`).join('')}
            </g>

            <!-- compass rose, bottom-left water -->
            <g transform="translate(${cx(0)} ${cy(0) + 8})" fill="#3a2a18" stroke="none">
              <path d="M0 -22 L5 0 L0 22 L-5 0 Z" opacity="0.8"/><path d="M-22 0 L0 -5 L22 0 L0 5 Z" opacity="0.5"/>
              <text y="-26" text-anchor="middle" font-size="11">N</text><text y="34" text-anchor="middle" font-size="11">S</text>
              <text x="-30" y="4" text-anchor="middle" font-size="11">W</text><text x="30" y="4" text-anchor="middle" font-size="11">E</text>
            </g>
            ${cells.join('')}
          </svg>
          <div>
            <div class="note">
              <p>For whoever comes after me, and may you be luckier.</p>
              <p>Begin at the eye of the stone skull. Walk three leagues toward the sunrise. Then four leagues toward the cold southern stars. Then one league back toward the sunset.</p>
              <p>Dig there, and say nothing to the guards.</p>
              <p style="text-align:right">— one square, one league</p>
            </div>
            <p class="muted small">Click a square on the chart to dig there.</p>
          </div>
        </div>`;
      root.querySelectorAll('[data-cell]').forEach((el) => {
        const go = () => dig(el.dataset.cell);
        el.addEventListener('click', go);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    }

    function dig(id) {
      if (id === ANSWER) { api.solved(); return; }
      if (dug.has(id)) { api.say(`You already dug at ${id}. It’s still just a hole.`); return; }
      dug.add(id);
      const r = +id.slice(1) - 1;
      const c = COLS.indexOf(id[0]);
      const water = c === 0 || c === 7 || r === 0 || r === 7;
      api.say(water ? `${id} is open water. You mark it on the chart and feel foolish.` : `You mark ${id} on the chart and count again. Only sand and crabs there. Not the spot.`, 'bad');
      draw();
    }

    draw();
    api.say('The chart is ruled into lettered columns and numbered rows. The ink is old, but the landmarks are clear.');
  },
};
