const STORAGE_KEY = 'poipoi-game:muted';

export class AudioManager {
  constructor(scene) {
    this.scene = scene;
    this.muted = this._loadMuted();
    this.unlocked = false;
    this._bgmKey = null;
  }

  unlock() {
    if (this.unlocked) return;
    if (this.scene.sound && this.scene.sound.context) {
      if (this.scene.sound.context.state === 'suspended') {
        this.scene.sound.context.resume();
      }
    }
    this.unlocked = true;
  }

  playBgm(key, volume = 0.5) {
    if (!key) return;
    this._bgmKey = key;
    if (this.muted) return;
    this.scene.sound.stopAll();
    this.scene.sound.play(key, { loop: true, volume });
  }

  stopBgm() {
    if (this._bgmKey) this.scene.sound.stopByKey(this._bgmKey);
  }

  playSfx(key, volume = 1) {
    if (this.muted || !key) return;
    this.scene.sound.play(key, { volume });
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
