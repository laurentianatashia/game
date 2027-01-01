import Phaser from 'phaser';

export class BaseBoss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, spriteKey, maxHp = 8) {
    super(scene, x, y, spriteKey);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.hp = maxHp;
    this.maxHp = maxHp;
    this.alive = true;
  }

  takeHit() {
    if (!this.alive) return false;
    this.hp--;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3, duration: 80,
      yoyo: true, repeat: 1
    });
    if (this.hp <= 0) this._die();
    return true;
  }

  _die() {
    this.alive = false;
    this.scene.tweens.add({
      targets: this,
      alpha: 0, scaleX: 1.5, scaleY: 1.5,
      angle: 360,
      duration: 800,
      onComplete: () => {
        this.scene.events.emit('boss-defeated');
        this.destroy();
      }
    });
  }

  update(time, delta) { /* override */ }
}
