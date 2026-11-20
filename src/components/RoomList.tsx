import { ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { minutesToHHMM } from '@/lib/availability';
import type { Room } from '@/lib/rooms';

interface RoomListProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelect: (id: string) => void;
}

export default function RoomList({ rooms, selectedRoomId, onSelect }: RoomListProps) {
  return (
    <ul className="space-y-3">
      {rooms.map((room) => {
        const selected = room.id === selectedRoomId;
        const bookedSlots = room.bookings
          .map((b) => `${minutesToHHMM(b.start)}–${minutesToHHMM(b.end)}`)
          .join(', ');

        return (
          <li key={room.id}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(room.id)}
              className={`w-full rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
                selected
                  ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-200'
                  : 'border-rose-100 bg-white hover:border-rose-300 hover:shadow-sm'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-plum-900">{room.name}</p>
                  <p className="text-xs text-rose-400">{room.id}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    room.blocked ? 'bg-rose-100 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  {room.blocked ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  {room.blocked ? 'Blocked' : 'Open'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-plum-700">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-rose-400" />
                  Capacity {room.capacity}
                </span>
                <span>Equipment: {room.equipment.join(', ')}</span>
              </div>

              <p className="mt-2 text-xs text-rose-400">
                Booked: {bookedSlots || 'No bookings'}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
