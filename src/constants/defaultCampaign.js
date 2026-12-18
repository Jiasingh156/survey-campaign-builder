export const FONT_OPTIONS = [
  { label: 'Inter', value: 'Inter, system-ui, sans-serif' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { label: 'DM Sans', value: '"DM Sans", system-ui, sans-serif' },
  { label: 'Poppins', value: 'Poppins, system-ui, sans-serif' },
  { label: 'Merriweather', value: 'Merriweather, Georgia, serif' },
  { label: 'Playfair Display', value: '"Playfair Display", Georgia, serif' },
  { label: 'System UI', value: 'system-ui, -apple-system, sans-serif' },
];

export const FONT_WEIGHT_OPTIONS = [
  { label: 'Regular (400)', value: '400' },
  { label: 'Medium (500)', value: '500' },
  { label: 'SemiBold (600)', value: '600' },
  { label: 'Bold (700)', value: '700' },
  { label: 'ExtraBold (800)', value: '800' },
];

export const OPTION_LAYOUTS = [
  {
    id: 'radio',
    label: 'Radio Style',
    description: 'Single choice with classic radio indicator',
  },
  {
    id: 'checkbox',
    label: 'Checkbox Style',
    description: 'Multi-select with square checkbox indicator',
  },
  {
    id: 'filled',
    label: 'Filled Option',
    description: 'Elevated solid pill cards with check badge',
  },
  {
    id: 'alternative',
    label: 'Alternative Layout',
    description: 'Compact 2-column grid selector cards',
  },
];

export const CROSS_BUTTON_STYLES = [
  { id: 'minimal', label: 'Minimal Icon' },
  { id: 'circle-soft', label: 'Circle Filled' },
  { id: 'circle-outline', label: 'Circle Outlined' },
  { id: 'square-rounded', label: 'Rounded Square' },
  { id: 'pill', label: 'Soft Pill' },
];

// Lightweight, valid Lottie JSON checkmark animation for instant preview / demo
export const SAMPLE_SUCCESS_LOTTIE = {
  v: '5.7.4',
  fr: 60,
  ip: 0,
  op: 90,
  w: 120,
  h: 120,
  nm: 'Success Check',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Checkmark',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] },
              o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] },
              t: 8,
              s: [40, 40, 100],
            },
            {
              i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] },
              o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] },
              t: 22,
              s: [112, 112, 100],
            },
            { t: 32, s: [100, 100, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          it: [
            {
              ind: 0,
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  i: [[0, 0], [0, 0], [0, 0]],
                  o: [[0, 0], [0, 0], [0, 0]],
                  v: [[-18, 2], [-4, 15], [20, -14]],
                  c: false,
                },
              },
              nm: 'Path',
              hd: false,
            },
            {
              ty: 'st',
              c: { a: 0, k: [1, 1, 1, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 8 },
              lc: 2,
              lj: 2,
              nm: 'Stroke',
              hd: false,
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
              nm: 'Transform',
            },
          ],
          nm: 'CheckGroup',
          hd: false,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
      bm: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'BadgeCircle',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] },
              o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] },
              t: 0,
              s: [70, 70, 100],
            },
            {
              i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] },
              o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] },
              t: 18,
              s: [106, 106, 100],
            },
            { t: 28, s: [100, 100, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          it: [
            {
              d: 1,
              ty: 'el',
              s: { a: 0, k: [84, 84] },
              p: { a: 0, k: [0, 0] },
              nm: 'Ellipse',
              hd: false,
            },
            {
              ty: 'fl',
              c: { a: 0, k: [0.31, 0.275, 0.898, 1] },
              o: { a: 0, k: 100 },
              r: 1,
              bm: 0,
              nm: 'Fill',
              hd: false,
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
              nm: 'Transform',
            },
          ],
          nm: 'CircleGroup',
          hd: false,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
      bm: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'OuterRing',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            {
              i: { x: [0.4], y: [1] },
              o: { x: [0.4], y: [0] },
              t: 10,
              s: [45],
            },
            { t: 75, s: [0] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] },
              o: { x: [0.4, 0.4, 0.4], y: [0, 0, 0] },
              t: 10,
              s: [90, 90, 100],
            },
            { t: 75, s: [130, 130, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          it: [
            {
              d: 1,
              ty: 'el',
              s: { a: 0, k: [88, 88] },
              p: { a: 0, k: [0, 0] },
              nm: 'Ring',
              hd: false,
            },
            {
              ty: 'st',
              c: { a: 0, k: [0.388, 0.4, 0.945, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 4 },
              nm: 'RingStroke',
              hd: false,
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
              nm: 'Transform',
            },
          ],
          nm: 'RingGroup',
          hd: false,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
      bm: 0,
    },
  ],
};

