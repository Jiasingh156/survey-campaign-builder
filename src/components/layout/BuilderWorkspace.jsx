import React, { useState } from 'react';
import TopHeader from './TopHeader';
import SidebarNav from './SidebarNav';
import ContentEditor from '../content/ContentEditor';
import StylingEditor from '../styling/StylingEditor';
import LiveMobilePreview from '../preview/LiveMobilePreview';
import { useCampaign } from '../../context/CampaignContext';

export default function BuilderWorkspace() {
  const { activeTab, setPreviewScreen } = useCampaign();
  const [mobileView, setMobileView] = useState('editor'); // 'editor' | 'preview'
  const [activeStyleSection, setActiveStyleSection] = useState('appearance');

  const handleSelectStyleSection = (sectionId) => {
    setActiveStyleSection(sectionId);
    if (sectionId === 'thankYou') {
      setPreviewScreen('thankyou');
    } else {
      setPreviewScreen('question');
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      <TopHeader
        mobileView={mobileView}
        onToggleMobileView={() =>
          setMobileView((prev) => (prev === 'editor' ? 'preview' : 'editor'))
        }
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left Navigation Sidebar */}
        <SidebarNav
          activeStyleSection={activeStyleSection}
          onSelectStyleSection={handleSelectStyleSection}
          hideOnMobile={mobileView === 'preview'}
        />

        {/* Center Editor Panel */}
        <main
          className={`min-h-0 flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-6 ${
            mobileView === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mx-auto max-w-2xl pb-12">
            {activeTab === 'content' ? (
              <ContentEditor />
            ) : (
              <StylingEditor
                activeStyleSection={activeStyleSection}
                onChangeStyleSection={handleSelectStyleSection}
              />
            )}
          </div>
        </main>

        {/* Right Live Mobile Preview */}
        <section
          aria-label="Live Mobile Preview"
          className={`min-h-0 shrink-0 border-l border-slate-200/90 bg-slate-100/80 lg:flex lg:w-[410px] xl:w-[450px] ${
            mobileView === 'preview' ? 'flex flex-1' : 'hidden'
          }`}
        >
          <LiveMobilePreview />
        </section>
      </div>
    </div>
  );
}
