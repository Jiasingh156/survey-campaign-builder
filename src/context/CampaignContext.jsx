import React, { createContext, useContext, useEffect, useReducer, useState, useCallback } from 'react';
import { createDefaultCampaign } from '../constants/defaultCampaign';
import {
  clearCampaignStorage,
  loadCampaignFromStorage,
  saveCampaignToStorage,
} from '../utils/storage';
import {
  campaignReducer,
  deepMergeDefaults,
  normalizeLoadedCampaign,
} from './campaignReducer';

const CampaignContext = createContext(null);

function getInitialCampaign() {
  const defaults = createDefaultCampaign();
  const saved = loadCampaignFromStorage();
  if (!saved) return defaults;
  return normalizeLoadedCampaign(deepMergeDefaults(saved, defaults), defaults);
}

export function CampaignProvider({ children }) {
  const [campaign, dispatch] = useReducer(campaignReducer, undefined, getInitialCampaign);
  const [activeTab, setActiveTab] = useState('content'); // 'content' | 'styling'
  const [activeSection, setActiveSection] = useState('intro'); // 'intro' | 'question' | 'thankyou'
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [previewScreen, setPreviewScreen] = useState('question'); // 'question' | 'thankyou'
  const [previewQuestionIndex, setPreviewQuestionIndex] = useState(0);
  const [storageWarning, setStorageWarning] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(() => new Date());
  const [previewResetKey, setPreviewResetKey] = useState(0);

  const enhancedDispatch = useCallback((action) => {
    dispatch(action);
    if (action.type === 'IMPORT_CAMPAIGN' || action.type === 'RESET_CAMPAIGN') {
      setPreviewResetKey((k) => k + 1);
    }
  }, []);

  // Persist to LocalStorage whenever campaign state changes
  useEffect(() => {
    const result = saveCampaignToStorage(campaign);
    if (result.ok) {
      setStorageWarning(null);
      setLastSavedAt(new Date());
    } else {
      setStorageWarning(result.error);
    }
  }, [campaign]);

  // Keep question indices bounded if pageCount shrinks
  useEffect(() => {
    const maxIndex = Math.max(0, campaign.content.questions.length - 1);
    if (activeQuestionIndex > maxIndex) {
      setActiveQuestionIndex(maxIndex);
    }
    if (previewQuestionIndex > maxIndex) {
      setPreviewQuestionIndex(maxIndex);
    }
  }, [campaign.content.questions.length, activeQuestionIndex, previewQuestionIndex]);

  // If Thank You is disabled while previewing it, switch preview back to question
  useEffect(() => {
    if (!campaign.content.thankYou.enabled && previewScreen === 'thankyou') {
      setPreviewScreen('question');
    }
  }, [campaign.content.thankYou.enabled, previewScreen]);

  const selectQuestionSection = useCallback((index) => {
    setActiveTab('content');
    setActiveSection('question');
    setActiveQuestionIndex(index);
    setPreviewScreen('question');
    setPreviewQuestionIndex(index);
  }, []);

  const selectIntroSection = useCallback(() => {
    setActiveTab('content');
    setActiveSection('intro');
    setPreviewScreen('question');
  }, []);

  const selectThankYouSection = useCallback(() => {
    setActiveTab('content');
    setActiveSection('thankyou');
    if (campaign.content.thankYou.enabled) {
      setPreviewScreen('thankyou');
    }
  }, [campaign.content.thankYou.enabled]);

  const resetCampaign = useCallback(() => {
    clearCampaignStorage();
    dispatch({ type: 'RESET_CAMPAIGN' });
    setActiveQuestionIndex(0);
    setPreviewQuestionIndex(0);
    setPreviewScreen('question');
    setPreviewResetKey((k) => k + 1);
  }, []);

  const value = {
    campaign,
    dispatch: enhancedDispatch,
    activeTab,
    setActiveTab,
    activeSection,
    setActiveSection,
    activeQuestionIndex,
    setActiveQuestionIndex,
    previewScreen,
    setPreviewScreen,
    previewQuestionIndex,
    setPreviewQuestionIndex,
    previewResetKey,
    storageWarning,
    lastSavedAt,
    selectQuestionSection,
    selectIntroSection,
    selectThankYouSection,
    resetCampaign,
  };

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>;
}

export function useCampaign() {
  const ctx = useContext(CampaignContext);
  if (!ctx) {
    throw new Error('useCampaign must be used within a CampaignProvider');
  }
  return ctx;
}
