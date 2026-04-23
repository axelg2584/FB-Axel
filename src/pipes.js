import { PIPE_W, PIPE_GAP, GAME_W, GROUND_Y, PIPE_SPACING } from './constants.js';

const MIN_TOP = 60;
const MAX_TOP = GROUND_Y - PIPE_GAP - 60;

export class PipeManager {
  constructor() {
    this.pipes = [];
    this.nextSpawnX = GAME_W + 60;
    this.scored = new Set();
  }

  reset() {
    this.pipes = [];
    this.nextSpawnX = GAME_W + 60;
    this.scored = new Set();
  }

  update(speed) {
    for (const pipe of this.pipes) {
      pipe.x -= speed;
    }
    this.pipes = this.pipes.filter(p => p.x + PIPE_W > -10);

    if (this.pipes.length === 0 || this.pipes[this.pipes.length - 1].x < GAME_W - PIPE_SPACING) {
      this._spawn();
    }
  }

  _spawn() {
    const topH = MIN_TOP + Math.random() * (MAX_TOP - MIN_TOP);
    this.pipes.push({
      x: GAME_W + 10,
      topH,
      bottomY: topH + PIPE_GAP,
      id: Date.now() + Math.random(),
    });
  }

  checkScore(birdX) {
    let gained = 0;
    for (const pipe of this.pipes) {
      const midX = pipe.x + PIPE_W / 2;
      if (!this.scored.has(pipe.id) && midX < birdX) {
        this.scored.add(pipe.id);
        gained++;
      }
    }
    return gained;
  }

  checkCollision(bounds) {
    for (const pipe of this.pipes) {
      const { x, y, w, h } = bounds;
      const pRight = pipe.x + PIPE_W;
      const bRight = x + w;

      if (bRight > pipe.x + 4 && x < pRight - 4) {
        if (y < pipe.topH - 2 || y + h > pipe.bottomY + 2) {
          return true;
        }
      }
    }
    return false;
  }
}
