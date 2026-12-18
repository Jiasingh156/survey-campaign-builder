import React, { useState } from 'react';
import { Link2, Unlink2 } from 'lucide-react';

const MARGIN_FIELDS = [
  { key: 'top', label: 'Top' },
  { key: 'right', label: 'Right' },
  { key: 'bottom', label: 'Bottom' },
  { key: 'left', label: 'Left' },
];

const RADIUS_FIELDS = [
  { key: 'tl', label: 'Top Left' },
  { key: 'tr', label: 'Top Right' },
  { key: 'bl', label: 'Bottom Left' },
  { key: 'br', label: 'Bottom Right' },
];

export default function SpacingBox({
  label,
  mode = 'margin', // 'margin' | 'radius'
  value = {},
  onChange,
  min = 0,
  max = 120,
}) {
  const fields = mode === 'radius' ? RADIUS_FIELDS : MARGIN_FIELDS;
  const [linked, setLinked] = useState(false);
  const [focusedKey, setFocusedKey] = useState(null);
  const [draft, setDraft] = useState('');

  const clampValue = (raw) => {
    const parsed = raw === '' ? 0 : Math.max(min, Math.min(max, Number(raw)));
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const commitValue = (key, safeVal) => {
    if (linked) {
      const next = {};
      fields.forEach((f) => {
        next[f.key] = safeVal;
      });
      onChange(next);
    } else {
      onChange({ ...value, [key]: safeVal });
    }
  };

  const handleFieldChange = (key, raw) => {
    setDraft(raw);
    if (raw === '' || raw === '-') return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
      commitValue(key, parsed);
    }
  };

  const handleBlur = (key) => {
    const safeVal = clampValue(draft);
    commitValue(key, safeVal);
    setFocusedKey(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
        <button
          type="button"
          onClick={() => setLinked((prev) => !prev)}
          title={linked ? 'Unlink individual values' : 'Link all 4 values'}
          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            linked
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
          }`}
        >
          {linked ? <Link2 className="h-3 w-3" /> : <Unlink2 className="h-3 w-3" />}
          <span>{linked ? 'Linked' : 'Individual'}</span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {fields.map((field) => {
          const isFieldFocused = focusedKey === field.key;
          return (
            <div
              key={field.key}
              className="flex flex-col rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm transition hover:border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15"
            >
              <span className="text-[10px] font-medium text-slate-400">{field.label}</span>
              <div className="flex items-center">
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={isFieldFocused ? draft : value[field.key] ?? 0}
                  onFocus={() => {
                    setFocusedKey(field.key);
                    setDraft(String(value[field.key] ?? 0));
                  }}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  onBlur={() => handleBlur(field.key)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  className="no-spinner w-full min-w-0 bg-transparent text-xs font-medium tabular-nums text-slate-800 outline-none"
                  aria-label={`${label || mode} ${field.label}`}
                />
                <span className="ml-0.5 text-[10px] text-slate-400">px</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
