export interface Booking {
  start: number;
  end: number;
}

export interface AvailabilityInput {
  currentTime: number;
  startTime: number;
  endTime: number;
  roomBlocked: boolean;
  existingBookings?: Booking[];
}

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
}

export const EXISTING_BOOKING: Booking = { start: 600, end: 660 };

export const MAX_DURATION = 120;
export const MINUTES_IN_DAY = 1440;

export function minutesToHHMM(min: number): string {
  const clamped = Math.max(0, Math.min(MINUTES_IN_DAY, Math.round(min)));
  const h = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function checkAvailability(input: AvailabilityInput): AvailabilityResult {
  const { currentTime, startTime: start, endTime: end, roomBlocked, existingBookings } = input;
  const bookings = existingBookings ?? [EXISTING_BOOKING];

  if ([currentTime, start, end].some(Number.isNaN)) {
    return { available: false, reason: 'Enter a value for every time field.' };
  }

  if (start < 0 || start > MINUTES_IN_DAY || end < 0 || end > MINUTES_IN_DAY) {
    return { available: false, reason: 'Times must be between 0 and 1440 minutes.' };
  }

  if (!(end > start)) {
    return { available: false, reason: 'End time must be later than start time.' };
  }

  if (!(start > currentTime)) {
    return { available: false, reason: 'Start time must be after the current time.' };
  }

  if (end - start > MAX_DURATION) {
    return { available: false, reason: 'Booking cannot exceed 120 minutes.' };
  }

  if (roomBlocked) {
    return { available: false, reason: 'Room is blocked.' };
  }

  for (const booking of bookings) {
    if (start < booking.end && end > booking.start) {
      return { available: false, reason: 'Requested time overlaps an existing booking.' };
    }
  }


  return { available: true };
}
