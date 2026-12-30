/**
 * Kontrol Input Lintas Platform (Android Touch Virtual Joystick & Desktop Keyboard)
 */

export class InputController {
  constructor({ joystickBase, joystickKnob, jumpBtn, interactBtn, onInteract, onJump, onMenuToggle }) {
    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this._joyTouchId = null;
    this._joyCenter = { x: 0, y: 0 };
    this._joyRadius = 46;

    this.onInteract = onInteract;
    this.onJump = onJump;
    this.onMenuToggle = onMenuToggle;

    this._bindKeyboard();
    if (joystickBase && joystickKnob) {
      this._bindJoystick(joystickBase, joystickKnob);
    }
    if (jumpBtn) {
      jumpBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (this.onJump) this.onJump();
      });
    }
    if (interactBtn) {
      interactBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (this.onInteract) this.onInteract();
      });
    }
  }

  _bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const code = e.code;
      this.keys.add(code);

      if (code === "Space") {
        e.preventDefault();
        if (this.onJump) this.onJump();
      } else if (code === "KeyE") {
        if (this.onInteract) this.onInteract();
      } else if (code === "Escape") {
        if (this.onMenuToggle) this.onMenuToggle();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.joyVec.x = 0;
      this.joyVec.y = 0;
    });
  }

  _bindJoystick(base, knob) {
    const updateKnob = (clientX, clientY) => {
      const dx = clientX - this._joyCenter.x;
      const dy = clientY - this._joyCenter.y;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, this._joyRadius);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;
      knob.style.transform = `translate(${kx}px, ${ky}px)`;
      this.joyVec.x = kx / this._joyRadius;
      this.joyVec.y = -ky / this._joyRadius; // atas = maju (+Y)
    };

    const reset = () => {
      this._joyTouchId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      knob.style.transform = "translate(0px, 0px)";
    };

    base.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = base.getBoundingClientRect();
      this._joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this._joyTouchId = e.pointerId;
      base.setPointerCapture(e.pointerId);
      updateKnob(e.clientX, e.clientY);
    });

    base.addEventListener("pointermove", (e) => {
      if (this._joyTouchId !== e.pointerId) return;
      e.preventDefault();
      updateKnob(e.clientX, e.clientY);
    });

    base.addEventListener("pointerup", (e) => {
      if (this._joyTouchId === e.pointerId) reset();
    });
    base.addEventListener("pointercancel", reset);
  }

  getMoveVector() {
    let x = this.joyVec.x;
    let y = this.joyVec.y;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y += 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y -= 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;

    const mag = Math.hypot(x, y);
    if (mag > 1) {
      x /= mag;
      y /= mag;
    }
    return { x, y };
  }

  isRunning() {
    return this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || Math.hypot(this.joyVec.x, this.joyVec.y) > 0.88;
  }
}
