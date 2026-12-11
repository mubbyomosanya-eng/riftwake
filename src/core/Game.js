import * as THREE from 'three';
import { Player } from '../player/Player.js';
import { FollowCamera } from '../camera/FollowCamera.js';
import { Environment } from './Environment.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this._running = false;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1c);
    this.scene.fog = new THREE.Fog(0x0a0f1c, 18, 55);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );

    // World
    this.environment = new Environment();
    this.environment.addTo(this.scene);

    // Player
    this.player = new Player();
    this.scene.add(this.player.group);

    // Camera rig
    this.followCamera = new FollowCamera(this.camera, this.player.group);

    // Input (set later by main.js)
    this.input = null;

    this._onResize = this._onResize.bind(this);
    this._tick = this._tick.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  setInput(inputManager) {
    this.input = inputManager;
  }

  start() {
    this.resume();
  }

  pause() {
    this._running = false;
  }

  resume() {
    if (this._running) return;
    this._running = true;
    // Reset clock so the first frame after resume has a sane delta
    this.clock.start();
    requestAnimationFrame(this._tick);
  }

  _tick() {
    if (!this._running) return;

    // Clamp dt so a backgrounded tab doesn't teleport the player on return.
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.input) {
      this.player.update(dt, this.input.getMoveVector());
    }
    this.followCamera.update(dt);
    this.renderer.render(this.scene, this.camera);

    requestAnimationFrame(this._tick);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    this._running = false;
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
