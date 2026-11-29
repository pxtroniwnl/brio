/**
 * Builds src/persistence/exercises.es.json from hasaneyldrm/exercises-dataset.
 * Keeps only MIT-licensed text (names, muscles, equipment, Spanish steps); media is
 * © Gym visual and is never copied.
 *
 * Usage: node scripts/build-exercises.mts <path/to/exercises.json>
 */
import { readFileSync, writeFileSync } from 'node:fs';

interface RawExercise {
  id: number;
  name: string;
  body_part: string;
  equipment: string;
  target: string;
  secondary_muscles: string[];
  instruction_steps: Record<string, string[]>;
}

const MUSCLES: Record<string, string> = {
  abductors: 'abductores', abs: 'abdominales', adductors: 'aductores', biceps: 'bíceps',
  calves: 'pantorrillas', 'cardiovascular system': 'sistema cardiovascular', delts: 'deltoides',
  forearms: 'antebrazos', glutes: 'glúteos', hamstrings: 'isquiotibiales', lats: 'dorsales',
  'levator scapulae': 'elevador de la escápula', pectorals: 'pectorales', quads: 'cuádriceps',
  'serratus anterior': 'serrato anterior', spine: 'espalda baja', traps: 'trapecios',
  triceps: 'tríceps', 'upper back': 'espalda alta', abdominals: 'abdominales',
  'ankle stabilizers': 'estabilizadores del tobillo', ankles: 'tobillos', back: 'espalda',
  brachialis: 'braquial', chest: 'pecho', core: 'core', deltoids: 'deltoides', feet: 'pies',
  'grip muscles': 'agarre', groin: 'ingle', hands: 'manos', 'hip flexors': 'flexores de cadera',
  'inner thighs': 'aductores', 'latissimus dorsi': 'dorsales', 'lower abs': 'abdomen bajo',
  'lower back': 'espalda baja', obliques: 'oblicuos', quadriceps: 'cuádriceps',
  'rear deltoids': 'deltoides posterior', rhomboids: 'romboides', 'rotator cuff': 'manguito rotador',
  shins: 'tibiales', shoulders: 'hombros', soleus: 'sóleo', sternocleidomastoid: 'esternocleidomastoideo',
  trapezius: 'trapecios', 'upper chest': 'pecho superior', 'wrist extensors': 'extensores de muñeca',
  'wrist flexors': 'flexores de muñeca', wrists: 'muñecas',
};

const BODY_PARTS: Record<string, string> = {
  back: 'espalda', cardio: 'cardio', chest: 'pecho', 'lower arms': 'antebrazos',
  'lower legs': 'pantorrillas', neck: 'cuello', shoulders: 'hombros', 'upper arms': 'brazos',
  'upper legs': 'piernas', waist: 'abdomen',
};

const EQUIPMENT: Record<string, string> = {
  assisted: 'asistido', band: 'banda', barbell: 'barra', 'body weight': 'peso corporal',
  'bosu ball': 'bosu', cable: 'polea', dumbbell: 'mancuerna', 'elliptical machine': 'elíptica',
  'ez barbell': 'barra EZ', hammer: 'martillo', kettlebell: 'kettlebell',
  'leverage machine': 'máquina', 'medicine ball': 'balón medicinal', 'olympic barbell': 'barra olímpica',
  'resistance band': 'banda elástica', roller: 'rodillo', rope: 'cuerda', 'skierg machine': 'SkiErg',
  'sled machine': 'máquina de trineo', 'smith machine': 'máquina Smith', 'stability ball': 'fitball',
  'stationary bike': 'bicicleta estática', 'stepmill machine': 'escaladora', tire: 'llanta',
  'trap bar': 'barra hexagonal', 'upper body ergometer': 'ergómetro de brazos', weighted: 'con lastre',
  'wheel roller': 'rueda abdominal',
};

