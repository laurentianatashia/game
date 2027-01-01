import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class Snackmancer extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-snackmancer', 15);
    this.setDisplaySize(108, 144);
  }
  update(time, delta) {
    if (!this.alive) return;
    const player = this.scene.player;
    if (!player) return;
    const dir = player.x < this.x ? -1 : 1;
    this.setVelocityX(dir * 90);
  }
}
