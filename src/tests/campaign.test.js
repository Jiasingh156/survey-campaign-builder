import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCampaign } from '../constants/defaultCampaign.js';
import {
  campaignReducer,
  deepMergeDefaults,
  normalizeLoadedCampaign,
} from '../context/campaignReducer.js';
import {
  buildButtonStyle,
  buildTypographyStyle,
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
  });
});
