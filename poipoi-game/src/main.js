import Phaser from 'phaser';
import { phaserConfig } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CharacterSelect } from './scenes/CharacterSelect.js';
import { GameScene } from './scenes/GameScene.js';
import { BossScene } from './scenes/BossScene.js';
import { HUDScene } from './scenes/HUDScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { WinScene } from './scenes/WinScene.js';
import { PauseScene } from './scenes/PauseScene.js';

new Phaser.Game({
  ...phaserConfig,
  scene: [BootScene, MenuScene, CharacterSelect, GameScene, BossScene, HUDScene, GameOverScene, WinScene, PauseScene]
});
