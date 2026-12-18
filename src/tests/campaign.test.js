import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCampaign } from '../constants/defaultCampaign.js';
import { STYLING_PRESETS } from '../constants/stylingPresets.js';
import {
  MAX_HISTORY_LIMIT,
  areValuesEqual,
  campaignHistoryReducer,
  campaignReducer,
  createHistoryState,
  deepMergeDefaults,
  normalizeLoadedCampaign,
} from '../context/campaignReducer.js';
import {
  buildExportPayload,
  parseCampaignJsonText,
  validateAndNormalizeCampaign,
} from '../utils/campaignSerialization.js';
import {
  buildButtonStyle,
  buildTypographyStyle,
  isDarkColor,
  normalizeExternalUrl,
} from '../utils/styleHelpers.js';

describe('Survey Campaign Reducer & Validation', () => {
  it('creates and shrinks survey pages dynamically while preserving edits', () => {
    let state = createDefaultCampaign();
    state = campaignReducer(state, {
      type: 'UPDATE_QUESTION',
      payload: { index: 0, patch: { title: 'Custom Q1 Title' } },
    });

    state = campaignReducer(state, { type: 'SET_PAGE_COUNT', payload: 5 });
    assert.equal(state.content.pageCount, 5);
    assert.equal(state.content.questions.length, 5);
    assert.equal(state.content.questions[0].title, 'Custom Q1 Title');

    state = campaignReducer(state, { type: 'SET_PAGE_COUNT', payload: 1 });
    assert.equal(state.content.pageCount, 1);
    assert.equal(state.content.questions.length, 1);

    // Enforces minimum 1 question
    state = campaignReducer(state, { type: 'REMOVE_QUESTION', payload: 0 });
    assert.equal(state.content.questions.length, 1);
  });

  it('enforces minimum 2 options and removes orphaned logic rules on option delete', () => {
    let state = createDefaultCampaign();
    // Q1 starts with 4 options and a rule bound to option[3]
    assert.equal(state.content.questions[0].options.length, 4);
    assert.equal(state.content.questions[0].logicRules.length, 1);

    // Delete option 4 -> removes option and its bound logic rule
    state = campaignReducer(state, {
      type: 'DELETE_OPTION',
      payload: { questionIndex: 0, optionIndex: 3 },
    });
    assert.equal(state.content.questions[0].options.length, 3);
    assert.equal(state.content.questions[0].logicRules.length, 0);

    // Delete down to 2 options, then verify further deletion is blocked
    state = campaignReducer(state, {
      type: 'DELETE_OPTION',
      payload: { questionIndex: 0, optionIndex: 2 },
    });
    assert.equal(state.content.questions[0].options.length, 2);

    state = campaignReducer(state, {
      type: 'DELETE_OPTION',
      payload: { questionIndex: 0, optionIndex: 1 },
    });
    assert.equal(state.content.questions[0].options.length, 2);
  });

  it('sanitizes conditional logic targets when target question is removed or imported', () => {
    let state = createDefaultCampaign();
    const q1 = state.content.questions[0];
    const q2 = state.content.questions[1];

    state = campaignReducer(state, {
      type: 'UPDATE_LOGIC_RULE',
      payload: {
        questionIndex: 0,
        ruleId: q1.logicRules[0].id,
        patch: { action: 'question', targetQuestionId: q2.id },
      },
    });
    assert.equal(state.content.questions[0].logicRules[0].targetQuestionId, q2.id);

    // Removing Q2 must clear the stale targetQuestionId on Q1
    state = campaignReducer(state, { type: 'REMOVE_QUESTION', payload: 1 });
    assert.equal(state.content.questions[0].logicRules[0].targetQuestionId, '');

    // Importing a campaign syncs pageCount and preserves Lottie layers intact
    const defaults = createDefaultCampaign();
    const imported = normalizeLoadedCampaign(
      deepMergeDefaults(
        {
          content: {
            pageCount: 99,
            questions: [q1],
          },
        },
        defaults
      ),
      defaults
    );
    assert.equal(imported.content.pageCount, 1);
    assert.ok(Array.isArray(imported.content.thankYou.media.lottieData.layers));
  });

  it('updates styling sections and generates accurate button/typography/URL styles', () => {
    let state = createDefaultCampaign();
    state = campaignReducer(state, {
      type: 'UPDATE_STYLING_SECTION',
      payload: { section: 'optionList', patch: { layout: 'filled' } },
    });
    assert.equal(state.styling.optionList.layout, 'filled');

    const btnStyle = buildButtonStyle({
      ...state.styling.ctaButton,
      fullWidth: true,
      margin: { top: 8, right: 10, bottom: 0, left: 10 },
    });
    assert.equal(btnStyle.width, 'calc(100% - 20px)');

    const typoStyle = buildTypographyStyle(state.styling.questionTitle);
    assert.equal(typoStyle.fontWeight, '700');

    assert.equal(normalizeExternalUrl('appversal.com'), 'https://appversal.com/');
    assert.equal(normalizeExternalUrl('javascript:alert(1)'), null);
    assert.equal(normalizeExternalUrl('data:text/html,hi'), null);
    assert.equal(isDarkColor('#0F172A'), true);
    assert.equal(isDarkColor('#FFFFFF'), false);
  });
});

