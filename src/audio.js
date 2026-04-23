export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.initialized = false;
    this.bgScheduler = null;
    this.bgTime = 0;
    this.bgNoteIndex = 0;
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio unavailable');
    }
  }

  _resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _tone(freq, type, startT, dur, vol = 0.3, freqEnd = null) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startT);
    if (freqEnd) osc.frequency.linearRampToValueAtTime(freqEnd, startT + dur);
    gain.gain.setValueAtTime(vol, startT);
    gain.gain.exponentialRampToValueAtTime(0.001, startT + dur);
    osc.start(startT);
    osc.stop(startT + dur + 0.01);
  }

  _noise(startT, dur, vol = 0.4) {
    if (!this.ctx || this.muted) return;
    const samples = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, samples, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startT);
    gain.gain.exponentialRampToValueAtTime(0.001, startT + dur);
    src.connect(gain);
    gain.connect(this.masterGain);
    src.start(startT);
    src.stop(startT + dur + 0.01);
  }

  playFlap() {
    if (!this.ctx || this.muted) return;
    this._resume();
    const t = this.ctx.currentTime;
    this._tone(440, 'square', t, 0.08, 0.18, 520);
  }

  playPoint() {
    if (!this.ctx || this.muted) return;
    this._resume();
    const t = this.ctx.currentTime;
    this._tone(660, 'square', t, 0.1, 0.3);
    this._tone(880, 'square', t + 0.1, 0.12, 0.3);
    this._tone(1100, 'square', t + 0.22, 0.15, 0.25);
  }

  playCrash() {
    if (!this.ctx || this.muted) return;
    this._resume();
    const t = this.ctx.currentTime;
    this._noise(t, 0.35, 0.5);
    this._tone(300, 'sawtooth', t, 0.15, 0.3, 80);
    this._tone(180, 'sawtooth', t + 0.12, 0.15, 0.25, 60);
  }

  startBgMusic() {
    if (!this.ctx || this.muted) return;
    this._resume();
    this._stopBgScheduler();
    this.bgNoteIndex = 0;
    this.bgTime = this.ctx.currentTime + 0.05;
    this._scheduleBgNotes();
  }

  _stopBgScheduler() {
    if (this.bgScheduler) {
      clearInterval(this.bgScheduler);
      this.bgScheduler = null;
    }
  }

  _scheduleBgNotes() {
    const MELODY = [
      [523, 0.15], [523, 0.15], [659, 0.15], [523, 0.15],
      [784, 0.3], [698, 0.15], [659, 0.15], [587, 0.3],
      [523, 0.15], [523, 0.15], [659, 0.15], [523, 0.15],
      [523, 0.15], [466, 0.15], [494, 0.3], [0, 0.15],
    ];
    const BASS = [
      [261, 0.3], [0, 0.3], [196, 0.3], [0, 0.3],
      [261, 0.3], [0, 0.3], [196, 0.3], [0, 0.3],
    ];

    const LOOK_AHEAD = 0.3;
    const scheduleStep = () => {
      if (!this.ctx || this.muted) return;
      while (this.bgTime < this.ctx.currentTime + LOOK_AHEAD) {
        const [freq, dur] = MELODY[this.bgNoteIndex % MELODY.length];
        if (freq > 0) this._tone(freq, 'square', this.bgTime, dur * 0.8, 0.12);
        const bassIdx = Math.floor(this.bgNoteIndex / 2) % BASS.length;
        const [bFreq, bDur] = BASS[bassIdx];
        if (bFreq > 0 && this.bgNoteIndex % 2 === 0) {
          this._tone(bFreq, 'triangle', this.bgTime, bDur * 0.9, 0.08);
        }
        this.bgTime += dur;
        this.bgNoteIndex++;
      }
    };

    scheduleStep();
    this.bgScheduler = setInterval(scheduleStep, 100);
  }

  stopBgMusic() {
    this._stopBgScheduler();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.5;
    }
    if (this.muted) {
      this.stopBgMusic();
    } else if (this.initialized) {
      this._resume();
      this.startBgMusic();
    }
    return this.muted;
  }
}
