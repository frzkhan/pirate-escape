import { icon } from '../icons.js';

const RINGS = [
  { name: 'outer', label: 'Outer ring', r: 170, band: [150, 190], icons: ['ship', 'coin', 'crown', 'key', 'sword', 'chest'], answer: 'ship', start: 2 },
  { name: 'middle', label: 'Middle ring', r: 130, band: [110, 150], icons: ['sun', 'moon', 'star', 'cloud', 'bolt', 'rain'], answer: 'moon', start: 3 },
  { name: 'inner', label: 'Inner ring', r: 90, band: [70, 110], icons: ['anchor', 'bell', 'hourglass', 'lantern', 'skull', 'knot'], answer: 'hourglass', start: 1 },
];
const NAMES = {
  ship: 'a ship', coin: 'a coin', crown: 'a crown', key: 'a key', sword: 'a sword', chest: 'a chest',
  sun: 'the sun', moon: 'the full moon', star: 'a star', cloud: 'a cloud', bolt: 'a lightning bolt', rain: 'rain',
  anchor: 'an anchor', bell: 'a bell', hourglass: 'an hourglass', lantern: 'a lantern', skull: 'a skull', knot: 'a knot',
};
const N = 6;
const STEP = 360 / N;
const top = (ring, turns) => ring.icons[(N - (turns % N)) % N];

export default {
  id: 'compass',
  title: 'The Contrary Compass',
  place: 'Gaol yard, under the wall',
  intro: 'The compass from the strongbox has a hinged lid and three brass rings around its face. The needle drifts and refuses north. Words are etched inside the lid.',
  hints: [
    "Each ring belongs to one line of the lid’s inscription, and only one of its six marks answers that line.",
    "A free soul wants no treasure it can hold in its hand. The cursed fear the night, but only one of its faces. Time runs out in grains.",
    "What carries you away? What hangs round and pale? What empties as the watch ends?",
  ],
  answer: 'Turn the rings until the top mark shows the ship (outer ring), the full moon (middle ring) and the hourglass (inner ring).',
  outro: 'The three rings lock with a click. The needle stops drifting and swings hard toward the sea gate, then holds there, trembling. It points the way out, and past the gate, toward a cave across the bay.',

  mount(root, api) {
    const turns = RINGS.map((r) => r.start);
    let done = false;

    const annulus = (a, b) => `M200 ${200 - b} A${b} ${b} 0 1 1 199.99 ${200 - b} Z M200 ${200 - a} A${a} ${a} 0 1 0 200.01 ${200 - a} Z`;

    root.innerHTML = `
      <div class="compass-wrap">
        <svg class="scene" viewBox="0 0 400 400" role="group" aria-label="The compass face">
          <defs>
            <radialGradient id="brass" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#c9a26a"/><stop offset="0.7" stop-color="#7a5a2e"/><stop offset="1" stop-color="#3a2a14"/></radialGradient>
            <radialGradient id="face" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1c1a16"/><stop offset="1" stop-color="#0c0b09"/></radialGradient>
          </defs>
          <rect width="400" height="400" fill="#06080b"/>
          <circle cx="200" cy="200" r="196" fill="url(#brass)"/>
          ${RINGS.map((r, i) => `
            <g class="ring" data-ring="${i}" role="button" tabindex="0" aria-label="${r.label}, turn clockwise" style="transform: rotate(${turns[i] * STEP}deg)">
              <path d="${annulus(r.band[0], r.band[1])}" fill-rule="evenodd" fill="${i % 2 ? '#2a2016' : '#1a140d'}" stroke="#b8915a" stroke-width="1.5"/>
              ${r.icons.map((name, k) => {
                const a = (k * STEP * Math.PI) / 180;
                return icon(name, { x: 200 + r.r * Math.sin(a), y: 200 - r.r * Math.cos(a), s: i === 2 ? 1.05 : 1.25, rotate: k * STEP, color: '#e0bd7f', width: 1.7 });
              }).join('')}
            </g>`).join('')}
          <circle cx="200" cy="200" r="70" fill="url(#face)" stroke="#b8915a"/>
          <g class="needle" style="animation: drift 7s ease-in-out infinite">
            <path d="M200 140 L208 200 L200 260 L192 200 Z" fill="#8e2b2b"/>
            <path d="M200 140 L208 200 L192 200 Z" fill="#d8c08a"/>
          </g>
          <circle cx="200" cy="200" r="6" fill="#b8915a"/>
          <!-- reading mark at the top -->
          <path d="M178 4 H222 L212 22 H188 Z" fill="#7fd1a8" opacity="0.85" pointer-events="none"/>
          <path d="M184 28 L184 116 M216 28 L216 116" stroke="#7fd1a8" stroke-width="2" stroke-dasharray="4 4" opacity="0.6" pointer-events="none"/>
        </svg>
        <div>
          <div class="note">
            <p>This needle answers to no north. Set beneath the mark:</p>
            <p>— on the outer ring, what a free soul longs for: not coin, nor crown, nor the chest that holds them, but a deck below and wind above;</p>
            <p>— on the middle ring, the pale round lamp of night, under whose light the cursed show their bones;</p>
            <p>— on the inner ring, the thing that runs without legs and ends the watch when it is empty.</p>
          </div>
          <div class="ring-buttons">
            ${RINGS.map((r, i) => `<button data-turn="${i}">Turn the ${r.label.toLowerCase()}</button>`).join('')}
          </div>
        </div>
      </div>
      <style>@keyframes drift { 0% { transform: rotate(-40deg); } 35% { transform: rotate(75deg); } 60% { transform: rotate(20deg); } 100% { transform: rotate(-40deg); } }</style>`;

    const ringEls = [...root.querySelectorAll('.ring')];
    const needle = root.querySelector('.needle');

    function turn(i) {
      if (done) return;
      turns[i]++;
      ringEls[i].style.transform = `rotate(${turns[i] * STEP}deg)`;
      const showing = RINGS.map((r, j) => top(r, turns[j]));
      if (showing.every((s, j) => s === RINGS[j].answer)) {
        done = true;
        needle.style.animation = 'none';
        needle.style.transform = 'rotate(118deg)';
        api.say('The needle shudders, stops drifting, and swings round to point at the sea gate.', 'good');
        setTimeout(() => api.solved(), 700);
      } else {
        api.say(`Under the mark: ${showing.map((s) => NAMES[s]).join(', ')}.`);
      }
    }

    root.querySelectorAll('[data-turn]').forEach((b) => { b.onclick = () => turn(+b.dataset.turn); });
    ringEls.forEach((el, i) => {
      el.addEventListener('click', () => turn(i));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i); } });
    });

    api.say(`Under the mark: ${RINGS.map((r, j) => NAMES[top(r, turns[j])]).join(', ')}.`);
  },
};
