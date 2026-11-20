import { describe, it, expect } from 'vitest';
import { checkAvailability } from '@/lib/availability';
import { filterRooms } from '@/lib/roomFilters';
import { ROOMS, type Room } from '@/lib/rooms';

const NOW = 540;

const findRoom = (id: string): Room => {
  const room = ROOMS.find((r) => r.id === id);
  if (!room) throw new Error(`Room ${id} not found in ROOMS`);
  return room;
};

const checkRoom = (room: Room, startTime: number, endTime: number) =>
  checkAvailability({
    currentTime: NOW,
    startTime,
    endTime,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });

describe('F3 — blocked rooms', () => {
  it('D-102 (blocked in room data) returns unavailable for a free time slot', () => {
    const result = checkRoom(findRoom('D-102'), 660, 720);
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Room is blocked.');
  });

  it('A-204 (not blocked) returns available for a free time slot', () => {
    const result = checkRoom(findRoom('A-204'), 720, 780);
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('B-105 (not blocked) returns available for a free time slot', () => {
    const result = checkRoom(findRoom('B-105'), 600, 660);
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('C-301 (not blocked) returns available for a free time slot', () => {
    const result = checkRoom(findRoom('C-301'), 600, 660);
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });
});

describe('F4 — no matching rooms', () => {
  it('filtering with 15 attendees returns an empty list', () => {
    expect(filterRooms(ROOMS, 15, [])).toEqual([]);
  });

  it('filtering with 15 attendees and an equipment requirement returns an empty list', () => {
    expect(filterRooms(ROOMS, 15, ['Projector'])).toEqual([]);
  });
});

describe('F5 — room switching', () => {
  it('A-204 is unavailable for 600-660 because of its existing booking', () => {
    const result = checkRoom(findRoom('A-204'), 600, 660);
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  it('B-105 is available for 600-660 because its booking is at 720-780', () => {
    const result = checkRoom(findRoom('B-105'), 600, 660);
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('uses each room\'s own bookings, so the same slot gives different results per room', () => {
    const a204 = checkRoom(findRoom('A-204'), 600, 660);
    const b105 = checkRoom(findRoom('B-105'), 600, 660);
    expect(a204.available).not.toBe(b105.available);
  });
});
