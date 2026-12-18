import React from 'react';
import ColorInput from '../ui/ColorInput';
import NumberStepper from '../ui/NumberStepper';
import SpacingBox from '../ui/SpacingBox';

export default function AppearanceControls({ value, onChange }) {
  return (
    <div className="space-y-5">
      {/* Colors & Display Delay */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ColorInput
          label="Background Color"
          value={value.backgroundColor}
          onChange={(backgroundColor) => onChange({ backgroundColor })}
        />
        <NumberStepper
          label="Display Delay"
          value={value.displayDelay}
          onChange={(displayDelay) => onChange({ displayDelay })}
          min={0}
          max={15}
          step={0.5}
          unit="s"
        />
      </div>

      {/* Individual Corner Radius */}
      <SpacingBox
        label="Card Corner Radius"
        mode="radius"
        value={value.cornerRadius}
        onChange={(cornerRadius) => onChange({ cornerRadius })}
        min={0}
        max={48}
      />

      {/* Backdrop Color & Opacity */}
      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <ColorInput
          label="Backdrop Color"
          value={value.backdropColor}
          onChange={(backdropColor) => onChange({ backdropColor })}
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-600">
              Backdrop Opacity
            </label>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-slate-700">
              {value.backdropOpacity}%
            </span>
          </div>
          <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 shadow-sm transition hover:border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15">
            <input
              type="range"
              min={0}
              max={100}
              value={value.backdropOpacity}
              onChange={(e) =>
                onChange({ backdropOpacity: Number(e.target.value) })
              }
              style={{
                background: `linear-gradient(to right, #4F46E5 ${value.backdropOpacity}%, #E2E8F0 ${value.backdropOpacity}%)`,
              }}
              className="saas-range w-full cursor-pointer"
              aria-label="Backdrop opacity"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
