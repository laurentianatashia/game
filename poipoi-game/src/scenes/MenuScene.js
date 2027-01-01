import Phaser from 'phaser';
import { t, getLocale, setLocale } from '../data/i18n.js';
import { AudioManager } from '../utils/AudioManager.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const cx = this.scale.width / 2;

    // background
    if (this.textures.exists('strawberry')) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'strawberry').setOrigin(0, 0);
    } else {
      this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0xff66b3).setOrigin(0, 0);
    }

    this.add.text(cx, 120, 'POIPOI', { fontSize: '72px', color: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5);
    this.add.text(cx, 180, 'Cereal Bar Adventure', { fontSize: '28px', color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);

    if (this.textures.exists('logo')) {
      this.add.image(cx, 240, 'logo').setDisplaySize(200, 70);
    }

    // Audio
    this.audio = new AudioManager(this);
    this.input.once('pointerdown', () => this.audio.unlock());
    this.input.keyboard.once('keydown-SPACE', () => this.audio.unlock());

    // Start button
    const startBtn = this.add.text(cx, 360, t('menu.start'), {
      fontSize: '40px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 32, y: 12 }, stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setStyle({ backgroundColor: '#ff3388' }));
    startBtn.on('pointerout', () => startBtn.setStyle({ backgroundColor: '#ff66b3' }));
    startBtn.on('pointerdown', () => {
      this.audio.unlock();
      this.scene.start('CharacterSelect');
    });

    // Language toggle
    const langText = this.add.text(cx, 440, `${t('menu.language')}: ${getLocale().toUpperCase()}`, {
      fontSize: '20px', color: '#fff', backgroundColor: '#000a', padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    langText.on('pointerdown', () => {
      const next = getLocale() === 'en' ? 'id' : 'en';
      setLocale(next);
      langText.setText(`${t('menu.language')}: ${getLocale().toUpperCase()}`);
      startBtn.setText(t('menu.start'));
    });

    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('CharacterSelect'));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('CharacterSelect'));
  }
}
