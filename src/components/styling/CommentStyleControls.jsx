import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { FONT_OPTIONS, FONT_WEIGHT_OPTIONS } from '../../constants/defaultCampaign';
import { buildFontWeightPatch } from '../../utils/styleHelpers';
import ColorInput from '../ui/ColorInput';
import FontStyleToggleGroup from '../ui/FontStyleToggleGroup';
import NumberStepper from '../ui/NumberStepper';
import SegmentedControl from '../ui/SegmentedControl';

export default function CommentStyleControls({ value, onChange }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ColorInput
          label="Border Color"
          value={value.borderColor}
          onChange={(borderColor) => onChange({ borderColor })}
        />
        <ColorInput
          label="Text Color"
          value={value.textColor}
          onChange={(textColor) => onChange({ textColor })}
        />
        <ColorInput
          label="Background Color"
          value={value.backgroundColor}
          onChange={(backgroundColor) => onChange({ backgroundColor })}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <NumberStepper
          label="Border Width"
          value={value.borderWidth}
          onChange={(borderWidth) => onChange({ borderWidth })}
          min={0}
          max={6}
          step={0.5}
          unit="px"
        />
        <NumberStepper
          label="Font Size"
          value={value.fontSize}
          onChange={(fontSize) => onChange({ fontSize })}
          min={10}
          max={22}
          unit="px"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Font Weight</label>
          <select
            value={value.fontWeight || '400'}
            onChange={(e) => onChange(buildFontWeightPatch(e.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-sm outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          >
            {FONT_WEIGHT_OPTIONS.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Font</label>
          <select
            value={value.fontFamily}
            onChange={(e) => onChange({ fontFamily: e.target.value })}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-sm outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <FontStyleToggleGroup value={value} onChange={onChange} syncWeight />

        <SegmentedControl
          label="Alignment"
          value={value.alignment}
          onChange={(alignment) => onChange({ alignment })}
          options={[
            { value: 'left', label: 'Left', icon: AlignLeft, showLabel: false },
            { value: 'center', label: 'Center', icon: AlignCenter, showLabel: false },
            { value: 'right', label: 'Right', icon: AlignRight, showLabel: false },
          ]}
        />
      </div>
    </div>
  );
}
