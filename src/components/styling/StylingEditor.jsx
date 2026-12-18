import React from 'react';
import {
  AlignLeft,
  ListChecks,
  MessageSquare,
  MousePointerClick,
  PartyPopper,
  Sparkles,
  Type,
  XCircle,
} from 'lucide-react';
import { useCampaign } from '../../context/CampaignContext';
import Accordion from '../ui/Accordion';
import AppearanceControls from './AppearanceControls';
import TypographyStyleGroup from './TypographyStyleGroup';
import OptionStyleControls from './OptionStyleControls';
import CommentStyleControls from './CommentStyleControls';
import ButtonStyleGroup from './ButtonStyleGroup';
import CrossButtonControls from './CrossButtonControls';
import ThankYouStyleControls from './ThankYouStyleControls';
import ThemePresetCards from './ThemePresetCards';

export default function StylingEditor({
  activeStyleSection,
  onChangeStyleSection,
}) {
  const { campaign, dispatch, setPreviewScreen } = useCampaign();
  const { styling, content } = campaign;

  const updateSection = (section, patch) => {
    dispatch({
      type: 'UPDATE_STYLING_SECTION',
      payload: { section, patch },
    });
  };

  const updateThankYouSub = (subSection, patch) => {
    dispatch({
      type: 'UPDATE_THANK_YOU_STYLING',
      payload: { subSection, patch },
    });
  };

  const applyPreset = (presetStyling) => {
    dispatch({
      type: 'APPLY_STYLING_PRESET',
      payload: presetStyling,
    });
  };

  const toggle = (sectionId) => {
    onChangeStyleSection(activeStyleSection === sectionId ? '' : sectionId);
  };

  return (
    <div className="space-y-4">
      <div className="mb-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          <Sparkles className="h-3 w-3" />
          Design Inspector
        </span>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          Visual Styling & Theme
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose a preset or fine-tune every visual token with instant live preview sync.
        </p>
      </div>

      <ThemePresetCards
        currentStyling={styling}
        onApplyPreset={applyPreset}
      />

      <Accordion
        title="Appearance"
        description="Background color, corner radii, display delay & backdrop"
        icon={Sparkles}
        isOpen={activeStyleSection === 'appearance'}
        onToggle={() => toggle('appearance')}
      >
        <AppearanceControls
          value={styling.appearance}
          onChange={(patch) => updateSection('appearance', patch)}
        />
      </Accordion>

      <Accordion
        title="Question Title Styling"
        description="Typography, weight, font styles, alignment & margins"
        icon={Type}
        isOpen={activeStyleSection === 'questionTitle'}
        onToggle={() => toggle('questionTitle')}
      >
        <TypographyStyleGroup
          value={styling.questionTitle}
          onChange={(patch) => updateSection('questionTitle', patch)}
        />
      </Accordion>

      <Accordion
        title="Subtitle Styling"
        description="Description font, size, color, alignment & margins"
        icon={AlignLeft}
        isOpen={activeStyleSection === 'subtitle'}
        onToggle={() => toggle('subtitle')}
      >
        <TypographyStyleGroup
          value={styling.subtitle}
          onChange={(patch) => updateSection('subtitle', patch)}
        />
      </Accordion>

      <Accordion
        title="Option List, Selected & Unselected Styling"
        description="Radio, checkbox, filled, alternative layouts & state styles"
        icon={ListChecks}
        badge={styling.optionList.layout}
        isOpen={activeStyleSection === 'optionList'}
        onToggle={() => toggle('optionList')}
      >
        <OptionStyleControls
          optionList={styling.optionList}
          selectedOption={styling.selectedOption}
          unselectedOption={styling.unselectedOption}
          onChangeOptionList={(patch) => updateSection('optionList', patch)}
          onChangeSelectedOption={(patch) => updateSection('selectedOption', patch)}
          onChangeUnselectedOption={(patch) =>
            updateSection('unselectedOption', patch)
          }
        />
      </Accordion>

      <Accordion
        title="Additional Comment Styling"
        description="Comment box colors, border, font & alignment"
        icon={MessageSquare}
        isOpen={activeStyleSection === 'additionalComment'}
        onToggle={() => toggle('additionalComment')}
      >
        <CommentStyleControls
          value={styling.additionalComment}
          onChange={(patch) => updateSection('additionalComment', patch)}
        />
      </Accordion>

      <Accordion
        title="CTA Button Styling"
        description="Full width, colors, dimensions, corner radius & margins"
        icon={MousePointerClick}
        isOpen={activeStyleSection === 'ctaButton'}
        onToggle={() => toggle('ctaButton')}
      >
        <ButtonStyleGroup
          value={styling.ctaButton}
          onChange={(patch) => updateSection('ctaButton', patch)}
        />
      </Accordion>

      <Accordion
        title="Cross Button Styling"
        description="Visibility, predefined styles, custom icon & colors"
        icon={XCircle}
        badge={styling.crossButton.enabled ? 'On' : 'Off'}
        isOpen={activeStyleSection === 'crossButton'}
        onToggle={() => toggle('crossButton')}
      >
        <CrossButtonControls
          value={styling.crossButton}
          onChange={(patch) => updateSection('crossButton', patch)}
        />
      </Accordion>

      <Accordion
        title="Thank You Page Styling"
        description="Title, subtitle, image dimensions & Thank You CTA button"
        icon={PartyPopper}
        badge={content.thankYou.enabled ? undefined : 'Off'}
        isOpen={activeStyleSection === 'thankYou'}
        onToggle={() => toggle('thankYou')}
      >
        <ThankYouStyleControls
          value={styling.thankYou}
          thankYouEnabled={content.thankYou.enabled}
          onEnableThankYou={() => {
            dispatch({ type: 'UPDATE_THANK_YOU', payload: { enabled: true } });
            setPreviewScreen('thankyou');
          }}
          onChangeSubSection={updateThankYouSub}
        />
      </Accordion>
    </div>
  );
}
