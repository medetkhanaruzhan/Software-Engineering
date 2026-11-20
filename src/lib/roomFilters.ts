import type { Room } from '@/lib/rooms';

export const toAttendeeCount = (v: number): number => {
  if (Number.isNaN(v)) return 1;
  return Math.max(1, Math.trunc(v));
};

export function filterRooms(
  rooms: Room[],
  attendees: number,
  requiredEquipment: string[],
): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= attendees &&
      requiredEquipment.every((item) => room.equipment.includes(item)),
  );
}
