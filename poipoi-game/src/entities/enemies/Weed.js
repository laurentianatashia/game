import Phaser from 'phaser';

const PATROL_SPEED = 80;
const PATROL_RANGE = 200;

export class Weed extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy-weed');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(48, 48);
    this.setBounce(0);
    this.setCollideWorldBounds(true);
    this.startX = x;
    this.dir = 1;
    this.alive = true;
  }

  update() {
    if (!this.alive) return;
    this.setVelocityX(this.dir * PATROL_SPEED);
    if (Math.abs(this.x - this.startX) > PATROL_RANGE) this.dir *= -1;
    this.setFlipX(this.dir < 0);
  }

  defeat() {
    if (!this.alive) return;
    this.alive = false;
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleX: 0, scaleY: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
  }
}
