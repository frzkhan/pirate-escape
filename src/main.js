import './style.css';
import { STAGES } from './stages/index.js';
import { icon } from './icons.js';

const SAVE_KEY = 'cursed-tide.save.v1';
const app = document.getElementById('app');

let state = load();
let timerHandle = null;
let runningSince = null; // timestamp while a stage is on screen
let cleanup = null;

function fresh() {
  return { stage: 0, hints: STAGES.map(() => 0), revealed: STAGES.map(() => false), times: STAGES.map(() => 0), elapsed: 0 };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Array.isArray(s.hints) && s.hints.length === STAGES.length && Number.isInteger(s.stage)) {
      if (!Array.isArray(s.revealed)) s.revealed = STAGES.map(() => false);
      return s;
    }
  } catch { /* corrupt save: ignore */ }
  return null;
}
function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }

const fmt = (ms) => {
  const t = Math.floor(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function stopClock() {
  if (runningSince != null && state) {
    const d = Date.now() - runningSince;
    state.elapsed += d;
    if (state.stage < STAGES.length) state.times[state.stage] += d;
    save();
  }
  runningSince = null;
  clearInterval(timerHandle);
  timerHandle = null;
}

function clear() {
  stopClock();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  document.querySelectorAll('.overlay').forEach((o) => o.remove());
  app.innerHTML = '';
  window.scrollTo(0, 0);
}

/* ------------------------------------------------------------ start */
function renderStart() {
  clear();
  const canContinue = state && state.stage > 0 && state.stage < STAGES.length;
  app.innerHTML = `
    <section class="title-screen">
      <svg class="title-art" viewBox="0 0 420 200" aria-hidden="true">
        <defs><radialGradient id="tm" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#dfe9f5"/><stop offset="1" stop-color="#8aa3bd"/></radialGradient></defs>
        <circle cx="300" cy="62" r="38" fill="url(#tm)" opacity="0.85"/>
        <path d="M0 150 Q60 140 120 150 T240 150 T360 150 T420 150 V200 H0 Z" fill="#0d1620"/>
        <g transform="translate(150 70)" fill="#0a0d11" stroke="#2a3440" stroke-width="1.5">
          <path d="M-70 70 H80 L62 92 H-55 Z"/>
          <path d="M-30 70 V-20 M20 70 V-35 M55 70 V0" />
          <path d="M-28 -14 Q-6 15 -28 52 Z M22 -30 Q50 10 22 55 Z M57 4 Q72 25 57 50 Z" fill="#1a2028" opacity="0.9"/>
          <path d="M80 70 L110 50" />
        </g>
        <path d="M0 160 Q60 150 120 160 T240 160 T360 160 T420 160" fill="none" stroke="#2a3a4a"/>
      </svg>
      <h1>The Cursed Tide</h1>
      <p class="tag">You wake in a harbour gaol on the night the cursed ship returns. Seven locks stand between you and the open sea. Solve each one to slip away before the moon sets.</p>
      <div class="actions">
        ${canContinue ? `<button class="primary" data-act="continue">Continue the voyage (stage ${state.stage + 1})</button>` : ''}
        <button class="${canContinue ? '' : 'primary'}" data-act="new">${canContinue ? 'Start over' : 'Begin'}</button>
      </div>
      <p class="muted small" style="margin-top:2em">Point and click. Each stage has three cryptic hints, and if you are truly lost the answer waits behind them.</p>
    </section>`;
  app.querySelector('[data-act="new"]').onclick = () => { state = fresh(); save(); renderVoyage(); };
  const c = app.querySelector('[data-act="continue"]');
  if (c) c.onclick = () => renderVoyage();
}

/* ------------------------------------------------------------ voyage map */
const NODES = [
  [70, 230], [180, 150], [300, 215], [420, 120], [540, 200], [660, 110], [780, 170],
];
function renderVoyage() {
  clear();
  const cur = state.stage;
  const path = NODES.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
  const done = NODES.slice(0, Math.min(cur + 1, NODES.length)).map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
  const nodes = STAGES.map((s, i) => {
    const [x, y] = NODES[i];
    const st = i < cur ? 'done' : i === cur ? 'current' : 'locked';
    const fill = st === 'done' ? '#7fd1a8' : st === 'current' ? '#e0bd7f' : '#2a2a24';
    return `<g>
      ${st === 'current' ? `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#e0bd7f" opacity="0.5"><animate attributeName="r" values="16;24;16" dur="2.4s" repeatCount="indefinite"/></circle>` : ''}
      <circle cx="${x}" cy="${y}" r="13" fill="#0b0f14" stroke="${fill}" stroke-width="2"/>
      ${st === 'done' ? icon('skull', { x, y, s: 0.75, color: fill }) : `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="${fill}">${i + 1}</text>`}
      <text class="node-label ${st === 'locked' ? 'locked' : ''}" x="${x}" y="${y + 34}" text-anchor="middle">${s.title}</text>
    </g>`;
  }).join('');
  app.innerHTML = `
    <section class="voyage">
      <h2>The Voyage</h2>
      <p class="muted">${cur === 0 ? 'Seven trials between the gaol and the open sea.' : `${cur} of ${STAGES.length} trials behind you.`} <span class="small">Time so far: ${fmt(state.elapsed)}</span></p>
      <svg viewBox="0 0 850 300" role="img" aria-label="Voyage map: stage ${cur + 1} of ${STAGES.length} is next">
        <rect width="850" height="300" rx="8" fill="#0a1118" stroke="#2c2a22"/>
        <g opacity="0.12" stroke="#b9cfe6">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${30 + i * 30} Q100 ${20 + i * 30} 200 ${30 + i * 30} T400 ${30 + i * 30} T600 ${30 + i * 30} T850 ${30 + i * 30}" fill="none"/>`).join('')}</g>
        <path d="${path}" fill="none" stroke="#4a4232" stroke-width="2" stroke-dasharray="6 7"/>
        <path d="${done}" fill="none" stroke="#7fd1a8" stroke-width="2" stroke-dasharray="6 7" opacity="0.7"/>
        ${nodes}
      </svg>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="primary" data-act="go">Enter stage ${cur + 1}: ${STAGES[cur].title}</button>
        <button class="ghost" data-act="title">Title screen</button>
      </div>
    </section>`;
  app.querySelector('[data-act="go"]').onclick = () => renderStage(cur);
  app.querySelector('[data-act="title"]').onclick = () => renderStart();
}

/* ------------------------------------------------------------ stage */
function renderStage(i) {
  clear();
  const s = STAGES[i];
  app.innerHTML = `
    <section class="stage">
      <div class="stage-head">
        <div class="where"><small>Stage ${i + 1} of ${STAGES.length} · ${s.place}</small><strong>${s.title}</strong></div>
        <span class="timer" aria-label="Elapsed time"></span>
        <button data-act="hint"></button>
        <button class="ghost" data-act="map">Voyage map</button>
      </div>
      <p class="intro">${s.intro}</p>
      <div class="stage-body"></div>
      <div class="narration" aria-live="polite"></div>
      <div class="hints"></div>
    </section>`;
  const body = app.querySelector('.stage-body');
  const narr = app.querySelector('.narration');
  const hintBtn = app.querySelector('[data-act="hint"]');
  const hintBox = app.querySelector('.hints');
  const timerEl = app.querySelector('.timer');
  let solved = false;

  // Three cryptic hints. Once all three are used and the stage is still unsolved,
  // the same button offers the plain answer, behind a confirm click.
  let armed = false;
  const drawHints = () => {
    const n = state.hints[i];
    const shown = state.revealed[i];
    if (n < 3) hintBtn.textContent = `Hint (${n}/3)`;
    else if (shown) hintBtn.textContent = 'Answer revealed';
    else hintBtn.textContent = armed ? 'Sure? Click again to reveal' : 'Reveal the answer';
    hintBtn.disabled = shown;
    hintBtn.classList.toggle('warn', n >= 3 && !shown);
    hintBox.innerHTML = (n ? `<ol>${s.hints.slice(0, n).map((h) => `<li>${h}</li>`).join('')}</ol>` : '')
      + (shown ? `<p class="answer"><strong>The answer:</strong> ${s.answer}</p>` : '');
  };
  hintBtn.onclick = () => {
    if (solved) return;
    if (state.hints[i] < 3) {
      state.hints[i]++;
      save();
      narr.className = 'narration hint';
      narr.innerHTML = `<em>A whisper on the wind:</em> ${s.hints[state.hints[i] - 1]}`;
    } else if (!state.revealed[i]) {
      if (!armed) { armed = true; setTimeout(() => { armed = false; drawHints(); }, 4000); }
      else { state.revealed[i] = true; save(); narr.className = 'narration hint'; narr.innerHTML = `<strong>The answer:</strong> ${s.answer}`; }
    }
    drawHints();
  };
  drawHints();
  app.querySelector('[data-act="map"]').onclick = () => renderVoyage();

  runningSince = Date.now();
  const tick = () => { timerEl.textContent = fmt(state.elapsed + (runningSince ? Date.now() - runningSince : 0)); };
  tick();
  timerHandle = setInterval(tick, 500);

  const api = {
    say(text, tone = '') {
      narr.className = `narration ${tone}`;
      narr.innerHTML = text;
    },
    solved() {
      if (solved) return;
      solved = true;
      stopClock();
      state.stage = i + 1;
      save();
      const last = i === STAGES.length - 1;
      const ov = document.createElement('div');
      ov.className = 'overlay';
      ov.innerHTML = `<div class="card" role="dialog" aria-label="Stage solved">
          <h2>${last ? 'Free!' : 'The lock gives way'}</h2>
          <p>${s.outro}</p>
          <button class="primary" data-act="next">${last ? 'Look back at the harbour' : 'Onward'}</button>
        </div>`;
      document.body.appendChild(ov);
      ov.querySelector('[data-act="next"]').onclick = () => (last ? renderWin() : renderVoyage());
      ov.querySelector('button').focus();
    },
  };
  cleanup = s.mount(body, api) || null;
}

/* ------------------------------------------------------------ win */
function renderWin() {
  clear();
  const totalHints = state.hints.reduce((a, b) => a + b, 0);
  const reveals = (state.revealed || []).filter(Boolean).length;
  const rows = STAGES.map((s, i) => `<dt>${i + 1}. ${s.title}</dt><dd>${fmt(state.times[i])} · ${state.hints[i]} hint${state.hints[i] === 1 ? '' : 's'}${state.revealed?.[i] ? ' · answer revealed' : ''}</dd>`).join('');
  const rank = reveals ? (reveals === 1 ? 'Deckhand: one secret bought' : 'Stowaway: the sea told you its secrets') : totalHints === 0 ? 'Ghost of the Tide: not a single hint' : totalHints <= 5 ? 'Quartermaster' : totalHints <= 12 ? 'Able Seaman' : 'Bilge Rat, but a free one';
  app.innerHTML = `
    <section class="title-screen">
      <svg class="title-art" viewBox="0 0 420 200" aria-hidden="true">
        <defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2735"/><stop offset="1" stop-color="#6b4a3a"/></linearGradient></defs>
        <rect width="420" height="200" fill="url(#dawn)" rx="8"/>
        <circle cx="210" cy="160" r="40" fill="#d99a5b" opacity="0.6"/>
        <rect y="150" width="420" height="50" fill="#0d1620"/>
        <g transform="translate(300 128) scale(0.45)" fill="#0a0d11"><path d="M-70 40 H80 L62 62 H-55 Z"/><path d="M-30 40 V-50 M20 40 V-65 M55 40 V-30" stroke="#0a0d11" stroke-width="5"/><path d="M-28 -44 Q-6 -15 -28 22 Z M22 -60 Q50 -20 22 25 Z M57 -26 Q72 -5 57 20 Z"/></g>
      </svg>
      <h1>You Escaped</h1>
      <p class="tag">The harbour lights shrink behind you. Somewhere below the waterline a hoard of cursed gold waits for someone less careful. The tide is yours.</p>
      <dl class="win-stats">
        <dt>Total time</dt><dd>${fmt(state.elapsed)}</dd>
        <dt>Hints used</dt><dd>${totalHints} of ${STAGES.length * 3}</dd>
        <dt>Answers revealed</dt><dd>${reveals}</dd>
        <dt>Rank</dt><dd>${rank}</dd>
        ${rows}
      </dl>
      <div class="actions"><button class="primary" data-act="again">Sail again</button></div>
    </section>`;
  app.querySelector('[data-act="again"]').onclick = () => { state = fresh(); save(); renderStart(); };
}

// Pause the clock if the tab is hidden for a while.
document.addEventListener('visibilitychange', () => {
  if (!state || !app.querySelector('.stage')) return;
  if (document.hidden) { stopClock(); } else if (runningSince == null && !document.querySelector('.overlay')) {
    runningSince = Date.now();
    const timerEl = app.querySelector('.timer');
    timerHandle = setInterval(() => { timerEl.textContent = fmt(state.elapsed + Date.now() - runningSince); }, 500);
  }
});

if (state && state.stage >= STAGES.length) renderWin();
else renderStart();
