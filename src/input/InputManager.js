/**
 * Unified input:
 *   getMoveVector() → {x: -1..1 (right), y: -1..1 (forward)}
 *   consumeJump()   → true once per jump press (touch, keyboard, gamepad)
 *
 * Jump is queued so a press between frames is never lost. Consuming
 * returns true exactly once, then resets — matching how a "press"
 * event should behave inside a fixed-timestep game loop.
 */
export class InputManager {
  constructor(joystick = null) {
    this.joystick = joystick;
    this.keys = new Set();
    this._moveVec = { x: 0, y: 0 };
    this._jumpQueued = false;

    this._onKeyDown = (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space' && !e.repeat) this._jumpQueued = true;
    };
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

  /** Call when a jump-causing action fires (touch button, gamepad, etc). */
  queueJump() {
    this._jumpQueued = true;
  }

  /** Returns true exactly once per queued jump. */
  consumeJump() {
    const v = this._jumpQueued;
    this._jumpQueued = false;
    return v;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
