const SAILS = {
  jib: { label: 'Jib', raised: 'M574 118 L762 252 L600 286 Z', furled: 'M590 280 L760 252 L756 258 L594 286 Z', hit: 'M560 110 L770 250 L590 295 Z', lx: 690, ly: 300 },
  fore: { label: 'Foresail', raised: 'M500 112 H620 Q632 190 616 266 H504 Q488 190 500 112 Z', furled: 'M500 108 H620 V118 H500 Z', hit: 'M492 100 H628 V272 H492 Z', lx: 560, ly: 96 },
  main: { label: 'Mainsail', raised: 'M330 80 H470 Q484 175 466 266 H334 Q316 175 330 80 Z', furled: 'M330 76 H470 V86 H330 Z', hit: 'M320 68 H480 V272 H320 Z', lx: 400, ly: 62 },
  mizzen: { label: 'Mizzen', raised: 'M236 128 L300 140 Q316 205 298 266 H236 Z', furled: 'M236 262 H300 V270 H236 Z', hit: 'M226 120 H312 V274 H226 Z', lx: 268, ly: 112 },
};
const ORDER = ['jib', 'main', 'mizzen', 'fore'];

export default {
  id: 'castoff',
  title: 'Cast Off',
  place: 'The quarterdeck',
  intro: 'The anchor cable is cut, and the cursed crew are rowing back from shore, their lanterns bobbing. Four sails hang furled above you. Scratched into the wheel is the bosun’s rhyme for setting them. Get them up in the wrong order and the rigging will foul.',
  hints: [
    "Every line of the rhyme forbids something. Only one order breaks none of them.",
    "“Hard behind” leaves no room between: two sails that rise as a pair.",
    "The fore may follow the jib, but never on its heel, so something must rise between them.",
  ],
  answer: 'Raise the Jib, then the Mainsail, then the Mizzen, then the Foresail.',
  outro: 'The last sail fills with a crack like a pistol shot. The ship heels, the cable whips free, and the harbour slides away behind you. The rowboats fall back into the dark, their lanterns going out one by one. The sea is open, and the curse stays on the shore.',

  mount(root, api) {
    let raised = [];
    let done = false;

    function draw() {
      root.innerHTML = `
        <svg class="scene" viewBox="0 0 800 440" role="group" aria-label="The ship's sails">
          <defs>
            <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1420"/><stop offset="1" stop-color="#18283a"/></linearGradient>
            <linearGradient id="canvas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfc7b3"/><stop offset="1" stop-color="#8a8370"/></linearGradient>
          </defs>
          <rect width="800" height="440" fill="url(#night)"/>
          <circle cx="110" cy="70" r="30" fill="#dfe9f5" opacity="0.85"/>
          ${[[60, 160], [220, 40], [700, 60], [640, 150], [520, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#cfe0f2"/>`).join('')}
          <!-- far shore lanterns -->
          <rect y="330" width="800" height="110" fill="#070d14"/>
          ${[[60, 350], [110, 362], [160, 345]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#e0a050" opacity="0.8"><animate attributeName="cy" values="${y};${y + 3};${y}" dur="2.5s" repeatCount="indefinite"/></circle>`).join('')}

          <!-- hull -->
          <path d="M140 300 H690 L650 372 H190 Z" fill="#1a130c" stroke="#000" stroke-width="2"/>
          <path d="M150 300 H684" stroke="#5a4428" stroke-width="4"/>
          <path d="M140 300 L130 270 H220 V300" fill="#1a130c" stroke="#000" stroke-width="2"/>
          ${[230, 290, 350, 410, 470, 530, 590].map((x) => `<rect x="${x}" y="322" width="14" height="10" fill="#0b0805"/>`).join('')}
          <path d="M690 300 L770 250" stroke="#3a2a18" stroke-width="6" stroke-linecap="round"/>
          <!-- masts -->
          <g stroke="#3a2a18" stroke-linecap="round">
            <path d="M268 300 V110" stroke-width="7"/><path d="M400 300 V50" stroke-width="9"/><path d="M560 300 V84" stroke-width="8"/>
            <path d="M326 80 H474 M326 266 H474 M496 112 H624 M496 266 H624" stroke-width="4"/>
            <path d="M236 128 L304 140" stroke-width="4"/>
          </g>
          <path d="M400 50 L560 84 L770 250 M268 110 L400 50 M140 270 L268 110" stroke="#2a2016" stroke-width="1.5" fill="none"/>

          ${Object.entries(SAILS).map(([id, s]) => {
            const up = raised.includes(id);
            return `<g role="button" tabindex="0" aria-label="${s.label} (${up ? 'raised' : 'furled'})" data-sail="${id}">
              <path d="${s.hit}" fill="#fff" fill-opacity="0.001"/>
              <path class="hl" d="${up ? s.raised : s.furled}" fill="url(#canvas)" stroke="#2a2016" stroke-width="1.5" opacity="${up ? 0.92 : 1}"/>
              ${up ? `<text x="${s.lx}" y="${id === 'jib' ? 246 : 200}" text-anchor="middle" font-size="22" fill="#3a2a18" opacity="0.6">${raised.indexOf(id) + 1}</text>` : ''}
              <text x="${s.lx}" y="${s.ly}" text-anchor="middle" font-size="13" fill="#e0bd7f">${s.label}</text>
            </g>`;
          }).join('')}
        </svg>
        <div class="panel row" style="align-items:flex-start">
          <div class="rhyme" style="flex:1;min-width:260px">
            <p>Hoist the jib before the fore, as the drowned men swore;</p>
            <p>but never the fore on the jib’s own heel.</p>
            <p>The main goes neither first nor last,</p>
            <p>and the mizzen follows hard behind the main.</p>
          </div>
          <div>
            <p class="small muted" style="margin-top:0">Raised so far: <strong data-order>${raised.length ? raised.map((r) => SAILS[r].label).join(' → ') : 'none'}</strong></p>
            <button class="ghost" data-act="reset" ${raised.length ? '' : 'disabled'}>Let them all down</button>
          </div>
        </div>`;
      root.querySelectorAll('[data-sail]').forEach((el) => {
        const go = () => hoist(el.dataset.sail);
        el.addEventListener('click', go);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      root.querySelector('[data-act="reset"]').onclick = () => { raised = []; draw(); api.say('You let the sails fall slack and start again.'); };
    }

    function hoist(id) {
      if (done) return;
      if (raised.includes(id)) { api.say(`The ${SAILS[id].label.toLowerCase()} is already up.`); return; }
      raised.push(id);
      if (raised.length < 4) {
        draw();
        api.say(`You haul on the lines and the ${SAILS[id].label.toLowerCase()} rises.`);
        return;
      }
      if (raised.every((r, i) => r === ORDER[i])) {
        done = true;
        draw();
        api.say('All four sails fill at once. The ship groans and starts to move.', 'good');
        setTimeout(() => api.solved(), 700);
      } else {
        raised = [];
        draw();
        api.say('The lines cross, a block jams, and all four sails crash down in a tangle. The lanterns on the water are closer now. Read the rhyme again.', 'bad');
      }
    }

    draw();
    api.say('Click a sail to haul it up.');
  },
};
