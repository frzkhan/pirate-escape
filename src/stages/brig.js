import { icon, iconSvg } from '../icons.js';

// Bit heights for each key, front to back (0 = flat, 3 = tallest).
const LOCK = [2, 0, 3, 1];
const KEYS = [
  [2, 0, 1, 3],
  [3, 0, 3, 1],
  [2, 0, 3, 1], // the right one
  [1, 0, 3, 2],
  [2, 1, 3, 1],
];

function keySvg(bits) {
  // A key lying flat: bow on the left, shaft right, bit hanging below the tip.
  const teeth = bits.map((h, i) => `<rect x="${96 + i * 12}" y="27" width="12" height="${4 + h * 8}" />`).join('');
  return `<svg width="160" height="64" viewBox="0 0 160 64" aria-hidden="true">
    <g fill="#a68c5c" stroke="#e0c890" stroke-width="1.2">
      <circle cx="18" cy="22" r="13" fill="none" stroke-width="6" stroke="#a68c5c"/>
      <rect x="30" y="19" width="114" height="8" />
      ${teeth}
    </g></svg>`;
}

function lockSvg() {
  // The keyhole plate: the cut-out shows the profile the bit has to fill, at the same scale as the keys.
  const steps = LOCK.map((h, i) => `<rect x="${62 + i * 12}" y="58" width="12" height="${4 + h * 8}" />`).join('');
  return `<svg width="180" height="140" viewBox="0 0 180 140" aria-hidden="true">
    <rect x="4" y="4" width="172" height="132" rx="10" fill="#8a7650" stroke="#e0bd7f" stroke-width="2"/>
    <circle cx="16" cy="16" r="3.5" fill="#3a2a14"/><circle cx="164" cy="16" r="3.5" fill="#3a2a14"/>
    <circle cx="16" cy="124" r="3.5" fill="#3a2a14"/><circle cx="164" cy="124" r="3.5" fill="#3a2a14"/>
    <g fill="#050403">
      <rect x="40" y="50" width="70" height="8" />
      ${steps}
    </g>
    <text x="90" y="124" text-anchor="middle" font-size="11" fill="#2a1d0c">the keyhole\u2019s cut-out</text>
  </svg>`;
}

