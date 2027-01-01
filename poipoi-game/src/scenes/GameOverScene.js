import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  init(data) { this.score = data.score || 0; this.stageId = data.stageId; this.character = data.character || 'hikari'; }

  create() {
    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.85).setOrigin(0, 0);
    this.add.text(cx, 150, t('gameover.title'), { fontSize: '64px', color: '#f44', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(cx, 250, t('gameover.snacks', { count: Math.floor(this.score / 100) }), { fontSize: '28px', color: '#fff' }).setOrigin(0.5);

    const retryBtn = this.add.text(cx, 350, t('gameover.retry'), {
      fontSize: '32px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', () => {
      this.scene.start('Game', { stageId: this.stageId, character: this.character });
    });

    const menuBtn = this.add.text(cx, 420, t('gameover.menu'), {
      fontSize: '28px', color: '#fff', backgroundColor: '#555', padding: { x: 24, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => this.scene.start('Menu'));
  }
}
