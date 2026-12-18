import React, { useEffect, useRef, useState } from 'react';
import {
  Battery,
  ExternalLink,
  Play,
  RotateCcw,
  Signal,
  Wifi,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import { formatRadius, hexToRgba, normalizeExternalUrl } from '../../utils/styleHelpers';
import CrossButtonView from './CrossButtonView';
import SurveyQuestionView from './SurveyQuestionView';
import SurveyThankYouView from './SurveyThankYouView';

export default function LiveMobilePreview() {
  const {
    campaign,
    previewScreen,
    setPreviewScreen,
    previewQuestionIndex,
    setPreviewQuestionIndex,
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
  const timerRef = useRef(null);
  const replayTimeoutRef = useRef(null);

  const isDismissed = closedReason !== null;

  const safeQuestionIndex = Math.min(
    previewQuestionIndex,
    Math.max(0, questions.length - 1)
  );
  const currentQuestion = questions[safeQuestionIndex];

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
      // Quick unmount/remount feel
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

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-4 py-4">
      {/* Top Preview Controls */}
      <div className="mb-3 flex w-full max-w-[340px] flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white p-1 shadow-sm ring-1 ring-slate-200/80">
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
          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-slate-50"
        >
          <Play className="h-3 w-3 text-indigo-600" />
          <span>
            {appearance.displayDelay > 0
              ? `Delay (${appearance.displayDelay}s)`
              : 'Replay'}
          </span>
        </button>
      </div>

      {/* Realistic Mobile Phone Mockup */}
      <div className="relative flex h-[680px] w-full max-w-[332px] shrink-0 flex-col overflow-hidden rounded-[44px] border-[10px] border-slate-900 bg-white shadow-phone">
        {/* Dynamic Island & Status Bar */}
        <div className="relative z-20 flex h-10 shrink-0 items-center justify-between bg-white px-6 pt-1 text-[11px] font-semibold text-slate-900">
          <span>9:41</span>
          <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="flex items-center gap-1.5">
            <Signal className="h-3 w-3" />
            <Wifi className="h-3 w-3" />
            <Battery className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Simulated Host App Canvas behind Survey Overlay */}
        <div className="relative flex-1 overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
          {/* Skeleton host app UI */}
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

          {/* Survey Backdrop & Modal */}
          {!isDismissed && delayRemaining <= 0 && (
            <div
              className="absolute inset-0 z-10 flex items-center justify-center p-3.5 transition-colors duration-200"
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
            <div className="absolute inset-x-4 bottom-5 z-10 flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg">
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

        {/* Home Indicator */}
        <div className="flex h-6 shrink-0 items-center justify-center bg-white">
          <div className="h-1 w-28 rounded-full bg-slate-300" />
        </div>
      </div>

      {/* Footer note */}
      <p className="mt-3 text-center text-[11px] text-slate-400">
        Interactive live preview — click options, type comments & test navigation
      </p>
    </div>
  );
}
