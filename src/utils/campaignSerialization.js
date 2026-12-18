import { createDefaultCampaign } from '../constants/defaultCampaign.js';
import { deepMergeDefaults, normalizeLoadedCampaign } from '../context/campaignReducer.js';

const VALID_OPTION_LAYOUTS = new Set(['radio', 'checkbox', 'filled', 'alternative']);
const VALID_CROSS_PRESETS = new Set([
  'minimal',
  'circle-soft',
  'circle-outline',
  'square-rounded',
  'pill',
]);
const VALID_LOGIC_ACTIONS = new Set(['thankyou', 'question', 'url', 'next']);
const VALID_THANK_YOU_ACTIONS = new Set(['url', 'restart', 'none']);
const VALID_ALIGNMENTS = new Set(['left', 'center', 'right']);

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (Number.isNaN(num) || !Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function clampBox(box, defaultsBox, keys, min, max) {
  const src = isPlainObject(box) ? box : {};
  const result = {};
  for (const k of keys) {
    result[k] = clampNumber(src[k], min, max, defaultsBox[k]);
  }
  return result;
}

function sanitizeSafeUrlString(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  return trimmed;
}

function isSafeImageDataUrl(raw, allowSvg = false) {
  if (typeof raw !== 'string') return false;
  if (allowSvg) {
    return /^data:image\/(png|jpe?g|gif|svg\+xml)(;charset=[^;,]+)?(;base64)?,/i.test(raw);
  }
  return /^data:image\/(png|jpe?g|gif);base64,/i.test(raw);
}

function normalizeTypographyBlock(block, defaultBlock) {
  const merged = deepMergeDefaults(block, defaultBlock);
  return {
    ...merged,
    fontSize: clampNumber(merged.fontSize, 10, 42, defaultBlock.fontSize),
    alignment: VALID_ALIGNMENTS.has(merged.alignment)
      ? merged.alignment
      : defaultBlock.alignment,
    margin: merged.margin
      ? clampBox(merged.margin, defaultBlock.margin, ['top', 'right', 'bottom', 'left'], 0, 64)
      : undefined,
  };
}

function normalizeOptionStateBlock(block, defaultBlock) {
  const merged = deepMergeDefaults(block, defaultBlock);
  return {
    ...merged,
    borderWidth: clampNumber(merged.borderWidth, 0, 6, defaultBlock.borderWidth),
    fontSize: clampNumber(merged.fontSize, 10, 24, defaultBlock.fontSize),
    alignment: VALID_ALIGNMENTS.has(merged.alignment)
      ? merged.alignment
      : defaultBlock.alignment,
  };
}

function normalizeButtonBlock(block, defaultBlock) {
  const merged = deepMergeDefaults(block, defaultBlock);
  return {
    ...merged,
    fullWidth: Boolean(merged.fullWidth),
    fontSize: clampNumber(merged.fontSize, 10, 24, defaultBlock.fontSize),
    height: clampNumber(merged.height, 30, 72, defaultBlock.height),
    width: clampNumber(merged.width, 80, 340, defaultBlock.width),
    borderWidth: clampNumber(merged.borderWidth, 0, 6, defaultBlock.borderWidth),
    alignment: VALID_ALIGNMENTS.has(merged.alignment)
      ? merged.alignment
      : defaultBlock.alignment,
    cornerRadius: clampBox(
      merged.cornerRadius,
      defaultBlock.cornerRadius,
      ['tl', 'tr', 'bl', 'br'],
      0,
      36
    ),
    margin: clampBox(
      merged.margin,
      defaultBlock.margin,
      ['top', 'right', 'bottom', 'left'],
      0,
      64
    ),
  };
}

function normalizeStyling(rawStyling, defaultStyling) {
  const merged = deepMergeDefaults(rawStyling, defaultStyling);
  return {
    ...merged,
    appearance: {
      ...merged.appearance,
      displayDelay: clampNumber(
        merged.appearance.displayDelay,
        0,
        15,
        defaultStyling.appearance.displayDelay
      ),
      backdropOpacity: clampNumber(
        merged.appearance.backdropOpacity,
        0,
        100,
        defaultStyling.appearance.backdropOpacity
      ),
      cornerRadius: clampBox(
        merged.appearance.cornerRadius,
        defaultStyling.appearance.cornerRadius,
        ['tl', 'tr', 'bl', 'br'],
        0,
        48
      ),
    },
    questionTitle: normalizeTypographyBlock(
      merged.questionTitle,
      defaultStyling.questionTitle
    ),
    subtitle: normalizeTypographyBlock(merged.subtitle, defaultStyling.subtitle),
    optionList: {
      ...merged.optionList,
      layout: VALID_OPTION_LAYOUTS.has(merged.optionList.layout)
        ? merged.optionList.layout
        : defaultStyling.optionList.layout,
      optionHeight: clampNumber(
        merged.optionList.optionHeight,
        32,
        90,
        defaultStyling.optionList.optionHeight
      ),
      bulletSpacing: clampNumber(
        merged.optionList.bulletSpacing,
        4,
        28,
        defaultStyling.optionList.bulletSpacing
      ),
      optionSpacing: clampNumber(
        merged.optionList.optionSpacing,
        2,
        28,
        defaultStyling.optionList.optionSpacing
      ),
      cornerRadius: clampBox(
        merged.optionList.cornerRadius,
        defaultStyling.optionList.cornerRadius,
        ['tl', 'tr', 'bl', 'br'],
        0,
        32
      ),
    },
    selectedOption: normalizeOptionStateBlock(
      merged.selectedOption,
      defaultStyling.selectedOption
    ),
    unselectedOption: normalizeOptionStateBlock(
      merged.unselectedOption,
      defaultStyling.unselectedOption
    ),
    additionalComment: normalizeOptionStateBlock(
      merged.additionalComment,
      defaultStyling.additionalComment
    ),
    ctaButton: normalizeButtonBlock(merged.ctaButton, defaultStyling.ctaButton),
    crossButton: {
      ...merged.crossButton,
      enabled: Boolean(merged.crossButton.enabled),
      presetStyle: VALID_CROSS_PRESETS.has(merged.crossButton.presetStyle)
        ? merged.crossButton.presetStyle
        : defaultStyling.crossButton.presetStyle,
      customIcon:
        merged.crossButton.customIcon &&
        isSafeImageDataUrl(merged.crossButton.customIcon, true)
          ? merged.crossButton.customIcon
          : null,
      size: clampNumber(
        merged.crossButton.size,
        20,
        48,
        defaultStyling.crossButton.size
      ),
      margin: clampBox(
        merged.crossButton.margin,
        defaultStyling.crossButton.margin,
        ['top', 'right', 'bottom', 'left'],
        0,
        40
      ),
    },
    thankYou: {
      title: normalizeTypographyBlock(
        merged.thankYou?.title,
        defaultStyling.thankYou.title
      ),
      subtitle: normalizeTypographyBlock(
        merged.thankYou?.subtitle,
        defaultStyling.thankYou.subtitle
      ),
      image: {
        width: clampNumber(
          merged.thankYou?.image?.width,
          32,
          280,
          defaultStyling.thankYou.image.width
        ),
        height: clampNumber(
          merged.thankYou?.image?.height,
          32,
          280,
          defaultStyling.thankYou.image.height
        ),
        margin: clampBox(
          merged.thankYou?.image?.margin,
          defaultStyling.thankYou.image.margin,
          ['top', 'right', 'bottom', 'left'],
          0,
          64
        ),
      },
      button: normalizeButtonBlock(
        merged.thankYou?.button,
        defaultStyling.thankYou.button
      ),
    },
  };
}

export function validateAndNormalizeCampaign(rawInput) {
  if (!isPlainObject(rawInput)) {
    return {
      ok: false,
      error: 'Invalid campaign JSON: root value must be a JSON object.',
    };
  }

  if (!isPlainObject(rawInput.content)) {
    return {
      ok: false,
      error: "Invalid campaign JSON: missing or invalid 'content' object.",
    };
  }

  if (!isPlainObject(rawInput.styling)) {
    return {
      ok: false,
      error: "Invalid campaign JSON: missing or invalid 'styling' object.",
    };
  }

  const rawQuestions = rawInput.content.questions;
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return {
      ok: false,
      error: "Invalid campaign JSON: 'content.questions' must be a non-empty array.",
    };
  }

  if (rawQuestions.length > 20) {
    return {
      ok: false,
      error: 'Invalid campaign JSON: campaigns cannot exceed 20 questions.',
    };
  }

  const usedQuestionIds = new Set();
  const normalizedQuestions = [];

  for (let qIdx = 0; qIdx < rawQuestions.length; qIdx += 1) {
    const q = rawQuestions[qIdx];
    if (!isPlainObject(q)) {
      return {
        ok: false,
        error: `Invalid campaign JSON: question #${qIdx + 1} must be an object.`,
      };
    }

    if (!Array.isArray(q.options) || q.options.length < 2) {
      return {
        ok: false,
        error: `Invalid campaign JSON: question #${qIdx + 1} must have at least 2 options.`,
      };
    }

    const rawQId =
      typeof q.id === 'string' && q.id.trim()
        ? q.id.trim()
        : `q-import-${qIdx + 1}`;
    const qId = usedQuestionIds.has(rawQId) ? `${rawQId}-${qIdx + 1}` : rawQId;
    usedQuestionIds.add(qId);

    const usedOptIds = new Set();
    const normalizedOptions = [];
    for (let oIdx = 0; oIdx < q.options.length; oIdx += 1) {
      const opt = q.options[oIdx];
      if (typeof opt === 'string') {
        const optId = `${qId}-opt-${oIdx + 1}`;
        usedOptIds.add(optId);
        normalizedOptions.push({ id: optId, text: opt });
      } else if (isPlainObject(opt)) {
        const rawOptId =
          typeof opt.id === 'string' && opt.id.trim()
            ? opt.id.trim()
            : `${qId}-opt-${oIdx + 1}`;
        const optId = usedOptIds.has(rawOptId)
          ? `${rawOptId}-${oIdx + 1}`
          : rawOptId;
        usedOptIds.add(optId);
        normalizedOptions.push({
          id: optId,
          text: typeof opt.text === 'string' ? opt.text : String(opt.text ?? ''),
        });
      } else {
        return {
          ok: false,
          error: `Invalid campaign JSON: option #${oIdx + 1} in question #${qIdx + 1} is invalid.`,
        };
      }
    }

    if (q.logicRules !== undefined && !Array.isArray(q.logicRules)) {
      return {
        ok: false,
        error: `Invalid campaign JSON: question #${qIdx + 1} logicRules must be an array.`,
      };
    }

    const normalizedRules = (q.logicRules || [])
      .filter((rule) => isPlainObject(rule))
      .map((rule, rIdx) => ({
        id:
          typeof rule.id === 'string' && rule.id.trim()
            ? rule.id.trim()
            : `rule-${qId}-${rIdx + 1}`,
        optionId: typeof rule.optionId === 'string' ? rule.optionId : '',
        action: VALID_LOGIC_ACTIONS.has(rule.action) ? rule.action : 'thankyou',
        targetQuestionId:
          typeof rule.targetQuestionId === 'string' ? rule.targetQuestionId : '',
        redirectUrl: sanitizeSafeUrlString(rule.redirectUrl),
      }));

    normalizedQuestions.push({
      id: qId,
      title: typeof q.title === 'string' ? q.title : `Question ${qIdx + 1}`,
      description: typeof q.description === 'string' ? q.description : '',
      options: normalizedOptions,
      enableComments: Boolean(q.enableComments),
      commentPlaceholder:
        typeof q.commentPlaceholder === 'string'
          ? q.commentPlaceholder
          : 'Share any additional thoughts...',
      logicRules: normalizedRules,
      submitButtonText:
        typeof q.submitButtonText === 'string' && q.submitButtonText.trim()
          ? q.submitButtonText
          : 'Continue',
    });
  }

  const defaults = createDefaultCampaign();
  const rawThankYou = isPlainObject(rawInput.content.thankYou)
    ? rawInput.content.thankYou
    : {};
  const rawMedia = isPlainObject(rawThankYou.media) ? rawThankYou.media : null;

  let normalizedMedia = { type: 'none', name: '', dataUrl: null, lottieData: null };
  if (rawMedia && rawMedia.type === 'lottie') {
    const validLottie =
      isPlainObject(rawMedia.lottieData) &&
      Array.isArray(rawMedia.lottieData.layers) &&
      rawMedia.lottieData.layers.length > 0;
    if (!validLottie) {
      return {
        ok: false,
        error:
          'Invalid campaign JSON: Thank You Lottie media does not contain valid animation layers.',
      };
    }
    normalizedMedia = {
      type: 'lottie',
      name: typeof rawMedia.name === 'string' ? rawMedia.name : 'animation.json',
      dataUrl: null,
      lottieData: rawMedia.lottieData,
    };
  } else if (rawMedia && rawMedia.type === 'image') {
    if (!isSafeImageDataUrl(rawMedia.dataUrl, false)) {
      return {
        ok: false,
        error:
          'Invalid campaign JSON: Thank You image media must be a valid PNG, JPG, or GIF data URL.',
      };
    }
    normalizedMedia = {
      type: 'image',
      name: typeof rawMedia.name === 'string' ? rawMedia.name : 'image',
      dataUrl: rawMedia.dataUrl,
      lottieData: null,
    };
  } else if (!rawThankYou.media) {
    normalizedMedia = defaults.content.thankYou.media;
  }

  const normalizedThankYou = {
    enabled:
      rawThankYou.enabled !== undefined
        ? Boolean(rawThankYou.enabled)
        : defaults.content.thankYou.enabled,
    media: normalizedMedia,
    title:
      typeof rawThankYou.title === 'string'
        ? rawThankYou.title
        : defaults.content.thankYou.title,
    description:
      typeof rawThankYou.description === 'string'
        ? rawThankYou.description
        : defaults.content.thankYou.description,
    ctaText:
      typeof rawThankYou.ctaText === 'string'
        ? rawThankYou.ctaText
        : defaults.content.thankYou.ctaText,
    redirectAction: VALID_THANK_YOU_ACTIONS.has(rawThankYou.redirectAction)
      ? rawThankYou.redirectAction
      : defaults.content.thankYou.redirectAction,
    redirectUrl:
      rawThankYou.redirectUrl !== undefined
        ? sanitizeSafeUrlString(rawThankYou.redirectUrl)
        : defaults.content.thankYou.redirectUrl,
  };

  const normalizedCampaign = normalizeLoadedCampaign(
    {
      meta: {
        campaignName:
          isPlainObject(rawInput.meta) && typeof rawInput.meta.campaignName === 'string'
            ? rawInput.meta.campaignName
            : defaults.meta.campaignName,
      },
      content: {
        pageCount: normalizedQuestions.length,
        questions: normalizedQuestions,
        thankYou: normalizedThankYou,
      },
      styling: normalizeStyling(rawInput.styling, defaults.styling),
    },
    defaults
  );

  return { ok: true, campaign: normalizedCampaign };
}

export function parseCampaignJsonText(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Selected JSON file is empty.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      ok: false,
      error: `Malformed JSON file: ${err?.message || 'Unable to parse JSON syntax.'}`,
    };
  }

  return validateAndNormalizeCampaign(parsed);
}

export function buildExportPayload(campaign) {
  const slug = (campaign?.meta?.campaignName || 'survey-campaign')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    filename: `${slug || 'survey-campaign'}.json`,
    json: JSON.stringify(campaign, null, 2),
  };
}
