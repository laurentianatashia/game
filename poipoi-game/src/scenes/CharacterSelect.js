import Phaser from 'phaser';
import { t } from '../data/i18n.js';

const CHARS = [
  { id: 'hikari', name: 'Hikari', color: 0xffd54a, portraitKey: 'ui-portrait-hikari' },
  { id: 'sora',   name: 'Sora',   color: 0x4fc3f7, portraitKey: 'ui-portrait-sora' },
  { id: 'mori',   name: 'Mori',   color: 0x81c784, portraitKey: 'ui-portrait-mori' }
];

export class CharacterSelect extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }

  create() {
    const cx = this.scale.width / 2;
    this.selected = 'hikari';

    if (this.textures.exists('strawberry')) {
      this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'strawberry').setOrigin(0, 0);
    } else {
      this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x4a148c).setOrigin(0, 0);
    }

    this.add.text(cx, 60, t('charselect.title'), { fontSize: '32px', color: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);

    this.portraits = [];
    const startX = cx - 280;
    CHARS.forEach((char, i) => {
      const x = startX + i * 280;
      const container = this.add.container(x, 280);
      const bg = this.add.rectangle(0, 0, 200, 240, 0x222222).setStrokeStyle(4, char.color);

      let portrait;
      if (this.textures.exists(char.portraitKey)) {
        portrait = this.add.image(0, -40, char.portraitKey).setDisplaySize(150, 150);
      } else {
        portrait = this.add.circle(0, -40, 60, char.color);
      }
      const label = this.add.text(0, 80, char.name, { fontSize: '28px', color: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5);
      container.add([bg, portrait, label]);
      container.setSize(200, 240);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', () => this.select(char.id));
      this.portraits.push({ id: char.id, container, bg });
    });

    this.updateSelection();

    const confirmBtn = this.add.text(cx, 480, t('charselect.confirm'), {
      fontSize: '36px', color: '#fff', backgroundColor: '#ff66b3', padding: { x: 32, y: 12 }, stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    confirmBtn.on('pointerdown', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));

    this.input.keyboard.on('keydown-LEFT', () => this.cycle(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.cycle(1));
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));
    this.input.keyboard.on('keydown-SPACE', () => this.scene.start('Game', { stageId: 'strawberry', character: this.selected }));
  }

  select(id) {
    this.selected = id;
    this.updateSelection();
  }

  cycle(dir) {
    const idx = CHARS.findIndex(c => c.id === this.selected);
    const next = (idx + dir + CHARS.length) % CHARS.length;
    this.select(CHARS[next].id);
  }

  updateSelection() {
    for (const p of this.portraits) {
      const char = CHARS.find(c => c.id === p.id);
      const isSel = p.id === this.selected;
      p.bg.setStrokeStyle(isSel ? 6 : 4, char.color);
      p.bg.setFillStyle(isSel ? 0x444444 : 0x222222, 1);
      p.bg.setScale(isSel ? 1.05 : 1);
    }
  }
}
