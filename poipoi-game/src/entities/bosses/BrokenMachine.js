import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

export class BrokenMachine extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-broken-machine', 12);
    this.setDisplaySize(132, 120);
  }
  update(time, delta) {
    if (!this.alive) return;
    // stationary boss
    this.setVelocityX(0);
  }
}
