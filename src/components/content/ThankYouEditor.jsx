import React, { useRef, useState } from 'react';
import {
  Image as ImageIcon,
  PartyPopper,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import { SAMPLE_SUCCESS_LOTTIE } from '../../constants/defaultCampaign';
import { readThankYouMediaFile } from '../../utils/fileHelpers';
import { normalizeExternalUrl } from '../../utils/styleHelpers';
import ToggleSwitch from '../ui/ToggleSwitch';
import LottieRenderer from '../ui/LottieRenderer';

export default function ThankYouEditor() {
  const { campaign, dispatch, setPreviewScreen } = useCampaign();
  const { thankYou } = campaign.content;
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  const updateThankYou = (patch) => {
    dispatch({ type: 'UPDATE_THANK_YOU', payload: patch });
  };

  const handleToggleEnabled = (enabled) => {
    updateThankYou({ enabled });
    setPreviewScreen(enabled ? 'thankyou' : 'question');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setUploadError(null);
      const media = await readThankYouMediaFile(file);
      updateThankYou({ media });
      setPreviewScreen('thankyou');
    } catch (err) {
      setUploadError(err.message);
    }
  };

  const handleUseSampleLottie = () => {
    setUploadError(null);
    updateThankYou({
      media: {
        type: 'lottie',
        name: 'success-check.json',
        dataUrl: null,
        lottieData: SAMPLE_SUCCESS_LOTTIE,
      },
    });
    setPreviewScreen('thankyou');
  };

  const handleRemoveMedia = () => {
    setUploadError(null);
    updateThankYou({
      media: { type: 'none', name: '', dataUrl: null, lottieData: null },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          <PartyPopper className="h-3 w-3" />
          Completion Screen
        </span>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          Thank You Page
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure an optional completion screen with media, confirmation copy, and CTA redirect.
        </p>
      </div>

      {/* Enable / Disable Toggle */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
        <ToggleSwitch
          label="Enable Thank You Page"
          description="Show a custom confirmation screen after the final question is submitted."
          checked={thankYou.enabled}
          onChange={handleToggleEnabled}
        />
      </div>

      {!thankYou.enabled ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
          <PartyPopper className="mx-auto h-8 w-8 text-slate-300" />
          <h3 className="mt-2 text-sm font-semibold text-slate-700">
            Thank You Page is disabled
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Enable the toggle above to upload PNG/JPG/GIF/Lottie media and customize completion messaging.
          </p>
        </div>
      ) : (
        <>
          {/* Upload Media */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Upload Media
                </h2>
                <p className="text-xs text-slate-500">
                  Supported formats: PNG, JPG, JPEG, GIF, and Lottie (.json).
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseSampleLottie}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Use Sample Lottie</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.gif,.json,image/png,image/jpeg,image/gif,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {thankYou.media?.type !== 'none' ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                    {thankYou.media.type === 'lottie' ? (
                      <LottieRenderer
                        animationData={thankYou.media.lottieData}
                        className="h-14 w-14"
                      />
                    ) : (
                      <img
                        src={thankYou.media.dataUrl}
                        alt="Thank You media preview"
                        className="h-full w-full rounded object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-800">
                      {thankYou.media.name || 'Uploaded media'}
                    </div>
                    <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {thankYou.media.type}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveMedia}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    title="Remove media"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <span className="mt-3 text-sm font-semibold text-slate-800">
                  Click to upload image or Lottie JSON
                </span>
                <span className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <ImageIcon className="h-3.5 w-3.5" />
                  PNG, JPG, JPEG, GIF, or Lottie (.json)
                </span>
              </button>
            )}

            {uploadError && (
              <p className="text-xs font-medium text-rose-600">{uploadError}</p>
            )}
          </div>

          {/* Title & Subtitle */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Thank You Title
              </label>
              <input
                type="text"
                value={thankYou.title}
                onChange={(e) => updateThankYou({ title: e.target.value })}
                placeholder="Thank you for your feedback!"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Thank You Description (Subtitle)
              </label>
              <textarea
                rows={2}
                value={thankYou.description}
                onChange={(e) => updateThankYou({ description: e.target.value })}
                placeholder="We appreciate your time..."
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          {/* CTA Button & Redirect */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              CTA Button & Redirect
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Button Text
                </label>
                <input
                  type="text"
                  value={thankYou.ctaText}
                  onChange={(e) => updateThankYou({ ctaText: e.target.value })}
                  placeholder="Done"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Redirect Action
                </label>
                <select
                  value={thankYou.redirectAction}
                  onChange={(e) => updateThankYou({ redirectAction: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                >
                  <option value="url">URL Redirect</option>
                  <option value="restart">Restart Survey</option>
                  <option value="none">Close Survey</option>
                </select>
              </div>
            </div>

            {thankYou.redirectAction === 'url' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Redirect URL
                </label>
                <input
                  type="url"
                  value={thankYou.redirectUrl || ''}
                  onChange={(e) => updateThankYou({ redirectUrl: e.target.value })}
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
                {!normalizeExternalUrl(thankYou.redirectUrl) && (
                  <p className="mt-1 text-[11px] font-medium text-amber-600">
                    Enter a valid URL (e.g. https://appversal.com).
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
