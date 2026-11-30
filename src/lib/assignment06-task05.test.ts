import { describe, expect, it } from 'vitest';
import { checkAvailability, checkAvailabilityContract, minutesToHHMM } from '@/lib/availability';

describe('Task #05 Approved Review Fixes — Regression Tests', () => {
  describe('REV-01: Non-integer time values validation', () => {
    it.each([660.5, 600.25, 0.1, 1439.9])('rejects fractional startTime: %s', (startTime) => {
      const res = checkAvailability({
        currentTime: 540,
        startTime,
        endTime: 720,
        roomBlocked: false,
      });
      expect(res.available).toBe(false);
      expect(res.reasonCode).toBe('OUT_OF_RANGE');
      expect(res.reason).toBe('Times must be whole numbers between 0 and 1440 minutes.');
    });

    it.each([720.5, 661.1, 719.5])('rejects fractional endTime: %s', (endTime) => {
      const res = checkAvailability({
        currentTime: 540,
        startTime: 660,
        endTime,
        roomBlocked: false,
      });
      expect(res.available).toBe(false);
      expect(res.reasonCode).toBe('OUT_OF_RANGE');
      expect(res.reason).toBe('Times must be whole numbers between 0 and 1440 minutes.');
    });

    it.each([540.25, 0.5, 539.9])('rejects fractional currentTime: %s', (currentTime) => {
      const res = checkAvailability({
        currentTime,
        startTime: 660,
        endTime: 720,
        roomBlocked: false,
      });
      expect(res.available).toBe(false);
      expect(res.reasonCode).toBe('OUT_OF_RANGE');
      expect(res.reason).toBe('Times must be whole numbers between 0 and 1440 minutes.');
    });

    it.each([60.5, 0.5, 119.9])('rejects fractional duration in contract adapter: %s', (duration) => {
      const res = checkAvailabilityContract({
        currentTime: 540,
        startTime: 660,
        duration,
        roomBlocked: false,
      });
      expect(res.available).toBe(false);
      expect(res.reasonCode).toBe('OUT_OF_RANGE');
      expect(res.message).toBe('Times must be whole numbers between 0 and 1440 minutes.');
    });
  });

  describe('REV-02: Non-finite input handling in minutesToHHMM', () => {
    it.each([NaN, Infinity, -Infinity])('returns empty string for non-finite input: %s', (input) => {
      expect(minutesToHHMM(input)).toBe('');
    });

    it('preserves valid formatting for integer minutes', () => {
      expect(minutesToHHMM(0)).toBe('00:00');
      expect(minutesToHHMM(540)).toBe('09:00');
      expect(minutesToHHMM(660)).toBe('11:00');
      expect(minutesToHHMM(1440)).toBe('24:00');
    });
  });
});
