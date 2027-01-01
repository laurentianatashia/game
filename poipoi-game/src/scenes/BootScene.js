import Phaser from 'phaser';
import { ASSETS } from '../data/assets.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    // Error handling
    this.load.on('loaderror', (file) => {
      console.error('[BootScene] Asset failed to load:', file.key, file.src);
    });
    this.load.on('complete', () => {
      console.log('[BootScene] All assets loaded. Starting Menu scene.');
    });

    // Logo (drawn procedurally if asset missing)
    if (ASSETS.ui.logo) {
      this.load.image('logo', ASSETS.ui.logo);
    }

    const barW = 400;
    const barH = 24;
    const barBg = this.add.rectangle(cx, cy + 60, barW, barH, 0x333333).setOrigin(0.5);
    const barFill = this.add.rectangle(cx - barW / 2, cy + 60, 0, barH, 0xff66b3).setOrigin(0, 0.5);

    this.load.on('progress', (value) => {
      barFill.width = barW * value;
    });

    // Characters
    for (const char of Object.keys(ASSETS.characters)) {
      for (const [pose, path] of Object.entries(ASSETS.characters[char])) {
        if (path) this.load.image(`${char}-${pose}`, path);
      }
    }

    // Snacks
    for (const [key, path] of Object.entries(ASSETS.snacks)) {
      this.load.image(`snack-${key}`, path);
    }

    // Enemies
    for (const [key, path] of Object.entries(ASSETS.enemies)) {
      this.load.image(`enemy-${key}`, path);
    }

    // Bosses
    for (const [key, path] of Object.entries(ASSETS.bosses)) {
      this.load.image(`boss-${key}`, path);
    }

    // Tilesets & backgrounds
    for (const [key, path] of Object.entries(ASSETS.tilesets)) {
      this.load.image(`tileset-${key}`, path);
    }
    for (const [key, path] of Object.entries(ASSETS.backgrounds)) {
      this.load.image(key, path);
    }

    // UI
    for (const [key, path] of Object.entries(ASSETS.ui)) {
      if (path && key !== 'logo') this.load.image(`ui-${key}`, path);
    }

    // Audio - skip for now to test if it's blocking the boot
    // if (ASSETS.audio.jingle) {
    //   this.load.audio('jingle', ASSETS.audio.jingle);
    // }

    // Force start Menu after 3 seconds regardless of load state (safety net)
    this.time.delayedCall(3000, () => {
      if (this.scene.isActive('Boot')) {
        console.warn('[BootScene] Forced start Menu after 3s timeout');
        this.scene.start('Menu');
      }
    });
  }

  create() {
    this.scene.start('Menu');
  }
}
