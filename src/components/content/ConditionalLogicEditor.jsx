import React from 'react';
import { GitBranch, Plus, Trash2 } from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import { normalizeExternalUrl } from '../../utils/styleHelpers';

export default function ConditionalLogicEditor({ question, questionIndex }) {
  const { campaign, dispatch } = useCampaign();
  const { questions } = campaign.content;

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Conditional Logic
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Route respondents based on the option they select in the preview.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'ADD_LOGIC_RULE', payload: { questionIndex } })
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Condition</span>
        </button>
      </div>

      {question.logicRules.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-center text-xs text-slate-500">
          No conditional rules configured. By default, clicking Submit advances to the next page.
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {question.logicRules.map((rule, ruleIdx) => {
            const targetIdx = questions.findIndex(
              (tq, tIdx) => tq.id === rule.targetQuestionId && tIdx !== questionIndex
            );
            const hasValidTarget = targetIdx !== -1;

            return (
            <div
              key={rule.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Rule #{ruleIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'DELETE_LOGIC_RULE',
                      payload: { questionIndex, ruleId: rule.id },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Remove</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {/* Condition Option */}
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    If selected option is
                  </label>
                  <select
                    value={rule.optionId}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_LOGIC_RULE',
                        payload: {
                          questionIndex,
                          ruleId: rule.id,
                          patch: { optionId: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  >
                    {question.options.map((opt, idx) => (
                      <option key={opt.id} value={opt.id}>
                        Option {idx + 1}: {opt.text || '(Empty)'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Action */}
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Then redirect to
                  </label>
                  <select
                    value={rule.action}
                    onChange={(e) => {
                      const nextAction = e.target.value;
                      const patch = { action: nextAction };
                      if (nextAction === 'question' && !rule.targetQuestionId) {
                        const firstOther = questions.find((_, idx) => idx !== questionIndex);
                        patch.targetQuestionId = firstOther?.id || '';
                      }
                      dispatch({
                        type: 'UPDATE_LOGIC_RULE',
                        payload: {
                          questionIndex,
                          ruleId: rule.id,
                          patch,
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  >
                    <option value="thankyou">Thank You Page</option>
                    <option value="question" disabled={questions.length <= 1}>
                      Specific Question{questions.length <= 1 ? ' (Add 2+ pages)' : ''}
                    </option>
                    <option value="url">External Redirect URL</option>
                    <option value="next">Next Question (Default)</option>
                  </select>
                </div>
              </div>

              {rule.action === 'question' && (
                <div className="mt-2.5">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Target Question
                  </label>
                  <select
                    value={hasValidTarget ? rule.targetQuestionId : ''}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_LOGIC_RULE',
                        payload: {
                          questionIndex,
                          ruleId: rule.id,
                          patch: { targetQuestionId: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  >
                    <option value="" disabled>
                      Select destination question...
                    </option>
                    {questions.map((targetQ, tIdx) => (
                      <option
                        key={targetQ.id}
                        value={targetQ.id}
                        disabled={tIdx === questionIndex}
                      >
                        Question {tIdx + 1}: {targetQ.title || 'Untitled'}
                        {tIdx === questionIndex ? ' (Current)' : ''}
                      </option>
                    ))}
                  </select>
                  {!hasValidTarget && (
                    <p className="mt-1 text-[11px] font-medium text-amber-600">
                      {questions.length <= 1
                        ? 'No other questions available — add another question or change the action.'
                        : 'Destination question was deleted or is unselected — choose a target question.'}
                    </p>
                  )}
                </div>
              )}

              {rule.action === 'url' && (
                <div className="mt-2.5">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    Redirect URL
                  </label>
                  <input
                    type="url"
                    value={rule.redirectUrl || ''}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_LOGIC_RULE',
                        payload: {
                          questionIndex,
                          ruleId: rule.id,
                          patch: { redirectUrl: e.target.value },
                        },
                      })
                    }
                    placeholder="https://your-site.com/offer"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                  {!normalizeExternalUrl(rule.redirectUrl) && (
                    <p className="mt-1 text-[11px] font-medium text-amber-600">
                      Enter a valid URL (e.g. https://example.com).
                    </p>
                  )}
                </div>
              )}

              {/* Live Configured Condition Summary */}
              <div className="mt-2.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600 ring-1 ring-slate-200/70">
                <span className="font-semibold text-indigo-700">Configured: </span>
                <span>
                  When Q{questionIndex + 1} option &ldquo;
                  {question.options.find((o) => o.id === rule.optionId)?.text || 'Option'}
                  &rdquo; is selected &rarr;{' '}
                  {rule.action === 'thankyou'
                    ? 'Go to Thank You Page'
                    : rule.action === 'question'
                    ? hasValidTarget
                      ? `Go to Question ${targetIdx + 1}`
                      : 'Missing target question (falls back to default flow)'
                    : rule.action === 'url'
                    ? normalizeExternalUrl(rule.redirectUrl)
                      ? `Redirect to ${rule.redirectUrl}`
                      : 'Invalid or empty redirect URL'
                    : 'Next Question (Default)'}
                </span>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
