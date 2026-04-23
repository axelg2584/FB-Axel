import { BIRD_W, BIRD_H, BIRD_X, GRAVITY, FLAP_VEL, MAX_VEL, GROUND_Y } from './constants.js';

export class Bird {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = BIRD_X;
    this.baseY = 220;
    this.y = this.baseY;
    this.vy = 0;
    this.rotation = 0;
    this.flapFrame = 0;
    this.flapTimer = 0;
    this.alive = true;
    this.hoverT = 0;
  }

  flap() {
    this.vy = FLAP_VEL;
    this.flapFrame = 1;
    this.flapTimer = 0;
  }

  hover() {
    this.hoverT++;
    this.y = this.baseY + Math.sin(this.hoverT * 0.06) * 6;
    this.rotation = Math.sin(this.hoverT * 0.06) * 8;
    this._animateWings();
  }

  update() {
    if (!this.alive) return;
    this.vy = Math.min(this.vy + GRAVITY, MAX_VEL);
    this.y += this.vy;
    if (this.vy < 0) {
      this.rotation = Math.max(-25, this.rotation - 4);
    } else {
      this.rotation = Math.min(90, this.rotation + 2.5);
    }
    this._animateWings();
  }

  _animateWings() {
    this.flapTimer++;
    if (this.flapTimer >= 6) {
      this.flapFrame = (this.flapFrame + 1) % 3;
      this.flapTimer = 0;
    }
  }

  getBounds() {
    return {
      x: this.x + 5,
      y: this.y + 3,
      w: BIRD_W - 10,
      h: BIRD_H - 6,
    };
  }

  hitGround() {
    return this.y + BIRD_H >= GROUND_Y;
  }

  hitCeiling() {
    return this.y <= 0;
  }
}
