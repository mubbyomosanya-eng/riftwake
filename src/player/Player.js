import * as THREE from 'three';
import { AnimationController } from './AnimationController.js';

const MOVE_SPEED_WALK = 2.5;
const MOVE_SPEED_RUN = 6.0;
const TURN_LERP = 12;
const GRAVITY = -25;
const JUMP_VELOCITY = 8;
const UP = new THREE.Vector3(0, 1, 0);

export class Player {
  constructor(assets) {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 0);

    this.velocityY = 0;
    this.isGrounded = true;
    this._targetQuat = new THREE.Quaternion();

    // 1. Setup Model
    this.model = assets.scene;
    
    // Auto-scale Mixamo characters to a sensible height (approx 1.8 meters)
    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.8 / size.y;
    this.model.scale.setScalar(scale);
    
    // Shift model down so its feet are at y=0
    const center = box.getCenter(new THREE.Vector3());
    this.model.position.y = -box.min.y * scale;

    // Enable shadows on the model
    this.model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.group.add(this.model);

    // 2. Setup Animations
    this.animController = new AnimationController(this.model, assets.clips);
  }

  jump() {
    if (!this.isGrounded || this.animController.isLocked) return;
    this.velocityY = JUMP_VELOCITY;
    this.isGrounded = false;
    this.animController.triggerOneShot('jump');
  }

  attack() {
    if (!this.isGrounded || this.animController.isLocked) return;
    this.animController.triggerOneShot('attack');
  }

  update(dt, move, cameraYaw) {
    const mag = Math.hypot(move.x, move.y);

    // Handle Movement
    if (mag >= 0.05) {
      const wx = Math.cos(cameraYaw) * move.x - Math.sin(cameraYaw) * move.y;
      const wz = -Math.sin(cameraYaw) * move.x - Math.cos(cameraYaw) * move.y;
      const len = Math.hypot(wx, wz);

      if (len > 1e-4) {
        const nx = wx / len;
        const nz = wz / len;
        
        // Choose speed based on joystick magnitude (walk vs run)
        const isRunning = mag > 0.6;
        const speed = isRunning ? MOVE_SPEED_RUN : MOVE_SPEED_WALK;

        this.group.position.x += nx * speed * dt;
        this.group.position.z += nz * speed * dt;

        // Face direction of travel
        const angle = Math.atan2(nx, nz);
        this._targetQuat.setFromAxisAngle(UP, angle);
        const t = 1 - Math.exp(-TURN_LERP * dt);
        this.group.quaternion.slerp(this._targetQuat, t);

        // Update Animation State
        if (this.isGrounded && !this.animController.isLocked) {
          this.animController.play(isRunning ? 'run' : 'walk');
        }
      }
    } else {
      // No input
      if (this.isGrounded && !this.animController.isLocked) {
        this.animController.play('idle');
      }
    }

    // Handle Gravity
    if (!this.isGrounded) {
      this.velocityY += GRAVITY * dt;
      this.group.position.y += this.velocityY * dt;
      if (this.group.position.y <= 0) {
        this.group.position.y = 0;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    }

    // Update Animations
    this.animController.update(dt);
  }
}
