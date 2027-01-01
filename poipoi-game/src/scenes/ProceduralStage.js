import Phaser from 'phaser';
import { Snack } from '../entities/Snack.js';
import { Weed } from '../entities/enemies/Weed.js';
import { Cloud } from '../entities/enemies/Cloud.js';

const GROUND_Y = 480;
const TILE = 32;

// Generate procedural level: ground + scattered platforms + enemies + snacks
export function buildProceduralStage(scene, stage) {
  const { finishX, enemies, snackVariant, spawnPoint } = stage;
  const worldW = finishX + 400;

  // ground physics group
  scene.groundGroup = scene.physics.add.staticGroup();

  // continuous ground
  for (let x = 0; x < worldW; x += TILE) {
    const tile = scene.add.rectangle(x + TILE/2, GROUND_Y, TILE, TILE, stage.tilesetKey === 'chocolate' ? 0x5d2f0a : stage.tilesetKey === 'factory' ? 0x616161 : stage.tilesetKey === 'castle' ? 0x757575 : 0xff66b3).setOrigin(0.5, 0.5);
    scene.groundGroup.add(tile);
  }

  // add top decorative grass/dirt line
  for (let x = 0; x < worldW; x += TILE) {
    const topTile = scene.add.rectangle(x + TILE/2, GROUND_Y - TILE/2, TILE, TILE,
      stage.tilesetKey === 'strawberry' ? 0xffb3d1 :
      stage.tilesetKey === 'chocolate' ? 0x8b4513 :
      stage.tilesetKey === 'factory' ? 0x9e9e9e : 0xbdbdbd).setOrigin(0.5, 0.5);
    scene.groundGroup.add(topTile);
  }

  // platforms
  scene.platformGroup = scene.physics.add.staticGroup();
  const platformPositions = generatePlatforms(finishX);
  for (const p of platformPositions) {
    const platform = scene.add.rectangle(p.x, p.y, p.w, 24, 0x8d6e63).setOrigin(0.5, 0.5);
    scene.platformGroup.add(platform);
  }

  // snacks along the path
  scene.snacks = [];
  const snackCount = 20;
  for (let i = 0; i < snackCount; i++) {
    const x = 300 + (i / snackCount) * (finishX - 400);
    const y = (i % 3 === 0) ? GROUND_Y - 120 : (i % 3 === 1) ? GROUND_Y - 200 : GROUND_Y - 80;
    const snack = new Snack(scene, x, y, snackVariant);
    scene.snacks.push(snack);
  }

  // enemies
  scene.enemies = [];
  for (let i = 0; i < 8; i++) {
    const x = 600 + (i * (finishX - 600) / 8);
    const enemyType = enemies[i % enemies.length];
    if (enemyType === 'weed') {
      const e = new Weed(scene, x, GROUND_Y - 24);
      scene.enemies.push(e);
    } else if (enemyType === 'cloud') {
      const e = new Cloud(scene, x, GROUND_Y - 200);
      scene.enemies.push(e);
    }
  }

  // finish flag
  scene.finishFlag = scene.add.rectangle(finishX, GROUND_Y - 40, 16, 80, 0xff66b3).setOrigin(0.5, 0.5);
  scene.add.text(finishX, GROUND_Y - 100, '🏁', { fontSize: '32px' }).setOrigin(0.5);

  scene.cameras.main.setBounds(0, 0, worldW, 540);
  scene.physics.world.setBounds(0, 0, worldW, 540);
}

function generatePlatforms(finishX) {
  const platforms = [];
  for (let i = 0; i < 12; i++) {
    const x = 400 + (i * (finishX - 400) / 12);
    const y = 200 + (i % 2) * 80;
    const w = 80 + (i % 3) * 40;
    platforms.push({ x, y, w });
  }
  return platforms;
}
