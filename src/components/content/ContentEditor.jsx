import React from 'react';
import { useCampaign } from '../../context/CampaignContext';
import IntroductionSection from './IntroductionSection';
import QuestionEditor from './QuestionEditor';
import ThankYouEditor from './ThankYouEditor';

export default function ContentEditor() {
  const { activeSection } = useCampaign();

  if (activeSection === 'question') {
    return <QuestionEditor />;
  }
  if (activeSection === 'thankyou') {
    return <ThankYouEditor />;
  }
  return <IntroductionSection />;
}
