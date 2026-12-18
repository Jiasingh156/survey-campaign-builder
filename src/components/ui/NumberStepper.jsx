import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

export default function NumberStepper({
  label,
  value,
  onChange,
  min = 0,
  max = 500,
  step = 1,
  unit = '',
  disabled = false,
}) {
  const numeric = Number(value) || 0;
  const [draft, setDraft] = useState(String(value ?? min));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value ?? min));
    }
  }, [value, min, isFocused]);

  const clampAndCommit = (next) => {
    const parsed = Number(next);
    const clamped = Number.isNaN(parsed)
      ? min
      : Math.max(min, Math.min(max, parsed));
    onChange(clamped);
    return clamped;
  };

  const handleInputChange = (e) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw === '' || raw === '-') return;
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const committed = clampAndCommit(draft === '' ? min : draft);
    setDraft(String(committed));
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15">
        <button
          type="button"
          onClick={() => {
            if (disabled) return;
            const committed = clampAndCommit(Number((numeric - step).toFixed(2)));
            setDraft(String(committed));
          }}
          disabled={disabled || numeric <= min}
          className="flex h-full w-8 shrink-0 items-center justify-center rounded-l-lg border-r border-slate-100 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Decrease ${label || 'value'}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <div className="flex flex-1 items-center px-2">
          <input
            type="number"
            value={isFocused ? draft : value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onFocus={() => {
              setIsFocused(true);
              setDraft(String(value ?? min));
            }}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            className="no-spinner w-full min-w-0 bg-transparent text-center text-xs font-medium tabular-nums text-slate-800 outline-none"
            aria-label={label || 'Numeric input'}
          />
          {unit && <span className="ml-1 text-[11px] text-slate-400">{unit}</span>}
        </div>
        <button
          type="button"
          onClick={() => {
            if (disabled) return;
            const committed = clampAndCommit(Number((numeric + step).toFixed(2)));
            setDraft(String(committed));
          }}
          disabled={disabled || numeric >= max}
          className="flex h-full w-8 shrink-0 items-center justify-center rounded-r-lg border-l border-slate-100 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Increase ${label || 'value'}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
