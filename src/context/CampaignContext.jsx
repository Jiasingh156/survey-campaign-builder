import React, { createContext, useContext, useEffect, useReducer, useState, useCallback } from 'react';
import { createDefaultCampaign, createQuestion } from '../constants/defaultCampaign';
import {
  clearCampaignStorage,
  loadCampaignFromStorage,
  saveCampaignToStorage,
} from '../utils/storage';

const CampaignContext = createContext(null);

function deepMergeDefaults(saved, defaults) {
  if (!saved || typeof saved !== 'object') return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (saved[key] === undefined) continue;
      if (key === 'lottieData') {
        result[key] = saved[key];
      } else if (
        defaults[key] &&
        typeof defaults[key] === 'object' &&
        !Array.isArray(defaults[key]) &&
        typeof saved[key] === 'object' &&
        !Array.isArray(saved[key])
      ) {
        result[key] = deepMergeDefaults(saved[key], defaults[key]);
      } else {
        result[key] = saved[key];
      }
  }
  return result;
}

function normalizeLoadedCampaign(merged, defaults) {
  const rawQuestions =
    Array.isArray(merged?.content?.questions) && merged.content.questions.length > 0
      ? merged.content.questions.slice(0, 20)
      : defaults.content.questions;
  const sanitizedQuestions = sanitizeLogicTargets(rawQuestions);
  return {
    ...merged,
    content: {
      ...merged.content,
      pageCount: sanitizedQuestions.length,
      questions: sanitizedQuestions,
    },
  };
}

function getInitialCampaign() {
  const defaults = createDefaultCampaign();
  const saved = loadCampaignFromStorage();
  if (!saved) return defaults;
  return normalizeLoadedCampaign(deepMergeDefaults(saved, defaults), defaults);
}

function clampPageCount(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 1;
  return Math.max(1, Math.min(20, Math.floor(num)));
}

function sanitizeLogicTargets(questions) {
  const validIds = new Set(questions.map((q) => q.id));
  return questions.map((q) => {
    const validOptionIds = new Set((q.options || []).map((o) => o.id));
    const fallbackOptionId = q.options?.[0]?.id || '';
    return {
      ...q,
      logicRules: (q.logicRules || []).map((rule) => {
        const nextOptionId = validOptionIds.has(rule.optionId)
          ? rule.optionId
          : fallbackOptionId;
        const nextTargetId =
          rule.targetQuestionId &&
          (!validIds.has(rule.targetQuestionId) || rule.targetQuestionId === q.id)
            ? ''
            : rule.targetQuestionId;
        return {
          ...rule,
          optionId: nextOptionId,
          targetQuestionId: nextTargetId,
        };
      }),
    };
  });
}

function campaignReducer(state, action) {
  switch (action.type) {
    case 'SET_CAMPAIGN_NAME':
      return {
        ...state,
        meta: { ...state.meta, campaignName: action.payload },
      };

    case 'SET_PAGE_COUNT': {
      const targetCount = clampPageCount(action.payload);
      const current = state.content.questions;
      let nextQuestions = current;

      if (targetCount > current.length) {
        const additions = [];
        for (let i = current.length; i < targetCount; i += 1) {
          additions.push(createQuestion(i));
        }
        nextQuestions = [...current, ...additions];
      } else if (targetCount < current.length) {
        nextQuestions = sanitizeLogicTargets(current.slice(0, targetCount));
      }

      return {
        ...state,
        content: {
          ...state.content,
          pageCount: nextQuestions.length,
          questions: nextQuestions,
        },
      };
    }

    case 'ADD_QUESTION': {
      if (state.content.questions.length >= 20) return state;
      const nextQuestions = [
        ...state.content.questions,
        createQuestion(state.content.questions.length),
      ];
      return {
        ...state,
        content: {
          ...state.content,
          pageCount: nextQuestions.length,
          questions: nextQuestions,
        },
      };
    }

    case 'REMOVE_QUESTION': {
      if (state.content.questions.length <= 1) return state;
      const idx = action.payload;
      const nextQuestions = sanitizeLogicTargets(
        state.content.questions.filter((_, i) => i !== idx)
      );

      return {
        ...state,
        content: {
          ...state.content,
          pageCount: nextQuestions.length,
          questions: nextQuestions,
        },
      };
    }

    case 'UPDATE_QUESTION': {
      const { index, patch } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) =>
        i === index ? { ...q, ...patch } : q
      );
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'ADD_OPTION': {
      const { questionIndex } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        const nextNum = q.options.length + 1;
        const newOption = {
          id: `${q.id}-opt-${Date.now().toString(36)}-${nextNum}`,
          text: `Option ${nextNum}`,
        };
        return { ...q, options: [...q.options, newOption] };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'UPDATE_OPTION': {
      const { questionIndex, optionIndex, text } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        return {
          ...q,
          options: q.options.map((opt, oi) =>
            oi === optionIndex ? { ...opt, text } : opt
          ),
        };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'DELETE_OPTION': {
      const { questionIndex, optionIndex } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        if (q.options.length <= 2) return q; // Enforce minimum 2 options
        const deletedId = q.options[optionIndex]?.id;
        return {
          ...q,
          options: q.options.filter((_, oi) => oi !== optionIndex),
          logicRules: q.logicRules.filter((rule) => rule.optionId !== deletedId),
        };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'ADD_LOGIC_RULE': {
      const { questionIndex } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        const fallbackOptionId = q.options[0]?.id || '';
        const newRule = {
          id: `rule-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          optionId: fallbackOptionId,
          action: 'thankyou',
          targetQuestionId: state.content.questions[i + 1]?.id || state.content.questions[0]?.id || '',
          redirectUrl: 'https://example.com',
        };
        return { ...q, logicRules: [...q.logicRules, newRule] };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'UPDATE_LOGIC_RULE': {
      const { questionIndex, ruleId, patch } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        return {
          ...q,
          logicRules: q.logicRules.map((rule) =>
            rule.id === ruleId ? { ...rule, ...patch } : rule
          ),
        };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'DELETE_LOGIC_RULE': {
      const { questionIndex, ruleId } = action.payload;
      const nextQuestions = state.content.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        return {
          ...q,
          logicRules: q.logicRules.filter((rule) => rule.id !== ruleId),
        };
      });
      return {
        ...state,
        content: { ...state.content, questions: nextQuestions },
      };
    }

    case 'UPDATE_THANK_YOU':
      return {
        ...state,
        content: {
          ...state.content,
          thankYou: { ...state.content.thankYou, ...action.payload },
        },
      };

    case 'UPDATE_STYLING_SECTION': {
      const { section, patch } = action.payload;
      return {
        ...state,
        styling: {
          ...state.styling,
          [section]: {
            ...state.styling[section],
            ...patch,
          },
        },
      };
    }

    case 'UPDATE_THANK_YOU_STYLING': {
      const { subSection, patch } = action.payload;
      return {
        ...state,
        styling: {
          ...state.styling,
          thankYou: {
            ...state.styling.thankYou,
            [subSection]: {
              ...state.styling.thankYou[subSection],
              ...patch,
            },
          },
        },
      };
    }

    case 'RESET_CAMPAIGN':
      return createDefaultCampaign();

    case 'IMPORT_CAMPAIGN': {
      const defaults = createDefaultCampaign();
      return normalizeLoadedCampaign(deepMergeDefaults(action.payload, defaults), defaults);
    }

    default:
      return state;
  }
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
