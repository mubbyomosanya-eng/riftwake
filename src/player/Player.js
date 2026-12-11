import * as THREE from 'three';

const MOVE_SPEED = 5.5;
const TURN_LERP = 12;
const GRAVITY = -25;
const JUMP_VELOCITY = 8;
const UP = new THREE.Vector3(0, 1, 0);

export class Player {
  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 0);

    this.velocityY = 0;
    this.isGrounded = true;

    this._targetQuat = new THREE.Quaternion();
    this._buildMesh();
  }

  _buildMesh() {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 0.9, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0x4f8cff,
        roughness: 0.5,
        metalness: 0.15,
        emissive: 0x0a1a3a,
        emissiveIntensity: 0.4,
      })
    );
    body.position.y = 0.85;
    body.castShadow = true;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf0d6b0, roughness: 0.7 })
    );
    head.position.y = 1.75;
    head.castShadow = true;
    this.group.add(head);

    const facing = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.28, 8),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xffa500,
        emissiveIntensity: 0.6,
      })
    );
    facing.position.set(0, 1.75, 0.32);
    facing.rotation.x = Math.PI / 2;
    this.group.add(facing);
  }

  jump() {
    if (!this.isGrounded) return;
    this.velocityY = JUMP_VELOCITY;
    this.isGrounded = false;
  }

  /**
   * @param {number} dt seconds
   * @param {{x:number,y:number}} move  screen-relative input (x: right, y: forward)
   * @param {number} cameraYaw radians — camera's orbit angle, for movement basis
   */
  update(dt, move, cameraYaw) {
    const mag = Math.hypot(move.x, move.y);

    if (mag >= 0.05) {
      // Rotate input by camera yaw so "forward" is into the screen.
      // forward_world = (-sin(yaw), -cos(yaw))
      // right_world   = ( cos(yaw), -sin(yaw))
      const wx = Math.cos(cameraYaw) * move.x - Math.sin(cameraYaw) * move.y;
      const wz = -Math.sin(cameraYaw) * move.x - Math.cos(cameraYaw) * move.y;

      const len = Math.hypot(wx, wz);
      if (len > 1e-4) {
        const nx = wx / len;
        const nz = wz / len;
        const speed = MOVE_SPEED * Math.min(mag, 1);

        this.group.position.x += nx * speed * dt;
        this.group.position.z += nz * speed * dt;

        const angle = Math.atan2(nx, nz);
        this._targetQuat.setFromAxisAngle(UP, angle);
        const t = 1 - Math.exp(-TURN_LERP * dt);
        this.group.quaternion.slerp(this._targetQuat, t);
      }
    }

    this._applyGravity(dt);
  }

  _applyGravity(dt) {
    if (this.isGrounded) return;
    this.velocityY += GRAVITY * dt;
    this.group.position.y += this.velocityY * dt;
    if (this.group.position.y <= 0) {
      this.group.position.y = 0;
      this.velocityY = 0;
      this.isGrounded = true;
    }
  }
}
