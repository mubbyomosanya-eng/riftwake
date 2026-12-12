import './styles/main.css';
import { Game } from './core/Game.js';
import { AssetManager } from './core/AssetManager.js';
import { InputManager } from './input/InputManager.js';
import { Joystick } from './ui/Joystick.js';
import { LookZone } from './ui/LookZone.js';
import { ActionButton } from './ui/ActionButton.js';

const canvas = document.getElementById('game-canvas');
const loadingScreen = document.getElementById('loading-screen');
const loadingText = document.getElementById('loading-text');

const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const lookZoneEl = document.getElementById('look-zone');
const jumpBtnEl = document.getElementById('jump-btn');
const attackBtnEl = document.getElementById('attack-btn');
const hint = document.getElementById('hint');

async function boot() {
  try {
    // Pass a callback so we can update the loading screen text
    const assets = await AssetManager.loadAll((msg) => {
      loadingText.textContent = msg;
    });

    const game = new Game(canvas, assets);

    const joystick = joystickBase && joystickKnob ? new Joystick(joystickBase, joystickKnob) : null;
    const lookZone = lookZoneEl ? new LookZone(lookZoneEl) : null;
    const input = new InputManager(joystick);
    
    game.setInput(input);
    game.setLookZone(lookZone);

    new ActionButton(jumpBtnEl, { onPress: () => input.queueJump() });
    new ActionButton(attackBtnEl, { onPress: () => game.player.attack() });

    // Hide Loading Screen
    loadingScreen.classList.add('hidden');
    setTimeout(() => loadingScreen.style.display = 'none', 500);
    game.start();

  } catch (err) {
    console.error(err);
    // Show the exact error on the screen!
    loadingText.textContent = err.message;
    loadingText.style.color = "#ff5c5c";
    document.querySelector('.spinner').style.display = 'none'; // Stop spinner
  }
}

// UI Setup
const hideHint = () => hint?.classList.add('hidden');
setTimeout(hideHint, 6000);
window.addEventListener('keydown', hideHint, { once: true });
window.addEventListener('pointerdown', hideHint, { once: true });

const portraitQuery = window.matchMedia('(orientation: portrait)');
portraitQuery.addEventListener('change', () => {
  if (!portraitQuery.matches && window.gameInstance) window.gameInstance.resume();
});

async function tryLockLandscape() {
  try { if (screen.orientation?.lock) await screen.orientation.lock('landscape'); } catch {}
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      await tryLockLandscape();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) { console.warn(err); }
}

document.getElementById('fullscreen-btn')?.addEventListener('click', toggleFullscreen);
document.getElementById('rotate-fullscreen-btn')?.addEventListener('click', toggleFullscreen);

boot();
