import React from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { buildFontStyleTogglePatch } from '../../utils/styleHelpers';

const STYLE_BUTTONS = [
  { key: 'bold', label: 'Bold', icon: Bold },
  { key: 'italic', label: 'Italic', icon: Italic },
  { key: 'underline', label: 'Underline', icon: Underline },
];

export default function FontStyleToggleGroup({
  label = 'Font Style',
  value,
  onChange,
  syncWeight = true,
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="inline-flex h-9 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
        {STYLE_BUTTONS.map((item) => {
          const Icon = item.icon;
          const active = Boolean(value[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              onClick={() =>
                onChange(buildFontStyleTogglePatch(value, item.key, syncWeight))
              }
              title={item.label}
              aria-pressed={active}
              className={`flex flex-1 items-center justify-center rounded-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/60'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
