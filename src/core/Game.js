import * as THREE from 'three';
import { Player } from '../player/Player.js';
import { FollowCamera } from '../camera/FollowCamera.js';
import { Environment } from './Environment.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this._running = false;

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

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1c);
    this.scene.fog = new THREE.Fog(0x0a0f1c, 18, 55);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );

    this.environment = new Environment();
    this.environment.addTo(this.scene);

    this.player = new Player();
    this.scene.add(this.player.group);

    this.followCamera = new FollowCamera(this.camera, this.player.group);

    this.input = null;
    this.lookZone = null;

    this._onResize = this._onResize.bind(this);
    this._tick = this._tick.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  setInput(inputManager) {
    this.input = inputManager;
  }

  setLookZone(lookZone) {
    this.lookZone = lookZone;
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
    this.clock.start();
    requestAnimationFrame(this._tick);
  }

  _tick() {
    if (!this._running) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);

    // 1. Camera look
    if (this.lookZone) {
      const d = this.lookZone.consumeDelta();
      if (d.x !== 0 || d.y !== 0) {
        this.followCamera.applyLook(d.x, d.y);
      }
    }

    // 2. Jump
    if (this.input && this.input.consumeJump()) {
      this.player.jump();
    }

    // 3. Movement (camera-relative)
    if (this.input) {
      this.player.update(
        dt,
        this.input.getMoveVector(),
        this.followCamera.yaw
      );
    }

    // 4. Camera follow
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
