import React, { useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import {
  FONT_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  OPTION_LAYOUTS,
} from '../../constants/defaultCampaign';
import { buildFontWeightPatch } from '../../utils/styleHelpers';
import ColorInput from '../ui/ColorInput';
import FontStyleToggleGroup from '../ui/FontStyleToggleGroup';
import NumberStepper from '../ui/NumberStepper';
import SegmentedControl from '../ui/SegmentedControl';
import SpacingBox from '../ui/SpacingBox';

function OptionStateEditor({ value, onChange }) {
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
          max={24}
          unit="px"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Font Weight</label>
          <select
            value={value.fontWeight || '500'}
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

export default function OptionStyleControls({
  optionList,
  selectedOption,
  unselectedOption,
  onChangeOptionList,
  onChangeSelectedOption,
  onChangeUnselectedOption,
}) {
  const [stateTab, setStateTab] = useState('selected'); // 'selected' | 'unselected'

  return (
    <div className="space-y-6">
      {/* Option Layout Picker */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-700">
          Option Layout
        </label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {OPTION_LAYOUTS.map((layout) => {
            const active = optionList.layout === layout.id;
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => onChangeOptionList({ layout: layout.id })}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    {layout.label}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      active ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {layout.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dimensions & Spacing */}
      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
        <NumberStepper
          label="Option Height"
          value={optionList.optionHeight}
          onChange={(optionHeight) => onChangeOptionList({ optionHeight })}
          min={32}
          max={90}
          unit="px"
        />
        <NumberStepper
          label="Bullet Spacing"
          value={optionList.bulletSpacing}
          onChange={(bulletSpacing) => onChangeOptionList({ bulletSpacing })}
          min={4}
          max={28}
          unit="px"
        />
        <NumberStepper
          label="Option Spacing"
          value={optionList.optionSpacing}
          onChange={(optionSpacing) => onChangeOptionList({ optionSpacing })}
          min={2}
          max={28}
          unit="px"
        />
      </div>

      {/* Corner Radius */}
      <SpacingBox
        label="Option Corner Radius"
        mode="radius"
        value={optionList.cornerRadius}
        onChange={(cornerRadius) => onChangeOptionList({ cornerRadius })}
        min={0}
        max={32}
      />

      {/* Selected vs Unselected Option Styling */}
      <div className="border-t border-slate-100 pt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Option State Styling
          </h3>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setStateTab('selected')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                stateTab === 'selected'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Selected Option
            </button>
            <button
              type="button"
              onClick={() => setStateTab('unselected')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                stateTab === 'unselected'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Unselected Option
            </button>
          </div>
        </div>

        {stateTab === 'selected' ? (
          <OptionStateEditor
            value={selectedOption}
            onChange={onChangeSelectedOption}
          />
        ) : (
          <OptionStateEditor
            value={unselectedOption}
            onChange={onChangeUnselectedOption}
          />
        )}
      </div>
    </div>
  );
}
