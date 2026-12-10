import { icon, iconSvg } from '../icons.js';

// Fixed, seeded layout so the heap is the same every time.
// Cursed coins (the ones the lock asks about) are buried in a heap of ordinary coins.
const COUNTS = { skull: 7, moon: 4, serpent: 9 };
const LOCK_ORDER = ['skull', 'moon', 'serpent'];
// Decoys: blank faces, plus marks that look a little like the real ones at a glance
// (sun ~ moon, knot ~ serpent, bone ~ skull).
const DECOYS = ['blank', 'blank', 'blank', 'blank', 'sun', 'sun', 'knot', 'knot', 'bone', 'crown', 'anchor', 'star', 'key'];
const DECOY_COUNT = 95;
const R = 18; // coin radius

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}
function layout() {
  const r = rng(4242);
  // A mound-shaped patch of cave floor.
  const clearOfChest = (x, y) => !(x > 290 && x < 510 && y < 122); // the chest sits at the back of the heap
  const inHeap = (x, y) => y > 95 && y < 398 && clearOfChest(x, y) && ((x - 400) / 372) ** 2 + ((y - 268) / 160) ** 2 < 1;
  const point = () => { for (;;) { const x = 30 + r() * 740; const y = 95 + r() * 305; if (inHeap(x, y)) return [x, y]; } };
  const far = (x, y, list, d) => list.every((c) => (c.x - x) ** 2 + (c.y - y) ** 2 >= d * d);

  // 1. Cursed coins: spread out so no coin ever covers a cursed coin's stamp.
  const cursed = [];
  const bag = Object.entries(COUNTS).flatMap(([k, n]) => Array(n).fill(k));
  for (const kind of bag) {
    for (;;) {
      const [x, y] = point();
      if (far(x, y, cursed, 56)) { cursed.push({ kind, x, y, cursed: true }); break; }
    }
  }
  // 2. Decoys: may pile on each other, and may overlap a cursed coin's rim but never its stamp.
  const decoys = [];
  for (let i = 0; i < DECOY_COUNT; i++) {
    for (let tries = 0; tries < 500; tries++) {
      const [x, y] = point();
      if (far(x, y, cursed, 33) && far(x, y, decoys, 20)) { decoys.push({ kind: DECOYS[Math.floor(r() * DECOYS.length)], x, y, cursed: false }); break; }
    }
  }
  // Draw back to front, so the heap reads as a pile and cursed coins aren't always on top.
  return [...cursed, ...decoys]
    .map((c) => ({ ...c, rot: Math.floor(r() * 360), shade: r() < 0.5 ? 'gold' : 'gold2' }))
    .sort((a, b) => a.y - b.y);
}
const COINS = layout();
const CODE = LOCK_ORDER.map((k) => COINS.filter((c) => c.kind === k).length);

