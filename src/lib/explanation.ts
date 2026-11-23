import { minutesToHHMM, type ReasonCode } from '@/lib/availability';

export type { ReasonCode };

export interface ExplainAvailabilityInput {
  roomLabel: string;
  startTime: number;
  endTime: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplainAvailabilityOutput {
  explanation: string;
  source: 'mock-llm' | 'deterministic-fallback';
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface MockLlmOptions {
  timeoutMs?: number;
  simulateError?: boolean;
  simulateTimeout?: boolean;
  simulateEmpty?: boolean;
  simulateContradiction?: boolean;
}

export const VALID_REASON_CODES: readonly ReasonCode[] = [
  'AVAILABLE',
  'ROOM_BLOCKED',
  'OVERLAPS_EXISTING',
  'EXCEEDS_MAX_DURATION',
  'START_BEFORE_NOW',
  'END_BEFORE_START',
  'OUT_OF_RANGE',
  'BLANK_INPUT',
  'UNKNOWN_REASON',
] as const;

export function mapReasonToCode(
  reason?: string,
  isAvailable?: boolean,
  reasonCode?: ReasonCode
): ReasonCode {
  if (isAvailable === true) {
    return 'AVAILABLE';
  }

  if (isAvailable === false && reasonCode && VALID_REASON_CODES.includes(reasonCode) && reasonCode !== 'AVAILABLE') {
    return reasonCode;
  }

  if (isAvailable === undefined && reasonCode && VALID_REASON_CODES.includes(reasonCode)) {
    return reasonCode;
  }

  if (!reason) return 'UNKNOWN_REASON';

  if (reason.includes('blocked')) return 'ROOM_BLOCKED';
  if (reason.includes('overlaps')) return 'OVERLAPS_EXISTING';
  if (reason.includes('exceed 120')) return 'EXCEEDS_MAX_DURATION';
  if (reason.includes('after the current time')) return 'START_BEFORE_NOW';
  if (reason.includes('later than start time')) return 'END_BEFORE_START';
  if (reason.includes('between 0 and 1440')) return 'OUT_OF_RANGE';
  if (reason.includes('Enter a value')) return 'BLANK_INPUT';

  return 'UNKNOWN_REASON';
}

export function validateExplainInput(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Input must be a valid object.' };
  }

  const { roomLabel, startTime, endTime, isAvailable, reasonCode } = input as Record<string, unknown>;

  if (typeof roomLabel !== 'string' || roomLabel.trim().length === 0) {
    return { valid: false, error: 'Room label must be a non-empty string.' };
  }

  if (roomLabel.length > 50) {
    return { valid: false, error: 'Room label cannot exceed 50 characters.' };
  }

  if (typeof startTime !== 'number' || Number.isNaN(startTime) || startTime < 0 || startTime > 1440) {
    return { valid: false, error: 'Start time must be a number between 0 and 1440.' };
  }

  if (typeof endTime !== 'number' || Number.isNaN(endTime) || endTime < 0 || endTime > 1440) {
    return { valid: false, error: 'End time must be a number between 0 and 1440.' };
  }

  if (typeof isAvailable !== 'boolean') {
    return { valid: false, error: 'isAvailable must be a boolean.' };
  }

  if (typeof reasonCode !== 'string' || !VALID_REASON_CODES.includes(reasonCode as ReasonCode)) {
    return { valid: false, error: 'Invalid or missing reasonCode.' };
  }

  if (isAvailable && reasonCode !== 'AVAILABLE') {
    return { valid: false, error: 'reasonCode must be AVAILABLE when isAvailable is true.' };
  }

  if (!isAvailable && reasonCode === 'AVAILABLE') {
    return { valid: false, error: 'reasonCode cannot be AVAILABLE when isAvailable is false.' };
  }

  if (endTime <= startTime) {
    if (isAvailable) {
      return { valid: false, error: 'End time cannot be less than or equal to start time when isAvailable is true.' };
    }
    if (reasonCode !== 'END_BEFORE_START') {
      return { valid: false, error: 'endTime <= startTime must have reasonCode END_BEFORE_START.' };
    }
  } else if (reasonCode === 'END_BEFORE_START') {
    return { valid: false, error: 'reasonCode END_BEFORE_START requires endTime to be less than or equal to startTime.' };
  }

  return { valid: true };
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g);
  return matches ? matches.length : 1;
}

export function validateExplanation(text: string, isAvailable: boolean): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  if (countSentences(trimmed) > 2) return false;

  const lower = trimmed.toLowerCase();
  if (isAvailable) {
    if (
      lower.includes('unavailable') ||
      lower.includes('blocked') ||
      lower.includes('cannot be booked') ||
      lower.includes('conflicts with') ||
      lower.includes('exceeds the 2-hour') ||
      lower.includes('exceeds 120')
    ) {
      return false;
    }
  } else {
    if (
      lower.includes('is open and ready') ||
      lower.includes('can book this reservation') ||
      lower.includes('completely free and available') ||
      lower.includes('is available for your group')
    ) {
      return false;
    }
  }

  return true;
}

export interface TemplateContext {
  roomLabel: string;
  startHHMM: string;
  endHHMM: string;
}

export interface ExplanationTemplate {
  fallback: (ctx: TemplateContext) => string;
  mock: (ctx: TemplateContext) => string;
}

