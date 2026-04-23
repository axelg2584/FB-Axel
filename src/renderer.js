import { GAME_W, GAME_H, GROUND_Y, GROUND_H, PIPE_W, BIRD_W, BIRD_H, COLORS } from './constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;
    this.bgScroll = 0;
    this.groundScroll = 0;
    this._buildClouds();
  }

  _buildClouds() {
    this.clouds = [
      { x: 40, y: 60, w: 80, h: 30 },
      { x: 160, y: 40, w: 60, h: 22 },
      { x: 220, y: 80, w: 90, h: 28 },
    ];
  }

  resize(w, h) {
    const scaleX = w / GAME_W;
    const scaleY = h / GAME_H;
    this.scale = Math.min(scaleX, scaleY);
    this.canvas.width = w;
    this.canvas.height = h;
  }

  _begin() {
    const ctx = this.ctx;
    const offX = (this.canvas.width - GAME_W * this.scale) / 2;
    const offY = (this.canvas.height - GAME_H * this.scale) / 2;
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.translate(offX, offY);
    ctx.scale(this.scale, this.scale);
    ctx.imageSmoothingEnabled = false;
  }

  _end() {
    this.ctx.restore();
  }

  drawBackground(scrollX) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, '#4ec0ca');
    grad.addColorStop(1, '#89d9e8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_W, GROUND_Y);

    for (const cloud of this.clouds) {
      const cx = ((cloud.x - scrollX * 0.3) % (GAME_W + 120) + GAME_W + 120) % (GAME_W + 120) - 60;
      this._drawCloud(cx, cloud.y, cloud.w, cloud.h);
    }
  }

  _drawCloud(x, y, w, h) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const bw = Math.floor(w / 4);
    ctx.fillRect(x + bw, y + Math.floor(h * 0.4), w - bw * 2, Math.ceil(h * 0.6));
    ctx.fillRect(x + bw * 0.5, y + Math.floor(h * 0.2), Math.floor(w * 0.55), h);
    ctx.fillRect(x + Math.floor(w * 0.4), y, Math.floor(w * 0.45), h);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x, y + Math.floor(h * 0.5), bw, Math.ceil(h * 0.5));
    ctx.fillRect(x + w - bw, y + Math.floor(h * 0.5), bw, Math.ceil(h * 0.5));
  }

  drawGround(scrollX) {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, GROUND_Y, GAME_W, GROUND_H);
    ctx.fillStyle = COLORS.groundDark;
    ctx.fillRect(0, GROUND_Y + 16, GAME_W, GROUND_H - 16);
    ctx.fillStyle = COLORS.grassTop;
    ctx.fillRect(0, GROUND_Y, GAME_W, 6);

    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    const tileW = 24;
    const offset = Math.floor(scrollX % tileW);
    for (let x = -offset; x < GAME_W; x += tileW) {
      ctx.fillRect(x, GROUND_Y + 20, 1, 14);
    }
  }

  drawPipes(pipes) {
    for (const pipe of pipes) {
      this._drawPipe(pipe.x, 0, pipe.topH, true);
      this._drawPipe(pipe.x, pipe.bottomY, GROUND_Y - pipe.bottomY, false);
    }
  }

  _drawPipe(x, y, height, isTop) {
    const ctx = this.ctx;
    const CAP_H = 26;
    const CAP_OVERHANG = 6;

    ctx.fillStyle = COLORS.pipeBody;
    ctx.fillRect(x + 4, y, PIPE_W - 8, height);

    ctx.fillStyle = COLORS.pipeLight;
    ctx.fillRect(x + 6, y, 8, height);

    ctx.fillStyle = COLORS.pipeDark;
    ctx.fillRect(x + PIPE_W - 12, y, 8, height);
    ctx.fillRect(x + 4, y, 4, height);

    const capY = isTop ? y + height - CAP_H : y;
    ctx.fillStyle = COLORS.pipeCap;
    ctx.fillRect(x - CAP_OVERHANG, capY, PIPE_W + CAP_OVERHANG * 2, CAP_H);

    ctx.fillStyle = COLORS.pipeLight;
    ctx.fillRect(x - CAP_OVERHANG + 2, capY + 2, 10, CAP_H - 4);

    ctx.fillStyle = COLORS.pipeDark;
    ctx.fillRect(x + PIPE_W + CAP_OVERHANG - 12, capY, 12, CAP_H);
    ctx.fillRect(x - CAP_OVERHANG, capY, 4, CAP_H);

    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fillRect(x - CAP_OVERHANG, isTop ? capY : capY + CAP_H - 4, PIPE_W + CAP_OVERHANG * 2, 4);
  }

  drawBird(bird) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(bird.x + BIRD_W / 2, bird.y + BIRD_H / 2);
    ctx.rotate((bird.rotation * Math.PI) / 180);
    ctx.translate(-BIRD_W / 2, -BIRD_H / 2);

    const frame = bird.flapFrame;
    const wingY = frame === 0 ? 8 : frame === 1 ? 14 : 4;

    ctx.fillStyle = COLORS.birdWing;
    ctx.fillRect(6, wingY, 14, 8);
    ctx.fillStyle = '#c87800';
    ctx.fillRect(6, wingY + 6, 14, 2);

    ctx.fillStyle = COLORS.birdYellow;
    ctx.fillRect(4, 6, 24, 14);
    ctx.fillRect(8, 4, 18, 18);
    ctx.fillRect(10, 2, 14, 22);

    ctx.fillStyle = '#e6a800';
    ctx.fillRect(8, 16, 18, 4);

    ctx.fillStyle = COLORS.birdWhite;
    ctx.fillRect(18, 5, 10, 10);
    ctx.fillStyle = COLORS.birdBlack;
    ctx.fillRect(21, 7, 5, 5);
    ctx.fillStyle = COLORS.birdWhite;
    ctx.fillRect(22, 8, 2, 2);

    ctx.fillStyle = COLORS.birdOrange;
    ctx.fillRect(28, 10, 8, 6);
    ctx.fillRect(30, 8, 4, 10);
    ctx.fillStyle = '#cc5500';
    ctx.fillRect(30, 13, 8, 3);

    ctx.restore();
  }

  drawScore(score) {
    const ctx = this.ctx;
    const text = String(score);
    ctx.font = 'bold 32px monospace';
    ctx.fillStyle = COLORS.uiShadow;
    ctx.textAlign = 'center';
    ctx.fillText(text, GAME_W / 2 + 2, 60 + 2);
    ctx.fillStyle = COLORS.uiText;
    ctx.fillText(text, GAME_W / 2, 60);
  }

  drawTitleScreen(bestScore, leaderboard) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(20, 30, GAME_W - 40, 100);
    this._pixelBorder(20, 30, GAME_W - 40, 100);

    ctx.font = 'bold 28px monospace';
    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'center';
    ctx.strokeStyle = COLORS.uiShadow;
    ctx.lineWidth = 4;
    ctx.strokeText('FLAPPY', GAME_W / 2, 68);
    ctx.fillText('FLAPPY', GAME_W / 2, 68);
    ctx.strokeText('BIRD', GAME_W / 2, 100);
    ctx.fillText('BIRD', GAME_W / 2, 100);

    if (bestScore > 0) {
      ctx.font = '11px monospace';
      ctx.fillStyle = COLORS.uiText;
      ctx.fillText(`BEST: ${bestScore}`, GAME_W / 2, 120);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(20, 148, GAME_W - 40, 24);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#ffff88';
    ctx.fillText('TAP OR PRESS SPACE TO START', GAME_W / 2, 164);

    if (leaderboard.length > 0) {
      this._drawLeaderboard(leaderboard, 200);
    }
  }

  drawReadyScreen() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(30, 120, GAME_W - 60, 40);
    this._pixelBorder(30, 120, GAME_W - 60, 40);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = COLORS.uiText;
    ctx.strokeStyle = COLORS.uiShadow;
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';
    ctx.strokeText('GET READY!', GAME_W / 2, 147);
    ctx.fillText('GET READY!', GAME_W / 2, 147);

    ctx.font = '9px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('TAP TO FLAP', GAME_W / 2, 178);
  }

  drawGameOver(score, bestScore, leaderboard) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    ctx.fillStyle = 'rgba(30,10,10,0.85)';
    ctx.fillRect(16, 100, GAME_W - 32, 90);
    this._pixelBorder(16, 100, GAME_W - 32, 90);

    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = '#ff4444';
    ctx.strokeStyle = '#800000';
    ctx.lineWidth = 4;
    ctx.textAlign = 'center';
    ctx.strokeText('GAME OVER', GAME_W / 2, 132);
    ctx.fillText('GAME OVER', GAME_W / 2, 132);

    ctx.font = '11px monospace';
    ctx.fillStyle = COLORS.uiText;
    ctx.fillText(`SCORE: ${score}`, GAME_W / 2, 158);
    ctx.fillStyle = COLORS.scoreYellow;
    ctx.fillText(`BEST:  ${bestScore}`, GAME_W / 2, 176);

    if (leaderboard.length > 0) {
      this._drawLeaderboard(leaderboard, 210);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(40, GROUND_Y - 50, GAME_W - 80, 30);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#ffff88';
    ctx.fillText('TAP OR PRESS SPACE TO RESTART', GAME_W / 2, GROUND_Y - 30);
  }

  _drawLeaderboard(entries, startY) {
    const ctx = this.ctx;
    const panelH = entries.length * 18 + 28;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(20, startY, GAME_W - 40, panelH);
    this._pixelBorder(20, startY, GAME_W - 40, panelH);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = COLORS.scoreYellow;
    ctx.textAlign = 'center';
    ctx.fillText('- TOP SCORES -', GAME_W / 2, startY + 14);

    ctx.font = '9px monospace';
    entries.forEach((entry, i) => {
      const y = startY + 28 + i * 18;
      const medal = i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : COLORS.uiText;
      ctx.fillStyle = medal;
      ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}.`, 32, y);
      ctx.fillText(String(entry.score).padStart(4, ' '), 52, y);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.textAlign = 'right';
      ctx.fillText(entry.date, GAME_W - 32, y);
    });
    ctx.textAlign = 'center';
  }

  _pixelBorder(x, y, w, h) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillRect(x + w - 2, y, 2, h);
  }

  drawMuteButton(muted) {
    const ctx = this.ctx;
    const bx = GAME_W - 34;
    const by = 8;
    const bw = 26;
    const bh = 20;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(bx, by, bw, bh);
    this._pixelBorder(bx, by, bw, bh);
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = muted ? '#ff6666' : '#aaffaa';
    ctx.fillText(muted ? 'MUT' : 'SND', bx + bw / 2, by + 14);
  }

  render(state) {
    this._begin();
    state.draw(this);
    this._end();
  }
}
