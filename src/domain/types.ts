/** 'unspecified' = "Prefiero no decir" in the survey. */
export type Sex = 'male' | 'female' | 'unspecified';
export type Goal = 'muscle' | 'strength' | 'fat_loss' | 'health';
export type Experience = 'starting' | 'some_base' | 'regular' | 'advanced';
export type WeightUnit = 'kg' | 'lb';

export interface Reminder {
  /** "HH:MM", 24 h, phone time. */
  time: string;
  /** 0 = Monday … 6 = Sunday. */
  days: number[];
  minutesBefore: number;
}

export interface Profile {
  goal: Goal;
  experience: Experience;
  /** Target training days per week, 2–6. */
  weeklyGoal: number;
  sex: Sex;
  age: number;
  bodyWeightKg: number;
  unit: WeightUnit;
  reminder: Reminder | null;
  name: string | null;
  restDefaultSec: number;
  /** Needed for BMI and the body fat estimate; null for profiles created before it was asked. */
  heightCm: number | null;
}

export interface Exercise {
  id: string;
  name: string;
  target: string;
  secondary: string[];
  bodyPart: string;
  equipment: string;
  steps: string[];
  /** Dataset's English name (library only), for CSV imports. */
  en?: string;
}

export interface WorkoutSet {
  weightKg: number;
  reps: number;
  /** Epoch ms when checked; null while pending. */
  doneAt: number | null;
}

export interface SessionExercise {
  exerciseId: string;
  restSec: number;
  sets: WorkoutSet[];
}

export interface Session {
  id: number;
  name: string;
  startedAt: number;
  endedAt: number | null;
  routineId?: number | null;
  exercises: SessionExercise[];
}

export interface RoutineExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  weightKg: number;
  restSec: number;
}

export interface Routine {
  id: number;
  name: string;
  /** 0 = Monday. */
  days: number[];
  exercises: RoutineExercise[];
}
