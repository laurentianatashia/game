import { describe, it, expect } from 'vitest';
import { STAGES, getStage, getNextStage, isFinalStage } from '../src/data/stages.js';

describe('stages config', () => {
  it('has 4 stages', () => {
    expect(STAGES).toHaveLength(4);
  });

  it('first stage is Strawberry Fields', () => {
    expect(STAGES[0].id).toBe('strawberry');
    expect(STAGES[0].snackVariant).toBe('strawberry');
  });

  it('last stage is POIPOI Castle', () => {
    expect(STAGES[3].id).toBe('castle');
  });

  it('getStage returns stage by id', () => {
    const s = getStage('chocolate');
    expect(s.name).toBe('Chocolate Mountain');
  });

  it('getStage returns null for unknown id', () => {
    expect(getStage('unknown')).toBeNull();
  });

  it('getNextStage returns the next stage', () => {
    const next = getNextStage('strawberry');
    expect(next.id).toBe('chocolate');
  });

  it('getNextStage returns null after final', () => {
    expect(getNextStage('castle')).toBeNull();
  });

  it('isFinalStage true only for castle', () => {
    expect(isFinalStage('castle')).toBe(true);
    expect(isFinalStage('strawberry')).toBe(false);
  });

  it('every stage has required keys', () => {
    const required = ['id', 'name', 'mapKey', 'backgroundKey', 'snackVariant', 'enemies', 'bossKey', 'spawnPoint', 'finishX'];
    for (const stage of STAGES) {
      for (const key of required) {
        expect(stage[key], `stage ${stage.id} missing ${key}`).toBeDefined();
      }
    }
  });

  it('snackVariant is one of strawberry or chocolate', () => {
    for (const stage of STAGES) {
      expect(['strawberry', 'chocolate']).toContain(stage.snackVariant);
    }
  });
});
