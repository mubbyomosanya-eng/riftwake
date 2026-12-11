/**
 * Invisible drag area that captures pointer movement for camera look.
 *
 * Tracks a single pointer at a time so a two-thumb gesture
 * (left joystick + right look) works naturally: the joystick captures
 * its own pointer on a separate element, and LookZone ignores any
 * pointer that didn't start on it.
 *
 * Exposes consumeDelta() which returns accumulated pixels since the
 * last call and clears the buffer. Non-destructive if never consumed.
 */
export class LookZone {
  constructor(el) {
    this.el = el;
    this._dx = 0;
    this._dy = 0;
    this._pointerId = null;
    this._lastX = 0;
    this._lastY = 0;

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);

    this.el.addEventListener('pointerdown', this._onDown);
    this.el.addEventListener('pointermove', this._onMove);
    this.el.addEventListener('pointerup', this._onUp);
    this.el.addEventListener('pointercancel', this._onUp);
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _onDown(e) {
    if (this._pointerId !== null) return;
    this._pointerId = e.pointerId;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    this.el.setPointerCapture(e.pointerId);
    e.preventDefault();
  }

  _onMove(e) {
    if (e.pointerId !== this._pointerId) return;
    this._dx += e.clientX - this._lastX;
    this._dy += e.clientY - this._lastY;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    e.preventDefault();
  }

  _onUp(e) {
    if (e.pointerId !== this._pointerId) return;
    this._pointerId = null;
  }

  /** Returns {x, y} in pixels and clears the accumulator. */
  consumeDelta() {
    const out = { x: this._dx, y: this._dy };
    this._dx = 0;
    this._dy = 0;
    return out;
  }

  /** Clear any in-flight gesture (used on orientation change). */
  reset() {
    this._dx = 0;
    this._dy = 0;
    this._pointerId = null;
  }
}
