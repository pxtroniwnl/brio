import { fill, NO_REPEAT_WINDOW, PHRASES, pickPhrase } from './phrases';

describe('phrases', () => {
  it('has 20 to 30 phrases per situation', () => {
    for (const list of Object.values(PHRASES)) {
      expect(list.length).toBeGreaterThanOrEqual(20);
      expect(list.length).toBeLessThanOrEqual(30);
    }
  });

  it('never repeats a phrase within the no-repeat window', () => {
    let recent: number[] = [];
    const seen: number[] = [];
    for (let i = 0; i < 200; i++) {
      const r = pickPhrase('record', recent);
      expect(seen.slice(-NO_REPEAT_WINDOW)).not.toContain(r.index);
      seen.push(r.index);
      recent = r.recent;
    }
  });

  it('fills placeholders', () => {
    expect(fill('Récord en {exercise}.', { exercise: 'sentadilla' })).toBe('Récord en sentadilla.');
  });
});
