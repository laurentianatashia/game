import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ScoreStore } from '../src/utils/ScoreStore.js';

describe('ScoreStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with score 0', () => {
    const store = new ScoreStore();
    expect(store.current).toBe(0);
  });

  it('adds points when snack collected', () => {
    const store = new ScoreStore();
    store.addSnack();
    expect(store.current).toBe(100);
  });

  it('adds stage complete bonus', () => {
    const store = new ScoreStore();
    store.completeStage(3);
    expect(store.current).toBe(3000);
  });

  it('persists high score to localStorage', () => {
    const store = new ScoreStore();
    store.addSnack();
    store.addSnack();
    store.saveHighScore();
    expect(localStorage.getItem('poipoi-game:high-score')).toBe('200');
  });

  it('returns saved high score', () => {
    localStorage.setItem('poipoi-game:high-score', '500');
    const store = new ScoreStore();
    expect(store.highScore).toBe(500);
  });

  it('isHighScore returns true when current beats saved', () => {
    localStorage.setItem('poipoi-game:high-score', '100');
    const store = new ScoreStore();
    store.addSnack();
    expect(store.isHighScore()).toBe(false);
    store.addSnack();
    expect(store.isHighScore()).toBe(true);
  });

  it('resets current score on newGame', () => {
    const store = new ScoreStore();
    store.addSnack();
    store.addSnack();
    store.newGame();
    expect(store.current).toBe(0);
  });

  it('handles missing localStorage gracefully', () => {
    const originalGetItem = Storage.prototype.getItem;
    Storage.prototype.getItem = vi.fn(() => { throw new Error('blocked'); });
    const store = new ScoreStore();
    expect(store.highScore).toBe(0);
    Storage.prototype.getItem = originalGetItem;
  });

  it('setCurrentFromSnacks sets score from snack count', () => {
    const store = new ScoreStore();
    store.setCurrentFromSnacks(5);
    expect(store.current).toBe(500);
  });
});
