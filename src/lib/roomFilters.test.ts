import { describe, it, expect } from 'vitest';
import { filterRooms } from '@/lib/roomFilters';
import { ROOMS } from '@/lib/rooms';

const idsOf = (rooms: { id: string }[]) => rooms.map((room) => room.id);

describe('filterRooms — F1 capacity', () => {
  it('includes a room whose capacity exactly matches the attendees', () => {
    expect(idsOf(filterRooms(ROOMS, 6, []))).toContain('D-102');
  });

  it('excludes rooms whose capacity is below the attendees', () => {
    expect(idsOf(filterRooms(ROOMS, 10, []))).toEqual(['C-301']);
  });

  it('includes rooms whose capacity is greater than the attendees', () => {
    expect(idsOf(filterRooms(ROOMS, 1, []))).toEqual(['A-204', 'B-105', 'C-301', 'D-102']);
  });

  it('returns no rooms when no room has enough capacity', () => {
    expect(filterRooms(ROOMS, 13, [])).toEqual([]);
  });
});

describe('filterRooms — F2 equipment', () => {
  it('includes rooms that contain all required equipment', () => {
    expect(idsOf(filterRooms(ROOMS, 1, ['Projector', 'Whiteboard']))).toEqual(['A-204', 'D-102']);
  });

  it('excludes rooms that are missing any required equipment', () => {
    expect(idsOf(filterRooms(ROOMS, 1, ['Computers', 'Projector']))).toEqual(['B-105', 'D-102']);
  });

  it('applies no equipment restriction when the requirement list is empty', () => {
    expect(idsOf(filterRooms(ROOMS, 1, []))).toHaveLength(ROOMS.length);
  });

  it('does not exclude blocked rooms', () => {
    expect(idsOf(filterRooms(ROOMS, 1, []))).toContain('D-102');
  });
});

describe('filterRooms — immutability', () => {
  it('does not mutate the original rooms or their bookings', () => {
    const snapshot = structuredClone(ROOMS);
    const result = filterRooms(ROOMS, 4, ['Projector']);

    expect(result).not.toBe(ROOMS);
    expect(ROOMS).toEqual(snapshot);
  });
});
