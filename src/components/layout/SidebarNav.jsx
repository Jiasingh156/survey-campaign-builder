import React from 'react';
import {
  FileText,
  Palette,
  Layers,
  MessageSquareText,
  PartyPopper,
  Plus,
  Sparkles,
  Type,
  AlignLeft,
  ListChecks,
  MessageSquare,
  MousePointerClick,
  XCircle,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';

export const STYLING_SECTIONS = [
  { id: 'appearance', label: 'Appearance', icon: Sparkles },
  { id: 'questionTitle', label: 'Question Title', icon: Type },
  { id: 'subtitle', label: 'Subtitle', icon: AlignLeft },
  { id: 'optionList', label: 'Options & States', icon: ListChecks },
  { id: 'additionalComment', label: 'Additional Comment', icon: MessageSquare },
  { id: 'ctaButton', label: 'CTA Button', icon: MousePointerClick },
  { id: 'crossButton', label: 'Cross Button', icon: XCircle },
  { id: 'thankYou', label: 'Thank You Page', icon: PartyPopper },
];

export default function SidebarNav({
  activeStyleSection,
  onSelectStyleSection,
  hideOnMobile = false,
}) {
  const {
    campaign,
    dispatch,
    activeTab,
    setActiveTab,
    activeSection,
    activeQuestionIndex,
    selectIntroSection,
    selectQuestionSection,
    selectThankYouSection,
  } = useCampaign();

  const { questions, thankYou } = campaign.content;

  const handleAddQuestion = () => {
    const nextIdx = questions.length;
    dispatch({ type: 'ADD_QUESTION' });
    selectQuestionSection(nextIdx);
  };

  return (
    <aside
      className={`w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:flex lg:h-full lg:w-64 lg:border-b-0 lg:border-r ${
        hideOnMobile ? 'hidden' : 'flex'
      }`}
    >
      {/* Main Tab Switcher */}
      <div className="border-b border-slate-200/80 p-3">
        <div
          role="tablist"
          aria-label="Builder mode"
          className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            onClick={() => setActiveTab('content')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeTab === 'content'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/60'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Content</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'styling'}
            onClick={() => setActiveTab('styling')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeTab === 'styling'
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/60'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>Styling</span>
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <nav className="max-h-52 flex-1 overflow-y-auto p-3 lg:max-h-none">
        {activeTab === 'content' ? (
          <div className="space-y-4">
            {/* Introduction */}
            <div>
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Structure
              </p>
              <button
                type="button"
                onClick={selectIntroSection}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  activeSection === 'intro'
                    ? 'bg-indigo-50/90 text-indigo-700 ring-1 ring-indigo-200/70'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4 shrink-0" />
                  <span>Introduction Page</span>
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200/70">
                  {questions.length} {questions.length === 1 ? 'page' : 'pages'}
                </span>
              </button>
            </div>

            {/* Dynamic Questions */}
            <div>
              <div className="mb-1.5 flex items-center justify-between px-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Survey Questions
                </p>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  disabled={questions.length >= 20}
                  title="Add new question page"
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-40"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add</span>
                </button>
              </div>
              <div className="space-y-1">
                {questions.map((q, idx) => {
                  const isActive =
                    activeSection === 'question' && activeQuestionIndex === idx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => selectQuestionSection(idx)}
                      className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        isActive
                          ? 'bg-indigo-50/90 font-semibold text-indigo-700 ring-1 ring-indigo-200/70'
                          : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/80'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {q.title?.trim() || `Question ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thank You Page */}
            <div>
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Completion
              </p>
              <button
                type="button"
                onClick={selectThankYouSection}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  activeSection === 'thankyou'
                    ? 'bg-indigo-50/90 text-indigo-700 ring-1 ring-indigo-200/70'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <PartyPopper className="h-4 w-4 shrink-0" />
                  <span>Thank You Page</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    thankYou.enabled
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      thankYou.enabled ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {thankYou.enabled ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Style Inspector
            </p>
            {STYLING_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = activeStyleSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStyleSection(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'bg-indigo-50/90 font-semibold text-indigo-700 ring-1 ring-indigo-200/70'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Bottom Summary Card */}
      <div className="hidden border-t border-slate-100 p-3 lg:block">
        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-200/70">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <MessageSquareText className="h-3.5 w-3.5 text-indigo-600" />
            <span>Campaign Summary</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-slate-200/60">
              <div className="text-slate-400">Questions</div>
              <div className="font-semibold text-slate-800">{questions.length}</div>
            </div>
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-slate-200/60">
              <div className="text-slate-400">Option Style</div>
              <div className="truncate font-semibold capitalize text-slate-800">
                {campaign.styling.optionList.layout}
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