describe('Undo / Redo History Reducer', () => {
  it('tracks edits, undoes, redoes, and clears future on new edit', () => {
    const initial = createDefaultCampaign();
    let history = createHistoryState(initial);

    history = campaignHistoryReducer(history, {
      type: 'SET_CAMPAIGN_NAME',
      payload: 'Q1 NPS Survey',
    });
    assert.equal(history.past.length, 1);
    assert.equal(history.present.meta.campaignName, 'Q1 NPS Survey');

    history = campaignHistoryReducer(history, {
      type: 'ADD_QUESTION',
    });
    assert.equal(history.past.length, 2);
    assert.equal(history.present.content.questions.length, 3);

    // Undo back to 2 questions
    history = campaignHistoryReducer(history, { type: 'UNDO' });
    assert.equal(history.present.content.questions.length, 2);
    assert.equal(history.present.meta.campaignName, 'Q1 NPS Survey');
    assert.equal(history.future.length, 1);

    // Redo restores 3 questions
    history = campaignHistoryReducer(history, { type: 'REDO' });
    assert.equal(history.present.content.questions.length, 3);
    assert.equal(history.future.length, 0);

    // Undo once then make a new edit -> future must be cleared
    history = campaignHistoryReducer(history, { type: 'UNDO' });
    assert.equal(history.future.length, 1);
    history = campaignHistoryReducer(history, {
      type: 'UPDATE_THANK_YOU',
      payload: { enabled: false },
    });
    assert.equal(history.future.length, 0);
    assert.equal(history.present.content.thankYou.enabled, false);
  });

  it('prevents duplicate history entries on no-op actions and enforces history limit', () => {
    let history = createHistoryState(createDefaultCampaign());

    // Setting page count to existing value (2) should not push history
    history = campaignHistoryReducer(history, { type: 'SET_PAGE_COUNT', payload: 2 });
    assert.equal(history.past.length, 0);

    // Coalesces rapid continuous edits on the same field within 700ms
    history = campaignHistoryReducer(history, {
      type: 'SET_CAMPAIGN_NAME',
      payload: 'A',
      meta: { timestamp: 1000 },
    });
    history = campaignHistoryReducer(history, {
      type: 'SET_CAMPAIGN_NAME',
      payload: 'AB',
      meta: { timestamp: 1200 },
    });
    assert.equal(history.past.length, 1);
    assert.equal(history.present.meta.campaignName, 'AB');

    // Enforce MAX_HISTORY_LIMIT
    for (let i = 0; i < MAX_HISTORY_LIMIT + 15; i += 1) {
      history = campaignHistoryReducer(history, {
        type: 'SET_CAMPAIGN_NAME',
        payload: `Campaign ${i}`,
        meta: { timestamp: 5000 + i * 2000 },
      });
    }
    assert.equal(history.past.length, MAX_HISTORY_LIMIT);
  });
});

