import React from 'react';

export default function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="inline-flex h-9 w-full rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
        {options.map((opt) => {
          const active = opt.value === value;
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              title={opt.label}
              aria-pressed={active}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/60'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {opt.showLabel !== false && <span>{opt.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
