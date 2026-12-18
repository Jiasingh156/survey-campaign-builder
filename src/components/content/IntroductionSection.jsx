import React from 'react';
import { ArrowRight, Layers, Plus, Trash2 } from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import NumberStepper from '../ui/NumberStepper';

export default function IntroductionSection() {
  const { campaign, dispatch, selectQuestionSection } = useCampaign();
  const { pageCount, questions } = campaign.content;

  const handlePageCountChange = (val) => {
    dispatch({ type: 'SET_PAGE_COUNT', payload: val });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          <Layers className="h-3 w-3" />
          Introduction Page
        </span>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          Survey Structure & Pages
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure how many survey pages your campaign contains. Each page
          represents one question and updates dynamically.
        </p>
      </div>

      {/* Page Count Card */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Number of Survey Pages
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Changing this value dynamically adds or removes Question pages (1–20).
            </p>
          </div>
          <div className="w-40 shrink-0">
            <NumberStepper
              value={pageCount}
              onChange={handlePageCountChange}
              min={1}
              max={20}
              unit={pageCount === 1 ? 'page' : 'pages'}
            />
          </div>
        </div>

        {/* Quick presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-medium text-slate-500">Quick presets:</span>
          {[1, 2, 3, 5].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handlePageCountChange(preset)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                pageCount === preset
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {preset} {preset === 1 ? 'Question' : 'Questions'}
            </button>
          ))}
        </div>
      </div>

      {/* Generated Question Pages List */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Generated Question Pages ({questions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Click any question to customize its title, options, comments, and logic.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const nextIdx = questions.length;
              dispatch({ type: 'ADD_QUESTION' });
              selectQuestionSection(nextIdx);
            }}
            disabled={questions.length >= 20}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Question</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 transition hover:border-indigo-200 hover:bg-white"
            >
              <button
                type="button"
                onClick={() => selectQuestionSection(idx)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                  Q{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {q.title?.trim() || `Untitled Question ${idx + 1}`}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span>{q.options.length} options</span>
                    <span>•</span>
                    <span>{q.enableComments ? 'Comments on' : 'No comments'}</span>
                    {q.logicRules.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="font-medium text-indigo-600">
                          {q.logicRules.length}{' '}
                          {q.logicRules.length === 1 ? 'logic rule' : 'logic rules'}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </button>

              <button
                type="button"
                onClick={() => dispatch({ type: 'REMOVE_QUESTION', payload: idx })}
                disabled={questions.length <= 1}
                title={
                  questions.length <= 1
                    ? 'Survey must have at least 1 question'
                    : `Remove Question ${idx + 1}`
                }
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                aria-label={`Delete Question ${idx + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
