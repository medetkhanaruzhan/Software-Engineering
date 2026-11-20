import { CheckCircle2, XCircle } from 'lucide-react';
import {
  MAX_DURATION,
  MINUTES_IN_DAY,
  type AvailabilityResult as CheckOutcome,
} from '@/lib/availability';

interface AvailabilityResultProps {
  result: CheckOutcome;
}

export default function AvailabilityResult({ result }: AvailabilityResultProps) {
  return (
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
  );
}