describe('Styling Presets', () => {
  it('applies all four presets without overwriting campaign content', () => {
    assert.deepEqual(
      STYLING_PRESETS.map((p) => p.id),
      ['minimal', 'modern', 'elegant', 'bold']
    );

    let state = createDefaultCampaign();
    state = campaignReducer(state, {
      type: 'UPDATE_QUESTION',
      payload: { index: 0, patch: { title: 'Keep My Question Intact' } },
    });

    for (const preset of STYLING_PRESETS) {
      const next = campaignReducer(state, {
        type: 'APPLY_STYLING_PRESET',
        payload: preset.styling,
      });
      assert.equal(
        next.content.questions[0].title,
        'Keep My Question Intact'
      );
      assert.equal(next.meta.campaignName, state.meta.campaignName);
      assert.equal(areValuesEqual(next.styling, preset.styling), true);
    }

    // Allows customizing individual properties after applying a preset
    const boldPreset = STYLING_PRESETS.find((p) => p.id === 'bold');
    const boldApplied = campaignReducer(state, {
      type: 'APPLY_STYLING_PRESET',
      payload: boldPreset.styling,
    });
    const customized = campaignReducer(boldApplied, {
      type: 'UPDATE_STYLING_SECTION',
      payload: { section: 'ctaButton', patch: { backgroundColor: '#10B981' } },
    });
    assert.equal(customized.styling.ctaButton.backgroundColor, '#10B981');
    assert.equal(customized.styling.appearance.backgroundColor, '#0F172A');
  });
});

describe('JSON Import / Export Validation & Normalization', () => {
  it('rejects malformed JSON and invalid campaign structures with clear errors', () => {
    const emptyRes = parseCampaignJsonText('   ');
    assert.equal(emptyRes.ok, false);

    const syntaxRes = parseCampaignJsonText('{ bad json');
    assert.equal(syntaxRes.ok, false);
    assert.match(syntaxRes.error, /Malformed JSON/i);

    const missingContentRes = validateAndNormalizeCampaign({ styling: {} });
    assert.equal(missingContentRes.ok, false);
    assert.match(missingContentRes.error, /content/i);

    const emptyQuestionsRes = validateAndNormalizeCampaign({
      content: { questions: [] },
      styling: {},
    });
    assert.equal(emptyQuestionsRes.ok, false);
    assert.match(emptyQuestionsRes.error, /non-empty array/i);

    const tooFewOptionsRes = validateAndNormalizeCampaign({
      content: {
        questions: [{ id: 'q1', title: 'Test', options: [{ id: 'o1', text: 'Only one' }] }],
      },
      styling: {},
    });
    assert.equal(tooFewOptionsRes.ok, false);
    assert.match(tooFewOptionsRes.error, /at least 2 options/i);

    const badImageRes = validateAndNormalizeCampaign({
      content: {
        questions: [
          {
            id: 'q1',
            title: 'Test',
            options: [
              { id: 'o1', text: 'A' },
              { id: 'o2', text: 'B' },
            ],
          },
        ],
        thankYou: {
          enabled: true,
          media: { type: 'image', dataUrl: 'data:text/html,<script>alert(1)</script>' },
        },
      },
      styling: {},
    });
    assert.equal(badImageRes.ok, false);
  });

  it('normalizes valid exports, clamps out-of-range styles, and strips unsafe URLs', () => {
    const base = createDefaultCampaign();
    const { filename, json } = buildExportPayload(base);
    assert.equal(filename, 'onboarding-pulse-q4.json');

    const roundTrip = parseCampaignJsonText(json);
    assert.equal(roundTrip.ok, true);
    assert.equal(roundTrip.campaign.content.questions.length, 2);
    assert.ok(Array.isArray(roundTrip.campaign.content.thankYou.media.lottieData.layers));

    const dirtyImport = validateAndNormalizeCampaign({
      content: {
        pageCount: 99,
        questions: [
          {
            id: 'q1',
            title: 'Imported Q',
            options: ['Yes', 'No'],
            logicRules: [
              {
                id: 'r1',
                optionId: 'q1-opt-1',
                action: 'url',
                redirectUrl: 'javascript:alert(1)',
              },
            ],
          },
        ],
        thankYou: {
          enabled: true,
          redirectAction: 'url',
          redirectUrl: 'vbscript:msgbox(1)',
        },
      },
      styling: {
        appearance: { backdropOpacity: 999, displayDelay: -5 },
        optionList: { layout: 'unknown-layout' },
      },
    });
    assert.equal(dirtyImport.ok, true);
    assert.equal(dirtyImport.campaign.content.pageCount, 1);
    assert.equal(dirtyImport.campaign.content.questions[0].logicRules[0].redirectUrl, '');
    assert.equal(dirtyImport.campaign.content.thankYou.redirectUrl, '');
    assert.equal(dirtyImport.campaign.styling.appearance.backdropOpacity, 100);
    assert.equal(dirtyImport.campaign.styling.appearance.displayDelay, 0);
    assert.equal(dirtyImport.campaign.styling.optionList.layout, 'radio');
  });
});