export default {
  id: 'hoard',
  title: 'The Cave Hoard',
  place: 'Sea cave across the bay',
  intro: 'The tide has gone out of the cave. On the wet rock lies a great heap of cold gold, thousands of coins, and behind it stands a stone chest with three number dials. Only a few of the coins carry the curse\u2019s marks.',
  hints: [
    "Not all that glitters is cursed. The plate names three marks, and it names them exactly.",
    "The sun burns but has no craters. The rope coils but has no eye. A bone has no face. Look twice before you count.",
    "Sweep the heap the way the tide does, from one shore to the other, and mark each coin as you go so none is counted twice.",
  ],
  answer: `There are ${CODE[0]} skull coins, ${CODE[1]} full-moon coins and ${CODE[2]} serpent coins. Set the dials to ${CODE.join(' – ')}.`,
  outro: 'The chest lid grinds open. There are no coins inside, only a velvet cushion with the dent of something round, and the pieces of a broken gold medallion scattered beside it.',

  mount(root, api) {
    const dials = [0, 0, 0];
    const counted = new Set();

    root.innerHTML = `
      <svg class="scene" viewBox="0 0 800 420" role="group" aria-label="Coins scattered on the cave floor">
        <defs>
          <radialGradient id="cave" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#1a2320"/><stop offset="1" stop-color="#050706"/></radialGradient>
          <radialGradient id="gold" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#f3d48a"/><stop offset="0.6" stop-color="#c7963e"/><stop offset="1" stop-color="#6e4c18"/></radialGradient>
          <radialGradient id="gold2" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#e6c477"/><stop offset="0.6" stop-color="#b08436"/><stop offset="1" stop-color="#5e4014"/></radialGradient>
          <radialGradient id="heapglow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7fd1a8" stop-opacity="0.12"/><stop offset="1" stop-color="#7fd1a8" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="800" height="420" fill="url(#cave)"/>
        <path d="M0 0 Q80 70 60 140 Q20 220 0 260 Z M800 0 Q700 60 730 160 Q770 230 800 250 Z" fill="#030404"/>
        <path d="M120 0 L130 40 L140 0 M300 0 L306 26 L314 0 M560 0 L572 50 L580 0" fill="#0b0f0d"/>
        <ellipse cx="400" cy="300" rx="390" ry="120" fill="#0d1311"/>
        <ellipse cx="400" cy="275" rx="380" ry="165" fill="url(#heapglow)"/>
        <ellipse cx="400" cy="275" rx="360" ry="140" fill="#3a2a10" opacity="0.5"/>

        <!-- the stone chest at the back of the heap -->
        <g class="chest" data-chest role="button" tabindex="0" aria-label="Stone chest with a three-dial lock">
          <ellipse cx="400" cy="104" rx="104" ry="12" fill="#000" opacity="0.6"/>
          <rect x="318" y="44" width="164" height="58" rx="4" fill="#3a3e3b" stroke="#141615" stroke-width="2"/>
          <path d="M318 58 H482 M318 90 H482" stroke="#252826" stroke-width="3"/>
          <path d="M334 44 V102 M466 44 V102" stroke="#2b2e2c" stroke-width="5"/>
          ${[[326, 96], [474, 50], [340, 70], [458, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#5d6b5f" opacity="0.7"/>`).join('')}
          <rect data-inner x="322" y="38" width="156" height="10" fill="#e8c46a" opacity="0"/>
          <g data-lid class="chest-lid">
            <path d="M312 46 V32 Q312 14 330 14 H470 Q488 14 488 32 V46 Z" fill="#454a46" stroke="#141615" stroke-width="2"/>
            <path d="M318 26 H482" stroke="#2b2e2c" stroke-width="3"/>
          </g>
          <rect class="hl" x="370" y="52" width="60" height="44" rx="4" fill="#6e5426" stroke="#2a1d0a" stroke-width="2"/>
          ${['skull', 'moon', 'serpent'].map((k, i) => icon(k, { x: 382 + i * 18, y: 66, s: 0.55, color: '#1e1406', width: 1.6 })).join('')}
          ${[0, 1, 2].map((i) => `<rect x="${376 + i * 18}" y="76" width="12" height="14" rx="2" fill="#1e1406"/><text data-chest-digit="${i}" x="${382 + i * 18}" y="87" text-anchor="middle" font-size="10" fill="#e0bd7f">0</text>`).join('')}
        </g>
        <text x="24" y="410" fill="#7fd1a8" opacity="0.5" font-size="13" font-style="italic">click a coin to mark it counted</text>
        ${COINS.map((c, i) => `
          <g class="coin" data-coin="${i}" role="button" tabindex="0" aria-label="${c.kind === 'blank' ? 'Blank coin' : `Coin stamped with ${c.kind === 'anchor' ? 'an' : 'a'} ${c.kind}`}">
            <circle class="hl" cx="${c.x}" cy="${c.y}" r="${R}" fill="url(#${c.shade})" stroke="#4a3210" stroke-width="1.6"/>
            <circle cx="${c.x}" cy="${c.y}" r="${R - 4}" fill="none" stroke="#6e4c18" stroke-width="0.8"/>
            ${c.kind === 'blank' ? '' : icon(c.kind, { x: c.x, y: c.y, s: 0.95, rotate: c.rot, color: '#4a2f0a', width: 1.9 })}
            <circle class="mark" cx="${c.x}" cy="${c.y}" r="${R + 1}" fill="#000" fill-opacity="0.5" stroke="#7fd1a8" stroke-width="2"/>
          </g>`).join('')}
      </svg>
      <div class="panel">
        <p class="small muted" style="margin:0 0 8px;text-align:center">The chest\u2019s lock: three dials beneath three marks</p>
        <div class="row" style="justify-content:center;gap:28px">
          <div class="dials" aria-label="Chest lock">
            ${LOCK_ORDER.map((k, i) => `
              <div class="dial">
                <span style="color:#e0bd7f">${iconSvg(k, 34, '#e0bd7f')}</span>
                <button data-up="${i}" aria-label="Raise ${k} dial">▲</button>
                <div class="digit" data-digit="${i}" aria-label="${k} dial">0</div>
                <button data-down="${i}" aria-label="Lower ${k} dial">▼</button>
              </div>`).join('')}
          </div>
          <div>
            <button class="primary" data-act="open">Try the lid</button>
            <p class="small muted" style="max-width:240px">Marked: <span data-counter>0</span> of ${COINS.length} coins</p>
          </div>
        </div>
      </div>`;

    const digitEls = [...root.querySelectorAll('[data-digit]')];
    const counterEl = root.querySelector('[data-counter]');
    const chestDigits = [...root.querySelectorAll('[data-chest-digit]')];
    const show = () => {
      digitEls.forEach((d, i) => { d.textContent = dials[i]; });
      chestDigits.forEach((d, i) => { d.textContent = dials[i]; });
    };
    let opened = false;
    const chest = root.querySelector('[data-chest]');
    const lookAtChest = () => {
      if (opened) return;
      api.say('A squat stone chest, crusted with barnacles. A bronze plate on its front bears a skull, a full moon and a serpent, each above a number dial.');
      root.querySelector('.dials').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    chest.addEventListener('click', lookAtChest);
    chest.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lookAtChest(); } });

    root.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => { const i = +b.dataset.up; dials[i] = (dials[i] + 1) % 10; show(); }; });
    root.querySelectorAll('[data-down]').forEach((b) => { b.onclick = () => { const i = +b.dataset.down; dials[i] = (dials[i] + 9) % 10; show(); }; });
    root.querySelectorAll('[data-coin]').forEach((el) => {
      const go = () => {
        const i = +el.dataset.coin;
        if (counted.has(i)) counted.delete(i); else counted.add(i);
        el.classList.toggle('counted', counted.has(i));
        counterEl.textContent = counted.size;
      };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    root.querySelector('[data-act="open"]').onclick = () => {
      if (opened) return;
      if (dials.every((d, i) => d === CODE[i])) {
        opened = true;
        chest.classList.add('open');
        root.querySelector('[data-act="open"]').disabled = true;
        api.say('Three clicks, deep inside the stone. The lid grinds upward and a cold glow spills out of the chest.', 'good');
        root.querySelector('.scene').scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => api.solved(), 1100);
      }
      else api.say('The dials click, but the lid won’t move. Behind you, the tide whispers back into the cave.', 'bad');
    };

    api.say('More gold than a crew could carry, and most of it ordinary. The lock plate shows a skull, a full moon and a serpent.');
  },
};
