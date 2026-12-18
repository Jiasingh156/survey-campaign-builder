import React, { useEffect, useRef, useState } from 'react';
import {
  Battery,
  ExternalLink,
  Lock,
  Monitor,
  Play,
  RotateCcw,
  Signal,
  Smartphone,
  Tablet,
  Wifi,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import { formatRadius, hexToRgba, normalizeExternalUrl } from '../../utils/styleHelpers';
import CrossButtonView from './CrossButtonView';
import SurveyQuestionView from './SurveyQuestionView';
import SurveyThankYouView from './SurveyThankYouView';

const DEVICE_MODES = [
  {
    id: 'mobile',
    label: 'Mobile',
    icon: Smartphone,
    width: 332,
    height: 650,
    modalMaxWidth: '100%',
    fallbackScale: 0.95,
  },
  {
    id: 'tablet',
    label: 'Tablet',
    icon: Tablet,
    width: 740,
    height: 580,
    modalMaxWidth: '410px',
    fallbackScale: 0.56,
  },
  {
    id: 'desktop',
    label: 'Desktop',
    icon: Monitor,
    width: 1120,
    height: 680,
    modalMaxWidth: '430px',
    fallbackScale: 0.38,
  },
];

function HostAppSkeleton({ deviceId }) {
  if (deviceId === 'mobile') {
    return (
      <div className="space-y-4 p-5 opacity-75">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 rounded-full bg-slate-200" />
          <div className="h-7 w-7 rounded-full bg-indigo-100" />
        </div>
        <div className="h-24 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-3 h-5 w-40 rounded bg-slate-300/70" />
          <div className="mt-2 h-2.5 w-32 rounded bg-slate-200" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70" />
          <div className="h-20 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70" />
        </div>
        <div className="h-28 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full opacity-80">
      {/* Host SaaS Left Rail */}
      <div className="flex w-44 shrink-0 flex-col gap-3 border-r border-slate-200/80 bg-white/90 p-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-indigo-600/20" />
          <div className="h-3.5 w-20 rounded bg-slate-300/80" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-7 rounded-lg bg-indigo-50" />
          <div className="h-7 rounded-lg bg-slate-100" />
          <div className="h-7 rounded-lg bg-slate-100" />
          <div className="h-7 rounded-lg bg-slate-100" />
        </div>
      </div>

      {/* Host SaaS Main Content */}
      <div className="flex-1 space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div className="h-5 w-44 rounded bg-slate-300/70" />
          <div className="flex items-center gap-2">
            <div className="h-7 w-20 rounded-lg bg-white ring-1 ring-slate-200" />
            <div className="h-7 w-7 rounded-full bg-indigo-100" />
          </div>
        </div>
        <div
          className={`grid gap-4 ${
            deviceId === 'desktop' ? 'grid-cols-4' : 'grid-cols-2'
          }`}
        >
          <div className="h-24 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
            <div className="h-2.5 w-16 rounded bg-slate-200" />
            <div className="mt-3 h-5 w-20 rounded bg-slate-300/80" />
          </div>
          <div className="h-24 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
            <div className="h-2.5 w-20 rounded bg-slate-200" />
            <div className="mt-3 h-5 w-24 rounded bg-slate-300/80" />
          </div>
          <div className="h-24 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
            <div className="h-2.5 w-14 rounded bg-slate-200" />
            <div className="mt-3 h-5 w-16 rounded bg-slate-300/80" />
          </div>
          <div className="h-24 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
            <div className="h-2.5 w-20 rounded bg-slate-200" />
            <div className="mt-3 h-5 w-20 rounded bg-slate-300/80" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 h-56 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70" />
          <div className="h-56 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70" />
        </div>
      </div>
    </div>
  );
}

export default function LiveMobilePreview() {
  const {
    campaign,
    previewScreen,
    setPreviewScreen,
    previewQuestionIndex,
    setPreviewQuestionIndex,
    previewDevice,
    setPreviewDevice,
    previewResetKey,
  } = useCampaign();

  const { questions, thankYou } = campaign.content;
  const { styling } = campaign;
  const { appearance } = styling;

  const [answers, setAnswers] = useState({}); // { [questionId]: string[] }
  const [comments, setComments] = useState({}); // { [questionId]: string }
  const [history, setHistory] = useState([]); // question index stack for Prev with logic jumps
  const [closedReason, setClosedReason] = useState(null); // null | 'dismissed' | 'completed'
  const [delayRemaining, setDelayRemaining] = useState(0);
  const [redirectNotice, setRedirectNotice] = useState(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef(null);
  const timerRef = useRef(null);
  const replayTimeoutRef = useRef(null);

  const activeDevice =
    DEVICE_MODES.find((d) => d.id === previewDevice) || DEVICE_MODES[0];

  const isDismissed = closedReason !== null;

  const safeQuestionIndex = Math.min(
    previewQuestionIndex,
    Math.max(0, questions.length - 1)
  );
  const currentQuestion = questions[safeQuestionIndex];

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };
    updateSize();

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setStageSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (replayTimeoutRef.current) clearTimeout(replayTimeoutRef.current);
    };
  }, []);

  // Clear transient redirect banner when navigating between screens/questions
  useEffect(() => {
    setRedirectNotice(null);
  }, [previewScreen, previewQuestionIndex]);

  // Reset all preview interaction state when campaign is reset or imported
  useEffect(() => {
    if (previewResetKey === 0) return;
    setAnswers({});
    setComments({});
    setHistory([]);
    setClosedReason(null);
    setRedirectNotice(null);
    setDelayRemaining(0);
  }, [previewResetKey]);

  // Trim multi-selections to single choice when switching from checkbox to single-select layouts
  useEffect(() => {
    if (styling.optionList.layout !== 'checkbox') {
      setAnswers((prev) => {
        let changed = false;
        const next = {};
        for (const [qId, selected] of Object.entries(prev)) {
          if (Array.isArray(selected) && selected.length > 1) {
            next[qId] = [selected[0]];
            changed = true;
          } else {
            next[qId] = selected;
          }
        }
        return changed ? next : prev;
      });
    }
  }, [styling.optionList.layout]);

  const handleReplayWithDelay = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (replayTimeoutRef.current) clearTimeout(replayTimeoutRef.current);
    setClosedReason(null);
    setRedirectNotice(null);
    const delaySec = Number(appearance.displayDelay) || 0;

    if (delaySec <= 0) {
      setDelayRemaining(0.05);
      replayTimeoutRef.current = setTimeout(() => setDelayRemaining(0), 60);
      return;
    }

    setDelayRemaining(delaySec);
    const startedAt = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const left = Math.max(0, Number((delaySec - elapsed).toFixed(1)));
      setDelayRemaining(left);
      if (left <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 100);
  };

  const handleSelectOption = (optionId, isMulti) => {
    if (!currentQuestion) return;
    setRedirectNotice(null);
    setAnswers((prev) => {
      const current = prev[currentQuestion.id] || [];
      if (isMulti) {
        const exists = current.includes(optionId);
        return {
          ...prev,
          [currentQuestion.id]: exists
            ? current.filter((id) => id !== optionId)
            : [...current, optionId],
        };
      }
      return {
        ...prev,
        [currentQuestion.id]: [optionId],
      };
    });
  };

  const handleSubmitQuestion = () => {
    if (!currentQuestion) return;
    const selected = answers[currentQuestion.id] || [];
    const matchedRule = currentQuestion.logicRules.find((rule) =>
      selected.includes(rule.optionId)
    );

    if (matchedRule) {
      if (matchedRule.action === 'thankyou') {
        if (thankYou.enabled) {
          setPreviewScreen('thankyou');
        } else {
          setClosedReason('completed');
        }
        return;
      }
      if (matchedRule.action === 'question' && matchedRule.targetQuestionId) {
        const targetIdx = questions.findIndex(
          (q) => q.id === matchedRule.targetQuestionId
        );
        if (targetIdx !== -1) {
          setHistory((prev) => [...prev, safeQuestionIndex]);
          setPreviewQuestionIndex(targetIdx);
          setPreviewScreen('question');
          return;
        }
      }
      if (matchedRule.action === 'url') {
        setRedirectNotice(matchedRule.redirectUrl?.trim() || '');
        return;
      }
    }

    // Default flow
    if (safeQuestionIndex < questions.length - 1) {
      setHistory((prev) => [...prev, safeQuestionIndex]);
      setPreviewQuestionIndex(safeQuestionIndex + 1);
      setPreviewScreen('question');
    } else if (thankYou.enabled) {
      setPreviewScreen('thankyou');
    } else {
      setClosedReason('completed');
    }
  };

  const handlePreviousQuestion = () => {
    setRedirectNotice(null);
    if (history.length > 0) {
      const prevIdx = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setPreviewQuestionIndex(Math.min(prevIdx, Math.max(0, questions.length - 1)));
      return;
    }
    setPreviewQuestionIndex((idx) => Math.max(0, idx - 1));
  };

  const handleThankYouAction = () => {
    if (thankYou.redirectAction === 'restart') {
      setAnswers({});
      setComments({});
      setHistory([]);
      setRedirectNotice(null);
      setPreviewQuestionIndex(0);
      setPreviewScreen('question');
    } else if (thankYou.redirectAction === 'url') {
      setRedirectNotice(thankYou.redirectUrl?.trim() || '');
    } else {
      setClosedReason('completed');
    }
  };

  const handleRestartPreview = () => {
    setClosedReason(null);
    setRedirectNotice(null);
    setHistory([]);
    setPreviewQuestionIndex(0);
    setPreviewScreen('question');
  };

  const scale =
    stageSize.width > 0 && stageSize.height > 0
      ? Math.max(
          0.25,
          Math.min(
            1,
            (stageSize.width - 16) / activeDevice.width,
            (stageSize.height - 12) / activeDevice.height
          )
        )
      : activeDevice.fallbackScale;

  const scaledWidth = Math.round(activeDevice.width * scale);
  const scaledHeight = Math.round(activeDevice.height * scale);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden px-3.5 py-3">
      {/* Top Preview Controls */}
      <div className="mb-2.5 flex w-full flex-col gap-2">
        {/* Device Switcher Row */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Preview device mode"
            className="inline-flex rounded-lg border border-slate-200/90 bg-white p-0.5 shadow-sm"
          >
            {DEVICE_MODES.map((device) => {
              const Icon = device.icon;
              const active = activeDevice.id === device.id;
              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => setPreviewDevice(device.id)}
                  aria-pressed={active}
                  title={`${device.label} preview (${device.width}×${device.height})`}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{device.label}</span>
                </button>
              );
            })}
          </div>

          <span className="rounded-md border border-slate-200/80 bg-white/90 px-2 py-1 font-mono text-[10px] font-medium text-slate-500">
            {activeDevice.width}×{activeDevice.height} · {Math.round(scale * 100)}%
          </span>
        </div>

        {/* Question Step Switcher & Replay Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200/90 bg-white p-1 shadow-sm">
            {questions.map((q, idx) => {
              const active =
                previewScreen === 'question' && safeQuestionIndex === idx && !isDismissed;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setClosedReason(null);
                    setRedirectNotice(null);
                    setHistory([]);
                    setPreviewScreen('question');
                    setPreviewQuestionIndex(idx);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Q{idx + 1}
                </button>
              );
            })}

            {thankYou.enabled && (
              <button
                type="button"
                onClick={() => {
                  setClosedReason(null);
                  setRedirectNotice(null);
                  setPreviewScreen('thankyou');
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                  previewScreen === 'thankyou' && !isDismissed
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Thanks
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleReplayWithDelay}
            title={
              appearance.displayDelay > 0
                ? `Test ${appearance.displayDelay}s display delay`
                : 'Replay modal entrance'
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Play className="h-3 w-3 text-indigo-600" />
            <span>
              {appearance.displayDelay > 0
                ? `Delay (${appearance.displayDelay}s)`
                : 'Replay'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Scaled Device Stage */}
      <div
        ref={stageRef}
        className="flex min-h-0 flex-1 items-center justify-center overflow-hidden"
      >
        <div
          style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
          className="relative shrink-0"
        >
          <div
            data-testid={`preview-device-${activeDevice.id}`}
            style={{
              width: `${activeDevice.width}px`,
              height: `${activeDevice.height}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className={`flex flex-col overflow-hidden bg-white shadow-phone ${
              activeDevice.id === 'mobile'
                ? 'rounded-[42px] border-[9px] border-slate-900'
                : activeDevice.id === 'tablet'
                ? 'rounded-[26px] border-[10px] border-slate-900'
                : 'rounded-xl border border-slate-300'
            }`}
          >
            {/* Device Top Chrome */}
            {activeDevice.id === 'mobile' && (
              <div className="relative z-20 flex h-10 shrink-0 items-center justify-between bg-white px-6 pt-1 text-[11px] font-semibold text-slate-900">
                <span>9:41</span>
                <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-slate-900" />
                <div className="flex items-center gap-1.5">
                  <Signal className="h-3 w-3" />
                  <Wifi className="h-3 w-3" />
                  <Battery className="h-3.5 w-3.5" />
                </div>
              </div>
            )}

            {activeDevice.id === 'tablet' && (
              <div className="relative z-20 flex h-8 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 text-[11px] font-semibold text-slate-800">
                <span>9:41</span>
                <div className="h-2 w-2 rounded-full bg-slate-800" />
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Wifi className="h-3 w-3" />
                  <span className="text-[10px]">100%</span>
                  <Battery className="h-3.5 w-3.5" />
                </div>
              </div>
            )}

            {activeDevice.id === 'desktop' && (
              <div className="relative z-20 flex h-10 shrink-0 items-center gap-4 border-b border-slate-200 bg-slate-50 px-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="mx-auto flex h-6 w-full max-w-md items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-[11px] text-slate-500">
                  <Lock className="h-3 w-3 text-slate-400" />
                  <span>app.pulseflow.io/workspace</span>
                </div>
                <div className="w-12" />
              </div>
            )}

            {/* Simulated Host App Canvas behind Survey Overlay */}
            <div className="relative flex-1 overflow-hidden bg-slate-100">
              <HostAppSkeleton deviceId={activeDevice.id} />

              {/* Survey Backdrop & Modal */}
              {!isDismissed && delayRemaining <= 0 && (
                <div
                  className={`absolute inset-0 z-10 flex items-center justify-center transition-colors duration-200 ${
                    activeDevice.id === 'mobile' ? 'p-3.5' : 'p-8'
                  }`}
                  style={{
                    backgroundColor: hexToRgba(
                      appearance.backdropColor,
                      appearance.backdropOpacity
                    ),
                  }}
                >
                  <div
                    key={`${previewScreen}-${safeQuestionIndex}`}
                    style={{
                      backgroundColor: appearance.backgroundColor,
                      borderRadius: formatRadius(appearance.cornerRadius),
                      maxWidth: activeDevice.modalMaxWidth,
                    }}
                    className="animate-modal-enter relative max-h-full w-full overflow-y-auto p-4 pb-5 shadow-card"
                  >
                    {/* Cross Button positioned top-right */}
                    {styling.crossButton.enabled && (
                      <div className="absolute right-3.5 top-3.5 z-10">
                        <CrossButtonView
                          config={styling.crossButton}
                          onClick={() => setClosedReason('dismissed')}
                        />
                      </div>
                    )}

                    {previewScreen === 'thankyou' && thankYou.enabled ? (
                      <SurveyThankYouView
                        thankYouContent={thankYou}
                        thankYouStyling={styling.thankYou}
                        onAction={handleThankYouAction}
                      />
                    ) : (
                      currentQuestion && (
                        <SurveyQuestionView
                          question={currentQuestion}
                          questionIndex={safeQuestionIndex}
                          totalQuestions={questions.length}
                          questions={questions}
                          thankYouEnabled={thankYou.enabled}
                          styling={styling}
                          selectedOptionIds={answers[currentQuestion.id] || []}
                          commentText={comments[currentQuestion.id] || ''}
                          onSelectOption={handleSelectOption}
                          onChangeComment={(val) =>
                            setComments((prev) => ({
                              ...prev,
                              [currentQuestion.id]: val,
                            }))
                          }
                          onPrevious={handlePreviousQuestion}
                          onSubmit={handleSubmitQuestion}
                        />
                      )
                    )}

                    {/* Simulated Redirect Toast */}
                    {redirectNotice !== null && (() => {
                      const safeUrl = normalizeExternalUrl(redirectNotice);
                      return (
                        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-[11px] text-indigo-800">
                          <div className="min-w-0 truncate">
                            <span className="font-semibold">Redirect: </span>
                            <span>{redirectNotice || 'No URL configured'}</span>
                          </div>
                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 font-semibold text-indigo-700 underline"
                            >
                              <span>Open</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="shrink-0 font-semibold text-amber-700">
                              Invalid URL
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Delay Countdown State */}
              {delayRemaining > 0 && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/20 p-6 text-center backdrop-blur-[1px]">
                  <div className="rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200">
                    <div className="text-xs font-semibold text-slate-900">
                      Waiting for Display Delay...
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold text-indigo-600">
                      {delayRemaining}s
                    </div>
                  </div>
                </div>
              )}

              {/* Dismissed / Completed State */}
              {isDismissed && (
                <div className="absolute inset-x-4 bottom-5 z-10 mx-auto flex max-w-sm items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg">
                  <span className="text-xs font-medium">
                    {closedReason === 'completed'
                      ? 'Survey completed'
                      : 'Survey dismissed'}
                  </span>
                  <button
                    type="button"
                    onClick={handleRestartPreview}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/25"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reopen</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Home Indicator (Mobile only) */}
            {activeDevice.id === 'mobile' && (
              <div className="flex h-6 shrink-0 items-center justify-center bg-white">
                <div className="h-1 w-28 rounded-full bg-slate-300" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="mt-2 text-center text-[11px] text-slate-400">
        Interactive {activeDevice.label.toLowerCase()} preview — click options, type comments & test logic
      </p>
    </div>
  );
}
