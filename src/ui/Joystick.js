/**
 * A fixed-base virtual joystick built on pointer events.
 * Pointer capture keeps the joystick tracking even if the finger
 * drifts off the base — that's the difference between a joystick
 * that "feels broken" and one that just works.
 */
export class Joystick {
  constructor(baseEl, knobEl, { radius = 64, deadZone = 0.15 } = {}) {
    this.baseEl = baseEl;
    this.knobEl = knobEl;
    this.radius = radius;
    this.deadZone = deadZone;

    this.vector = { x: 0, y: 0 };
    this.pointerId = null;
    this.center = { x: 0, y: 0 };

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);

    this.baseEl.addEventListener('pointerdown', this._onDown);
    this.baseEl.addEventListener('pointermove', this._onMove);
    this.baseEl.addEventListener('pointerup', this._onUp);
    this.baseEl.addEventListener('pointercancel', this._onUp);

    // Recenter on layout changes
    window.addEventListener('resize', () => this._recalcCenter());
    window.addEventListener('orientationchange', () =>
      setTimeout(() => this._recalcCenter(), 100)
    );

    this._recalcCenter();
  }

  _recalcCenter() {
    const r = this.baseEl.getBoundingClientRect();
    this.center.x = r.left + r.width / 2;
    this.center.y = r.top + r.height / 2;
  }

  _onDown(e) {
    if (this.pointerId !== null) return;
    this.pointerId = e.pointerId;
    this.baseEl.setPointerCapture(e.pointerId);
    this._recalcCenter();
    this._update(e.clientX, e.clientY);
    e.preventDefault();
  }

  _onMove(e) {
    if (e.pointerId !== this.pointerId) return;
    this._update(e.clientX, e.clientY);
    e.preventDefault();
  }

  _onUp(e) {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.vector.x = 0;
    this.vector.y = 0;
    this.knobEl.style.transform = 'translate(-50%, -50%)';
  }

  _update(clientX, clientY) {
    const dx = clientX - this.center.x;
    const dy = clientY - this.center.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.radius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    this.knobEl.style.transform =
      `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;

    const norm = clamped / this.radius;
    if (norm < this.deadZone) {
      this.vector.x = 0;
      this.vector.y = 0;
    } else {
      // Remap [deadZone, 1] → [0, 1] so movement starts gentle.
      const scaled = (norm - this.deadZone) / (1 - this.deadZone);
      this.vector.x = (dx / dist) * scaled;
      this.vector.y = (dy / dist) * scaled;
    }
  }

  /** Screen-space joystick vector. y > 0 = down. */
  getVector() {
    return this.vector;
  }
}