// shortcut: only common gym lifts get Spanish names; the rest keep the English name until translated.
const NAMES: Record<string, string> = {
  'barbell full squat': 'Sentadilla con barra',
  'barbell front squat': 'Sentadilla frontal',
  'barbell deadlift': 'Peso muerto',
  'barbell romanian deadlift': 'Peso muerto rumano',
  'dumbbell romanian deadlift': 'Peso muerto rumano con mancuernas',
  'barbell bench press': 'Press de banca',
  'barbell incline bench press': 'Press inclinado con barra',
  'dumbbell bench press': 'Press de banca con mancuernas',
  'dumbbell incline bench press': 'Press inclinado con mancuernas',
  'dumbbell standing overhead press': 'Press militar con mancuernas',
  'smith standing military press': 'Press militar en Smith',
  'dumbbell seated shoulder press': 'Press de hombro sentado',
  'barbell seated overhead press': 'Press militar sentado con barra',
  'barbell glute bridge': 'Puente de glúteos con barra',
  'pull-up': 'Dominadas',
  'chin-up': 'Dominadas supinas',
  'chest dip': 'Fondos',
  'cable pulldown': 'Jalón al pecho',
  'cable low seated row': 'Remo sentado en polea',
  'barbell bent over row': 'Remo con barra',
  'dumbbell bent over row': 'Remo con mancuerna',
  'lever leg extension': 'Extensión de cuádriceps',
  'lever lying leg curl': 'Curl femoral acostado',
  'lever seated leg curl': 'Curl femoral sentado',
  'sled 45° leg press': 'Prensa 45°',
  'dumbbell lunge': 'Zancadas con mancuernas',
  'barbell single leg split squat': 'Sentadilla búlgara con barra',
  'barbell standing calf raise': 'Elevación de talones con barra',
  'lever standing calf raise': 'Elevación de talones en máquina',
  'dumbbell biceps curl': 'Curl de bíceps con mancuernas',
  'barbell curl': 'Curl de bíceps con barra',
  'dumbbell hammer curl': 'Curl martillo',
  'cable pushdown': 'Extensión de tríceps en polea',
  'barbell lying triceps extension': 'Press francés',
  'dumbbell lateral raise': 'Elevaciones laterales',
  'push-up': 'Flexiones',
  'crunch floor': 'Abdominales en el piso',
  'hanging leg raise': 'Elevación de piernas colgado',
  'dumbbell fly': 'Aperturas con mancuernas',
  'barbell shrug': 'Encogimientos con barra',
  'dumbbell shrug': 'Encogimientos con mancuernas',
};

const tr = (map: Record<string, string>, v: string) => map[v] ?? v;
// The source has a few mojibake degree signs ("45в°").
const clean = (s: string) => s.replace(/в°/g, '°').trim();

const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/build-exercises.mts <exercises.json>');
const raw: RawExercise[] = JSON.parse(readFileSync(input, 'utf8'));

const out = raw
  .filter((e) => !/\((back|side|front) pov\)/i.test(e.name)) // camera-angle duplicates
  .map((e) => {
    const name = clean(e.name);
    const steps = e.instruction_steps.es ?? [];
    if (steps.length === 0) throw new Error(`Exercise ${e.id} has no Spanish steps`);
    return {
      id: String(e.id),
      name: NAMES[name] ?? name.charAt(0).toUpperCase() + name.slice(1),
      target: tr(MUSCLES, e.target),
      secondary: [...new Set(e.secondary_muscles.map((m) => tr(MUSCLES, m)))],
      bodyPart: tr(BODY_PARTS, e.body_part),
      equipment: tr(EQUIPMENT, e.equipment),
      steps,
      // English name kept to match Hevy/Strong CSV imports.
      en: name,
    };
  })
  // Common lifts first, so the picker's default list is useful.
  .sort((a, b) => Number(Object.values(NAMES).includes(b.name)) - Number(Object.values(NAMES).includes(a.name)));

const missing = Object.keys(NAMES).filter((n) => !raw.some((e) => clean(e.name) === n));
if (missing.length) throw new Error(`Names not in dataset: ${missing.join(', ')}`);

writeFileSync('src/persistence/exercises.es.json', JSON.stringify(out));
console.log(`Wrote ${out.length} exercises (${raw.length - out.length} duplicates skipped)`);
