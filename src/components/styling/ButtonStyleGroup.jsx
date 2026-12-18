import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { FONT_OPTIONS } from '../../constants/defaultCampaign';
import ColorInput from '../ui/ColorInput';
import FontStyleToggleGroup from '../ui/FontStyleToggleGroup';
import NumberStepper from '../ui/NumberStepper';
import SegmentedControl from '../ui/SegmentedControl';
import SpacingBox from '../ui/SpacingBox';
import ToggleSwitch from '../ui/ToggleSwitch';

export default function ButtonStyleGroup({ value, onChange }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200/70">
        <ToggleSwitch
          label="Occupy Full Width"
          description="Stretch button across the full container width."
          checked={value.fullWidth}
          onChange={(fullWidth) => onChange({ fullWidth })}
        />
      </div>

      {/* Colors */}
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

      {/* Font, Font Size, Font Style */}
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

        <NumberStepper
          label="Font Size"
          value={value.fontSize}
          onChange={(fontSize) => onChange({ fontSize })}
          min={10}
          max={24}
          unit="px"
        />

        <FontStyleToggleGroup value={value} onChange={onChange} syncWeight={false} />
      </div>

      {/* Dimensions & Border */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <NumberStepper
          label="Height"
          value={value.height}
          onChange={(height) => onChange({ height })}
          min={30}
          max={72}
          unit="px"
        />
        <div className={value.fullWidth ? 'opacity-50 pointer-events-none' : ''}>
          <NumberStepper
            label={value.fullWidth ? 'Width (Full)' : 'Width'}
            value={value.width}
            onChange={(width) => onChange({ width })}
            min={80}
            max={340}
            unit="px"
            disabled={Boolean(value.fullWidth)}
          />
        </div>
        <NumberStepper
          label="Border Width"
          value={value.borderWidth}
          onChange={(borderWidth) => onChange({ borderWidth })}
          min={0}
          max={6}
          step={0.5}
          unit="px"
        />
      </div>

      {/* Corner Radius */}
      <SpacingBox
        label="Corner Radius"
        mode="radius"
        value={value.cornerRadius}
        onChange={(cornerRadius) => onChange({ cornerRadius })}
        min={0}
        max={36}
      />

      {/* Alignment */}
      <SegmentedControl
        label="Alignment"
        value={value.alignment}
        onChange={(alignment) => onChange({ alignment })}
        options={[
          { value: 'left', label: 'Left', icon: AlignLeft },
          { value: 'center', label: 'Center', icon: AlignCenter },
          { value: 'right', label: 'Right', icon: AlignRight },
        ]}
      />

      {/* Margins */}
      <SpacingBox
        label="Margins"
        mode="margin"
        value={value.margin}
        onChange={(margin) => onChange({ margin })}
        min={0}
        max={64}
      />
    </div>
  );
}
