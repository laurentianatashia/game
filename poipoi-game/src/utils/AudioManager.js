import { ASSETS } from '../data/assets.js';

const STORAGE_KEY = 'poipoi-game:muted';

export class AudioManager {
  constructor(scene) {
    this.scene = scene;
    this.muted = this._loadMuted();
    this.unlocked = false;
    this._bgmKey = null;
    this._audioLoaded = false;
  }

  unlock() {
    if (this.unlocked) return;
    // Load audio lazily on first user interaction (browser audio policy)
    this._ensureAudioLoaded();
    if (this.scene.sound && this.scene.sound.context) {
      if (this.scene.sound.context.state === 'suspended') {
        this.scene.sound.context.resume();
      }
    }
    this.unlocked = true;
  }

  _ensureAudioLoaded() {
    if (this._audioLoaded) return;
    if (!this.scene.cache.audio.exists('jingle') && ASSETS.audio.jingle) {
      try {
        this.scene.load.audio('jingle', ASSETS.audio.jingle);
        this.scene.load.start(); // start any pending loads
      } catch (e) {
        console.warn('[AudioManager] Failed to load audio:', e);
      }
    }
    this._audioLoaded = true;
  }

  playBgm(key, volume = 0.5) {
    if (!key) return;
    this._bgmKey = key;
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return; // audio not loaded yet
    try {
      this.scene.sound.stopAll();
      this.scene.sound.play(key, { loop: true, volume });
    } catch (e) {
      console.warn('[AudioManager] Failed to play BGM:', e);
    }
  }

  stopBgm() {
    if (this._bgmKey) this.scene.sound.stopByKey(this._bgmKey);
  }

  playSfx(key, volume = 1) {
    if (this.muted || !key) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch (e) {}
  }

  toggleMute() {
    this.muted = !this.muted;
    this._saveMuted();
    if (this.muted) {
      this.scene.sound.volume = 0;
    } else {
      this.scene.sound.volume = 1;
      if (this._bgmKey) this.playBgm(this._bgmKey);
    }
    return this.muted;
  }

  _loadMuted() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  _saveMuted() {
    try {
      localStorage.setItem(STORAGE_KEY, String(this.muted));
    } catch (e) { /* ignore */ }
  }
}
