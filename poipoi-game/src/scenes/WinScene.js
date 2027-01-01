import Phaser from 'phaser';
import { t } from '../data/i18n.js';
import { ScoreStore } from '../utils/ScoreStore.js';
import { shareScore } from '../utils/ShareHelper.js';

export class WinScene extends Phaser.Scene {
  constructor() { super('Win'); }

  init(data) {
    this.totalSnacks = data.snacks || 0;
    this.character = data.character;
  }

  create() {
    const store = new ScoreStore();
    store.setCurrentFromSnacks(this.totalSnacks);
    const isBest = store.isHighScore();
    store.saveHighScore();

    const cx = this.scale.width / 2;
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x1a0033).setOrigin(0, 0);

    if (this.textures.exists('castle')) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'castle').setOrigin(0, 0).setAlpha(0.5);
    }

    this.add.text(cx, 80, t('win.title'), { fontSize: '40px', color: '#ffeb3b', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(cx, 180, t('win.total', { count: this.totalSnacks }), { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.add.text(cx, 240, t('win.highscore', { score: store.highScore }), { fontSize: '24px', color: '#aaa' }).setOrigin(0.5);

    if (isBest) {
      this.add.text(cx, 300, t('win.newbest'), { fontSize: '28px', color: '#ff66b3', fontStyle: 'bold' }).setOrigin(0.5);
    }

    const shareBtn = this.add.text(cx, 380, t('win.share'), {
      fontSize: '28px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 24, y: 8 }, stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    shareBtn.on('pointerdown', async () => {
      const result = await shareScore(store.highScore, this.totalSnacks);
      if (result.copied) {
        const toast = this.add.text(cx, 440, t('win.copied'), { fontSize: '20px', color: '#0f0' }).setOrigin(0.5);
        this.time.delayedCall(2000, () => toast.destroy());
      }
    });

    const menuBtn = this.add.text(cx, 460, t('win.menu'), {
      fontSize: '24px', color: '#fff', backgroundColor: '#555', padding: { x: 20, y: 6 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => this.scene.start('Menu'));
  }
}
