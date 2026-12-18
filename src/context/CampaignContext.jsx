import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react';
import { createDefaultCampaign } from '../constants/defaultCampaign';
import {
  clearCampaignStorage,
  loadCampaignFromStorage,
  saveCampaignToStorage,
} from '../utils/storage';
import {
  campaignHistoryReducer,
  createHistoryState,
  deepMergeDefaults,
  normalizeLoadedCampaign,
} from './campaignReducer';

const CampaignContext = createContext(null);

function getInitialHistoryState() {
  const defaults = createDefaultCampaign();
  const saved = loadCampaignFromStorage();
  const initialCampaign = saved
    ? normalizeLoadedCampaign(deepMergeDefaults(saved, defaults), defaults)
    : defaults;
  return createHistoryState(initialCampaign);
}

export function CampaignProvider({ children }) {
  const [historyState, dispatch] = useReducer(
    campaignHistoryReducer,
    undefined,
    getInitialHistoryState
  );
  const campaign = historyState.present;
  const canUndo = historyState.past.length > 0;
  const canRedo = historyState.future.length > 0;

  const [activeTab, setActiveTab] = useState('content'); // 'content' | 'styling'
  const [activeSection, setActiveSection] = useState('intro'); // 'intro' | 'question' | 'thankyou'
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [previewScreen, setPreviewScreen] = useState('question'); // 'question' | 'thankyou'
  const [previewQuestionIndex, setPreviewQuestionIndex] = useState(0);
  const [previewDevice, setPreviewDevice] = useState('mobile'); // 'mobile' | 'tablet' | 'desktop'
  const [storageWarning, setStorageWarning] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(() => new Date());
  const [previewResetKey, setPreviewResetKey] = useState(0);

  const enhancedDispatch = useCallback((action) => {
    dispatch({
      ...action,
      meta: { ...action.meta, timestamp: Date.now() },
    });
    if (action.type === 'IMPORT_CAMPAIGN' || action.type === 'RESET_CAMPAIGN') {
      setPreviewResetKey((k) => k + 1);
    }
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: 'REDO' });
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

  const undoCount = historyState.past.length;
  const redoCount = historyState.future.length;

  const value = useMemo(
    () => ({
      campaign,
      dispatch: enhancedDispatch,
      canUndo,
      canRedo,
      undoCount,
      redoCount,
      undo,
      redo,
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
      previewDevice,
      setPreviewDevice,
      previewResetKey,
      storageWarning,
      lastSavedAt,
      selectQuestionSection,
      selectIntroSection,
      selectThankYouSection,
      resetCampaign,
    }),
    [
      campaign,
      enhancedDispatch,
      canUndo,
      canRedo,
      undoCount,
      redoCount,
      undo,
      redo,
      activeTab,
      activeSection,
      activeQuestionIndex,
      previewScreen,
      previewQuestionIndex,
      previewDevice,
      previewResetKey,
      storageWarning,
      lastSavedAt,
      selectQuestionSection,
      selectIntroSection,
      selectThankYouSection,
      resetCampaign,
    ]
  );

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>;
}

export function useCampaign() {
  const ctx = useContext(CampaignContext);
  if (!ctx) {
    throw new Error('useCampaign must be used within a CampaignProvider');
  }
  return ctx;
}
