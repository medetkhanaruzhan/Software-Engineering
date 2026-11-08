import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, DoorClosed, CalendarHeart, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  checkAvailability,
  EXISTING_BOOKING,
  MAX_DURATION,
  MINUTES_IN_DAY,
  minutesToHHMM,
  type AvailabilityResult,
} from '@/lib/availability';

const clampInt = (v: number): number => {
  if (Number.isNaN(v)) return 0;
  return Math.max(0, Math.min(MINUTES_IN_DAY, Math.trunc(v)));
};

function App() {
  const [currentTime, setCurrentTime] = useState(540);
  const [startTime, setStartTime] = useState(660);
  const [endTime, setEndTime] = useState(720);
  const [roomBlocked, setRoomBlocked] = useState(false);
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const handleCheck = () => {
    setResult(
      checkAvailability({
        currentTime: clampInt(currentTime),
        startTime: clampInt(startTime),
        endTime: clampInt(endTime),
        roomBlocked,
      })
    );
  };

  const handleTimeChange = (setter: (v: number) => void) => (v: number) => {
    setter(v);
    setResult(null);
  };

  const renderField = (
    label: string,
    value: number,
    onChange: (v: number) => void
  ) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-plum-800">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="number"
          min={0}
          max={MINUTES_IN_DAY}
          value={Number.isNaN(value) ? '' : value}
          onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          className="w-24 rounded-xl border border-rose-200 bg-white/80 px-3 py-2.5 text-sm text-plum-900 shadow-sm transition focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
        />
        <span className="text-sm tabular-nums text-rose-400">
          {minutesToHHMM(value)}
        </span>
      </div>
    </div>
  );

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
            Quickly check whether Study Room A-204 is free for your chosen time slot.
          </p>
        </header>

        {/* CARD 1 — Room information */}
        <section className="mb-5 rounded-[20px] border border-rose-100 bg-white/80 p-6 shadow-[0_2px_20px_-4px_rgba(244,114,182,0.15)] backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50">
                <DoorClosed className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-plum-900">Study Room A-204</h2>
                <p className="text-xs text-rose-400">University Library · Floor 2</p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                roomBlocked
                  ? 'bg-rose-100 text-rose-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {roomBlocked ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              {roomBlocked ? 'Blocked' : 'Open'}
            </span>
          </div>

          <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-rose-50/70 px-4 py-3">
            <Clock className="h-4 w-4 shrink-0 text-rose-400" />
            <p className="text-sm text-plum-700">
              Existing booking:{' '}
              <span className="font-semibold text-plum-900">
                {minutesToHHMM(EXISTING_BOOKING.start)}–{minutesToHHMM(EXISTING_BOOKING.end)}
              </span>
              <span className="text-rose-400">
                {' '}({EXISTING_BOOKING.start}–{EXISTING_BOOKING.end} min)
              </span>
            </p>
          </div>
        </section>

        {/* CARD 2 — Availability checker */}
        <section className="rounded-[20px] border border-rose-100 bg-white/80 p-6 shadow-[0_2px_20px_-4px_rgba(244,114,182,0.15)] backdrop-blur-sm sm:p-7">
          <h3 className="mb-5 text-base font-semibold text-plum-900">Check Availability</h3>

          <div className="grid gap-5 sm:grid-cols-3">
            {renderField('Current time (min since midnight)', currentTime, handleTimeChange(setCurrentTime))}
            {renderField('Start time (min since midnight)', startTime, handleTimeChange(setStartTime))}
            {renderField('End time (min since midnight)', endTime, handleTimeChange(setEndTime))}
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={roomBlocked}
              onChange={(e) => { setRoomBlocked(e.target.checked); setResult(null); }}
              className="h-4 w-4 rounded border-rose-300 text-rose-500 focus:ring-rose-300 focus:ring-offset-0"
            />
            <span className="text-sm text-plum-700">Room blocked</span>
            <span className="text-xs text-rose-300">(prototype test control)</span>
          </label>

          <button
            onClick={handleCheck}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:from-rose-600 hover:to-pink-600 hover:shadow-lg hover:shadow-rose-200 active:scale-[0.99]"
          >
            Check Availability
          </button>
        </section>

        {/* Result */}
        {result && (
          <section
            className={`mt-5 flex items-start gap-4 rounded-[20px] border p-6 shadow-sm transition ${
              result.available
                ? 'border-emerald-200 bg-emerald-50/80'
                : 'border-rose-200 bg-rose-50/80'
            }`}
          >
            {result.available ? (
              <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="mt-0.5 h-7 w-7 shrink-0 text-rose-500" />
            )}
            <div>
              <p
                className={`text-lg font-bold ${
                  result.available ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {result.available ? 'Available' : 'Unavailable'}
              </p>
              {result.reason && (
                <p className="mt-1.5 text-sm text-plum-600">{result.reason}</p>
              )}
              <p className="mt-2.5 text-xs text-rose-300">
                Max {MAX_DURATION} min · valid input range 0–{MINUTES_IN_DAY} min
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
