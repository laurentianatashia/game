import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { createInput } from '../utils/InputManager.js';
import { getStage, getNextStage, isFinalStage } from '../data/stages.js';
import { AudioManager } from '../utils/AudioManager.js';
import { buildProceduralStage } from './ProceduralStage.js';

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this.stageId = data.stageId || 'strawberry';
    this.character = data.character || 'hikari';
  }

  create() {
    this.stage = getStage(this.stageId);
    this.inputManager = createInput(this);
    this.audio = new AudioManager(this);
    this.audio.unlock();
    this.audio.playBgm('jingle');

    // background
    if (this.textures.exists(this.stage.backgroundKey)) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, this.stage.backgroundKey).setOrigin(0, 0).setScrollFactor(0);
    }

    // build procedural stage
    buildProceduralStage(this, this.stage);

    // player
    this.player = new Player(this, this.stage.spawnPoint.x, this.stage.spawnPoint.y, this.character);

    // colliders
    this.physics.add.collider(this.player, this.groundGroup);
    this.physics.add.collider(this.player, this.platformGroup);
    this.physics.add.collider(this.enemies, this.groundGroup);

    // snack collection
    this.physics.add.overlap(this.player, this.snacks, (_, snack) => {
      if (snack.collect()) {
        this.player.snacksCollected++;
        this.events.emit('snack-collected');
      }
    });

    // enemy collision
    this.physics.add.overlap(this.player, this.enemies, (_, enemy) => {
      const playerAbove = this.player.body.velocity.y > 0 && this.player.body.bottom <= enemy.body.top + 10;
      if (playerAbove) {
        enemy.defeat();
        this.player.setVelocityY(-350);
      } else {
        if (this.player.hit()) {
          this.events.emit('player-hit');
        }
      }
    });

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // HUD
    if (!this.scene.isActive('HUD')) {
      this.scene.launch('HUD');
    }

    this._gameOverSent = false;
    this._bossStarted = false;
  }

  update(time, delta) {
    if (!this.player) return;

    // game over
    if (this.player.lives <= 0 && !this._gameOverSent) {
      this._gameOverSent = true;
      this.scene.stop('HUD');
      this.audio.stopBgm();
      this.scene.start('GameOver', { score: this.player.snacksCollected * 100, stageId: this.stageId, character: this.character });
      return;
    }

    // stage complete → boss
    if (this.player.x >= this.stage.finishX && !this._bossStarted) {
      this._bossStarted = true;
      this.scene.stop('HUD');
      this.audio.stopBgm();
      this.scene.start('Boss', { stageId: this.stageId, character: this.character, snacks: this.player.snacksCollected });
      return;
    }

    this.player.update(time, delta, this.inputManager.cursors, this.inputManager.jumpBtn);
  }
}
