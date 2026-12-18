import React, { useMemo } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { STYLING_PRESETS } from '../../constants/stylingPresets';
import { areValuesEqual } from '../../context/campaignReducer';

export default function ThemePresetCards({ currentStyling, onApplyPreset }) {
  const activePresetId = useMemo(() => {
    const match = STYLING_PRESETS.find((preset) =>
      areValuesEqual(currentStyling, preset.styling)
    );
    return match ? match.id : null;
  }, [currentStyling]);

  return (
    <section
      aria-label="Styling Presets"
      className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-panel"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Theme Presets
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Apply a curated theme without changing your survey questions or copy.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          {activePresetId
            ? `${STYLING_PRESETS.find((p) => p.id === activePresetId)?.name} active`
            : 'Customized'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STYLING_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          const t = preset.previewTokens;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.styling)}
              aria-pressed={isActive}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/15'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              {/* Mini Visual Survey Card Preview */}
              <div className="w-full border-b border-slate-100 bg-slate-100/80 p-3">
                <div
                  className="mx-auto flex flex-col gap-1.5 rounded-lg p-2.5 shadow-sm"
                  style={{
                    backgroundColor: t.cardBg,
                    border: `1px solid ${t.cardBorder}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="h-2 w-24 rounded-sm"
                      style={{ backgroundColor: t.titleColor }}
                    />
                    <div
                      className="h-2 w-2 rounded-full opacity-40"
                      style={{ backgroundColor: t.subtitleColor }}
                    />
                  </div>
                  <div
                    className="h-1.5 w-32 rounded-sm opacity-75"
                    style={{ backgroundColor: t.subtitleColor }}
                  />
                  <div className="mt-1 space-y-1">
                    <div
                      className="flex h-4 items-center gap-1.5 rounded px-1.5"
                      style={{
                        backgroundColor: t.selectedBg,
                        border: `1px solid ${t.selectedBorder}`,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: t.selectedBorder }}
                      />
                      <span
                        className="h-1 w-14 rounded-sm"
                        style={{ backgroundColor: t.titleColor, opacity: 0.85 }}
                      />
                    </div>
                    <div
                      className="flex h-4 items-center gap-1.5 rounded px-1.5"
                      style={{
                        backgroundColor: t.optionBg,
                        border: `1px solid ${t.optionBorder}`,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full opacity-40"
                        style={{ backgroundColor: t.subtitleColor }}
                      />
                      <span
                        className="h-1 w-12 rounded-sm opacity-50"
                        style={{ backgroundColor: t.subtitleColor }}
                      />
                    </div>
                  </div>
                  <div
                    className="mt-0.5 flex h-4 w-full items-center justify-center rounded"
                    style={{ backgroundColor: t.ctaBg }}
                  >
                    <span
                      className="h-1 w-8 rounded-sm"
                      style={{ backgroundColor: t.ctaText, opacity: 0.9 }}
                    />
                  </div>
                </div>
              </div>

              {/* Preset Metadata */}
              <div className="flex w-full items-start justify-between gap-2 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900">
                      {preset.name}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      {t.fontLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {preset.tagline}
                  </p>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    isActive
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-transparent group-hover:border-slate-300'
                  }`}
                >
                  <Check className="h-3 w-3" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
