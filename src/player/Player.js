import * as THREE from 'three';

const MOVE_SPEED = 5.5;
const TURN_LERP = 12;
const UP = new THREE.Vector3(0, 1, 0);

export class Player {
  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 0);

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

    // Facing indicator — points along local +Z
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

  /**
   * @param {number} dt seconds
   * @param {{x:number,y:number}} move  x: right, y: forward
   */
  update(dt, move) {
    const mag = Math.hypot(move.x, move.y);
    if (mag < 0.05) return;

    // Input → world direction.
    // Camera sits behind the player at +Z looking toward -Z, so:
    //   forward (+)  → world -Z
    //   right   (+)  → world +X
    const wx = move.x;
    const wz = -move.y;

    const len = Math.hypot(wx, wz);
    if (len < 1e-4) return;

    const nx = wx / len;
    const nz = wz / len;
    const speed = MOVE_SPEED * Math.min(mag, 1);

    this.group.position.x += nx * speed * dt;
    this.group.position.z += nz * speed * dt;

    // Face direction of travel (frame-rate independent slerp)
    const angle = Math.atan2(nx, nz);
    this._targetQuat.setFromAxisAngle(UP, angle);
    const t = 1 - Math.exp(-TURN_LERP * dt);
    this.group.quaternion.slerp(this._targetQuat, t);
  }
}
