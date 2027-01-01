export function createInput(scene) {
  const cursors = scene.input.keyboard.createCursorKeys();
  const wasd = scene.input.keyboard.addKeys('W,A,D');

  const leftBtn = scene.add.image(80, scene.scale.height - 80, 'ui-btn-left')
    .setDisplaySize(80, 80).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const rightBtn = scene.add.image(220, scene.scale.height - 80, 'ui-btn-right')
    .setDisplaySize(80, 80).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const jumpBtn = scene.add.image(scene.scale.width - 100, scene.scale.height - 100, 'ui-btn-jump')
    .setDisplaySize(100, 100).setAlpha(0.5).setInteractive({ useHandCursor: true });
  const pauseBtn = scene.add.image(scene.scale.width - 40, 40, 'ui-btn-pause')
    .setDisplaySize(48, 48).setAlpha(0.7).setInteractive({ useHandCursor: true });

  const left = { isDown: false };
  const right = { isDown: false };
  const jump = { isDown: false };

  leftBtn.on('pointerdown', () => left.isDown = true);
  leftBtn.on('pointerup', () => left.isDown = false);
  leftBtn.on('pointerout', () => left.isDown = false);
  rightBtn.on('pointerdown', () => right.isDown = true);
  rightBtn.on('pointerup', () => right.isDown = false);
  rightBtn.on('pointerout', () => right.isDown = false);
  jumpBtn.on('pointerdown', () => jump.isDown = true);
  jumpBtn.on('pointerup', () => jump.isDown = false);
  jumpBtn.on('pointerout', () => jump.isDown = false);

  const virtualCursors = {
    get left() { return { isDown: left.isDown || cursors.left.isDown || wasd.A.isDown }; },
    get right() { return { isDown: right.isDown || cursors.right.isDown || wasd.D.isDown }; }
  };
  const virtualJump = {
    get isDown() { return jump.isDown || cursors.up.isDown || cursors.space.isDown || wasd.W.isDown; }
  };

  pauseBtn.on('pointerdown', () => {
    scene.scene.launch('Pause');
    scene.scene.pause();
  });

  return { cursors: virtualCursors, jumpBtn: virtualJump, pauseBtn };
}
