import { normalizeName, parseDate, parseWorkoutsCsv } from './csvImport';

const HEVY = `"title","start_time","end_time","description","exercise_title","superset_id","exercise_notes","set_index","set_type","weight_kg","reps","distance_km","duration_seconds","rpe"
"Pierna A","27 Nov 2026, 18:30","27 Nov 2026, 19:22","","Squat (Barbell)","","","0","warmup","60","5","","",""
"Pierna A","27 Nov 2026, 18:30","27 Nov 2026, 19:22","","Squat (Barbell)","","","1","normal","100","5","","",""
"Pierna A","27 Nov 2026, 18:30","27 Nov 2026, 19:22","","Leg Press","","","0","normal","180","12","","",""`;

const STRONG = `Date;Workout Name;Duration;Exercise Name;Set Order;Weight;Reps;Distance;Seconds;Notes;Workout Notes;RPE
2026-11-25 07:00:00;Torso A;48m;Bench Press (Barbell);1;80;8;0;0;;;
2026-11-25 07:00:00;Torso A;48m;Bench Press (Barbell);2;80;7;0;0;;;`;

describe('CSV import', () => {
  it('reads Hevy, skipping warm-ups', () => {
    const { format, workouts } = parseWorkoutsCsv(HEVY);
    expect(format).toBe('hevy');
    expect(workouts).toHaveLength(1);
    expect(workouts[0].exercises.map((e) => [e.name, e.sets.length])).toEqual([['Squat (Barbell)', 1], ['Leg Press', 1]]);
    expect(workouts[0].endedAt - workouts[0].startedAt).toBe(52 * 60000);
  });

  it('reads Strong with ; separator and duration', () => {
    const { format, workouts } = parseWorkoutsCsv(STRONG);
    expect(format).toBe('strong');
    expect(workouts[0]).toMatchObject({ name: 'Torso A', exercises: [{ name: 'Bench Press (Barbell)', sets: [{ weightKg: 80, reps: 8 }, { weightKg: 80, reps: 7 }] }] });
    expect(workouts[0].endedAt - workouts[0].startedAt).toBe(48 * 60000);
  });

  it('rejects other files and parses both date styles', () => {
    expect(() => parseWorkoutsCsv('a,b\n1,2')).toThrow();
    expect(parseDate('29 Nov 2026, 18:30')).toBe(new Date(2026, 10, 29, 18, 30).getTime());
    expect(normalizeName('Squat (Barbell)')).toBe('squat');
  });
});
