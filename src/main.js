import './styles/main.css';
import { Game } from './core/Game.js';
import { InputManager } from './input/InputManager.js';
import { Joystick } from './ui/Joystick.js';
import { LookZone } from './ui/LookZone.js';
import { ActionButton } from './ui/ActionButton.js';

const canvas = document.getElementById('game-canvas');
if (!canvas) throw new Error('Canvas #game-canvas not found');

const game = new Game(canvas);

// Joystick
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const joystick =
  joystickBase && joystickKnob
    ? new Joystick(joystickBase, joystickKnob)
    : null;

// Look zone (camera rotation)
const lookZoneEl = document.getElementById('look-zone');
const lookZone = lookZoneEl ? new LookZone(lookZoneEl) : null;

// Input (keyboard + joystick)
const input = new InputManager(joystick);
game.setInput(input);
game.setLookZone(lookZone);

// Jump button
const jumpBtnEl = document.getElementById('jump-btn');
const jumpBtn = jumpBtnEl
  ? new ActionButton(jumpBtnEl, {
      onPress: () => input.queueJump(),
    })
  : null;

// Attack button — placeholder for Phase 3 combat
const attackBtnEl = document.getElementById('attack-btn');
const attackBtn = attackBtnEl
  ? new ActionButton(attackBtnEl, {
      onPress: () => {
        // Phase 3: trigger combat system. For now just a visual pulse.
      },
    })
  : null;

// ───────────────────────────────────────────────────────────
// Hint fade
// ───────────────────────────────────────────────────────────
const hint = document.getElementById('hint');
const hideHint = () => hint?.classList.add('hidden');
setTimeout(hideHint, 6000);
window.addEventListener('keydown', hideHint, { once: true });
window.addEventListener('pointerdown', hideHint, { once: true });

// ───────────────────────────────────────────────────────────
// Orientation — pause when portrait, resume when landscape
// ───────────────────────────────────────────────────────────
const portraitQuery = window.matchMedia('(orientation: portrait)');

function syncOrientation() {
  if (portraitQuery.matches) {
    game.pause();
    joystick?.reset?.();
    lookZone?.reset?.();
    jumpBtn?.reset?.();
    attackBtn?.reset?.();
  } else {
    game.resume();
  }
}

portraitQuery.addEventListener('change', syncOrientation);
syncOrientation();

// ───────────────────────────────────────────────────────────
// Fullscreen + orientation lock
// ───────────────────────────────────────────────────────────
async function tryLockLandscape() {
  try {
    if (screen.orientation?.lock) {
      await screen.orientation.lock('landscape');
    }
  } catch {
    /* expected to fail outside fullscreen / installed PWA */
  }
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      await tryLockLandscape();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    console.warn('Fullscreen toggle failed:', err);
  }
}

document
  .getElementById('fullscreen-btn')
  ?.addEventListener('click', toggleFullscreen);

document
  .getElementById('rotate-fullscreen-btn')
  ?.addEventListener('click', toggleFullscreen);

// ───────────────────────────────────────────────────────────
// Optional FPS overlay — append ?debug=1
// ───────────────────────────────────────────────────────────
if (new URLSearchParams(location.search).has('debug')) {
  const el = document.createElement('div');
  el.style.cssText =
    'position:fixed;top:8px;left:8px;padding:4px 8px;' +
    'background:rgba(0,0,0,0.6);color:#9fe;font:12px monospace;' +
    'z-index:999;pointer-events:none;border-radius:4px';
  el.textContent = 'FPS: --';
  document.body.appendChild(el);

  let frames = 0;
  let last = performance.now();
  const tick = () => {
    frames++;
    const now = performance.now();
    if (now - last >= 500) {
      el.textContent = `FPS: ${Math.round((frames * 1000) / (now - last))}`;
      frames = 0;
      last = now;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

game.start();
