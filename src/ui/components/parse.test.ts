import { formatNumber, parseNumber, parseTime } from './parse';

describe('parseNumber', () => {
  it('accepts comma or dot, rounds and clamps', () => {
    expect(parseNumber('77,5', { decimals: 1 })).toBe(77.5);
    expect(parseNumber('77.46', { decimals: 1 })).toBe(77.5);
    expect(parseNumber('8', { min: 1 })).toBe(8);
    expect(parseNumber('300', { max: 230 })).toBe(230);
    expect(parseNumber('5', { min: 30 })).toBe(30);
    expect(parseNumber('12.', { decimals: 1 })).toBe(12);
  });
  it('rejects text that is not a number', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('-3')).toBeNull();
    expect(parseNumber('1,2,3')).toBeNull();
  });
  it('formats with a decimal comma', () => {
    expect(formatNumber(77.5, 1)).toBe('77,5');
    expect(formatNumber(78, 1)).toBe('78');
  });
});

describe('parseTime', () => {
  it('accepts common ways to type a time', () => {
    expect(parseTime('7:30')).toBe('07:30');
    expect(parseTime('730')).toBe('07:30');
    expect(parseTime('1930')).toBe('19:30');
    expect(parseTime('18')).toBe('18:00');
    expect(parseTime('6:30 pm')).toBe('18:30');
    expect(parseTime('12 am')).toBe('00:00');
  });
  it('rejects impossible times', () => {
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('7:75')).toBeNull();
    expect(parseTime('13 pm')).toBeNull();
    expect(parseTime('hola')).toBeNull();
  });
});
