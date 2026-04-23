import { STATES, GAME_W, GAME_H, BASE_SPEED, SPEED_INCREMENT, GROUND_Y } from './constants.js';
import { Bird } from './bird.js';
import { PipeManager } from './pipes.js';
import { AudioManager } from './audio.js';
import { Leaderboard } from './leaderboard.js';
import { Renderer } from './renderer.js';
import { InputManager } from './input.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.audio = new AudioManager();
    this.leaderboard = new Leaderboard();
    this.input = new InputManager(canvas);
    this.bird = new Bird();
    this.pipes = new PipeManager();

    this.state = STATES.TITLE;
    this.score = 0;
    this.speed = BASE_SPEED;
    this.bgScroll = 0;
    this.groundScroll = 0;
    this.gameOverTimer = 0;
    this.canRestart = false;
    this.animFrame = null;
    this.lastTime = 0;
    this.flashTimer = 0;

    this._setupInput();
    this._setupMuteButton();
    this._resizeObserver();
  }

  _setupInput() {
    this.input.on('action', (pos) => {
      if (this._isMuteHit(pos)) return;

      if (this.state === STATES.TITLE) {
        this._startReady();
      } else if (this.state === STATES.READY) {
        this._startPlaying();
        this.bird.flap();
        this.audio.playFlap();
      } else if (this.state === STATES.PLAYING) {
        this.bird.flap();
        this.audio.playFlap();
      } else if (this.state === STATES.GAME_OVER && this.canRestart) {
        this._startTitle();
      }
    });
    this.input.enable();
  }

  _isMuteHit(pos) {
    if (!pos) return false;
    const scale = this.renderer.scale;
    const offX = (this.canvas.width - GAME_W * scale) / 2;
    const offY = (this.canvas.height - GAME_H * scale) / 2;
    const gx = (pos.x - offX) / scale;
    const gy = (pos.y - offY) / scale;
    return gx >= GAME_W - 34 && gx <= GAME_W - 8 && gy >= 8 && gy <= 28;
  }

  _setupMuteButton() {
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (this._isMuteHit(pos)) {
        const muted = this.audio.toggleMute();
        this._muted = muted;
      }
    });
  }

  _resizeObserver() {
    const resize = () => {
      this.renderer.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', resize);
    resize();
  }

  _startTitle() {
    this.state = STATES.TITLE;
    this.score = 0;
    this.speed = BASE_SPEED;
    this.bird.reset();
    this.pipes.reset();
    this.bgScroll = 0;
    this.groundScroll = 0;
    this.canRestart = false;
    this.audio.startBgMusic();
  }

  _startReady() {
    this.state = STATES.READY;
    this.bird.reset();
    this.pipes.reset();
    this.score = 0;
    this.speed = BASE_SPEED;
  }

  _startPlaying() {
    this.state = STATES.PLAYING;
  }

  _triggerGameOver() {
    this.state = STATES.GAME_OVER;
    this.bird.alive = false;
    this.audio.playCrash();
    this.audio.stopBgMusic();
    this.leaderboard.addScore(this.score);
    this.gameOverTimer = 0;
    this.canRestart = false;
    this.flashTimer = 8;
    setTimeout(() => { this.canRestart = true; }, 800);
  }

  start() {
    this.audio.init();
    this._startTitle();
    this._loop(0);
  }

  _loop(ts) {
    this.animFrame = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min((ts - this.lastTime) / 16.67, 3);
    this.lastTime = ts;
    this._update(dt);
    this._draw();
  }

  _update(dt) {
    if (this.state === STATES.TITLE) {
      this.bgScroll += 0.5;
      this.groundScroll += 1;
      this.bird.hover();
    } else if (this.state === STATES.READY) {
      this.bgScroll += 0.5;
      this.groundScroll += 1;
      this.bird.hover();
    } else if (this.state === STATES.PLAYING) {
      this.speed += SPEED_INCREMENT;
      this.bgScroll += this.speed * 0.4;
      this.groundScroll += this.speed;

      this.bird.update();
      this.pipes.update(this.speed);

      const gained = this.pipes.checkScore(this.bird.x + 17);
      if (gained > 0) {
        this.score += gained;
        this.audio.playPoint();
      }

      const bounds = this.bird.getBounds();
      if (this.pipes.checkCollision(bounds) || this.bird.hitGround() || this.bird.hitCeiling()) {
        this._triggerGameOver();
      }

      if (this.flashTimer > 0) this.flashTimer--;
    } else if (this.state === STATES.GAME_OVER) {
      this.groundScroll += 0.5;
      if (this.flashTimer > 0) this.flashTimer--;
    }
  }

  _draw() {
    const r = this.renderer;
    const ctx = r.ctx;
    const scale = r.scale;
    const offX = (r.canvas.width - GAME_W * scale) / 2;
    const offY = (r.canvas.height - GAME_H * scale) / 2;

    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, r.canvas.width, r.canvas.height);
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;

    if (this.flashTimer > 0 && this.state === STATES.GAME_OVER) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, GAME_W, GAME_H);
      ctx.restore();
      return;
    }

    r.drawBackground(this.bgScroll);
    r.drawPipes(this.pipes.pipes);
    r.drawGround(this.groundScroll);
    r.drawBird(this.bird);

    if (this.state === STATES.TITLE) {
      r.drawTitleScreen(this.leaderboard.bestScore, this.leaderboard.getTop(5));
    } else if (this.state === STATES.READY) {
      r.drawReadyScreen();
    } else if (this.state === STATES.PLAYING) {
      r.drawScore(this.score);
    } else if (this.state === STATES.GAME_OVER) {
      r.drawGameOver(this.score, this.leaderboard.bestScore, this.leaderboard.getTop(5));
    }

    r.drawMuteButton(this._muted || false);
    ctx.restore();
  }
}
