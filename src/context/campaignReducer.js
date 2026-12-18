import { createDefaultCampaign, createQuestion } from '../constants/defaultCampaign.js';

export const MAX_HISTORY_LIMIT = 50;

export function areValuesEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!areValuesEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  for (let i = 0; i < keysA.length; i += 1) {
    const key = keysA[i];
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!areValuesEqual(a[key], b[key])) return false;
  }
  return true;
}

export function deepMergeDefaults(saved, defaults) {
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

export function clampPageCount(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 1;
  return Math.max(1, Math.min(20, Math.floor(num)));
}

export function sanitizeLogicTargets(questions) {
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

export function normalizeLoadedCampaign(merged, defaults) {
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

export function campaignReducer(state, action) {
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

    case 'APPLY_STYLING_PRESET': {
      const defaults = createDefaultCampaign();
      const presetStyling = action.payload;
      if (!presetStyling || typeof presetStyling !== 'object') return state;
      return {
        ...state,
        styling: deepMergeDefaults(presetStyling, defaults.styling),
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

const COALESCE_WINDOW_MS = 700;

function getCoalesceKey(action) {
  switch (action.type) {
    case 'SET_CAMPAIGN_NAME':
      return 'SET_CAMPAIGN_NAME';
    case 'UPDATE_QUESTION': {
      const { index, patch } = action.payload || {};
      if (!patch || typeof patch !== 'object') return null;
      const keys = Object.keys(patch);
      const textOnly = keys.every((k) =>
        ['title', 'description', 'commentPlaceholder', 'submitButtonText'].includes(k)
      );
      return textOnly ? `UPDATE_QUESTION:${index}:${keys.sort().join(',')}` : null;
    }
    case 'UPDATE_OPTION': {
      const { questionIndex, optionIndex } = action.payload || {};
      return `UPDATE_OPTION:${questionIndex}:${optionIndex}`;
    }
    case 'UPDATE_LOGIC_RULE': {
      const { questionIndex, ruleId, patch } = action.payload || {};
      if (!patch || typeof patch !== 'object') return null;
      const keys = Object.keys(patch);
      if (keys.length === 1 && keys[0] === 'redirectUrl') {
        return `UPDATE_LOGIC_RULE:${questionIndex}:${ruleId}:redirectUrl`;
      }
      return null;
    }
    case 'UPDATE_THANK_YOU': {
      const keys = Object.keys(action.payload || {});
      const textOnly = keys.every((k) =>
        ['title', 'description', 'ctaText', 'redirectUrl'].includes(k)
      );
      return textOnly && keys.length > 0 ? `UPDATE_THANK_YOU:${keys.sort().join(',')}` : null;
    }
    case 'UPDATE_STYLING_SECTION': {
      const { section, patch } = action.payload || {};
      if (section === 'appearance' && patch && Object.keys(patch).length === 1 && 'backdropOpacity' in patch) {
        return 'APPEARANCE_BACKDROP_OPACITY';
      }
      return null;
    }
    default:
      return null;
  }
}

export function createHistoryState(initialCampaign) {
  return {
    past: [],
    present: initialCampaign,
    future: [],
    lastEditMeta: null,
  };
}

export function campaignHistoryReducer(state, action) {
  if (action.type === 'UNDO') {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    const nextPast = state.past.slice(0, -1);
    return {
      past: nextPast,
      present: previous,
      future: [state.present, ...state.future].slice(0, MAX_HISTORY_LIMIT),
      lastEditMeta: null,
    };
  }

  if (action.type === 'REDO') {
    if (state.future.length === 0) return state;
    const next = state.future[0];
    const nextFuture = state.future.slice(1);
    return {
      past: [...state.past, state.present].slice(-MAX_HISTORY_LIMIT),
      present: next,
      future: nextFuture,
      lastEditMeta: null,
    };
  }

  const nextPresent = campaignReducer(state.present, action);

  // Prevent unnecessary duplicate history entries
  if (nextPresent === state.present || areValuesEqual(nextPresent, state.present)) {
    return state;
  }

  const coalesceKey = getCoalesceKey(action);
  const timestamp = action.meta?.timestamp;
  const shouldCoalesce =
    Boolean(coalesceKey) &&
    typeof timestamp === 'number' &&
    state.lastEditMeta &&
    state.lastEditMeta.key === coalesceKey &&
    timestamp - state.lastEditMeta.timestamp <= COALESCE_WINDOW_MS;

  if (shouldCoalesce) {
    return {
      ...state,
      present: nextPresent,
      future: [],
      lastEditMeta: { key: coalesceKey, timestamp },
    };
  }

  return {
    past: [...state.past, state.present].slice(-MAX_HISTORY_LIMIT),
    present: nextPresent,
    future: [],
    lastEditMeta:
      coalesceKey && typeof timestamp === 'number'
        ? { key: coalesceKey, timestamp }
        : null,
  };
}
