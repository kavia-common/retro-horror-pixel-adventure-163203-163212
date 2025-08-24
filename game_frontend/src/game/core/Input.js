export default class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.onKeyDown = (e) => {
      const code = e.code || e.key;
      if (!this.down.has(code)) this.pressed.add(code);
      this.down.add(code);
    };
    this.onKeyUp = (e) => {
      const code = e.code || e.key;
      this.down.delete(code);
      this.pressed.delete(code);
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }
  isDown(code) { return this.down.has(code); }
  isPressed(code) { return this.pressed.has(code); }
  consume(code) {
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }
  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
