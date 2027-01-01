import Phaser from 'phaser';

export class Snack extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, variant) {
    super(scene, x, y, `snack-${variant}`);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDisplaySize(40, 60);
    this.variant = variant;
    this.collected = false;

    scene.tweens.add({
      targets: this,
      y: y - 8,
      duration: 800,
      ease: 'Sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }

  collect() {
    if (this.collected) return false;
    this.collected = true;
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.5, scaleY: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => this.destroy()
    });
    return true;
  }
}
