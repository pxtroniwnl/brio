import { matchMedia, parseMedia, tokenKey } from './mediaMatch';

const theirs = [
  { id: 'Barbell_Full_Squat', name: 'Barbell Full Squat' },
  { id: 'Pushups', name: 'Pushups' },
  { id: 'Dumbbell_Rear_Lunge', name: 'Dumbbell Rear Lunge' },
  { id: 'Leg_Press', name: 'Leg Press' },
  { id: 'Crunches', name: 'Crunches' },
];

describe('exercise media matching', () => {
  it('normalizes names into order-free token keys', () => {
    expect(tokenKey('Push-Ups')).toBe(tokenKey('pushups'));
    expect(tokenKey('Lever Leg Extension')).toBe(tokenKey('Machine Leg Extension'));
    expect(tokenKey('Barbell Rear Lunge (v. 2)')).toBe('barbell lunge rear');
  });

  it('uses aliases, exact names and same-movement matches', () => {
    const media = matchMedia(
      [
        { id: '0739', en: 'sled 45° leg press' }, // alias
        { id: '0043', en: 'barbell full squat' }, // alias and exact
        { id: 'x1', en: 'push-up' }, // exact after normalization
        { id: 'x2', en: 'barbell rear lunge' }, // other equipment
        { id: 'x3', en: 'cable woodchop' }, // no photo
      ],
      theirs,
    );
    expect(media).toEqual({ '0739': 'Leg_Press', '0043': 'Barbell_Full_Squat', x1: 'Pushups', x2: '~Dumbbell_Rear_Lunge' });
    expect(parseMedia(media.x2)).toEqual({ folder: 'Dumbbell_Rear_Lunge', approximate: true });
  });
});
