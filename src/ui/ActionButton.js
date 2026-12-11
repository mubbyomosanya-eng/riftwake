/**
 * Touch button that reliably toggles a `.pressed` class while held.
 *
 * Uses pointer events + pointer capture so the "pressed" visual state
 * survives the finger drifting slightly off the button, which happens
 * constantly on mobile. CSS :active alone is unreliable on touch.
 *
 * Calls onPress once per press, not on repeat.
 */
export class ActionButton {
  constructor(el, { onPress, onRelease } = {}) {
    this.el = el;
    this.onPress = onPress;
    this.onRelease = onRelease;
    this._pointerId = null;

    this._onDown = (e) => {
      if (this._pointerId !== null) return;
      this._pointerId = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add('pressed');
      this.onPress?.();
      e.preventDefault();
    };

    this._onUp = (e) => {
      if (e.pointerId !== this._pointerId) return;
      this._pointerId = null;
      this.el.classList.remove('pressed');
      this.onRelease?.();
    };

    this.el.addEventListener('pointerdown', this._onDown);
    this.el.addEventListener('pointerup', this._onUp);
    this.el.addEventListener('pointercancel', this._onUp);
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  reset() {
    this._pointerId = null;
    this.el.classList.remove('pressed');
  }
}
