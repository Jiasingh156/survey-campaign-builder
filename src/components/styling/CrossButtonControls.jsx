import React, { useRef, useState } from 'react';
import { Trash2, UploadCloud, X } from 'lucide-react';
import { CROSS_BUTTON_STYLES } from '../../constants/defaultCampaign';
import { readCustomIconFile } from '../../utils/fileHelpers';
import ColorInput from '../ui/ColorInput';
import NumberStepper from '../ui/NumberStepper';
import SpacingBox from '../ui/SpacingBox';
import ToggleSwitch from '../ui/ToggleSwitch';

export default function CrossButtonControls({ value, onChange }) {
  const fileRef = useRef(null);
  const [iconError, setIconError] = useState(null);

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setIconError(null);
      const dataUrl = await readCustomIconFile(file);
      onChange({ customIcon: dataUrl });
    } catch (err) {
      setIconError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200/70">
        <ToggleSwitch
          label="Enable Cross Button"
          description="Allow respondents to dismiss the survey modal."
          checked={value.enabled}
          onChange={(enabled) => onChange({ enabled })}
        />
      </div>

      {value.enabled && (
        <>
          {/* Predefined Cross Styles */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Choose Cross Button Style
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {CROSS_BUTTON_STYLES.map((style) => {
                const active = value.presetStyle === style.id && !value.customIcon;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChange({ presetStyle: style.id, customIcon: null })}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center ${
                        style.id === 'minimal'
                          ? ''
                          : style.id === 'circle-soft'
                          ? 'rounded-full bg-slate-100'
                          : style.id === 'circle-outline'
                          ? 'rounded-full border border-slate-300'
                          : style.id === 'square-rounded'
                          ? 'rounded-lg bg-slate-100 border border-slate-200'
                          : 'rounded-full bg-slate-900 text-white'
                      }`}
                    >
                      <X
                        className={`h-3.5 w-3.5 ${
                          style.id === 'pill' ? 'text-white' : 'text-slate-700'
                        }`}
                      />
                    </span>
                    <span className="text-[11px] font-medium text-slate-700">
                      {style.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upload Custom Cross Icon */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Upload Custom Cross Icon
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".svg,.png,.jpg,.jpeg,.gif"
              onChange={handleIconUpload}
              className="hidden"
            />
            {value.customIcon ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={value.customIcon}
                    alt="Custom cross icon"
                    className="h-7 w-7 rounded border border-slate-200 bg-white object-contain p-1"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    Custom icon active
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ customIcon: null })}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/30"
              >
                <UploadCloud className="h-4 w-4 text-indigo-600" />
                <span>Upload SVG / PNG / JPG icon</span>
              </button>
            )}
            {iconError && (
              <p className="mt-1 text-xs font-medium text-rose-600">{iconError}</p>
            )}
          </div>

          {/* Colors */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ColorInput
              label="Cross Color"
              value={value.crossColor}
              onChange={(crossColor) => onChange({ crossColor })}
            />
            <ColorInput
              label="Fill Color"
              value={value.fillColor}
              onChange={(fillColor) => onChange({ fillColor })}
            />
            <ColorInput
              label="Stroke Color"
              value={value.strokeColor}
              onChange={(strokeColor) => onChange({ strokeColor })}
            />
          </div>

          {/* Size */}
          <div className="max-w-[200px]">
            <NumberStepper
              label="Button Size"
              value={value.size}
              onChange={(size) => onChange({ size })}
              min={20}
              max={48}
              unit="px"
            />
          </div>

          {/* Margins */}
          <SpacingBox
            label="Margins"
            mode="margin"
            value={value.margin}
            onChange={(margin) => onChange({ margin })}
            min={0}
            max={40}
          />
        </>
      )}
    </div>
  );
}
