import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { KingWeed } from '../entities/bosses/KingWeed.js';
import { ChocolateGolem } from '../entities/bosses/ChocolateGolem.js';
import { BrokenMachine } from '../entities/bosses/BrokenMachine.js';
import { Snackmancer } from '../entities/bosses/Snackmancer.js';
import { createInput } from '../utils/InputManager.js';
import { getStage, isFinalStage, getNextStage } from '../data/stages.js';
import { AudioManager } from '../utils/AudioManager.js';

const BOSS_CLASSES = {
  'king-weed': KingWeed,
  'chocolate-golem': ChocolateGolem,
  'broken-machine': BrokenMachine,
  'snackmancer': Snackmancer
};

export class BossScene extends Phaser.Scene {
  constructor() { super('Boss'); }

  init(data) {
    this.stageId = data.stageId;
    this.character = data.character;
    this.snacksFromStage = data.snacks || 0;
  }

  create() {
    this.inputManager = createInput(this);
    this.audio = new AudioManager(this);
    this.audio.unlock();
    this.audio.playBgm('jingle');

    const stage = getStage(this.stageId);
    if (this.textures.exists(stage.backgroundKey)) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, stage.backgroundKey).setOrigin(0, 0).setScrollFactor(0);
    }

    // arena ground
    this.ground = this.physics.add.staticGroup();
    const groundRect = this.add.rectangle(this.scale.width / 2, this.scale.height - 30, this.scale.width, 60, 0x444444);
    this.ground.add(groundRect);

    // player
    this.player = new Player(this, 100, this.scale.height - 200, this.character);
    this.physics.add.collider(this.player, this.ground);

    // boss
    const BossClass = BOSS_CLASSES[stage.bossKey];
    if (BossClass) {
      this.boss = new BossClass(this, this.scale.width - 200, this.scale.height - 200);
      this.physics.add.collider(this.boss, this.ground);
    }

    // HP bar
    this.hpBarBg = this.add.rectangle(this.scale.width / 2, 30, 304, 24, 0x000000).setOrigin(0.5).setStrokeStyle(2, 0xffffff).setScrollFactor(0);
    this.hpBar = this.add.rectangle(this.scale.width / 2 - 150, 30, 300, 20, 0xff0000).setOrigin(0, 0.5).setScrollFactor(0);

    // stomp / hit collision
    this.physics.add.overlap(this.player, this.boss, () => {
      const playerAbove = this.player.body.velocity.y > 0 && this.player.body.bottom <= this.boss.body.top + 20;
      if (playerAbove) {
        this.boss.takeHit();
        this.player.setVelocityY(-400);
        this._updateHpBar();
      } else {
        if (this.player.hit()) {
          if (this.player.lives <= 0) {
            this.scene.start('GameOver', { score: this.snacksFromStage * 100, stageId: this.stageId, character: this.character });
          }
        }
      }
    });

    this.events.on('boss-defeated', () => {
      const next = getNextStage(this.stageId);
      this.scene.start(isFinalStage(this.stageId) ? 'Win' : 'Game', {
        stageId: next.id, character: this.character
      });
    });
  }

  update(time, delta) {
    if (this.player) this.player.update(time, delta, this.inputManager.cursors, this.inputManager.jumpBtn);
    if (this.boss && this.boss.alive) this.boss.update(time, delta);
  }

  _updateHpBar() {
    if (this.boss) {
      const pct = Math.max(0, this.boss.hp / this.boss.maxHp);
      this.hpBar.width = 300 * pct;
    }
  }
}
