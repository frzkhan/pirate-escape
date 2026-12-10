// Twelve carved glyphs, drawn as strokes in a 12 x 16 box.
const GLYPHS = [
  'M6 1 V15 M2 5 L10 11',
  'M2 2 L10 8 L2 14',
  'M2 15 V1 L10 5 L2 9',
  'M6 15 V6 M6 6 L2 1 M6 6 L10 1',
  'M6 1 L10 8 L6 15 L2 8 Z',
  'M2 1 L10 15 M10 1 L2 15 M2 8 H5',
  'M10 2 Q2 2 2 8 Q2 14 10 14 M6 8 H10',
  'M6 1 V15 M2 15 L6 10 L10 15',
  'M2 4 Q6 0 10 4 M2 12 Q6 16 10 12 M6 4 V12',
  'M2 1 V15 H10 M2 8 L8 3',
  'M2 1 H10 M6 1 V9 M2 9 H10 M2 15 L6 9 L10 15',
  'M10 1 L2 5 L10 9 L2 13 M2 1 V3',
];
const LETTERS = 'AEUNRDSYTIOG'; // LETTERS[i] is written with GLYPHS[i]
const WORD = 'UNDYING';
// A note dropped on the floor: the same message in the door's symbols and in English.
// It uses every letter of the door's word without ever spelling it.
const NOTE = ['YOUNG', 'ONES', 'DIE', 'AT', 'SEA'];

// Stray marks left by bored prisoners and crew. None of them pairs a symbol with a letter.
const LONE_GLYPHS = [{ g: 7, x: 664, y: 402, s: 1.1, rot: 12 }, { g: 2, x: 214, y: 318, s: 0.9, rot: -15 }, { g: 11, x: 520, y: 170, s: 1.3, rot: 20 }, { g: 4, x: 712, y: 236, s: 0.8, rot: -5 }];
const tally = (x, y, n, rot) => `<g transform="rotate(${rot} ${x} ${y})">${Array.from({ length: n }, (_, i) => `<path d="M${x + i * 6} ${y} v18"/>`).join('')}${n >= 5 ? `<path d="M${x - 3} ${y + 14} L${x + 27} ${y + 4}"/>` : ''}</g>`;
const MARKS = [
  tally(566, 16, 5, -3), tally(600, 16, 5, 2), tally(634, 18, 3, 0),
  tally(690, 268, 5, 8), tally(22, 396, 4, -6), tally(200, 404, 5, 4),
  '<path d="M716 104 l14 14 m0 -14 l-14 14"/>', '<path d="M206 250 l10 10 m0 -10 l-10 10"/>', '<path d="M452 300 l8 8 m0 -8 l-8 8"/>',
  '<path d="M626 86 l26 -6 M630 94 l20 -3 M622 101 l30 -9"/>', '<path d="M34 150 l18 10 M40 146 l16 12"/>', '<path d="M770 300 l-16 22 M774 306 l-12 18"/>',
  '<path d="M596 226 h34 m-8 -6 l8 6 l-8 6"/>',
  '<circle cx="776" cy="120" r="9"/><circle cx="773" cy="118" r="1.5"/><circle cx="780" cy="118" r="1.5"/><path d="M772 124 h8"/>',
  '<path d="M612 420 q20 -14 40 0 q-20 10 -40 0 m40 0 l8 -6 v12 z"/>',
  '<path d="M330 362 v-30 l14 10 l-14 8 M320 362 h26"/>',
  '<path d="M190 52 q8 -10 16 0 t16 0"/>', '<path d="M504 410 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"/>',
];

const glyph = (i, { x = 0, y = 0, s = 1, color = '#cbb98f', width = 1.6 } = {}) =>
  `<path d="${GLYPHS[i]}" transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-width="${width / s}" stroke-linecap="round" stroke-linejoin="round"/>`;

