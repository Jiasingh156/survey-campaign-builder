import React, { useEffect, useState } from 'react';
import TopHeader from './TopHeader';
import SidebarNav from './SidebarNav';
import ContentEditor from '../content/ContentEditor';
import StylingEditor from '../styling/StylingEditor';
import LiveMobilePreview from '../preview/LiveMobilePreview';
import { useCampaign } from '../../context/CampaignContext';

export default function BuilderWorkspace() {
  const { activeTab, setPreviewScreen, previewDevice, undo, redo, canUndo, canRedo } =
    useCampaign();
  const [mobileView, setMobileView] = useState('editor'); // 'editor' | 'preview'
  const [activeStyleSection, setActiveStyleSection] = useState('appearance');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.isComposing || e.altKey) return;
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() !== 'z') return;

      if (e.shiftKey) {
        if (canRedo) {
          e.preventDefault();
          redo();
        }
      } else if (canUndo) {
        e.preventDefault();
        undo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, canUndo, canRedo]);

  const handleSelectStyleSection = (sectionId) => {
    setActiveStyleSection(sectionId);
    if (sectionId === 'thankYou') {
      setPreviewScreen('thankyou');
    } else {
      setPreviewScreen('question');
    }
  };

  const previewWidthClasses =
    previewDevice === 'mobile'
      ? 'lg:w-[410px] xl:w-[450px]'
      : 'lg:w-[460px] xl:w-[530px] 2xl:w-[580px]';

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

        {/* Right Live Device Preview */}
        <section
          aria-label="Live Campaign Preview"
          className={`min-h-0 shrink-0 border-l border-slate-200/90 bg-slate-100/80 transition-[width] duration-200 lg:flex ${previewWidthClasses} ${
            mobileView === 'preview' ? 'flex flex-1' : 'hidden'
          }`}
        >
          <LiveMobilePreview />
        </section>
      </div>
    </div>
  );
}
