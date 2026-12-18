import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Redo2,
  RotateCcw,
  Smartphone,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import {
  buildExportPayload,
  parseCampaignJsonText,
} from '../../utils/campaignSerialization';

const MAX_IMPORT_BYTES = 10 * 1024 * 1024;

export default function TopHeader({ mobileView, onToggleMobileView }) {
  const {
    campaign,
    dispatch,
    resetCampaign,
    storageWarning,
    canUndo,
    canRedo,
    undo,
    redo,
  } = useCampaign();

  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState(null);
  const [importSuccess, setImportSuccess] = useState(null);
  const fileInputRef = useRef(null);
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  const handleExport = () => {
    const { filename, json } = buildExportPayload(campaign);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_IMPORT_BYTES) {
      setImportSuccess(null);
      setImportError('JSON file is too large (maximum 10 MB supported).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseCampaignJsonText(String(reader.result ?? ''));
      if (!result.ok) {
        setImportSuccess(null);
        setImportError(result.error);
        return;
      }

      setImportError(null);
      dispatch({ type: 'IMPORT_CAMPAIGN', payload: result.campaign });
      setImportSuccess(
        `Imported "${result.campaign.meta.campaignName || 'Survey Campaign'}" (${result.campaign.content.questions.length} ${
          result.campaign.content.questions.length === 1 ? 'question' : 'questions'
        })`
      );
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => setImportSuccess(null), 4000);
    };
    reader.onerror = () => {
      setImportSuccess(null);
      setImportError('Failed to read the selected JSON file.');
    };
    reader.readAsText(file);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm lg:px-5">
        {/* Brand + Campaign Name */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-700/15">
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
                className="w-full min-w-0 max-w-[165px] truncate rounded-md border border-transparent px-1.5 py-0.5 text-sm font-semibold text-slate-900 transition hover:border-slate-200 focus:border-indigo-400 focus:bg-slate-50 focus:outline-none md:max-w-[210px]"
              />
            </div>
          </div>

          {/* Save / Import Status */}
          {storageWarning ? (
            <div
              title={storageWarning}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 sm:flex"
            >
              <AlertTriangle className="h-3 w-3" />
              <span>Not saved</span>
            </div>
          ) : importSuccess ? (
            <div className="hidden shrink-0 items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 lg:flex">
              <CheckCircle2 className="h-3 w-3" />
              <span>{importSuccess}</span>
            </div>
          ) : (
            <div className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 lg:flex">
              <CheckCircle2 className="h-3 w-3" />
              <span>Auto-saved</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Undo / Redo Controls */}
          <div
            role="group"
            aria-label="History controls"
            className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm"
          >
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z / Cmd+Z)"
              className="inline-flex h-full w-7 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <div className="mx-0.5 h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z / Cmd+Shift+Z)"
              className="inline-flex h-full w-7 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Responsive editor/preview toggle below lg */}
          <button
            type="button"
            onClick={onToggleMobileView}
            aria-label={mobileView === 'preview' ? 'Back to Editor' : 'Open Live Preview'}
            title={mobileView === 'preview' ? 'Back to Editor' : 'Live Preview'}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
          >
            <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
            <span>{mobileView === 'preview' ? 'Editor' : 'Preview'}</span>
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
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 sm:px-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            title="Import campaign JSON"
            aria-label="Import campaign JSON"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 sm:px-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            title="Export campaign configuration as JSON"
            aria-label="Export campaign JSON"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          {confirmReset ? (
            <div className="flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2">
              <span className="text-[11px] font-medium text-rose-700">Reset?</span>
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
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 sm:px-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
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
          className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs font-medium lg:px-5 ${
            importError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`h-3.5 w-3.5 shrink-0 ${
                importError ? 'text-rose-600' : 'text-amber-600'
              }`}
            />
            <span>{importError || storageWarning}</span>
          </div>
          {importError && (
            <button
              type="button"
              onClick={() => setImportError(null)}
              className="rounded px-2 py-0.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-100"
            >
              Dismiss
            </button>
          )}
        </div>
      )}
    </>
  );
}
