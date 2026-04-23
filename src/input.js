export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.listeners = {};
    this._boundKey = this._onKey.bind(this);
    this._boundTouch = this._onTouch.bind(this);
    this._boundClick = this._onClick.bind(this);
  }

  on(event, fn) {
    this.listeners[event] = fn;
  }

  _emit(event, data) {
    if (this.listeners[event]) this.listeners[event](data);
  }

  _onKey(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      this._emit('action');
    }
  }

  _onTouch(e) {
    e.preventDefault();
    const touch = e.changedTouches[0];
    const rect = this.canvas.getBoundingClientRect();
    this._emit('action', { x: touch.clientX - rect.left, y: touch.clientY - rect.top });
  }

  _onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this._emit('action', { x: e.clientX - rect.left, y: e.clientY - rect.top });
  }

  enable() {
    window.addEventListener('keydown', this._boundKey);
    this.canvas.addEventListener('touchstart', this._boundTouch, { passive: false });
    this.canvas.addEventListener('click', this._boundClick);
  }

  disable() {
    window.removeEventListener('keydown', this._boundKey);
    this.canvas.removeEventListener('touchstart', this._boundTouch);
    this.canvas.removeEventListener('click', this._boundClick);
  }
}
