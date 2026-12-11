import * as THREE from 'three';

const OFFSET = new THREE.Vector3(0, 3.8, 6.5);
const LOOK_HEIGHT = 1.5;
const LERP_SPEED = 8;

export class FollowCamera {
  constructor(camera, target) {
    this.camera = camera;
    this.target = target;
    this._desired = new THREE.Vector3();
    this._look = new THREE.Vector3();

    // Seed so the first frame doesn't snap into place
    this.camera.position.copy(target.position).add(OFFSET);
    this._look.copy(target.position);
    this._look.y += LOOK_HEIGHT;
    this.camera.lookAt(this._look);
  }

  update(dt) {
    this._desired.copy(this.target.position).add(OFFSET);
    const t = 1 - Math.exp(-LERP_SPEED * dt);
    this.camera.position.lerp(this._desired, t);

    this._look.copy(this.target.position);
    this._look.y += LOOK_HEIGHT;
    this.camera.lookAt(this._look);
  }
}
