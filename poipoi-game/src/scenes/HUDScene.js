import Phaser from 'phaser';
import { t } from '../data/i18n.js';

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  create() {
    const game = this.scene.get('Game');
    this.livesText = this.add.text(20, 20, '', {
      fontSize: '24px', color: '#fff', backgroundColor: '#000a', padding: { x: 8, y: 4 }
    }).setScrollFactor(0);
    this.snacksText = this.add.text(this.scale.width / 2, 20, '', {
      fontSize: '24px', color: '#fff', backgroundColor: '#000a', padding: { x: 8, y: 4 }
    }).setOrigin(0.5, 0).setScrollFactor(0);

    if (game) {
      game.events.on('snack-collected', () => this.updateSnacks(game.player?.snacksCollected || 0));
      game.events.on('player-hit', () => this.updateLives(game.player?.lives || 0));
    }

    this.updateLives(3);
    this.updateSnacks(0);
  }

  updateLives(lives) {
    const hearts = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    this.livesText.setText(`${t('hud.lives')}: ${hearts}`);
  }

  updateSnacks(count) {
    this.snacksText.setText(`🍪 × ${count}`);
  }
}
