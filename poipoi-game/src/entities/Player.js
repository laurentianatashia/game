import Phaser from 'phaser';

const SPEED = 200;
const ACCEL = 1200;
const JUMP_VELOCITY = -420;
const HURT_DURATION = 1500;
const INVINCIBLE_DURATION = 1500;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, character) {
    super(scene, x, y, `${character}-idle`);
    this.character = character;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.setBounce(0.1);
    this.setMaxVelocity(SPEED, 600);
    this.setDragX(800);

    this.lives = 3;
    this.isHurt = false;
    this.invincibleUntil = 0;
    this.snacksCollected = 0;
  }

  update(time, delta, cursors, jumpBtn) {
    if (this.isHurt) {
      this._blink(time);
      return;
    }

    const onGround = this.body.blocked.down || this.body.touching.down;
    const moveDir = (cursors.left.isDown ? -1 : 0) + (cursors.right.isDown ? 1 : 0);
    this._handleMove(moveDir);
    this._handleJump(onGround, jumpBtn);
    this._updateAnim(onGround);
  }

  _handleMove(dir) {
    if (dir !== 0) {
      this.setAccelerationX(dir * ACCEL);
      this.setFlipX(dir < 0);
    } else {
      this.setAccelerationX(0);
    }
  }

  _handleJump(onGround, jumpBtn) {
    const jumpPressed = jumpBtn.isDown;
    if (jumpPressed && onGround) {
      this.setVelocityY(JUMP_VELOCITY);
    }
    if (!jumpPressed && this.body.velocity.y < -100) {
      this.setVelocityY(this.body.velocity.y * 0.5);
    }
  }

  _updateAnim(onGround) {
    const moving = Math.abs(this.body.velocity.x) > 10;
    if (!onGround) {
      this.setTexture(`${this.character}-jump`);
    } else if (this.isHurt) {
      this.setTexture(`${this.character}-hurt`);
    } else if (moving) {
      const frameIdx = Math.floor(this.scene.time.now / 125) % 3;
      this.setTexture(`${this.character}-walk-${frameIdx + 1}`);
    } else {
      this.setTexture(`${this.character}-idle`);
    }
  }

  hit() {
    if (this.isHurt || this.scene.time.now < this.invincibleUntil) return false;
    this.lives--;
    this.isHurt = true;
    this.invincibleUntil = this.scene.time.now + INVINCIBLE_DURATION;
    this.scene.time.delayedCall(HURT_DURATION, () => { this.isHurt = false; });
    this.setVelocityY(-300);
    this.setVelocityX(this.body.velocity.x < 0 ? 200 : -200);
    return true;
  }

  _blink(time) {
    this.alpha = Math.floor(time / 100) % 2 === 0 ? 0.3 : 1;
  }

  healVisual() {
    this.alpha = 1;
  }
}
