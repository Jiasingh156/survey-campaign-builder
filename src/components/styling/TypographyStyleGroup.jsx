import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { FONT_OPTIONS, FONT_WEIGHT_OPTIONS } from '../../constants/defaultCampaign';
import { buildFontWeightPatch } from '../../utils/styleHelpers';
import ColorInput from '../ui/ColorInput';
import FontStyleToggleGroup from '../ui/FontStyleToggleGroup';
import NumberStepper from '../ui/NumberStepper';
import SegmentedControl from '../ui/SegmentedControl';
import SpacingBox from '../ui/SpacingBox';

export default function TypographyStyleGroup({
  value,
  onChange,
  showWeight = true,
  showMargins = true,
}) {
  return (
    <div className="space-y-4">
      {/* Color & Font Family */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ColorInput
          label="Text Color"
          value={value.color}
          onChange={(color) => onChange({ color })}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Font Family</label>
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
      </div>

      {/* Size & Weight */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberStepper
          label="Font Size"
          value={value.fontSize}
          onChange={(fontSize) => onChange({ fontSize })}
          min={10}
          max={42}
          unit="px"
        />
        {showWeight && (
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
        )}
      </div>

      {/* Style Toggles & Alignment */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FontStyleToggleGroup value={value} onChange={onChange} syncWeight={showWeight} />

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

      {/* Margins */}
      {showMargins && (
        <SpacingBox
          label="Margins"
          mode="margin"
          value={value.margin}
          onChange={(margin) => onChange({ margin })}
          min={0}
          max={64}
        />
      )}
    </div>
  );
}
