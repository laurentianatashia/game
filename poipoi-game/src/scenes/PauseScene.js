import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.7).setOrigin(0, 0);

    this.add.text(cx, 100, 'PAUSED', { fontSize: '48px', color: '#fff' }).setOrigin(0.5);

    const resumeBtn = this.makeButton(cx, 220, t('pause.resume'), () => {
      this.scene.stop();
      this.scene.resume('Game');
    });
    const restartBtn = this.makeButton(cx, 290, t('pause.restart'), () => {
      this.scene.stop();
      this.scene.get('Game').scene.restart();
    });
    const quitBtn = this.makeButton(cx, 360, t('pause.quit'), () => {
      this.scene.stop('Game');
      this.scene.stop('HUD');
      this.scene.start('Menu');
    });

    this.input.keyboard.once('keydown-ESC', () => resumeBtn.emit('pointerdown'));
    this.input.keyboard.once('keydown-P', () => resumeBtn.emit('pointerdown'));
  }

  makeButton(x, y, label, onClick) {
    const btn = this.add.text(x, y, label, {
      fontSize: '28px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', onClick);
    return btn;
  }
}
