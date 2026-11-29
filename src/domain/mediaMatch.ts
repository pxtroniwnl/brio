/**
 * Matches our library (hasaneyldrm/exercises-dataset English names) to the public-domain photos
 * of yuhonas/free-exercise-db (folder ids like "Barbell_Full_Squat"). Used by
 * scripts/build-exercise-media.mts; no imports so Node can run it directly.
 */

/** Our id → free-exercise-db id, for common lifts whose names differ between datasets. */
export const MEDIA_ALIASES: Record<string, string> = {
  '0025': 'Barbell_Bench_Press_-_Medium_Grip', // Press de banca
  '0027': 'Bent_Over_Barbell_Row', // Remo con barra
  '0031': 'Barbell_Curl',
  '0032': 'Barbell_Deadlift',
  '0042': 'Front_Barbell_Squat',
  '0043': 'Barbell_Full_Squat',
  '0047': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  '0061': 'Lying_Triceps_Press', // Press francés
  '0085': 'Romanian_Deadlift',
  '0091': 'Seated_Barbell_Military_Press',
  '0095': 'Barbell_Shrug',
  '0099': 'Split_Squats', // Sentadilla búlgara con barra
  '1372': 'Standing_Barbell_Calf_Raise',
  '1409': 'Barbell_Glute_Bridge',
  '0180': 'Seated_Cable_Rows',
  '0198': 'Wide-Grip_Lat_Pulldown', // Jalón al pecho
  '0201': 'Triceps_Pushdown',
  '0251': 'Dips_-_Chest_Version',
  '1326': 'Chin-Up',
  '0274': 'Crunches',
  '0289': 'Dumbbell_Bench_Press',
  '0293': 'One-Arm_Dumbbell_Row',
  '0294': 'Dumbbell_Bicep_Curl',
  '0308': 'Dumbbell_Flyes',
  '0313': 'Hammer_Curls',
  '0314': 'Incline_Dumbbell_Press',
  '0334': 'Side_Lateral_Raise',
  '0336': 'Dumbbell_Lunges',
  '1459': 'Romanian_Deadlift',
  '0405': 'Dumbbell_Shoulder_Press',
  '0406': 'Dumbbell_Shrug',
  '0426': 'Standing_Dumbbell_Press',
  '0472': 'Hanging_Leg_Raise',
  '0585': 'Leg_Extensions',
  '0586': 'Lying_Leg_Curls',
  '0599': 'Seated_Leg_Curl',
  '0605': 'Standing_Calf_Raises',
  '0652': 'Pullups',
  '0662': 'Pushups',
  '0739': 'Leg_Press',
  '0774': 'Smith_Machine_Overhead_Shoulder_Press',
};

const STOP = new Set(['the', 'a', 'an', 'with', 'on', 'to', 'of', 'and', 'in', 'v', 'male', 'female', 'version']);
const SYNONYMS: Record<string, string> = {
  lever: 'machine',
  leverage: 'machine',
  sled: 'machine',
  db: 'dumbbell',
  dumbbells: 'dumbbell',
  pushups: 'pushup',
  pullups: 'pullup',
  situps: 'situp',
  bodyweight: 'body',
  body: 'body',
  weight: '',
  only: '',
  medium: '',
  grip: 'grip',
};

/** Order-free token set: lowercase, no punctuation, synonyms applied, plural "s" dropped. */
export function tokenKey(name: string): string {
  const tokens = name
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/push[- ]?ups?/g, 'pushup')
    .replace(/pull[- ]?ups?/g, 'pullup')
    .replace(/chin[- ]?ups?/g, 'chinup')
    .replace(/sit[- ]?ups?/g, 'situp')
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP.has(t) && !/^\d+$/.test(t))
    .map((t) => SYNONYMS[t] ?? t)
    .filter(Boolean)
    .map((t) => (t.length > 4 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t));
  return [...new Set(tokens)].sort().join(' ');
}

const EQUIPMENT = new Set(['barbell', 'dumbbell', 'cable', 'machine', 'smith', 'band', 'kettlebell', 'body', 'ez', 'bar', 'weighted', 'assisted', 'rope', 'stability', 'ball', 'trap']);
const withoutEquipment = (key: string) =>
  key
    .split(' ')
    .filter((t) => !EQUIPMENT.has(t))
    .join(' ');

/** Unique map key → id; keys shared by two photos become null (ambiguous, skipped). */
function index(theirs: { id: string; name: string }[], key: (name: string) => string, minTokens = 1) {
  const m = new Map<string, string | null>();
  for (const t of theirs) {
    const k = key(t.name);
    if (k.split(' ').filter(Boolean).length < minTokens) continue;
    m.set(k, m.has(k) ? null : t.id);
  }
  return m;
}

/**
 * Our id → free-exercise-db id. Aliases first, then an exact token-set match on the English
 * name, then the same movement with other equipment (stored with a leading "~" so the app can
 * say the photo is a reference). Ambiguous keys are skipped.
 */
export function matchMedia(ours: { id: string; en?: string }[], theirs: { id: string; name: string }[]): Record<string, string> {
  const exact = index(theirs, tokenKey);
  const loose = index(theirs, (n) => withoutEquipment(tokenKey(n)), 2);
  const theirIds = new Set(theirs.map((t) => t.id));
  const out: Record<string, string> = {};
  for (const e of ours) {
    const alias = MEDIA_ALIASES[e.id];
    if (alias && theirIds.has(alias)) out[e.id] = alias;
    else if (e.en) {
      const hit = exact.get(tokenKey(e.en)) ?? null;
      const near = hit ? null : (loose.get(withoutEquipment(tokenKey(e.en))) ?? null);
      if (hit) out[e.id] = hit;
      else if (near) out[e.id] = `~${near}`;
    }
  }
  return out;
}

/** "~Folder" → { folder, approximate: true }. */
export const parseMedia = (value: string) => ({ folder: value.replace(/^~/, ''), approximate: value.startsWith('~') });
