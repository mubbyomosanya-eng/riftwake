import './styles/main.css';
import { Game } from './core/Game.js';
import { InputManager } from './input/InputManager.js';
import { Joystick } from './ui/Joystick.js';

const canvas = document.getElementById('game-canvas');
if (!canvas) throw new Error('Canvas #game-canvas not found');

const game = new Game(canvas);

// Joystick is only meaningful on touch devices, but the class handles that
// gracefully — it just listens for pointers on a `display:none` element on
// desktop and never fires.
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const joystick =
  joystickBase && joystickKnob
    ? new Joystick(joystickBase, joystickKnob)
    : null;

const input = new InputManager(joystick);
game.setInput(input);

// Hint fades on first interaction or after 5s.
const hint = document.getElementById('hint');
const hideHint = () => hint?.classList.add('hidden');
setTimeout(hideHint, 5000);
window.addEventListener('keydown', hideHint, { once: true });
window.addEventListener('pointerdown', hideHint, { once: true });

// Optional FPS overlay — append ?debug=1 to the URL to enable.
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