export default {
  id: 'cipher',
  title: 'The Moonlit Door',
  place: 'Aboard the cursed ship',
  intro: 'You slip aboard the anchored ship while the crew are ashore digging. The great cabin door at the stern has no handle, only a row of strange carved letters. Old sailors say the door opens for whoever speaks its word.',
  hints: [
    "Someone came this way before you and dropped something in a hurry. Look down.",
    "A message written twice, once in the door\u2019s tongue and once in your own. Lay one over the other.",
    "Match each mark to the letter beneath it, word by word. Then read the door one mark at a time.",
  ],
  answer: 'Pick up the note on the floor by the door. Its symbols read YOUNG ONES DIE AT SEA, and the English is written underneath. Matching them gives U, N, D, Y, I and G, so the door reads UNDYING. Type that and speak it.',
  outro: 'You whisper the word, and the door unlatches with a sigh like a held breath let go. In the moonlight your own hand looks for a moment like bare bone. Then a cloud passes and it’s skin again. Above you, the rigging creaks: it’s time to set sail.',

  mount(root, api) {
    let lit = true;

    root.innerHTML = `
      <svg class="scene" viewBox="0 0 800 440" role="group" aria-label="The great cabin door">
        <defs>
          <pattern id="planks" width="800" height="36" patternUnits="userSpaceOnUse">
            <rect width="800" height="36" fill="#1d150e"/><path d="M0 35 H800" stroke="#0c0805" stroke-width="2"/>
            <path d="M120 0 V35 M430 0 V35 M690 0 V35" stroke="#0c0805" stroke-width="1"/>
          </pattern>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#b9cfe6" stop-opacity="0.35"/><stop offset="1" stop-color="#b9cfe6" stop-opacity="0"/></linearGradient>
          <radialGradient id="lampglow"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
        </defs>
        <rect width="800" height="440" fill="url(#planks)"/>
        <g data-dark style="transition: opacity .6s"><rect width="800" height="440" fill="#000"/></g>

        <!-- porthole; its light just spills down onto the deck -->
        <circle cx="90" cy="90" r="42" fill="#0e1a28" stroke="#5a4428" stroke-width="8"/>
        <circle cx="104" cy="78" r="16" fill="#e4edf7"/>
        <path data-beam d="M70 118 L112 118 L230 440 L40 440 Z" fill="url(#beam)" style="transition: opacity .6s"/>

        <!-- door -->
        <rect x="250" y="40" width="240" height="380" rx="6" fill="#2a1d12" stroke="#0c0805" stroke-width="4"/>
        <rect x="270" y="60" width="200" height="140" fill="none" stroke="#120c07" stroke-width="3"/>
        <rect x="270" y="220" width="200" height="180" fill="none" stroke="#120c07" stroke-width="3"/>
        <g aria-label="Carved word on the door">
          ${[...WORD].map((ch, i) => { const g = LETTERS.indexOf(ch); return glyph(g, { x: 276 + i * 27, y: 112, s: 1.8, color: '#0a0604', width: 3.2 }) + glyph(g, { x: 277 + i * 27, y: 111, s: 1.8, color: '#7a5a3a', width: 1.4 }); }).join('')}
        </g>

        <!-- stray marks: faintly visible in any light -->
        <g data-marks fill="none" stroke="#cfd8de" stroke-width="1.4" stroke-linecap="round" style="transition: opacity .6s" aria-hidden="true">
          ${MARKS.join('')}
          ${LONE_GLYPHS.map((m) => `<g transform="rotate(${m.rot} ${m.x + 6 * m.s} ${m.y + 8 * m.s})">${glyph(m.g, { x: m.x, y: m.y, s: m.s, color: '#cfd8de', width: 1.4 })}</g>`).join('')}
        </g>

        <!-- a crumpled note on the floor -->
        <g role="button" tabindex="0" aria-label="Crumpled note on the floor" data-note>
          <path class="hl" d="M516 404 L546 396 L572 402 L578 418 L560 430 L530 428 L512 420 Z" fill="#cdbb93" stroke="#6e5a3a" stroke-width="1.5"/>
          <path d="M524 410 L540 406 M528 416 L556 410 M534 422 L566 416" stroke="#6e5a3a" stroke-width="1" opacity="0.7"/>
          <path d="M546 396 L548 412 L572 402" fill="none" stroke="#9c8660" stroke-width="1"/>
        </g>

        <!-- barrel + lantern -->
        <rect x="80" y="330" width="90" height="110" rx="14" fill="#3a2a18" stroke="#0c0805" stroke-width="3"/>
        <path d="M80 360 H170 M80 410 H170" stroke="#1a130b" stroke-width="5"/>
          <circle data-glow cx="125" cy="290" r="140" fill="url(#lampglow)" style="transition: opacity .4s" pointer-events="none"/>
        <g role="button" tabindex="0" aria-label="Lantern on the barrel" data-lantern>
          <rect class="hl" x="105" y="266" width="40" height="62" rx="6" fill="#1a1510" stroke="#b8915a" stroke-width="2"/>
          <path d="M112 266 Q125 248 138 266" fill="none" stroke="#b8915a" stroke-width="2"/>
          <path data-flame d="M125 284 Q134 298 125 314 Q116 298 125 284" fill="#ffcf7a"/>
        </g>
      </svg>
      <div class="panel" data-note-view hidden>
        <div class="note cipher-note">
          <p style="margin-bottom:10px">Copied from the hold door, so I don\u2019t forget what it says:</p>
          <div class="note-words">
            ${NOTE.map((w) => `<div class="note-word"><svg width="${w.length * 22 + 4}" height="30" viewBox="-2 -2 ${w.length * 22 + 4} 30" aria-hidden="true">${[...w].map((ch, i) => glyph(LETTERS.indexOf(ch), { x: i * 22, y: 2, s: 1.4, color: '#3a2a18', width: 1.6 })).join('')}</svg></div>`).join('')}
          </div>
          <div class="note-words">
            ${NOTE.map((w) => `<div class="note-word english" style="width:${w.length * 22 + 4}px">${w.toLowerCase()}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="panel">
        <form class="cipher-input" data-form>
          <label class="small muted" for="word" style="align-self:center">Speak the word:</label>
          <input id="word" name="word" autocomplete="off" maxlength="12" spellcheck="false" />
          <button type="submit">Speak</button>
        </form>
      </div>`;

    const dark = root.querySelector('[data-dark]');
    const beam = root.querySelector('[data-beam]');
    const marks = root.querySelector('[data-marks]');
    const glow = root.querySelector('[data-glow]');
    const flame = root.querySelector('[data-flame]');

    function paint() {
      dark.style.opacity = lit ? '0' : '0.55';
      beam.style.opacity = lit ? '0.15' : '0.8';
      marks.style.opacity = lit ? '0.18' : '0.45';
      glow.style.opacity = lit ? '1' : '0';
      flame.style.opacity = lit ? '1' : '0';
    }
    const toggle = () => {
      lit = !lit;
      paint();
      api.say(lit
        ? 'You relight the lantern. Warm light fills the passage again.'
        : 'You pinch out the flame. The passage goes cold and blue, lit only by the moon through the porthole.');
    };
    const lamp = root.querySelector('[data-lantern]');
    lamp.addEventListener('click', toggle);
    lamp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

    const note = root.querySelector('[data-note]');
    const noteView = root.querySelector('[data-note-view]');
    const pickUp = () => {
      note.remove();
      noteView.hidden = false;
      api.say('You pick up the crumpled note and smooth it out. A line of the door\u2019s strange letters, and beneath it, words you can read.');
      noteView.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    note.addEventListener('click', pickUp);
    note.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickUp(); } });

    root.querySelector('[data-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = root.querySelector('#word').value.trim().toUpperCase().replace(/\s+/g, '');
      if (!v) return;
      if (v === WORD) api.solved();
      else api.say(`You say “${v.replace(/[<>&]/g, '')}” to the door. The carved letters stay dark and the door stays shut.`, 'bad');
    });

    paint();
    api.say('A lantern burns on a barrel by the door. The carved letters are deep, old and unreadable.');
  },
};
