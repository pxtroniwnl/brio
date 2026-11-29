import { fill, PHRASES, type PhraseGroup, pickPhrase } from '@/domain/phrases';
import { getKv, setKv } from '@/persistence/repos/rewardsRepo';

/** A phrase from Brio's bank, honouring the no-repeat window across app launches. */
export function say(group: PhraseGroup, values: Record<string, string | number> = {}): string {
  const key = `phrases:${group}`;
  const { index, recent } = pickPhrase(group, getKv<number[]>(key, []));
  setKv(key, recent);
  return fill(PHRASES[group][index], values);
}