export default {
  id: 'brig',
  title: 'The Brig',
  place: 'Harbour gaol, below the fort',
  intro: 'Cannon fire shakes dust from the ceiling. Your cell is locked, and the jailer’s dog lies just past the bars with the key ring in its jaws, guarding it like a bone.',
  hints: [
    "A hound’s loyalty is bought with marrow, not with kind words.",
    "Old prisoners hide their treasures where the wall stands a little prouder than it should.",
    "A lock is a shape waiting for its twin. Read the keyhole’s outline the way the key’s teeth would feel it, step by step.",
  ],
  answer: 'Pull the loose brick out from beside the bench, take the bone and give it to the dog. Then use Key 3: its teeth go medium, flat, tallest, short.',
  outro: 'The key turns with a groan of old iron. The cell door swings open, and the dog doesn’t even look up from its bone. Somewhere in the guardroom ahead, a sea chart lies pinned to the table.',

  mount(root, api) {
    const s = { brick: false, hasBone: false, keysDropped: false, panel: false };

    function draw() {
      root.innerHTML = `
        <svg class="scene" viewBox="0 0 800 450" role="group" aria-label="Your cell">
          <defs>
            <pattern id="stones" width="80" height="40" patternUnits="userSpaceOnUse">
              <rect width="80" height="40" fill="#1b1d20"/>
              <path d="M0 0 H80 M0 20 H80 M20 0 V20 M60 20 V40" stroke="#0c0d0f" stroke-width="2"/>
            </pattern>
            <linearGradient id="moonbeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#b9cfe6" stop-opacity="0.35"/><stop offset="1" stop-color="#b9cfe6" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#stones)"/>
          <rect y="370" width="800" height="80" fill="#121214"/>
          <path d="M120 130 L330 450 H560 L200 130 Z" fill="url(#moonbeam)"/>

          <!-- corridor beyond the bars -->
          <rect x="560" y="40" width="210" height="400" fill="#0a0b0c"/>
          <rect x="560" y="360" width="210" height="80" fill="#08090a"/>
          <circle cx="740" cy="120" r="10" fill="#e0a050" opacity="0.6"><animate attributeName="opacity" values="0.4;0.7;0.5;0.6" dur="3s" repeatCount="indefinite"/></circle>
          <rect x="736" y="130" width="8" height="30" fill="#3a2e1f"/>

          <g role="button" tabindex="0" aria-label="The jailer's dog" data-hit="dog">
            <g transform="translate(660 372)">
              <ellipse class="hl" cx="0" cy="0" rx="48" ry="20" fill="#3b2f25" stroke="#000"/>
              <circle cx="-48" cy="-14" r="18" fill="#3b2f25" stroke="#000"/>
              <path d="M-58 -28 L-66 -10 L-52 -18 Z" fill="#2a211a"/>
              <ellipse cx="-64" cy="-8" rx="10" ry="7" fill="#3b2f25"/>
              <circle cx="-52" cy="-18" r="2.5" fill="#e0bd7f"/>
              <path d="M44 -6 Q66 -24 60 -34" stroke="#3b2f25" stroke-width="6" fill="none" stroke-linecap="round"/>
              ${s.keysDropped ? icon('bone', { x: -78, y: -4, s: 1, color: '#e8e0cc', width: 2 }) : `<g transform="translate(-74 -2)"><circle r="9" fill="none" stroke="#b8915a" stroke-width="2.5"/>${icon('key', { x: 6, y: 8, s: 0.8, color: '#b8915a', width: 2 })}${icon('key', { x: -4, y: 12, s: 0.8, color: '#b8915a', width: 2, rotate: 60 })}</g>`}
            </g>
          </g>

          <!-- bars (not clickable) -->
          <g pointer-events="none" stroke="#3b3f44" stroke-width="9" stroke-linecap="round">
            ${[575, 610, 645, 680, 715, 750].map((x) => `<line x1="${x}" y1="40" x2="${x}" y2="440"/>`).join('')}
            <line x1="560" y1="70" x2="770" y2="70"/><line x1="560" y1="300" x2="770" y2="300"/>
          </g>
          <rect x="556" y="36" width="218" height="408" fill="none" stroke="#2a2d31" stroke-width="8" pointer-events="none"/>
          <rect x="740" y="200" width="26" height="40" fill="#2a2d31" stroke="#4a4f55" pointer-events="none"/>

          ${s.keysDropped && !s.panel ? `
          <g role="button" tabindex="0" aria-label="Key ring on the floor" data-hit="keys">
            <circle class="hl" cx="535" cy="412" r="22" fill="#000" opacity="0.01" stroke="none"/>
            <g transform="translate(535 412)"><circle r="10" fill="none" stroke="#e0bd7f" stroke-width="3"/>${icon('key', { x: 8, y: 8, s: 1, color: '#e0bd7f', width: 2.4 })}${icon('key', { x: -6, y: 12, s: 1, color: '#e0bd7f', width: 2.4, rotate: 70 })}</g>
          </g>` : ''}

          <!-- window -->
          <g role="button" tabindex="0" aria-label="Barred window" data-hit="window">
            <rect class="hl" x="120" y="70" width="80" height="60" fill="#0f1a26" stroke="#000"/>
            <circle cx="175" cy="92" r="11" fill="#dfe9f5" opacity="0.8"/>
            <g stroke="#3b3f44" stroke-width="5"><line x1="140" y1="70" x2="140" y2="130"/><line x1="160" y1="70" x2="160" y2="130"/><line x1="180" y1="70" x2="180" y2="130"/></g>
          </g>

          <!-- bench -->
          <g role="button" tabindex="0" aria-label="Plank bench" data-hit="bench">
            <rect class="hl" x="300" y="300" width="200" height="16" fill="#4a3a28" stroke="#1a130b"/>
            <rect x="315" y="316" width="12" height="56" fill="#3a2c1d"/><rect x="473" y="316" width="12" height="56" fill="#3a2c1d"/>
          </g>

          <!-- loose brick -->
          ${!s.brick ? `
          <g role="button" tabindex="0" aria-label="A brick near the bench" data-hit="brick">
            <rect class="hl" x="401" y="241" width="38" height="18" fill="#26292d" stroke="#0c0d0f" transform="rotate(-2 420 250)"/>
          </g>` : `
          <rect x="400" y="240" width="40" height="20" fill="#050505"/>
          ${!s.hasBone && !s.keysDropped ? `<g role="button" tabindex="0" aria-label="Old bone in the hollow" data-hit="bone"><rect class="hl" x="398" y="236" width="44" height="28" fill="#000" opacity="0.01"/>${icon('bone', { x: 420, y: 250, s: 0.8, color: '#e8e0cc', width: 2 })}</g>` : ''}
          <rect x="452" y="356" width="38" height="16" fill="#26292d" stroke="#0c0d0f" transform="rotate(8 470 364)"/>`}

          <!-- bucket -->
          <g role="button" tabindex="0" aria-label="Wooden bucket" data-hit="bucket">
            <path class="hl" d="M250 330 H300 L294 380 H256 Z" fill="#3a2c1d" stroke="#1a130b"/>
            <path d="M252 345 H298 M254 365 H296" stroke="#1a130b" stroke-width="3"/>
          </g>

          <!-- straw -->
          <g role="button" tabindex="0" aria-label="Pile of straw" data-hit="straw">
            <path class="hl" d="M40 420 Q60 360 120 370 Q170 350 220 400 L230 425 H40 Z" fill="#5a4a2a" stroke="#2a2010"/>
            <path d="M60 400 L80 380 M100 410 L120 375 M150 405 L170 380 M190 410 L200 390" stroke="#7a6438" stroke-width="2"/>
          </g>
        </svg>
        <div class="panel row">
          <span class="muted small">Carrying:</span>
          <div class="inventory">
            <div class="slot" title="${s.hasBone ? 'An old bone' : 'empty'}">${s.hasBone ? iconSvg('bone', 32, '#e8e0cc') : ''}</div>
          </div>
        </div>
        ${s.panel ? `
        <div class="panel">
          <div class="row" style="align-items:flex-start">
            <div class="lockplate">${lockSvg()}</div>
            <div style="flex:1;min-width:240px">
              <p style="margin-top:0">The cell lock’s keyhole has a stepped cut-out. Only a key whose teeth fill it exactly will turn. Which one do you try?</p>
              <div class="keys">${KEYS.map((k, i) => `<button data-key="${i}" aria-label="Key ${i + 1}">${keySvg(k)}<div class="small muted">Key ${i + 1}</div></button>`).join('')}</div>
            </div>
          </div>
        </div>` : ''}`;
      bind();
    }

    const LINES = {
      straw: 'Damp straw. Something skitters away under it. Nothing useful, unless you like the company of rats.',
      bucket: 'You’d rather not look in the bucket. You look anyway. You’ll try to forget.',
      bench: 'A plank bench worn smooth by a hundred waiting men. Below it, the wall looks uneven.',
      window: 'Moonlight and the smell of brine. Out in the bay a ship with tattered sails drifts closer, though there’s no wind.',
    };

    function hit(what) {
      switch (what) {
        case 'brick':
          s.brick = true;
          api.say('You work the loose brick free. It drops to the floor, and behind it, in a hollow, lies an old gnawed <em>bone</em>. A previous guest had a plan too.');
          break;
        case 'bone':
          s.hasBone = true;
          api.say('You take the bone. Beyond the bars, the dog’s ears go up.');
          break;
        case 'dog':
          if (s.hasBone) {
            s.hasBone = false;
            s.keysDropped = true;
            api.say('You hold the bone between the bars. The dog creeps over, sniffs, then drops the <em>key ring</em> to snatch the bone. The keys land on the floor, within reach.', 'good');
          } else if (s.keysDropped) {
            api.say('The dog is busy with its bone and has no time for you.');
          } else {
            api.say('You call softly. The dog only watches you, keys clamped in its jaws. It won’t give them up for nothing.');
          }
          break;
        case 'keys':
          s.panel = true;
          api.say('Five keys hang on the iron ring. Only one fits this lock.');
          draw();
          root.querySelector('.keys')?.closest('.panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        default:
          api.say(LINES[what]);
      }
      draw();
    }

    function bind() {
      root.querySelectorAll('[data-hit]').forEach((el) => {
        const go = () => hit(el.dataset.hit);
        el.addEventListener('click', go);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      root.querySelectorAll('[data-key]').forEach((b) => {
        b.onclick = () => {
          const k = KEYS[+b.dataset.key];
          if (k.every((h, i) => h === LOCK[i])) api.solved();
          else {
            api.say(`Key ${+b.dataset.key + 1} slides in, catches, and won’t turn. Somewhere upstairs, boots on stone. Try another.`, 'bad');
          }
        };
      });
    }

    draw();
    api.say('The cell is small, damp and dark. Click on things to look at them.');
  },
};
