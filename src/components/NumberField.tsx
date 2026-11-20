interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  widthClass?: string;
  hint?: string;
}

export default function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  widthClass = 'w-24',
  hint,
}: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-plum-800">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          value={Number.isNaN(value) ? '' : value}
          onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          className={`${widthClass} rounded-xl border border-rose-200 bg-white/80 px-3 py-2.5 text-sm text-plum-900 shadow-sm transition focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200`}
        />
        {hint !== undefined && (
          <span className="text-sm tabular-nums text-rose-400">{hint}</span>
        )}
      </div>
    </div>
  );
}
