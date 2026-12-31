export const STAGES = [
  {
    id: 'strawberry',
    name: 'Strawberry Fields',
    mapKey: 'stage1-strawberry',
    backgroundKey: 'strawberry',
    tilesetKey: 'strawberry',
    snackVariant: 'strawberry',
    enemies: ['weed'],
    bossKey: 'king-weed',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3000
  },
  {
    id: 'chocolate',
    name: 'Chocolate Mountain',
    mapKey: 'stage2-chocolate',
    backgroundKey: 'chocolate',
    tilesetKey: 'chocolate',
    snackVariant: 'chocolate',
    enemies: ['cloud'],
    bossKey: 'chocolate-golem',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3200
  },
  {
    id: 'factory',
    name: 'Cereal Bar Factory',
    mapKey: 'stage3-factory',
    backgroundKey: 'factory',
    tilesetKey: 'factory',
    snackVariant: 'chocolate',
    enemies: ['weed', 'cloud'],
    bossKey: 'broken-machine',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3400
  },
  {
    id: 'castle',
    name: 'POIPOI Castle',
    mapKey: 'stage4-castle',
    backgroundKey: 'castle',
    tilesetKey: 'castle',
    snackVariant: 'strawberry',
    enemies: ['weed', 'cloud'],
    bossKey: 'snackmancer',
    spawnPoint: { x: 100, y: 400 },
    finishX: 3600
  }
];

export function getStage(id) {
  return STAGES.find(s => s.id === id) || null;
}

export function getNextStage(id) {
  const idx = STAGES.findIndex(s => s.id === id);
  if (idx === -1 || idx === STAGES.length - 1) return null;
  return STAGES[idx + 1];
}

export function isFinalStage(id) {
  return id === STAGES[STAGES.length - 1].id;
}
