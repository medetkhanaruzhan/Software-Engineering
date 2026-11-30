import { describe, expect, it } from 'vitest';
import { checkAvailability, minutesToHHMM } from '@/lib/availability';

describe('Assignment 06 approved review fixes', () => {
  it.each([-1, 1441, -Infinity, Infinity])('R01 rejects invalid current time %s', (currentTime) => {
    expect(checkAvailability({ currentTime, startTime: 660, endTime: 720, roomBlocked: false }))
      .toEqual({ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' });
  });

  it('R01 preserves the distinct blank-input response', () => {
    expect(checkAvailability({ currentTime: NaN, startTime: 660, endTime: 720, roomBlocked: false }).reasonCode)
      .toBe('BLANK_INPUT');
  });

  it.each([[0, '00:00'], [1439, '23:59'], [1440, '24:00']])('R02 formats endpoint %s as %s', (minutes, expected) => {
    expect(minutesToHHMM(Number(minutes))).toBe(expected);
  });
});
