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
const loadingBar = document.getElementById('loading-bar');

const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const lookZoneEl = document.getElementById('look-zone');
const jumpBtnEl = document.getElementById('jump-btn');
const attackBtnEl = document.getElementById('attack-btn');
const hint = document.getElementById('hint');

async function boot() {
  try {
    const assets = await AssetManager.loadAll((percent) => {
      loadingBar.style.width = `${percent}%`;
      loadingText.textContent = `Downloading models: ${percent}%`;
    });

    loadingText.textContent = "Building World...";

    const game = new Game(canvas, assets);

    const joystick = joystickBase && joystickKnob ? new Joystick(joystickBase, joystickKnob) : null;
    const lookZone = lookZoneEl ? new LookZone(lookZoneEl) : null;
    const input = new InputManager(joystick);
    
    game.setInput(input);
    game.setLookZone(lookZone);

    new ActionButton(jumpBtnEl, { onPress: () => input.queueJump() });
    new ActionButton(attackBtnEl, { onPress: () => game.player.attack() });

    loadingScreen.classList.add('hidden');
    setTimeout(() => loadingScreen.style.display = 'none', 500);
    game.start();

  } catch (err) {
    console.error(err);
    loadingText.textContent = err.message;
    loadingText.style.color = "#ff5c5c";
    document.querySelector('.spinner').style.display = 'none';
    loadingBar.style.display = 'none';
  }
}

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
