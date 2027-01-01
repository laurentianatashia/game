import Phaser from 'phaser';

const FLY_SPEED = 100;
const BOB_HEIGHT = 30;
const SHOOT_INTERVAL = 2500;

export class Cloud extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy-cloud');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(64, 48);
    this.setGravityY(-200);
    this.alive = true;
    this.startX = x;
    this.startY = y;
    this.dir = 1;
    this.shootTimer = scene.time.addEvent({
      delay: SHOOT_INTERVAL,
      callback: () => this._shoot(),
      loop: true
    });
  }

  update(time, delta) {
    if (!this.alive) return;
    this.x += this.dir * FLY_SPEED * (delta / 1000);
    this.y = this.startY + Math.sin(time / 500) * BOB_HEIGHT;
    if (Math.abs(this.x - this.startX) > 150) this.dir *= -1;
    this.setFlipX(this.dir < 0);
  }

  _shoot() {
    if (!this.alive || !this.scene.player) return;
    const bolt = this.scene.physics.add.image(this.x, this.y + 20, 'enemy-cloud-bolt');
    bolt.setDisplaySize(16, 32);
    bolt.setVelocity(0, 300);
    bolt.body.setAllowGravity(false);
    this.scene.time.delayedCall(3000, () => bolt.destroy());
  }

  defeat() {
    if (!this.alive) return;
    this.alive = false;
    if (this.shootTimer) this.shootTimer.remove();
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleX: 0, scaleY: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
  }
}
