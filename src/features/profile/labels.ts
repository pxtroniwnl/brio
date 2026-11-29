import type { Experience, Goal } from '@/domain/types';

export const EXPERIENCE_LABEL: Record<Experience, string> = { starting: 'Menos de 3 meses', some_base: 'Menos de 1 año', regular: '1 a 3 años', advanced: 'Más de 3 años' };
export const GOAL_LABEL: Record<Goal, string> = { muscle: 'Ganar músculo', strength: 'Ganar fuerza', fat_loss: 'Bajar grasa', health: 'Salud y constancia' };
export const APP_VERSION = 'v0.1';
