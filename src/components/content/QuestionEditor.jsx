import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ListChecks,
  MessageSquare,
  MousePointerClick,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import ToggleSwitch from '../ui/ToggleSwitch';
import ConditionalLogicEditor from './ConditionalLogicEditor';

export default function QuestionEditor() {
  const {
    campaign,
    dispatch,
    activeQuestionIndex,
    selectQuestionSection,
  } = useCampaign();

  const { questions } = campaign.content;
  const question = questions[activeQuestionIndex];

  if (!question) return null;

  const updateField = (patch) => {
    dispatch({
      type: 'UPDATE_QUESTION',
      payload: { index: activeQuestionIndex, patch },
    });
  };

  const canDeleteOption = question.options.length > 2;

  return (
    <div className="space-y-6">
      {/* Header + Question Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            Question {activeQuestionIndex + 1} of {questions.length}
          </span>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
            Question {activeQuestionIndex + 1} Configuration
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={activeQuestionIndex === 0}
            onClick={() => selectQuestionSection(activeQuestionIndex - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            disabled={activeQuestionIndex >= questions.length - 1}
            onClick={() => selectQuestionSection(activeQuestionIndex + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={questions.length >= 20}
            onClick={() => {
              const nextIdx = questions.length;
              dispatch({ type: 'ADD_QUESTION' });
              selectQuestionSection(nextIdx);
            }}
            title="Add new question"
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
          <button
            type="button"
            disabled={questions.length <= 1}
            onClick={() =>
              dispatch({ type: 'REMOVE_QUESTION', payload: activeQuestionIndex })
            }
            title={
              questions.length <= 1
                ? 'Survey must have at least 1 question'
                : 'Delete this question'
            }
            aria-label="Delete current question"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 shadow-sm hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Title & Subtitle */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Question Title
          </label>
          <input
            type="text"
            value={question.title}
            onChange={(e) => updateField({ title: e.target.value })}
            placeholder="Enter your survey question..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
          {!question.title.trim() && (
            <p className="mt-1 text-[11px] font-medium text-amber-600">
              Title is empty — add a question prompt for respondents.
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Question Description (Subtitle)
          </label>
          <textarea
            rows={2}
            value={question.description}
            onChange={(e) => updateField({ description: e.target.value })}
            placeholder="Add optional context or instructions..."
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>
      </div>

      {/* Dynamic Options */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-indigo-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Answer Options ({question.options.length})
              </h2>
              <p className="text-xs text-slate-500">
                Minimum 2 options required. Add unlimited choices.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'ADD_OPTION',
                payload: { questionIndex: activeQuestionIndex },
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Option</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {question.options.map((option, optIdx) => (
            <div key={option.id} className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
                {optIdx + 1}
              </span>
              <input
                type="text"
                value={option.text}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_OPTION',
                    payload: {
                      questionIndex: activeQuestionIndex,
                      optionIndex: optIdx,
                      text: e.target.value,
                    },
                  })
                }
                placeholder={`Option ${optIdx + 1}`}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <button
                type="button"
                disabled={!canDeleteOption}
                onClick={() =>
                  dispatch({
                    type: 'DELETE_OPTION',
                    payload: {
                      questionIndex: activeQuestionIndex,
                      optionIndex: optIdx,
                    },
                  })
                }
                title={
                  canDeleteOption
                    ? 'Delete option'
                    : 'Minimum 2 options required'
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label={`Delete option ${optIdx + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {!canDeleteOption && (
          <p className="mt-2.5 text-[11px] text-slate-400">
            At least 2 options must remain on each question.
          </p>
        )}
      </div>

      {/* Additional Comments */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel space-y-4">
        <div className="flex items-start gap-2.5">
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <div className="flex-1">
            <ToggleSwitch
              label="Additional Comments"
              description="Display an optional free-text comment input below the options."
              checked={question.enableComments}
              onChange={(checked) => updateField({ enableComments: checked })}
            />
          </div>
        </div>

        {question.enableComments && (
          <div className="border-t border-slate-100 pt-3">
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Comment Placeholder Text
            </label>
            <input
              type="text"
              value={question.commentPlaceholder || ''}
              onChange={(e) => updateField({ commentPlaceholder: e.target.value })}
              placeholder="Share any additional thoughts..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        )}
      </div>

      {/* Conditional Logic */}
      <ConditionalLogicEditor
        question={question}
        questionIndex={activeQuestionIndex}
      />

      {/* Submit Button */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-panel">
        <div className="mb-3 flex items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Submit / Navigation Button
          </h2>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Button Text
          </label>
          <input
            type="text"
            value={question.submitButtonText}
            onChange={(e) => updateField({ submitButtonText: e.target.value })}
            placeholder="Continue"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>
      </div>
    </div>
  );
}
