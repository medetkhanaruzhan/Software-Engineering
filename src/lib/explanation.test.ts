// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import {
  getAvailabilityExplanation,
  validateExplainInput,
  validateExplanation,
  countSentences,
  getDeterministicFallback,
  mapReasonToCode,
  type ExplainAvailabilityInput,
  type ReasonCode,
} from '@/lib/explanation';

describe('Explanation Module — Input Validation', () => {
  const baseInput: ExplainAvailabilityInput = {
    roomLabel: 'Study Room A-204',
    startTime: 660,
    endTime: 720,
    isAvailable: true,
    reasonCode: 'AVAILABLE',
  };

  it('accepts valid input', () => {
    const res = validateExplainInput(baseInput);
    expect(res.valid).toBe(true);
    expect(res.error).toBeUndefined();
  });

  it('rejects empty room label', () => {
    const res = validateExplainInput({ ...baseInput, roomLabel: '   ' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Room label must be a non-empty string.');
  });

  it('rejects room label longer than 50 characters', () => {
    const res = validateExplainInput({ ...baseInput, roomLabel: 'A'.repeat(51) });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Room label cannot exceed 50 characters.');
  });

  it('rejects negative start time', () => {
    const res = validateExplainInput({ ...baseInput, startTime: -10 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Start time must be a number between 0 and 1440.');
  });

  it('rejects end time greater than 1440', () => {
    const res = validateExplainInput({ ...baseInput, endTime: 1441 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('End time must be a number between 0 and 1440.');
  });

  it('rejects end time <= start time when isAvailable is true', () => {
    const res = validateExplainInput({ ...baseInput, startTime: 700, endTime: 700 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('End time cannot be less than or equal to start time when isAvailable is true.');
  });

  it('rejects non-boolean isAvailable', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: 'yes' as unknown as boolean });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('isAvailable must be a boolean.');
  });

  it('rejects invalid reasonCode', () => {
    const res = validateExplainInput({ ...baseInput, reasonCode: 'RANDOM_CODE' as unknown as ReasonCode });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Invalid or missing reasonCode.');
  });

  it('rejects mismatch when isAvailable is true but reasonCode is not AVAILABLE', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: true, reasonCode: 'ROOM_BLOCKED' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('reasonCode must be AVAILABLE when isAvailable is true.');
  });

  it('rejects mismatch when isAvailable is false but reasonCode is AVAILABLE', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: false, reasonCode: 'AVAILABLE' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('reasonCode cannot be AVAILABLE when isAvailable is false.');
  });

  it('getAvailabilityExplanation throws an error on invalid input', async () => {
    await expect(
      getAvailabilityExplanation({ ...baseInput, roomLabel: '' })
    ).rejects.toThrow('Input validation failed');
  });
});

describe('Explanation Module — Core Scenarios', () => {
  it('1. Available room: returns student-friendly explanation matching deterministic availability', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 660,
      endTime: 720,
      isAvailable: true,
      reasonCode: 'AVAILABLE',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room A-204');
    expect(res.explanation).toContain('11:00');
    expect(res.explanation).toContain('12:00');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('2. Blocked room: returns explanation explaining why room cannot be reserved', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room D-102',
      startTime: 600,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'ROOM_BLOCKED',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room D-102');
    expect(res.explanation.toLowerCase()).toContain('blocked');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('3. Overlapping booking: returns explanation indicating scheduling conflict', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room B-105',
      startTime: 720,
      endTime: 780,
      isAvailable: false,
      reasonCode: 'OVERLAPS_EXISTING',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room B-105');
    expect(res.explanation.toLowerCase()).toContain('occupied');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });
});

describe('Explanation Module — Robust Fallback Handling', () => {
  const baseInput: ExplainAvailabilityInput = {
    roomLabel: 'Study Room A-204',
    startTime: 660,
    endTime: 720,
    isAvailable: true,
    reasonCode: 'AVAILABLE',
  };

  it('4. Adapter failure: gracefully falls back to deterministic explanation', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateError: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('5. Timeout: falls back to deterministic explanation when adapter exceeds threshold', async () => {
    const res = await getAvailabilityExplanation(baseInput, {
      simulateTimeout: true,
      timeoutMs: 40,
    });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('6. Empty output: falls back to deterministic explanation if adapter returns whitespace/empty', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateEmpty: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('7. Contradictory output: caught by validation and safely replaced with fallback', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateContradiction: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('8. Output with > 2 sentences is rejected and replaced with fallback', () => {
    const threeSentences = 'This is sentence one. This is sentence two. This is sentence three.';
    expect(validateExplanation(threeSentences, true)).toBe(false);
  });
});

describe('Explanation Module — Reason Mapping', () => {
  it('maps standard checkAvailability messages accurately', () => {
    expect(mapReasonToCode(undefined, true)).toBe('AVAILABLE');
    expect(mapReasonToCode('Room is blocked.', false)).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode('Requested time overlaps an existing booking.', false)).toBe('OVERLAPS_EXISTING');
    expect(mapReasonToCode('Booking cannot exceed 120 minutes.', false)).toBe('EXCEEDS_MAX_DURATION');
    expect(mapReasonToCode('Start time must be after the current time.', false)).toBe('START_BEFORE_NOW');
    expect(mapReasonToCode('End time must be later than start time.', false)).toBe('END_BEFORE_START');
    expect(mapReasonToCode('Times must be between 0 and 1440 minutes.', false)).toBe('OUT_OF_RANGE');
    expect(mapReasonToCode('Enter a value for every time field.', false)).toBe('BLANK_INPUT');
  });
});

describe('Explanation UI Integration in App', () => {
  it('shows Explain Availability button after availability check, generates explanation on click, and clears on room/time change', async () => {
    const React = await import('react');
    const { render, screen, fireEvent, cleanup } = await import('@testing-library/react');
    const { default: App } = await import('@/App');

    render(React.createElement(App));

    // Select room A-204 and check availability
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));

    // Status is visible
    expect(screen.getByText('Available')).toBeTruthy();

    // Explain button is present
    const explainButton = screen.getByRole('button', { name: 'Explain Availability' });
    expect(explainButton).toBeTruthy();

    // Click Explain Availability
    fireEvent.click(explainButton);

    // AI Explanation section appears
    const aiSection = await screen.findByTestId('ai-explanation-section');
    expect(aiSection).toBeTruthy();
    expect(screen.getByText(/AI Explanation \(Simulated\)/i)).toBeTruthy();

    // Availability status remains visible
    expect(screen.getByText('Available')).toBeTruthy();

    // Changing time clears explanation
    fireEvent.change(screen.getByLabelText('Start time (min since midnight)'), {
      target: { value: '700' },
    });
    expect(screen.queryByTestId('ai-explanation-section')).toBeNull();

    cleanup();
  });

  it('F-01 Regression: discards in-flight explanation if room or time changes before it completes', async () => {
    const React = await import('react');
    const { render, screen, fireEvent, act, cleanup } = await import('@testing-library/react');
    const { default: App } = await import('@/App');

    render(React.createElement(App));

    // Check Study Room A-204
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));

    const explainButton = screen.getByRole('button', { name: 'Explain Availability' });
    expect(explainButton).toBeTruthy();

    // Start explanation request (async)
    fireEvent.click(explainButton);

    // While explanation is in flight, immediately switch room to B-105
    fireEvent.click(screen.getByRole('button', { name: /Study Room B-105/ }));

    // Wait for any pending async promises to settle
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    // Outdated explanation for A-204 must NOT appear
    expect(screen.queryByTestId('ai-explanation-section')).toBeNull();

    cleanup();
  });
});

describe('F-02 Regression — Invalid Time Interval Handling', () => {
  it('accepts endTime < startTime with END_BEFORE_START and isAvailable=false', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 720,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    };
    const validation = validateExplainInput(input);
    expect(validation.valid).toBe(true);

    const outcome = await getAvailabilityExplanation(input);
    expect(outcome.explanation.toLowerCase()).toContain('later than');
    expect(countSentences(outcome.explanation)).toBeLessThanOrEqual(2);
  });

  it('accepts endTime = startTime with END_BEFORE_START and isAvailable=false', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 700,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    };
    const validation = validateExplainInput(input);
    expect(validation.valid).toBe(true);

    const outcome = await getAvailabilityExplanation(input);
    expect(outcome.explanation.toLowerCase()).toContain('later than');
  });

  it('rejects endTime <= startTime when isAvailable=true', () => {
    const res = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 650,
      isAvailable: true,
      reasonCode: 'AVAILABLE',
    });
    expect(res.valid).toBe(false);
    expect(res.error).toContain('End time cannot be less than or equal to start time');
  });

  it('rejects incorrect reasonCode combinations for inverted intervals', () => {
    // endTime <= startTime but reasonCode is not END_BEFORE_START
    const res1 = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 650,
      isAvailable: false,
      reasonCode: 'ROOM_BLOCKED',
    });
    expect(res1.valid).toBe(false);
    expect(res1.error).toContain('endTime <= startTime must have reasonCode END_BEFORE_START');

    // endTime > startTime but reasonCode is END_BEFORE_START
    const res2 = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 600,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    });
    expect(res2.valid).toBe(false);
    expect(res2.error).toContain('reasonCode END_BEFORE_START requires endTime to be less than or equal to startTime');
  });
});