export function createQuestion(index) {
  const num = index + 1;
  const presets = [
    {
      title: 'How was your onboarding experience?',
      description: 'Your feedback helps us tailor the workspace setup for new teams.',
      options: ['Effortless and intuitive', 'Good overall', 'Took some time to learn', 'Needs improvement'],
      submitButtonText: 'Continue',
    },
    {
      title: 'Which feature do you use most often?',
      description: 'Select the workflow that brings the most value to your team.',
      options: ['Campaign Builder', 'Live Analytics', 'Audience Segments', 'Automated Triggers'],
      submitButtonText: 'Submit Feedback',
    },
  ];

  const preset = presets[index];
  const uid = `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${num}`;

  if (preset) {
    return {
      id: uid,
      title: preset.title,
      description: preset.description,
      options: preset.options.map((text, idx) => ({
        id: `${uid}-opt-${idx + 1}`,
        text,
      })),
      enableComments: index === 0,
      commentPlaceholder: 'Share any additional thoughts...',
      logicRules: [],
      submitButtonText: preset.submitButtonText,
    };
  }

  return {
    id: uid,
    title: `Question ${num}`,
    description: 'Select the option that best matches your experience.',
    options: [
      { id: `${uid}-opt-1`, text: 'Option 1' },
      { id: `${uid}-opt-2`, text: 'Option 2' },
    ],
    enableComments: false,
    commentPlaceholder: 'Share any additional thoughts...',
    logicRules: [],
    submitButtonText: 'Continue',
  };
}

export function createDefaultCampaign() {
  const initialQuestions = [createQuestion(0), createQuestion(1)];
  // Add a sample logic rule on Q1 -> if "Needs improvement" is selected, jump to Thank You
  initialQuestions[0].logicRules = [
    {
      id: 'rule-default-1',
      optionId: initialQuestions[0].options[3].id,
      action: 'thankyou',
      targetQuestionId: initialQuestions[1].id,
      redirectUrl: 'https://appversal.com',
    },
  ];

  return {
    meta: {
      campaignName: 'Onboarding Pulse Q4',
    },
    content: {
      pageCount: 2,
      questions: initialQuestions,
      thankYou: {
        enabled: true,
        media: {
          type: 'lottie',
          name: 'success-check.json',
          dataUrl: null,
          lottieData: SAMPLE_SUCCESS_LOTTIE,
        },
        title: 'Thank you for your feedback!',
        description:
          'We appreciate you taking a moment to help us improve your experience.',
        ctaText: 'Back to Dashboard',
        redirectAction: 'url',
        redirectUrl: 'https://appversal.com',
      },
    },
    styling: {
      appearance: {
        backgroundColor: '#FFFFFF',
        cornerRadius: { tl: 22, tr: 22, bl: 22, br: 22 },
        displayDelay: 0,
        backdropColor: '#0F172A',
        backdropOpacity: 55,
      },
      questionTitle: {
        color: '#0F172A',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 18,
        fontWeight: '700',
        bold: true,
        italic: false,
        underline: false,
        alignment: 'left',
        margin: { top: 0, bottom: 6, left: 0, right: 0 },
      },
      subtitle: {
        color: '#64748B',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '400',
        bold: false,
        italic: false,
        underline: false,
        alignment: 'left',
        margin: { top: 0, bottom: 12, left: 0, right: 0 },
      },
      optionList: {
        layout: 'radio',
        optionHeight: 42,
        bulletSpacing: 10,
        optionSpacing: 8,
        cornerRadius: { tl: 12, tr: 12, bl: 12, br: 12 },
      },
      selectedOption: {
        borderColor: '#4F46E5',
        textColor: '#312E81',
        backgroundColor: '#EEF2FF',
        borderWidth: 1.5,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '600',
        bold: false,
        italic: false,
        underline: false,
        alignment: 'left',
      },
      unselectedOption: {
        borderColor: '#E2E8F0',
        textColor: '#334155',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '500',
        bold: false,
        italic: false,
        underline: false,
        alignment: 'left',
      },
      additionalComment: {
        borderColor: '#CBD5E1',
        textColor: '#0F172A',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '400',
        bold: false,
        italic: false,
        underline: false,
        alignment: 'left',
      },
      ctaButton: {
        fullWidth: true,
        borderColor: '#4F46E5',
        textColor: '#FFFFFF',
        backgroundColor: '#4F46E5',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 14,
        bold: true,
        italic: false,
        underline: false,
        height: 44,
        width: 180,
        borderWidth: 0,
        cornerRadius: { tl: 12, tr: 12, bl: 12, br: 12 },
        alignment: 'center',
        margin: { top: 12, bottom: 0, left: 0, right: 0 },
      },
      crossButton: {
        enabled: true,
        presetStyle: 'circle-soft',
        customIcon: null,
        crossColor: '#475569',
        fillColor: '#F1F5F9',
        strokeColor: '#E2E8F0',
        size: 28,
        margin: { top: 0, bottom: 0, left: 0, right: 0 },
      },
      thankYou: {
        title: {
          color: '#0F172A',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 19,
          fontWeight: '700',
          bold: true,
          italic: false,
          underline: false,
          alignment: 'center',
          margin: { top: 6, bottom: 8, left: 0, right: 0 },
        },
        subtitle: {
          color: '#64748B',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 13,
          fontWeight: '400',
          bold: false,
          italic: false,
          underline: false,
          alignment: 'center',
          margin: { top: 0, bottom: 18, left: 0, right: 0 },
        },
        image: {
          width: 96,
          height: 96,
          margin: { top: 4, bottom: 10, left: 0, right: 0 },
        },
        button: {
          fullWidth: true,
          borderColor: '#0F172A',
          textColor: '#FFFFFF',
          backgroundColor: '#0F172A',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 14,
          bold: true,
          italic: false,
          underline: false,
          height: 44,
          width: 190,
          borderWidth: 0,
          cornerRadius: { tl: 12, tr: 12, bl: 12, br: 12 },
          alignment: 'center',
          margin: { top: 6, bottom: 0, left: 0, right: 0 },
        },
      },
    },
  };
}