export const EXPLANATION_TEMPLATES: Record<ReasonCode, ExplanationTemplate> = {
  AVAILABLE: {
    fallback: ({ roomLabel, startHHMM, endHHMM }) =>
      `${roomLabel} is free from ${startHHMM} to ${endHHMM}. Your requested booking meets all scheduling requirements.`,
    mock: ({ roomLabel, startHHMM, endHHMM }) =>
      `${roomLabel} is open and ready for your group from ${startHHMM} to ${endHHMM}. All scheduling criteria and time limits are satisfied.`,
  },
  ROOM_BLOCKED: {
    fallback: ({ roomLabel }) =>
      `${roomLabel} is currently blocked and cannot be reserved. Please select an unblocked study room.`,
    mock: ({ roomLabel }) =>
      `${roomLabel} is currently marked as blocked and cannot be reserved for this session. Please select another available room on campus.`,
  },
  OVERLAPS_EXISTING: {
    fallback: ({ roomLabel, startHHMM, endHHMM }) =>
      `Your requested time (${startHHMM}–${endHHMM}) conflicts with an existing booking in ${roomLabel}. Please choose an adjacent or alternative time slot.`,
    mock: ({ roomLabel, startHHMM, endHHMM }) =>
      `${roomLabel} is already occupied during your requested slot (${startHHMM}–${endHHMM}). You can choose an earlier or later time slot to avoid the overlap.`,
  },
  EXCEEDS_MAX_DURATION: {
    fallback: () =>
      `The requested duration exceeds the 120-minute maximum allowance. Please shorten your study session to 2 hours or less.`,
    mock: () =>
      `Your study session exceeds the 2-hour maximum booking limit. Please reduce the scheduled duration to 120 minutes or less.`,
  },
  START_BEFORE_NOW: {
    fallback: ({ startHHMM }) =>
      `The requested start time (${startHHMM}) has already passed or matches the current clock. Please select a future time slot.`,
    mock: ({ startHHMM }) =>
      `The start time (${startHHMM}) is in the past compared to the current campus clock. Please choose a slot that begins after the current time.`,
  },
  END_BEFORE_START: {
    fallback: ({ startHHMM, endHHMM }) =>
      `The requested end time (${endHHMM}) must be later than the start time (${startHHMM}). Please adjust your booking interval.`,
    mock: ({ startHHMM, endHHMM }) =>
      `Your requested end time (${endHHMM}) is set before or at the start time. Please ensure your ending time is later than ${startHHMM}.`,
  },
  OUT_OF_RANGE: {
    fallback: () =>
      `The requested times fall outside the 24-hour campus schedule range. Please select valid times within the day.`,
    mock: () =>
      `The specified times are outside the 24-hour campus schedule range. Please enter times between 00:00 and 24:00.`,
  },
  BLANK_INPUT: {
    fallback: () =>
      `One or more required time fields are incomplete. Please specify valid start and end times.`,
    mock: () =>
      `Please fill in all time values before checking room availability. Each field requires a valid number of minutes.`,
  },
  UNKNOWN_REASON: {
    fallback: ({ roomLabel, startHHMM, endHHMM }) =>
      `${roomLabel} is not available for the requested time (${startHHMM}–${endHHMM}). Please adjust your request or select another room.`,
    mock: ({ roomLabel, startHHMM, endHHMM }) =>
      `${roomLabel} cannot be booked for ${startHHMM}–${endHHMM}. Please check alternative times or other rooms.`,
  },
};

export function getDeterministicFallback(input: ExplainAvailabilityInput): string {
  const ctx: TemplateContext = {
    roomLabel: input.roomLabel,
    startHHMM: minutesToHHMM(input.startTime),
    endHHMM: minutesToHHMM(input.endTime),
  };

  const key: ReasonCode = input.isAvailable ? 'AVAILABLE' : input.reasonCode;
  const template = EXPLANATION_TEMPLATES[key] ?? EXPLANATION_TEMPLATES.UNKNOWN_REASON;
  return template.fallback(ctx);
}

export async function mockLlmAdapter(
  input: ExplainAvailabilityInput,
  options?: MockLlmOptions
): Promise<string> {
  if (options?.simulateError) {
    throw new Error('Simulated LLM adapter exception');
  }

  if (options?.simulateTimeout) {
    const delay = (options.timeoutMs ?? 50) + 50;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  if (options?.simulateEmpty) {
    return '   ';
  }

  if (options?.simulateContradiction) {
    return input.isAvailable
      ? `${input.roomLabel} is completely blocked and unavailable. You cannot book this room.`
      : `${input.roomLabel} is completely free and available. You can book this reservation right now.`;
  }

  const ctx: TemplateContext = {
    roomLabel: input.roomLabel,
    startHHMM: minutesToHHMM(input.startTime),
    endHHMM: minutesToHHMM(input.endTime),
  };

  const key: ReasonCode = input.isAvailable ? 'AVAILABLE' : input.reasonCode;
  const template = EXPLANATION_TEMPLATES[key] ?? EXPLANATION_TEMPLATES.UNKNOWN_REASON;
  return template.mock(ctx);
}

export async function getAvailabilityExplanation(
  input: ExplainAvailabilityInput,
  options?: MockLlmOptions
): Promise<ExplainAvailabilityOutput> {
  const validation = validateExplainInput(input);
  if (!validation.valid) {
    throw new Error(`Input validation failed: ${validation.error}`);
  }

  const timeoutMs = options?.timeoutMs ?? 1000;

  try {
    const adapterPromise = mockLlmAdapter(input, options);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Adapter timeout')), timeoutMs)
    );

    const rawExplanation = await Promise.race([adapterPromise, timeoutPromise]);

    if (!validateExplanation(rawExplanation, input.isAvailable)) {
      return {
        explanation: getDeterministicFallback(input),
        source: 'deterministic-fallback',
      };
    }

    return {
      explanation: rawExplanation.trim(),
      source: 'mock-llm',
    };
  } catch {
    return {
      explanation: getDeterministicFallback(input),
      source: 'deterministic-fallback',
    };
  }
}
