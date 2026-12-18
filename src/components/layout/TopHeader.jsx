import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';

export default function TopHeader({ mobileView, onToggleMobileView }) {
  const { campaign, dispatch, resetCampaign, storageWarning } = useCampaign();
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState(null);
  const fileInputRef = useRef(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(campaign, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (campaign.meta.campaignName || 'survey-campaign')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'survey-campaign'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.content || !parsed?.styling) {
          setImportError('Invalid campaign JSON format.');
          return;
        }
        setImportError(null);
        dispatch({ type: 'IMPORT_CAMPAIGN', payload: parsed });
      } catch {
        setImportError('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm lg:px-5">
      {/* Brand + Campaign Name */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1 sm:flex-initial">
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden text-xs font-semibold tracking-tight text-slate-400 sm:inline">
              PulseFlow
            </span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <input
              type="text"
              value={campaign.meta.campaignName}
              onChange={(e) =>
                dispatch({ type: 'SET_CAMPAIGN_NAME', payload: e.target.value })
              }
              placeholder="Untitled Campaign"
              aria-label="Campaign name"
              className="w-full min-w-0 max-w-[175px] truncate rounded-md border border-transparent px-1.5 py-0.5 text-sm font-semibold text-slate-900 transition hover:border-slate-200 focus:border-indigo-400 focus:bg-slate-50 focus:outline-none md:max-w-[210px]"
            />
          </div>
        </div>

        {/* Save status */}
        {storageWarning ? (
          <div
            title={storageWarning}
            className="hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 sm:flex"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Not saved</span>
          </div>
        ) : (
          <div className="hidden shrink-0 items-center gap-1.5 rounded-full bg-emerald-50/80 px-2.5 py-1 text-[11px] font-medium text-emerald-700 lg:flex">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Auto-saved</span>
          </div>
        )}

        {importError && (
          <span className="shrink-0 text-xs font-medium text-rose-600">{importError}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Responsive editor/preview toggle below xl */}
        <button
          type="button"
          onClick={onToggleMobileView}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
        >
          <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
          <span>{mobileView === 'preview' ? 'Back to Editor' : 'Live Preview'}</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex"
          title="Import campaign JSON"
        >
          <Upload className="h-3.5 w-3.5 text-slate-500" />
          <span>Import</span>
        </button>

        <button
          type="button"
          onClick={handleExport}
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex"
          title="Export campaign configuration as JSON"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          <span>Export JSON</span>
        </button>

        {confirmReset ? (
          <div className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
            <span className="text-[11px] font-medium text-rose-700">Reset all?</span>
            <button
              type="button"
              onClick={() => {
                resetCampaign();
                setConfirmReset(false);
              }}
              className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-rose-100"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Reset campaign to defaults"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>
        )}
      </div>
    </header>
    {(storageWarning || importError) && (
      <div
        role="alert"
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-800 lg:px-5"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>{importError || storageWarning}</span>
        </div>
        {importError && (
          <button
            type="button"
            onClick={() => setImportError(null)}
            className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
          >
            Dismiss
          </button>
        )}
      </div>
    )}
    </>
  );
}
