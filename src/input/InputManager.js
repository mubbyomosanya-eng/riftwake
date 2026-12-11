/**
 * Unifies keyboard and joystick into a single move vector:
 *   x: -1 (left)  .. +1 (right)
 *   y: -1 (back)  .. +1 (forward)
 */
export class InputManager {
  constructor(joystick = null) {
    this.joystick = joystick;
    this.keys = new Set();
    this._moveVec = { x: 0, y: 0 };

    this._onKeyDown = (e) => this.keys.add(e.code);
    this._onKeyUp = (e) => this.keys.delete(e.code);
    this._onBlur = () => this.keys.clear();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  getMoveVector() {
    let x = 0;
    let y = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;

    if (this.joystick) {
      const j = this.joystick.getVector();
      x += j.x;
      // Joystick y is screen-space (down = +y). Forward should be +1.
      y -= j.y;
    }

    const mag = Math.hypot(x, y);
    if (mag > 1) {
      x /= mag;
      y /= mag;
    }

    this._moveVec.x = x;
    this._moveVec.y = y;
    return this._moveVec;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
