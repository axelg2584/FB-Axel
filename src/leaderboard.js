const STORAGE_KEY = 'flappyLeaderboard';
const MAX_ENTRIES = 10;

export class Leaderboard {
  constructor() {
    this.entries = [];
    this.bestScore = 0;
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        this.entries = data.entries || [];
        this.bestScore = data.bestScore || 0;
      }
    } catch (e) {
      this.entries = [];
      this.bestScore = 0;
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        entries: this.entries,
        bestScore: this.bestScore,
      }));
    } catch (e) {}
  }

  addScore(score) {
    if (score <= 0) return;
    const entry = {
      score,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
    this.entries.push(entry);
    this.entries.sort((a, b) => b.score - a.score);
    this.entries = this.entries.slice(0, MAX_ENTRIES);
    if (score > this.bestScore) this.bestScore = score;
    this.save();
  }

  getTop(n = 5) {
    return this.entries.slice(0, n);
  }
}
