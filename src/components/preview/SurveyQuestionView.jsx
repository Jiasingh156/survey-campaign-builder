import React from 'react';
import { Check, ChevronLeft } from 'lucide-react';
import {
  buildButtonStyle,
  buildFlexAlignment,
  buildTypographyStyle,
  formatRadius,
  isDarkColor,
  normalizeExternalUrl,
} from '../../utils/styleHelpers';

export default function SurveyQuestionView({
  question,
  questionIndex,
  totalQuestions,
  questions = [],
  thankYouEnabled = true,
  styling,
  selectedOptionIds,
  commentText,
  onSelectOption,
  onChangeComment,
  onPrevious,
  onSubmit,
}) {
  const { optionList, selectedOption, unselectedOption, additionalComment, ctaButton } =
    styling;
  const layout = optionList.layout;
  const isCheckbox = layout === 'checkbox';
  const isAlternative = layout === 'alternative';
  const isDarkCard = isDarkColor(styling.appearance?.backgroundColor);

  const activeRule = question.logicRules.find((r) =>
    selectedOptionIds.includes(r.optionId)
  );

  const progressPercent = Math.round(((questionIndex + 1) / totalQuestions) * 100);

  return (
    <div className="flex flex-col">
      {/* Progress Bar & Step Counter */}
      <div className="mb-3 flex items-center justify-between gap-2 pr-8">
        <div className="flex items-center gap-2">
          {questionIndex > 0 && (
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Previous question"
              className={`inline-flex h-6 items-center gap-0.5 rounded-full px-2 text-[11px] font-semibold transition ${
                isDarkCard
                  ? 'bg-white/10 text-slate-200 hover:bg-white/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <ChevronLeft className="h-3 w-3" />
              <span>Prev</span>
            </button>
          )}
          <span
            className={`text-[11px] font-semibold ${
              isDarkCard ? 'text-slate-300' : 'text-slate-400'
            }`}
          >
            Step {questionIndex + 1} of {totalQuestions}
          </span>
        </div>
        <div
          className={`h-1.5 w-20 overflow-hidden rounded-full ${
            isDarkCard ? 'bg-white/15' : 'bg-slate-100'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: ctaButton.backgroundColor || '#4F46E5',
            }}
          />
        </div>
      </div>

      {/* Question Title */}
      <h3 style={buildTypographyStyle(styling.questionTitle)}>
        {question.title?.trim() || `Question ${questionIndex + 1}`}
      </h3>

      {/* Subtitle */}
      {question.description?.trim() && (
        <p style={buildTypographyStyle(styling.subtitle)}>
          {question.description}
        </p>
      )}

      {/* Options */}
      <div
        className={isAlternative ? 'grid grid-cols-2' : 'flex flex-col'}
        style={{ gap: `${optionList.optionSpacing ?? 8}px` }}
      >
        {question.options.map((opt) => {
          const isSelected = selectedOptionIds.includes(opt.id);
          const stateStyle = isSelected ? selectedOption : unselectedOption;

          const optionWeight = stateStyle.bold
            ? Number(stateStyle.fontWeight || 500) >= 700
              ? stateStyle.fontWeight
              : '700'
            : stateStyle.fontWeight || '500';

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectOption(opt.id, isCheckbox)}
              style={{
                minHeight: `${optionList.optionHeight ?? 44}px`,
                borderRadius: formatRadius(optionList.cornerRadius),
                borderColor: stateStyle.borderColor,
                borderWidth: `${stateStyle.borderWidth ?? 1}px`,
                borderStyle: (stateStyle.borderWidth ?? 1) > 0 ? 'solid' : 'none',
                backgroundColor: stateStyle.backgroundColor,
                color: stateStyle.textColor,
                fontFamily: stateStyle.fontFamily,
                fontSize: `${stateStyle.fontSize ?? 13}px`,
                fontWeight: optionWeight,
                fontStyle: stateStyle.italic ? 'italic' : 'normal',
                textDecoration: stateStyle.underline ? 'underline' : 'none',
                textAlign: stateStyle.alignment || 'left',
                gap: `${optionList.bulletSpacing ?? 10}px`,
              }}
              className={`flex w-full items-center px-3 py-2 transition-all duration-150 ${
                layout === 'filled' ? 'shadow-sm' : ''
              } ${
                stateStyle.alignment === 'center'
                  ? 'justify-center text-center'
                  : stateStyle.alignment === 'right'
                  ? 'flex-row-reverse justify-start text-right'
                  : 'justify-start text-left'
              }`}
            >
              {/* Radio / Checkbox / Filled Indicator */}
              {layout === 'radio' && (
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition"
                  style={{
                    borderColor: isSelected
                      ? selectedOption.borderColor
                      : unselectedOption.borderColor,
                    borderWidth: '1.5px',
                  }}
                >
                  {isSelected && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: selectedOption.borderColor }}
                    />
                  )}
                </span>
              )}

              {layout === 'checkbox' && (
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition"
                  style={{
                    borderColor: isSelected
                      ? selectedOption.borderColor
                      : unselectedOption.borderColor,
                    backgroundColor: isSelected
                      ? selectedOption.borderColor
                      : 'transparent',
                  }}
                >
                  {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                </span>
              )}

              {layout === 'filled' && (
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px]"
                  style={{
                    backgroundColor: isSelected
                      ? selectedOption.borderColor || '#4F46E5'
                      : 'rgba(148,163,184,0.18)',
                    color: isSelected ? '#FFFFFF' : stateStyle.textColor,
                  }}
                >
                  {isSelected ? <Check className="h-2.5 w-2.5" /> : null}
                </span>
              )}

              <span className="min-w-0 flex-1 break-words leading-snug">
                {opt.text?.trim() || 'Option'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Additional Comments */}
      {question.enableComments && (
        <div className="mt-3">
          <textarea
            rows={2}
            value={commentText}
            onChange={(e) => onChangeComment(e.target.value)}
            placeholder={question.commentPlaceholder || 'Share any additional thoughts...'}
            style={{
              borderColor: additionalComment.borderColor,
              color: additionalComment.textColor,
              backgroundColor: additionalComment.backgroundColor,
              borderWidth: `${additionalComment.borderWidth ?? 1}px`,
              borderStyle: (additionalComment.borderWidth ?? 1) > 0 ? 'solid' : 'none',
              fontFamily: additionalComment.fontFamily,
              fontSize: `${additionalComment.fontSize ?? 13}px`,
              fontWeight: additionalComment.bold
                ? Number(additionalComment.fontWeight || 400) >= 700
                  ? additionalComment.fontWeight
                  : '700'
                : additionalComment.fontWeight || '400',
              fontStyle: additionalComment.italic ? 'italic' : 'normal',
              textDecoration: additionalComment.underline ? 'underline' : 'none',
              textAlign: additionalComment.alignment || 'left',
            }}
            className="w-full resize-none rounded-xl px-3 py-2 outline-none transition focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      )}

      {/* Subtle Logic Hint Badge if selected option matches a rule */}
      {activeRule && (() => {
        const targetIdx =
          activeRule.action === 'question'
            ? questions.findIndex(
                (q, idx) => q.id === activeRule.targetQuestionId && idx !== questionIndex
              )
            : -1;
        const isInvalidQuestionTarget =
          activeRule.action === 'question' && targetIdx === -1;
        const isInvalidUrl =
          activeRule.action === 'url' && !normalizeExternalUrl(activeRule.redirectUrl);
        const isWarning = isInvalidQuestionTarget || isInvalidUrl;

        return (
          <div
            className={`mt-2.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
              isWarning
                ? 'bg-amber-50 text-amber-700'
                : 'bg-indigo-50/90 text-indigo-700'
            }`}
          >
            {isInvalidQuestionTarget
              ? 'Logic rule warning: Target question is missing (uses default flow)'
              : isInvalidUrl
              ? 'Logic rule warning: Invalid or empty redirect URL'
              : `Logic rule matched: ${
                  activeRule.action === 'thankyou'
                    ? thankYouEnabled
                      ? 'Jumps to Thank You Page'
                      : 'Completes survey (Thank You Page is off)'
                    : activeRule.action === 'url'
                    ? `Redirects to ${activeRule.redirectUrl}`
                    : activeRule.action === 'question'
                    ? `Jumps to Question ${targetIdx + 1}`
                    : 'Continues to next question'
                }`}
          </div>
        );
      })()}

      {/* CTA / Submit Button */}
      <div
        className="flex w-full"
        style={{ justifyContent: buildFlexAlignment(ctaButton.alignment) }}
      >
        <button
          type="button"
          onClick={onSubmit}
          style={{
            ...buildButtonStyle(ctaButton),
            justifyContent: ctaButton.fullWidth
              ? buildFlexAlignment(ctaButton.alignment)
              : 'center',
          }}
          className="inline-flex items-center px-4 transition-transform hover:opacity-95 active:scale-[0.98]"
        >
          {question.submitButtonText?.trim() || 'Continue'}
        </button>
      </div>
    </div>
  );
}
