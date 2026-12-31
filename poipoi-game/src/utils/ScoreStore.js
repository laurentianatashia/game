const STORAGE_KEY = 'poipoi-game:high-score';
const SNACK_POINTS = 100;
const STAGE_BONUS_PER_LIFE = 1000;

export class ScoreStore {
  constructor() {
    this._current = 0;
    this._highScore = this._loadHighScore();
  }

  get current() {
    return this._current;
  }

  get highScore() {
    return this._highScore;
  }

  addSnack() {
    this._current += SNACK_POINTS;
  }

  completeStage(remainingLives) {
    this._current += STAGE_BONUS_PER_LIFE * remainingLives;
  }

  isHighScore() {
    return this._current > this._highScore;
  }

  saveHighScore() {
    if (!this.isHighScore()) return;
    try {
      localStorage.setItem(STORAGE_KEY, String(this._current));
      this._highScore = this._current;
    } catch (e) {
      // localStorage unavailable — fail silently
    }
  }

  newGame() {
    this._current = 0;
  }

  setCurrentFromSnacks(count) {
    this._current = count * SNACK_POINTS;
  }

  _loadHighScore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const n = parseInt(raw, 10);
      return Number.isFinite(n) ? n : 0;
    } catch (e) {
      return 0;
    }
  }
}
