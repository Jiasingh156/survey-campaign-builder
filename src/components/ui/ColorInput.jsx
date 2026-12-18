import React, { useEffect, useState } from 'react';

function normalizeHex(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const sixMatch = trimmed.match(/^#?([0-9A-Fa-f]{6})$/);
  if (sixMatch) {
    return `#${sixMatch[1].toUpperCase()}`;
  }
  const threeMatch = trimmed.match(/^#?([0-9A-Fa-f]{3})$/);
  if (threeMatch) {
    const expanded = threeMatch[1]
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  return null;
}

export default function ColorInput({ label, value = '#000000', onChange }) {
  const normalizedValue = normalizeHex(value) || '#000000';
  const [draft, setDraft] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(value);
    }
  }, [value, isFocused]);

  const handleTextChange = (e) => {
    const raw = e.target.value;
    setDraft(raw);
    const trimmed = raw.trim();
    if (/^#?[0-9A-Fa-f]{6}$/.test(trimmed) || /^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
      onChange(normalizeHex(trimmed));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const committed = normalizeHex(draft);
    if (committed) {
      setDraft(committed);
      if (committed !== value) {
        onChange(committed);
      }
    } else {
      setDraft(value);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-slate-600">{label}</label>
      )}
      <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 shadow-sm transition hover:border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15">
        <label className="relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md shadow-inner ring-1 ring-inset ring-black/10">
          <input
            type="color"
            value={normalizedValue}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              setDraft(next);
              onChange(next);
            }}
            className="absolute inset-0 h-8 w-8 -translate-x-1 -translate-y-1 cursor-pointer opacity-0"
            aria-label={label || 'Pick color'}
          />
          <span
            className="h-full w-full"
            style={{ backgroundColor: normalizedValue }}
          />
        </label>
        <input
          type="text"
          value={isFocused ? draft : value}
          onFocus={() => {
            setIsFocused(true);
            setDraft(value);
          }}
          onChange={handleTextChange}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.currentTarget.blur();
            }
          }}
          maxLength={9}
          spellCheck={false}
          className="w-full min-w-0 bg-transparent font-mono text-xs tabular-nums text-slate-800 uppercase outline-none"
          aria-label={`${label || 'Color'} hex value`}
        />
      </div>
    </div>
  );
}
