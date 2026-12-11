import * as THREE from 'three';

const MIN_PITCH = -0.1;
const MAX_PITCH = 1.1;
const LOOK_SENSITIVITY = 0.0035; // radians per pixel

export class FollowCamera {
  constructor(camera, target) {
    this.camera = camera;
    this.target = target;

    // yaw: orbit angle around player. 0 = behind player (at +Z), looking -Z.
    // pitch: elevation angle. 0 = horizontal, π/2 = straight above.
    this.yaw = 0;
    this.pitch = 0.4;

    this.distance = 6.5;
    this.lookHeight = 1.5;
    this.smoothing = 10;

    this._desired = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();

    this._snapToTarget();
  }

  /** Called every frame from Game._tick with raw pixel deltas. */
  applyLook(dx, dy) {
    // Drag right → camera orbits to the right → view rotates right.
    this.yaw -= dx * LOOK_SENSITIVITY;
    // Drag down → camera moves up and looks down.
    this.pitch += dy * LOOK_SENSITIVITY;
    if (this.pitch < MIN_PITCH) this.pitch = MIN_PITCH;
    if (this.pitch > MAX_PITCH) this.pitch = MAX_PITCH;
  }

  _computeDesired() {
    const horiz = Math.cos(this.pitch) * this.distance;
    const vert = Math.sin(this.pitch) * this.distance;
    const offX = Math.sin(this.yaw) * horiz;
    const offZ = Math.cos(this.yaw) * horiz;

    this._desired.set(
      this.target.position.x + offX,
      this.target.position.y + vert + this.lookHeight,
      this.target.position.z + offZ
    );
  }

  _snapToTarget() {
    this._computeDesired();
    this.camera.position.copy(this._desired);
    this._lookTarget.copy(this.target.position);
    this._lookTarget.y += this.lookHeight;
    this.camera.lookAt(this._lookTarget);
  }

  update(dt) {
    this._computeDesired();
    const t = 1 - Math.exp(-this.smoothing * dt);
    this.camera.position.lerp(this._desired, t);

    this._lookTarget.copy(this.target.position);
    this._lookTarget.y += this.lookHeight;
    this.camera.lookAt(this._lookTarget);
  }
}
