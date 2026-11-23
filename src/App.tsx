import { useState, useRef } from 'react';
import { CalendarHeart } from 'lucide-react';
import {
  checkAvailability,
  MINUTES_IN_DAY,
  minutesToHHMM,
  type AvailabilityResult as CheckOutcome,
} from '@/lib/availability';
import { filterRooms, toAttendeeCount } from '@/lib/roomFilters';
import { EQUIPMENT_OPTIONS, ROOMS } from '@/lib/rooms';
import AvailabilityResult from '@/components/AvailabilityResult';
import ExplainSection from '@/components/ExplainSection';
import NumberField from '@/components/NumberField';
import RoomList from '@/components/RoomList';
import {
  getAvailabilityExplanation,
  getDeterministicFallback,
  mapReasonToCode,
  type ExplainAvailabilityOutput,
} from '@/lib/explanation';

const findMatchingRooms = (attendees: number, equipment: string[]) =>
  filterRooms(ROOMS, toAttendeeCount(attendees), equipment);

function App() {
  const [currentTime, setCurrentTime] = useState(540);
  const [startTime, setStartTime] = useState(660);
  const [endTime, setEndTime] = useState(720);
  const [attendees, setAttendees] = useState(1);
  const [requiredEquipment, setRequiredEquipment] = useState<string[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [result, setResult] = useState<CheckOutcome | null>(null);
  const [explanation, setExplanation] = useState<ExplainAvailabilityOutput | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const explanationRequestIdRef = useRef(0);

  const matchingRooms = findMatchingRooms(attendees, requiredEquipment);
  const selectedRoom = matchingRooms.find((room) => room.id === selectedRoomId) ?? null;

  const invalidateExplanation = () => {
    explanationRequestIdRef.current += 1;
    setExplanation(null);
    setIsExplaining(false);
  };

  const updateFilters = (nextAttendees: number, nextEquipment: string[]) => {
    const nextMatches = findMatchingRooms(nextAttendees, nextEquipment);
    setAttendees(nextAttendees);
    setRequiredEquipment(nextEquipment);
    setResult(null);
    invalidateExplanation();
    if (!nextMatches.some((room) => room.id === selectedRoomId)) setSelectedRoomId(null);
  };

  const toggleEquipment = (item: string) => {
    const next = requiredEquipment.includes(item)
      ? requiredEquipment.filter((e) => e !== item)
      : [...requiredEquipment, item];
    updateFilters(attendees, next);
  };

  const handleSelectRoom = (id: string) => {
    setSelectedRoomId(id);
    setResult(null);
    invalidateExplanation();
  };

  const handleCheck = () => {
    if (!selectedRoom) return;
    setResult(
      checkAvailability({
        currentTime,
        startTime,
        endTime,
        roomBlocked: selectedRoom.blocked,
        existingBookings: selectedRoom.bookings,
      })
    );
    invalidateExplanation();
  };

  const handleTimeChange = (setter: (v: number) => void) => (v: number) => {
    setter(v);
    setResult(null);
    invalidateExplanation();
  };

  const handleExplain = async () => {
    if (!selectedRoom || !result) return;
    const currentRequestId = ++explanationRequestIdRef.current;
    setIsExplaining(true);
    const input = {
      roomLabel: selectedRoom.name,
      startTime,
      endTime,
      isAvailable: result.available,
      reasonCode: mapReasonToCode(result.reason, result.available, result.reasonCode),
    };

    try {
      const outcome = await getAvailabilityExplanation(input);
      if (explanationRequestIdRef.current === currentRequestId) {
        setExplanation(outcome);
      }
    } catch {
      if (explanationRequestIdRef.current === currentRequestId) {
        setExplanation({
          explanation: getDeterministicFallback(input),
          source: 'deterministic-fallback',
        });
      }
    } finally {
      if (explanationRequestIdRef.current === currentRequestId) {
        setIsExplaining(false);
      }
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-rose-50 via-blush-50 to-pink-50 px-4 py-10 sm:py-14">
      {/* Decorative blurred shapes */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -left-32 h-80 w-80 rounded-full bg-pink-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-rose-100/50 blur-3xl" />

      <div className="relative mx-auto max-w-2xl">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-white/70 p-3 shadow-sm ring-1 ring-rose-100">
            <CalendarHeart className="h-7 w-7 text-rose-500" />
          </div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">
            Smart Campus
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-plum-900 sm:text-4xl">
            Room Availability Checker
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-rose-400 sm:text-base">
            Find a study room that fits your group and equipment needs, then check its availability.
          </p>
        </header>

        {/* CARD 1 — Requirements */}
        <section className="mb-5 rounded-[20px] border border-rose-100 bg-white/80 p-6 shadow-[0_2px_20px_-4px_rgba(244,114,182,0.15)] backdrop-blur-sm sm:p-7">
          <h3 className="mb-5 text-base font-semibold text-plum-900">Find a Room</h3>

          <NumberField
            id="attendees"
            label="Number of attendees"
            value={attendees}
            min={1}
            widthClass="w-32"
            onChange={(v) => updateFilters(v, requiredEquipment)}
          />

          <fieldset className="mt-5">
            <legend className="mb-2.5 text-sm font-medium text-plum-800">Required equipment</legend>
            <div className="flex flex-wrap gap-2.5">
              {EQUIPMENT_OPTIONS.map((item) => {
                const checked = requiredEquipment.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition ${
                      checked
                        ? 'border-rose-400 bg-rose-50 text-plum-900'
                        : 'border-rose-200 bg-white/80 text-plum-700 hover:border-rose-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEquipment(item)}
                      className="h-4 w-4 rounded border-rose-300 text-rose-500 focus:ring-rose-300 focus:ring-offset-0"
                    />
                    {item}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* CARD 2 — Matching rooms */}
        <section className="mb-5 rounded-[20px] border border-rose-100 bg-white/80 p-6 shadow-[0_2px_20px_-4px_rgba(244,114,182,0.15)] backdrop-blur-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold text-plum-900">Matching Rooms</h3>
            <span className="text-xs text-rose-400">
              {matchingRooms.length} {matchingRooms.length === 1 ? 'room' : 'rooms'} found
            </span>
          </div>

          {matchingRooms.length === 0 ? (
            <p className="rounded-xl bg-rose-50/70 px-4 py-3 text-sm text-plum-700">
              No rooms match your requirements.
            </p>
          ) : (
            <RoomList
              rooms={matchingRooms}
              selectedRoomId={selectedRoomId}
              onSelect={handleSelectRoom}
            />
          )}
        </section>

        {/* CARD 3 — Availability checker */}
        <section className="rounded-[20px] border border-rose-100 bg-white/80 p-6 shadow-[0_2px_20px_-4px_rgba(244,114,182,0.15)] backdrop-blur-sm sm:p-7">
          <h3 className="mb-2 text-base font-semibold text-plum-900">Check Availability</h3>
          <p className="mb-5 text-sm text-rose-400">
            {selectedRoom
              ? `Selected room: ${selectedRoom.name}`
              : 'Select a room above to check its availability.'}
          </p>

          <div className="grid gap-5 sm:grid-cols-3">
            <NumberField
              id="current-time"
              label="Current time (min since midnight)"
              value={currentTime}
              min={0}
              max={MINUTES_IN_DAY}
              hint={minutesToHHMM(currentTime)}
              onChange={handleTimeChange(setCurrentTime)}
            />
            <NumberField
              id="start-time"
              label="Start time (min since midnight)"
              value={startTime}
              min={0}
              max={MINUTES_IN_DAY}
              hint={minutesToHHMM(startTime)}
              onChange={handleTimeChange(setStartTime)}
            />
            <NumberField
              id="end-time"
              label="End time (min since midnight)"
              value={endTime}
              min={0}
              max={MINUTES_IN_DAY}
              hint={minutesToHHMM(endTime)}
              onChange={handleTimeChange(setEndTime)}
            />
          </div>

          <button
            onClick={handleCheck}
            disabled={!selectedRoom}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:from-rose-600 hover:to-pink-600 hover:shadow-lg hover:shadow-rose-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:from-rose-300 disabled:to-pink-300 disabled:shadow-none disabled:hover:from-rose-300 disabled:hover:to-pink-300"
          >
            Check Availability
          </button>
        </section>

        {result && (
          <div>
            <AvailabilityResult result={result} />
            <ExplainSection
              onExplain={handleExplain}
              isLoading={isExplaining}
              explanation={explanation}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
