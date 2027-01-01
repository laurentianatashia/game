import Phaser from 'phaser';
import { BaseBoss } from './BaseBoss.js';

const MOVE_SPEED = 60;
const CHARGE_SPEED = 250;
const SEED_THROW_INTERVAL = 2000;

export class KingWeed extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss-king-weed', 8);
    this.setDisplaySize(144, 144);
    this.startX = x;
    this.phase = 'idle';
    this.phaseStart = scene.time.now;
    this.phaseTimer = scene.time.addEvent({
      delay: 3000, callback: () => this._pickPhase(), loop: true
    });
    this.seedTimer = scene.time.addEvent({
      delay: SEED_THROW_INTERVAL, callback: () => this._throwSeeds(), loop: true
    });
  }

  _pickPhase() {
    const choices = ['idle', 'charge', 'jump'];
    this.phase = Phaser.Utils.Array.GetRandom(choices);
    this.phaseStart = this.scene.time.now;
    if (this.phase === 'jump') {
      this.setVelocityY(-500);
    }
  }

  update(time, delta) {
    if (!this.alive) return;
    const elapsed = time - (this.phaseStart || time);
    const player = this.scene.player;

    if (this.phase === 'idle') {
      const dir = player.x < this.x ? -1 : 1;
      this.setVelocityX(dir * MOVE_SPEED);
    } else if (this.phase === 'charge') {
      const dir = player.x < this.x ? -1 : 1;
      this.setVelocityX(dir * CHARGE_SPEED);
      if (elapsed > 1500) this.phase = 'idle';
    } else if (this.phase === 'jump') {
      if (this.body.blocked.down || this.body.touching.down) {
        this.phase = 'idle';
      }
    }
  }

  _throwSeeds() {
    if (!this.alive) return;
    const player = this.scene.player;
    if (!player) return;
    for (let i = -1; i <= 1; i++) {
      const seed = this.scene.physics.add.image(this.x, this.y - 40, 'enemy-weed');
      seed.setDisplaySize(24, 24);
      seed.setTint(0x88cc66);
      const angle = Math.atan2(player.y - seed.y, player.x - seed.x) + (i * 0.2);
      const speed = 200;
      seed.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      this.scene.time.delayedCall(3000, () => seed.destroy());
    }
  }
}
