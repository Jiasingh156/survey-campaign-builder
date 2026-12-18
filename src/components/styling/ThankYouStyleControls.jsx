import React, { useState } from 'react';
import TypographyStyleGroup from './TypographyStyleGroup';
import ButtonStyleGroup from './ButtonStyleGroup';
import NumberStepper from '../ui/NumberStepper';
import SpacingBox from '../ui/SpacingBox';

const TABS = [
  { id: 'title', label: 'Title' },
  { id: 'subtitle', label: 'Subtitle' },
  { id: 'image', label: 'Image' },
  { id: 'button', label: 'CTA Button' },
];

export default function ThankYouStyleControls({
  value,
  thankYouEnabled = true,
  onEnableThankYou,
  onChangeSubSection,
}) {
  const [subTab, setSubTab] = useState('title');

  return (
    <div className="space-y-5">
      {!thankYouEnabled && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <span>
            Thank You Page is currently turned off in Content settings.
          </span>
          {onEnableThankYou && (
            <button
              type="button"
              onClick={onEnableThankYou}
              className="rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-700"
            >
              Enable & Preview
            </button>
          )}
        </div>
      )}

      <div className="inline-flex w-full rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
              subTab === tab.id
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'title' && (
        <TypographyStyleGroup
          value={value.title}
          onChange={(patch) => onChangeSubSection('title', patch)}
        />
      )}

      {subTab === 'subtitle' && (
        <TypographyStyleGroup
          value={value.subtitle}
          onChange={(patch) => onChangeSubSection('subtitle', patch)}
        />
      )}

      {subTab === 'image' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberStepper
              label="Image Width"
              value={value.image.width}
              onChange={(width) => onChangeSubSection('image', { width })}
              min={32}
              max={280}
              unit="px"
            />
            <NumberStepper
              label="Image Height"
              value={value.image.height}
              onChange={(height) => onChangeSubSection('image', { height })}
              min={32}
              max={280}
              unit="px"
            />
          </div>
          <SpacingBox
            label="Image Margins"
            mode="margin"
            value={value.image.margin}
            onChange={(margin) => onChangeSubSection('image', { margin })}
            min={0}
            max={64}
          />
        </div>
      )}

      {subTab === 'button' && (
        <ButtonStyleGroup
          value={value.button}
          onChange={(patch) => onChangeSubSection('button', patch)}
        />
      )}
    </div>
  );
}
