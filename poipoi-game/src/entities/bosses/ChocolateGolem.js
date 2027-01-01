import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class ChocolateGolem extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-chocolate-golem', 10);
    this.setDisplaySize(120, 144);
  }
  update(time, delta) {
    if (!this.alive) return;
    const player = this.scene.player;
    if (!player) return;
    // simple chase
    const dir = player.x < this.x ? -1 : 1;
    this.setVelocityX(dir * 70);
  }
}
