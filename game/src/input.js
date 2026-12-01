// One input surface for keyboard and mouse. Hold = dive toward the star,
// release = drift back out. The game reads only `diving` and edge events,
// so adding a control never touches the game logic.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.diving = false; // held right now
    this.pressed = false; // edge: pointer went down this frame
    this.pressedKeys = new Set(); // edge: key codes pressed since last frame
    this.keys = new Set();
    this.handlers = [];
    this.onFirstGesture = null;
    this.seenGesture = false;
  }

  attach() {
    const down = (e) => {
      if (e.repeat) return;
      this.markGesture();
      this.pressedKeys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (!this.diving) this.pressed = true;
        this.diving = true;
        this.keys.add(e.code);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.keys.add(e.code);
      } else {
        this.keys.add(e.code);
      }
    };
    const up = (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (!this.keys.has('Space') && !this.keys.has('ArrowDown') && !this.keys.has('KeyS')) {
          this.diving = false;
        }
      }
    };
    const mouseDown = (e) => {
      e.preventDefault();
      this.markGesture();
      if (!this.diving) this.pressed = true;
      this.diving = true;
    };
    const mouseUp = () => {
      this.diving = false;
    };
    const blur = () => {
      this.diving = false;
      this.keys.clear();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    this.canvas.addEventListener('mousedown', mouseDown);
    window.addEventListener('mouseup', mouseUp);
    window.addEventListener('blur', blur);
    this.handlers.push(
      ['keydown', down, window],
      ['keyup', up, window],
      ['mousedown', mouseDown, this.canvas],
      ['mouseup', mouseUp, window],
      ['blur', blur, window],
    );
  }

  markGesture() {
    if (!this.seenGesture) {
      this.seenGesture = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  // Consume the press edge once per frame; the game loop calls this.
  consumePress() {
    const p = this.pressed;
    this.pressed = false;
    return p;
  }

  // Edge-triggered keys (R restart, P pause, M mute): a quick tap between
  // two frames must still register, so these are consumed, not polled.
  consumeKey(code) {
    if (this.pressedKeys.has(code)) {
      this.pressedKeys.delete(code);
      return true;
    }
    return false;
  }

  endFrame() {
    this.pressedKeys.clear();
  }

  isDown(code) {
    return this.keys.has(code);
  }
}
